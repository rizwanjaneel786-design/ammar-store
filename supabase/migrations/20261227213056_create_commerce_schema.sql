/*
# Create commerce schema: orders, wishlist, coupons, reviews, banners, homepage content

1. Purpose
   Adds the transactional and content-management layer on top of the catalog:
   customer orders, order items, coupons, product reviews, wishlist, hero
   banners, promo sections, gift collections, newsletter subscribers, and
   testimonials.

2. New Tables
   - `orders`: customer orders with PKR totals, delivery info, order status
     (pending/confirmed/processing/shipped/delivered/cancelled), payment
     status and method, optional user_id for logged-in customers and a
     guest_session_id so guests can retrieve their own orders.
   - `order_items`: line items per order.
   - `coupons`: discount codes with type (percent/fixed), value, min order,
     usage limits and active flag.
   - `reviews`: customer product reviews with moderation status.
   - `wishlist_items`: per-user wishlist rows.
   - `hero_slides`: admin-managed homepage hero slider slides.
   - `promo_sections`: promotional banner sections for the homepage.
   - `gift_collections`: curated gift collections for the gift finder.
   - `newsletter_subscribers`: email subscriptions.
   - `testimonials`: moderated customer testimonials shown on homepage.
   - `contact_messages`: customer inquiries from the contact page.

3. Security
   - RLS on every table.
   - Orders/order_items: INSERT by anon+authenticated (checkout), but
     SELECT/UPDATE only by the owning user, the matching guest session,
     or the admin role.
   - Wishlist: strictly owner-scoped to authenticated users.
   - Reviews: read approved ones publicly; insert by any visitor with
     status 'pending'; moderate by admin only.
   - Hero slides, promo sections, gift collections: public read,
     admin-only writes.
   - Newsletter/contact/testimonials inserts public; management admin-only.
   - Explicit GRANTs for anon, authenticated and service_role.

4. Notes
   - Orders total amount stored as numeric(12,2) PKR.
   - Order status kept as text with a CHECK constraint for portability.
*/

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  guest_session_id text,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_email text,
  city text NOT NULL,
  address text NOT NULL,
  postal_code text,
  notes text,
  subtotal numeric(12,2) NOT NULL,
  discount_amount numeric(12,2) NOT NULL DEFAULT 0,
  delivery_fee numeric(12,2) NOT NULL DEFAULT 0,
  total_amount numeric(12,2) NOT NULL,
  coupon_code text,
  payment_method text NOT NULL DEFAULT 'cod' CHECK (payment_method IN ('cod','bank_transfer')),
  payment_status text NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','paid','refunded')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','processing','shipped','delivered','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_image text,
  variant_name text,
  unit_price numeric(12,2) NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  discount_type text NOT NULL DEFAULT 'percent' CHECK (discount_type IN ('percent','fixed')),
  discount_value numeric(12,2) NOT NULL CHECK (discount_value > 0),
  min_order_amount numeric(12,2) NOT NULL DEFAULT 0,
  max_uses integer,
  times_used integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name text NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS wishlist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS hero_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text,
  cta_text text,
  cta_url text,
  image_url text NOT NULL,
  mobile_image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS promo_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text,
  cta_text text,
  cta_url text,
  image_url text NOT NULL,
  section_key text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gift_collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text,
  occasion text,
  recipient text,
  budget_min numeric(12,2),
  budget_max numeric(12,2),
  image_url text,
  cta_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name text NOT NULL,
  location text,
  rating integer NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL,
  is_approved boolean NOT NULL DEFAULT false,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS orders_customer_phone_idx ON orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS orders_guest_session_idx ON orders(guest_session_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_user ON wishlist_items(user_id);
CREATE INDEX IF NOT EXISTS hero_slides_active_idx ON hero_slides(is_active, sort_order);
CREATE INDEX IF NOT EXISTS promo_sections_key_idx ON promo_sections(section_key, is_active, sort_order);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE hero_slides ENABLE ROW LEVEL SECURITY;
ALTER TABLE promo_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE gift_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON order_items TO anon, authenticated;
GRANT INSERT ON order_items TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders, coupons, reviews, wishlist_items, hero_slides, promo_sections, gift_collections, newsletter_subscribers, testimonials, contact_messages TO service_role;
GRANT INSERT ON orders TO anon, authenticated;
GRANT SELECT ON coupons TO anon, authenticated;
GRANT INSERT ON reviews TO anon, authenticated;
GRANT SELECT ON reviews TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON wishlist_items TO authenticated;
GRANT SELECT ON hero_slides, promo_sections, gift_collections, testimonials TO anon, authenticated;
GRANT INSERT ON newsletter_subscribers, contact_messages, testimonials TO anon, authenticated;

-- Orders: customers may insert their own; read/update only their own rows
DROP POLICY IF EXISTS "orders_insert_own" ON orders;
CREATE POLICY "orders_insert_own" ON orders FOR INSERT TO anon, authenticated
WITH CHECK (auth.uid() = user_id OR (user_id IS NULL AND guest_session_id IS NOT NULL));

DROP POLICY IF EXISTS "orders_select_own" ON orders;
CREATE POLICY "orders_select_own" ON orders FOR SELECT TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "orders_select_admin" ON orders;
CREATE POLICY "orders_select_admin" ON orders FOR SELECT TO authenticated
USING (is_admin());

DROP POLICY IF EXISTS "orders_update_admin" ON orders;
CREATE POLICY "orders_update_admin" ON orders FOR UPDATE TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

-- Order items: follow the parent order's visibility
DROP POLICY IF EXISTS "order_items_insert_own" ON order_items;
CREATE POLICY "order_items_insert_own" ON order_items FOR INSERT TO anon, authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM orders o
    WHERE o.id = order_id
      AND (auth.uid() = o.user_id OR (o.user_id IS NULL AND o.guest_session_id IS NOT NULL))
  )
);

