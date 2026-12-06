export async function onRequestGet({ env }) {
  const url = env.SUPABASE_URL;
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return json({ error: 'Server belum dikonfigurasi.' }, 503);
  const r = await fetch(`${url}/rest/v1/products?select=id,slug,name,category,game_name,description,image_url,robux_price,price_idr,stock&is_active=eq.true&order=created_at.desc`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` }
  });
  const body = await r.text();
  return new Response(body, { status: r.status, headers: corsHeaders({ 'content-type': 'application/json; charset=utf-8' }) });
}
function json(data, status=200) { return new Response(JSON.stringify(data), { status, headers: corsHeaders({ 'content-type': 'application/json' }) }); }
function corsHeaders(extra={}) { return { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', ...extra }; }
export async function onRequestOptions() { return new Response(null, { headers: corsHeaders() }); }
