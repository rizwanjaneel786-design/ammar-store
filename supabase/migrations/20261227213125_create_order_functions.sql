/*
# Secure order placement + guest order lookup functions

1. Purpose
   Adds two SECURITY DEFINER functions so order creation is validated on the
   server: customers cannot forge prices, totals, or stock levels, and guests
   can look up only their own order using order number + exact phone match.

2. New Functions
   - `place_order(p_order jsonb, p_items jsonb)`: validates products are
     active and in stock, prices every line item from the products table,
     applies a coupon when given, reads delivery fee / free-shipping
     threshold from store_settings, creates the order and its items,
     decrements stock, increments coupon usage, and returns the new order
     reference.
   - `get_guest_order(p_order_number text, p_phone text)`: returns an order
     with its items only when the phone matches the order exactly.

3. Security changes
   - Direct INSERT on orders/order_items is removed for anon/authenticated;
     the only path to create an order is place_order(), which re-computes
     all amounts server-side.
   - EXECUTE on place_order granted to anon + authenticated; revoked from
     PUBLIC. Same for get_guest_order.
   - service_role retains full direct access for admin operations.

4. Notes
   - Delivery fee and free-shipping threshold come from the 'shipping' key
     in store_settings with safe defaults (Rs 199 fee, Rs 5,000 threshold).
*/

CREATE OR REPLACE FUNCTION place_order(p_order jsonb, p_items jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_guest_session text := p_order->>'guest_session_id';
  v_order_id uuid;
  v_order_number text;
  v_item jsonb;
  v_product products;
  v_qty integer;
  v_unit_price numeric(12,2);
  v_subtotal numeric(12,2) := 0;
  v_discount numeric(12,2) := 0;
  v_delivery_fee numeric(12,2) := 0;
  v_total numeric(12,2);
  v_coupon coupons;
  v_shipping jsonb;
  v_free_threshold numeric(12,2);
  v_base_fee numeric(12,2);
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item';
  END IF;

  IF v_user_id IS NULL AND (v_guest_session IS NULL OR length(v_guest_session) = 0) THEN
    RAISE EXCEPTION 'A guest session identifier is required';
  END IF;

  -- Price every item from the database, checking stock
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := LEAST(GREATEST(COALESCE((v_item->>'quantity')::int, 1), 1), 99);
    SELECT * INTO v_product FROM products
      WHERE id = (v_item->>'product_id')::uuid AND is_active = true;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'A product in your cart is no longer available';
    END IF;
    IF v_product.stock < v_qty THEN
      RAISE EXCEPTION 'Not enough stock for %', v_product.name;
    END IF;
    v_unit_price := v_product.price;
    v_subtotal := v_subtotal + (v_unit_price * v_qty);
  END LOOP;

  -- Coupon validation
  IF COALESCE(p_order->>'coupon_code', '') <> '' THEN
    SELECT * INTO v_coupon FROM coupons
      WHERE code = upper(p_order->>'coupon_code') AND is_active = true
        AND (expires_at IS NULL OR expires_at > now())
        AND (max_uses IS NULL OR times_used < max_uses);
    IF FOUND THEN
      IF v_subtotal >= v_coupon.min_order_amount THEN
        IF v_coupon.discount_type = 'percent' THEN
          v_discount := round(v_subtotal * v_coupon.discount_value / 100);
        ELSE
          v_discount := LEAST(v_coupon.discount_value, v_subtotal);
        END IF;
      ELSE
        RAISE EXCEPTION 'Coupon requires a minimum order of Rs. %', v_coupon.min_order_amount;
      END IF;
    ELSE
      RAISE EXCEPTION 'Coupon is not valid';
    END IF;
  END IF;

  -- Delivery fee from store settings
    SELECT COALESCE(
      (SELECT value FROM store_settings WHERE key = 'shipping'),
      '{"fee": 199, "free_threshold": 5000}'::jsonb
    ) INTO v_shipping;
  BEGIN
    v_base_fee := COALESCE((v_shipping->>'fee')::numeric, 199);
    v_free_threshold := COALESCE((v_shipping->>'free_threshold')::numeric, 5000);
  EXCEPTION WHEN OTHERS THEN
    v_base_fee := 199;
    v_free_threshold := 5000;
  END;
  IF (v_subtotal - v_discount) >= v_free_threshold THEN
    v_delivery_fee := 0;
  ELSE
    v_delivery_fee := v_base_fee;
  END IF;

  v_total := v_subtotal - v_discount + v_delivery_fee;
  v_order_number := 'AS-' || to_char(now(), 'YYMMDD') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  INSERT INTO orders (
    order_number, user_id, guest_session_id, customer_name, customer_phone,
    customer_email, city, address, postal_code, notes,
    subtotal, discount_amount, delivery_fee, total_amount, coupon_code,
    payment_method, payment_status, status
  ) VALUES (
    v_order_number, v_user_id, v_guest_session,
    substring(p_order->>'customer_name' for 120),
    substring(p_order->>'customer_phone' for 20),
    NULLIF(substring(p_order->>'customer_email' for 200), ''),
    substring(p_order->>'city' for 80),
    substring(p_order->>'address' for 500),
    NULLIF(substring(p_order->>'postal_code' for 12), ''),
    NULLIF(substring(p_order->>'notes' for 500), ''),
    v_subtotal, v_discount, v_delivery_fee, v_total,
    NULLIF(upper(p_order->>'coupon_code'), ''),
    CASE WHEN p_order->>'payment_method' IN ('cod','bank_transfer')
      THEN p_order->>'payment_method' ELSE 'cod' END,
    'unpaid', 'pending'
  ) RETURNING id INTO v_order_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := LEAST(GREATEST(COALESCE((v_item->>'quantity')::int, 1), 1), 99);
    SELECT * INTO v_product FROM products
      WHERE id = (v_item->>'product_id')::uuid AND is_active = true;
    v_unit_price := v_product.price;

    INSERT INTO order_items (
      order_id, product_id, product_name, product_image,
      variant_name, unit_price, quantity
    ) VALUES (
      v_order_id, v_product.id, v_product.name, v_product.image_url,
      left(COALESCE(v_item->>'variant_name', ''), 80),
      v_unit_price, v_qty
    );

    UPDATE products SET stock = stock - v_qty, updated_at = now()
      WHERE id = v_product.id;
  END LOOP;

  IF v_coupon.id IS NOT NULL THEN
    UPDATE coupons SET times_used = times_used + 1 WHERE id = v_coupon.id;
  END IF;

  RETURN jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'discount_amount', v_discount,
    'delivery_fee', v_delivery_fee,
    'total_amount', v_total
  );