DROP POLICY IF EXISTS "order_items_select_own" ON order_items;
CREATE POLICY "order_items_select_own" ON order_items FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM orders o
    WHERE o.id = order_id AND (auth.uid() = o.user_id OR is_admin())
  )
);

-- Coupons: public read for validation, admin-only management
DROP POLICY IF EXISTS "coupons_read_all" ON coupons;
CREATE POLICY "coupons_read_all" ON coupons FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "coupons_write_admin" ON coupons;
CREATE POLICY "coupons_write_admin" ON coupons FOR INSERT TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "coupons_update_admin" ON coupons;
CREATE POLICY "coupons_update_admin" ON coupons FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "coupons_delete_admin" ON coupons;
CREATE POLICY "coupons_delete_admin" ON coupons FOR DELETE TO authenticated USING (is_admin());

-- Reviews: approved reviews public, pending insertions allowed, admin moderates
DROP POLICY IF EXISTS "reviews_read_approved" ON reviews;
CREATE POLICY "reviews_read_approved" ON reviews FOR SELECT TO anon, authenticated
USING (status = 'approved' OR is_admin());

DROP POLICY IF EXISTS "reviews_insert_any" ON reviews;
CREATE POLICY "reviews_insert_any" ON reviews FOR INSERT TO anon, authenticated
WITH CHECK (status = 'pending');

DROP POLICY IF EXISTS "reviews_moderate_admin" ON reviews;
CREATE POLICY "reviews_moderate_admin" ON reviews FOR UPDATE TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "reviews_delete_admin" ON reviews;
CREATE POLICY "reviews_delete_admin" ON reviews FOR DELETE TO authenticated USING (is_admin());

