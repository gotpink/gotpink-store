-- Jalankan di Supabase SQL Editor setelah tabel dasar GOTPINK dibuat.
-- Membuat order dan item secara atomik; harga diambil dari tabel products, bukan dari browser.
create or replace function public.create_gotpink_order(
  p_username text,
  p_whatsapp text,
  p_items jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_order_code text;
  v_total bigint := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
begin
  if nullif(trim(p_username), '') is null or length(trim(p_username)) > 40 then
    raise exception 'Username Roblox tidak valid';
  end if;
  if nullif(trim(p_whatsapp), '') is null or length(trim(p_whatsapp)) > 24 then
    raise exception 'Nomor WhatsApp tidak valid';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then
    raise exception 'Daftar produk tidak valid';
  end if;

  -- Lock product rows so limited stock cannot be oversold by simultaneous checkouts.
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty < 1 or v_qty > 20 then raise exception 'Jumlah produk tidak valid'; end if;
    select * into v_product from public.products where id = (v_item->>'id')::uuid and is_active = true for update;
    if not found then raise exception 'Produk tidak tersedia'; end if;
    if v_product.price_idr is null or v_product.price_idr < 1 then raise exception 'Harga produk belum diatur'; end if;
    if v_product.stock is not null and v_product.stock < v_qty then raise exception 'Stok produk tidak mencukupi: %', v_product.name; end if;
    v_total := v_total + (v_product.price_idr * v_qty);
  end loop;
  if v_total < 1 or v_total > 100000000 then raise exception 'Total pesanan tidak valid'; end if;

  v_order_code := 'GP' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into public.orders(order_code, customer_roblox_username, customer_whatsapp, status, subtotal_idr, total_idr, payment_method)
  values (v_order_code, trim(p_username), trim(p_whatsapp), 'pending_payment', v_total, v_total, 'qris')
  returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    select * into v_product from public.products where id = (v_item->>'id')::uuid;
    insert into public.order_items(order_id, product_id, product_name, image_url, quantity, unit_price_idr, robux_amount)
    values (v_order_id, v_product.id, v_product.name, v_product.image_url, v_qty, v_product.price_idr, v_product.robux_price);
  end loop;
  return jsonb_build_object('order_id', v_order_id, 'order_code', v_order_code, 'total_idr', v_total, 'status', 'pending_payment');
end;
$$;
revoke all on function public.create_gotpink_order(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_gotpink_order(text, text, jsonb) to service_role;
