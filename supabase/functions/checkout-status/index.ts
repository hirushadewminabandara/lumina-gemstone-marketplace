// checkout-status — tells the app whether a Checkout Session ended in payment.
// The row lookup is scoped to the caller's user_id so a session id can never be
// used to probe another user's purchase state.

import { createClient } from 'npm:@supabase/supabase-js@2';
import { handleOptions, json } from '../_shared/cors.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { persistSession: false, autoRefreshToken: false } }
);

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

  let sessionId: unknown;
  try {
    ({ session_id: sessionId } = await req.json());
  } catch {
    return json({ error: 'Invalid request body' }, 400);
  }
  if (typeof sessionId !== 'string' || sessionId.length === 0 || sessionId.length > 128) {
    return json({ error: 'session_id is required' }, 400);
  }

  const { data: purchase } = await supabase
    .from('purchases')
    .select('status')
    .eq('stripe_session_id', sessionId)
    .eq('user_id', user.id)
    .maybeSingle();

  return json({ status: purchase?.status ?? 'abandoned' });
});