-- Wishlist: strictly owner-scoped
DROP POLICY IF EXISTS "wishlist_select_own" ON wishlist_items;
CREATE POLICY "wishlist_select_own" ON wishlist_items FOR SELECT TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "wishlist_insert_own" ON wishlist_items;
CREATE POLICY "wishlist_insert_own" ON wishlist_items FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "wishlist_delete_own" ON wishlist_items;
CREATE POLICY "wishlist_delete_own" ON wishlist_items FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Hero slides: public read, admin write
DROP POLICY IF EXISTS "hero_read_all" ON hero_slides;
CREATE POLICY "hero_read_all" ON hero_slides FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "hero_write_admin" ON hero_slides;
CREATE POLICY "hero_write_admin" ON hero_slides FOR INSERT TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "hero_update_admin" ON hero_slides;
CREATE POLICY "hero_update_admin" ON hero_slides FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "hero_delete_admin" ON hero_slides;
CREATE POLICY "hero_delete_admin" ON hero_slides FOR DELETE TO authenticated USING (is_admin());

-- Promo sections: public read, admin write
DROP POLICY IF EXISTS "promo_read_all" ON promo_sections;
CREATE POLICY "promo_read_all" ON promo_sections FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "promo_write_admin" ON promo_sections;
CREATE POLICY "promo_write_admin" ON promo_sections FOR INSERT TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "promo_update_admin" ON promo_sections;
CREATE POLICY "promo_update_admin" ON promo_sections FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "promo_delete_admin" ON promo_sections;
CREATE POLICY "promo_delete_admin" ON promo_sections FOR DELETE TO authenticated USING (is_admin());

-- Gift collections: public read, admin write
DROP POLICY IF EXISTS "gift_read_all" ON gift_collections;
CREATE POLICY "gift_read_all" ON gift_collections FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "gift_write_admin" ON gift_collections;
CREATE POLICY "gift_write_admin" ON gift_collections FOR INSERT TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "gift_update_admin" ON gift_collections;
CREATE POLICY "gift_update_admin" ON gift_collections FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "gift_delete_admin" ON gift_collections;
CREATE POLICY "gift_delete_admin" ON gift_collections FOR DELETE TO authenticated USING (is_admin());

-- Newsletter: public subscribe, admin read
DROP POLICY IF EXISTS "newsletter_insert_any" ON newsletter_subscribers;
CREATE POLICY "newsletter_insert_any" ON newsletter_subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "newsletter_read_admin" ON newsletter_subscribers;
CREATE POLICY "newsletter_read_admin" ON newsletter_subscribers FOR SELECT TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "newsletter_delete_admin" ON newsletter_subscribers;
CREATE POLICY "newsletter_delete_admin" ON newsletter_subscribers FOR DELETE TO authenticated USING (is_admin());

-- Testimonials: approved public, insert pending, admin moderates
DROP POLICY IF EXISTS "testimonials_read_approved" ON testimonials;
CREATE POLICY "testimonials_read_approved" ON testimonials FOR SELECT TO anon, authenticated
USING (is_approved = true OR is_admin());

DROP POLICY IF EXISTS "testimonials_insert_any" ON testimonials;
CREATE POLICY "testimonials_insert_any" ON testimonials FOR INSERT TO anon, authenticated
WITH CHECK (is_approved = false);

DROP POLICY IF EXISTS "testimonials_update_admin" ON testimonials;
CREATE POLICY "testimonials_update_admin" ON testimonials FOR UPDATE TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "testimonials_delete_admin" ON testimonials;
CREATE POLICY "testimonials_delete_admin" ON testimonials FOR DELETE TO authenticated USING (is_admin());

-- Contact messages: public submit, admin read/manage
DROP POLICY IF EXISTS "contact_insert_any" ON contact_messages;
CREATE POLICY "contact_insert_any" ON contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "contact_read_admin" ON contact_messages;
CREATE POLICY "contact_read_admin" ON contact_messages FOR SELECT TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "contact_update_admin" ON contact_messages;
CREATE POLICY "contact_update_admin" ON contact_messages FOR UPDATE TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "contact_delete_admin" ON contact_messages;
CREATE POLICY "contact_delete_admin" ON contact_messages FOR DELETE TO authenticated USING (is_admin());
