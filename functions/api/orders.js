export async function onRequestPost({ request, env }) {
  const url = env.SUPABASE_URL;
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return json({ error: 'Server belum dikonfigurasi.' }, 503);
  let input;
  try { input = await request.json(); } catch { return json({ error: 'Format permintaan tidak valid.' }, 400); }
  const username = String(input.customer_roblox_username || '').trim();
  const whatsapp = String(input.customer_whatsapp || '').trim();
  const items = Array.isArray(input.items) ? input.items : [];
  if (!username || username.length > 40 || !whatsapp || whatsapp.length > 24 || !items.length || items.length > 20) return json({ error: 'Username Roblox, WhatsApp, dan produk wajib diisi.' }, 400);
  const normalized = items.map(x => ({ id: String(x.product_id || ''), quantity: Number(x.quantity) }));
  if (normalized.some(x => !/^[0-9a-f-]{36}$/i.test(x.id) || !Number.isInteger(x.quantity) || x.quantity < 1 || x.quantity > 20)) return json({ error: 'Daftar produk tidak valid.' }, 400);
  const rpc = await fetch(`${url}/rest/v1/rpc/create_gotpink_order`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_username: username, p_whatsapp: whatsapp, p_items: normalized })
  });
  const text = await rpc.text();
  let result; try { result = JSON.parse(text); } catch { result = { error: text }; }
  return json(result, rpc.status);
}
function json(data, status=200) { return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'Access-Control-Allow-Origin': '*' } }); }
export async function onRequestOptions() { return new Response(null, { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization' } }); }
