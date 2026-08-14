// stripe-webhook — receives Stripe events and performs the irreversible side
// effects: marking a purchase paid, issuing the certificate, and restoring stock
// when a session expires unpaid.
//
// Security model:
// - verify_jwt = false in config.toml (Stripe does not send Supabase JWTs), but
//   EVERY request is validated with the Stripe webhook signature using the
//   STRIPE_WEBHOOK_SECRET secret — forged events are rejected before any side
//   effect runs.
// - All writes use the service role (server-side only).

import { createClient } from 'npm:@supabase/supabase-js@2';
import Stripe from 'npm:stripe@17';
import { json } from '../_shared/cors.ts';

const stripeWebhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '';
const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY') ?? '';

if (!stripeWebhookSecret || !stripeSecret) {
  throw new Error('Missing required secret (STRIPE_WEBHOOK_SECRET / STRIPE_SECRET_KEY)');
}

// @ts-ignore — apiVersion left to the account default.
const stripe = new Stripe(stripeSecret);

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { persistSession: false, autoRefreshToken: false } }
);

function reportNo(): string {
  return `LUM-${crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()}`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: { 'Content-Type': 'text/plain' } });

  const signature = req.headers.get('stripe-signature') ?? '';
  if (!signature) return json({ error: 'Missing stripe-signature header' }, 400);

  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature, stripeWebhookSecret);
  } catch (error) {
    console.error('webhook signature verification failed', error);
    return json({ error: 'Invalid signature' }, 400);
  }

  const session = event.data.object as {
    id: string;
    metadata?: { user_id?: string; gem_slug?: string };
  };
  const { user_id: userId, gem_slug: gemSlug } = session.metadata ?? {};

  switch (event.type) {
    case 'checkout.session.completed': {
      if (!userId || !gemSlug) return json({ error: 'Missing session metadata' }, 400);

      const { data: purchase } = await supabase
        .from('purchases')
        .select('id')
        .eq('stripe_session_id', session.id)
        .eq('status', 'pending')
        .maybeSingle();
      if (!purchase) return json({ received: true }); // idempotent — already processed

      const { error: updateError } = await supabase
        .from('purchases')
        .update({ status: 'paid' })
        .eq('id', purchase.id);
      if (updateError) {
        console.error('purchase update failed', updateError);
        return json({ error: 'Internal error' }, 500);
      }

      const { error: certError } = await supabase.from('certificates').insert({
        user_id: userId,
        gem_slug: gemSlug,
        purchase_id: purchase.id,
        report_no: reportNo(),
      });
      if (certError) {
        console.error('certificate insert failed', certError);
        return json({ error: 'Internal error' }, 500);
      }

      return json({ received: true });
    }

    case 'checkout.session.expired': {
      if (!gemSlug) return json({ received: true });
      await supabase
        .from('purchases')
        .update({ status: 'abandoned' })
        .eq('stripe_session_id', session.id)
        .eq('status', 'pending');
      // Return the gem to the market — someone else can claim it now.
      await supabase
        .from('gems')
        .update({ in_stock: true })
        .eq('slug', gemSlug)
        .eq('in_stock', false);
      return json({ received: true });
    }

    default:
      return json({ received: true });
  }
});
