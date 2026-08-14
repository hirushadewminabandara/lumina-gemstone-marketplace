// create-checkout — starts a Stripe Checkout Session for a gem.
//
// Security model:
// - Requires a valid Supabase user JWT (verify_jwt = true, enforced by the
//   platform, and the token is re-validated here via getUser()).
// - The PRICE IS NEVER TRUSTED FROM THE CLIENT — it is read from the gems table.
// - Stripe secret key lives only in this function's env secrets.
// - Stock is claimed atomically (`in_stock` guard) to prevent double-selling.
// - A pending purchase row is created; the stripe-webhook flips it to paid and
//   issues the certificate.

import { createClient } from 'npm:@supabase/supabase-js@2';
import Stripe from 'npm:stripe@17';
import { handleOptions, json } from '../_shared/cors.ts';

const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY') ?? '';
const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

if (!stripeSecret || !supabaseUrl || !serviceRoleKey) {
  throw new Error('Missing required secret (STRIPE_SECRET_KEY / SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)');
}

// @ts-ignore — apiVersion left to the account default to stay compatible with
// whichever Stripe API version the project has enabled.
const stripe = new Stripe(stripeSecret);

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

Deno.serve(async (req) => {
  const preflight = handleOptions(req);
  if (preflight) return preflight;

  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'Unauthorized' }, 401);

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);
  if (authError || !user) return json({ error: 'Unauthorized' }, 401);

  let gemSlug: unknown;
  try {
    ({ gem_slug: gemSlug } = await req.json());
  } catch {
    return json({ error: 'Invalid request body' }, 400);
  }
  if (typeof gemSlug !== 'string' || gemSlug.length === 0 || gemSlug.length > 64) {
    return json({ error: 'gem_slug is required' }, 400);
  }

  const { data: gem, error: gemError } = await supabase
    .from('gems')
    .select('slug, name, type, carat, clarity, cert_type, certificate_number, price, in_stock')
    .eq('slug', gemSlug)
    .single();
  if (gemError || !gem) return json({ error: 'Gem not found' }, 404);
  if (!gem.in_stock) return json({ error: 'This gem is no longer available' }, 409);

  const { data: alreadyOwned } = await supabase
    .from('purchases')
    .select('id')
    .eq('user_id', user.id)
    .eq('gem_slug', gemSlug)
    .eq('status', 'paid')
    .maybeSingle();
  if (alreadyOwned) return json({ error: 'You already own this gem' }, 409);

  // Create the Stripe session FIRST (idempotency-safe), then claim the stock.
  let session: Awaited<ReturnType<typeof stripe.checkout.sessions.create>>;
  try {
    session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: Math.round(Number(gem.price) * 100),
            product_data: {
              name: gem.name,
              description: `${gem.carat} ct ${gem.type} • ${gem.clarity} • ${gem.cert_type} ${gem.certificate_number}`,
            },
          },
        },
      ],
      metadata: { user_id: user.id, gem_slug },
      success_url: `${Deno.env.get('APP_SUCCESS_URL') ?? 'https://lumina-vault.app/checkout/success'}`,
      cancel_url: `${Deno.env.get('APP_CANCEL_URL') ?? 'https://lumina-vault.app/checkout/cancel'}`,
    });
  } catch (error) {
    console.error('stripe session creation failed', error);
    return json({ error: 'Checkout could not be started. Try again.' }, 502);
  }

  // Atomic stock claim — only one buyer can own the gem.
  const { data: claimed, error: claimError } = await supabase
    .from('gems')
    .update({ in_stock: false })
    .eq('slug', gemSlug)
    .eq('in_stock', true)
    .select('slug');
  if (claimError || !claimed || claimed.length === 0) {
    await stripe.checkout.sessions.expire(session.id).catch(() => {});
    return json({ error: 'This gem was just claimed by another collector' }, 409);
  }

  const { data: purchase, error: purchaseError } = await supabase
    .from('purchases')
    .insert({
      user_id: user.id,
      gem_slug: gemSlug,
      amount: Number(gem.price),
      status: 'pending',
      stripe_session_id: session.id,
    })
    .select('id')
    .single();

  if (purchaseError || !purchase) {
    await stripe.checkout.sessions.expire(session.id).catch(() => {});
    await supabase
      .from('gems')
      .update({ in_stock: true })
      .eq('slug', gemSlug)
      .eq('in_stock', false)
      .catch(() => {});
    console.error('purchase insert failed', purchaseError);
    return json({ error: 'Checkout could not be recorded. Try again.' }, 502);
  }

  await supabase
    .from('purchases')
    .update({ stripe_session_id: session.id })
    .eq('id', purchase.id)
    .catch(() => {});

  if (!session.url) {
    await stripe.checkout.sessions.expire(session.id).catch(() => {});
    return json({ error: 'Checkout could not be started. Try again.' }, 502);
  }

  return json({ session_id: session.id, url: session.url });
});
