// Shared CORS + JSON helpers for Lumina Vault Edge Functions.
// The mobile client uses native fetch (no CORS), but these headers keep the
// functions usable from the browser during development. Every function still
// requires a valid user JWT (except stripe-webhook, which requires a valid
// Stripe signature instead).

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders },
  });
}

export function handleOptions(req: Request): Response | null {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  return null;
}