END;
$$;

CREATE OR REPLACE FUNCTION get_guest_order(p_order_number text, p_phone text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  v_order orders;
  v_items jsonb;
BEGIN
  SELECT * INTO v_order FROM orders
    WHERE order_number = p_order_number AND customer_phone = p_phone;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'product_name', product_name, 'product_image', product_image,
    'variant_name', variant_name, 'unit_price', unit_price, 'quantity', quantity
  )), '[]'::jsonb) INTO v_items
    FROM order_items WHERE order_id = v_order.id;
  RETURN jsonb_build_object(
    'order_number', v_order.order_number,
    'status', v_order.status,
    'payment_method', v_order.payment_method,
    'payment_status', v_order.payment_status,
    'customer_name', v_order.customer_name,
    'city', v_order.city,
    'subtotal', v_order.subtotal,
    'discount_amount', v_order.discount_amount,
    'delivery_fee', v_order.delivery_fee,
    'total_amount', v_order.total_amount,
    'created_at', v_order.created_at,
    'items', v_items
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION place_order(jsonb, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION place_order(jsonb, jsonb) TO anon, authenticated;

REVOKE EXECUTE ON FUNCTION get_guest_order(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_guest_order(text, text) TO anon, authenticated;

-- Order creation now happens exclusively through place_order()
DROP POLICY IF EXISTS "orders_insert_own" ON orders;
DROP POLICY IF EXISTS "order_items_insert_own" ON order_items;
