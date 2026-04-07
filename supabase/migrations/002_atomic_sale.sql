-- ================================================================
-- Semijoias Manager – Atomic Sale Registration
-- Fixes non-atomic sale insert + stock decrement (C1, C2)
-- Run after 001_initial_schema.sql
-- ================================================================

-- register_sale: inserts a sale and decrements stock atomically.
-- Uses SELECT FOR UPDATE to prevent race conditions on stock.
-- Raises an exception if stock is insufficient.
create or replace function register_sale(
  p_product_id     uuid,
  p_product_name   text,
  p_quantity       integer,
  p_unit_price     numeric,
  p_total_price    numeric,
  p_customer_name  text    default null,
  p_customer_phone text    default null,
  p_notes          text    default null,
  p_sold_at        timestamptz default now()
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_current_stock integer;
  v_sale_id       uuid;
begin
  -- Lock the product row for update to prevent concurrent stock changes
  select stock
  into   v_current_stock
  from   products
  where  id = p_product_id
  for    update;

  if not found then
    raise exception 'Produto não encontrado (id: %)', p_product_id;
  end if;

  if v_current_stock < p_quantity then
    raise exception 'Estoque insuficiente. Disponível: %, solicitado: %',
      v_current_stock, p_quantity;
  end if;

  -- Insert the sale record
  insert into sales (
    product_id, product_name, quantity, unit_price, total_price,
    customer_name, customer_phone, notes, sold_at
  ) values (
    p_product_id, p_product_name, p_quantity, p_unit_price, p_total_price,
    p_customer_name, p_customer_phone, p_notes, p_sold_at
  )
  returning id into v_sale_id;

  -- Decrement stock atomically (DB enforces stock >= 0 via check constraint)
  update products
  set    stock = stock - p_quantity
  where  id    = p_product_id;

  return v_sale_id;
end;
$$;

-- Grant execute to authenticated users only (matches sales RLS intent)
revoke execute on function register_sale from public;
grant  execute on function register_sale to authenticated;
