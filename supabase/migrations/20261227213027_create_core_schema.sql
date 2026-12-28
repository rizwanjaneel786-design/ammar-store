/*
# Create core e-commerce schema for Ammar Store

1. Purpose
   Establishes the product catalog backbone for the Ammar Store e-commerce
   platform: categories (self-referencing tree), brands, products, product
   images, product variants, and site-wide store settings.

2. New Tables
   - `categories`: hierarchical categories with slug, name, description, image,
     parent (self FK), sort order, is_active flag.
   - `brands`: brand names with slug and optional logo url.
   - `products`: main catalog items with PKR pricing (price + compare_at_price),
     stock, sku, slug, brand/category FKs, flags (is_active, is_featured,
     is_trending, is_bestseller), rating fields, timestamps, and
     `is_sample` boolean marking demonstration data.
   - `product_images`: ordered image rows per product.
   - `product_variants`: variant options (name/value/price/stock) per product.
   - `store_settings`: single-row key/value JSON store for site-wide config.

3. Security
   - RLS enabled on every table.
   - Public catalog (categories, brands, products, product_images,
     product_variants) is readable by `anon` + `authenticated`.
   - Catalog writes restricted to the admin role via an `is_admin()` helper
     that checks the caller JWT app metadata for role = 'admin'.
   - `store_settings` readable by everyone, writable by admins only.
   - Explicit GRANTs for anon, authenticated and service_role.

4. Notes
   - Admin role is granted by setting app_metadata.role='admin' on a Supabase
     auth user; the is_admin() helper is SECURITY DEFINER to be indexable.
*/

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  image_url text,
  parent_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  logo_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  sku text,
  description text,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  brand_id uuid REFERENCES brands(id) ON DELETE SET NULL,
  price numeric(12,2) NOT NULL CHECK (price >= 0),
  compare_at_price numeric(12,2) CHECK (compare_at_price >= 0),
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url text,
  specs jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  is_trending boolean NOT NULL DEFAULT false,
  is_bestseller boolean NOT NULL DEFAULT false,
  rating_avg numeric(3,2) NOT NULL DEFAULT 0 CHECK (rating_avg >= 0 AND rating_avg <= 5),
  rating_count integer NOT NULL DEFAULT 0,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  alt_text text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_name text NOT NULL,
  variant_value text NOT NULL,
  price_adjustment numeric(10,2) NOT NULL DEFAULT 0,
  stock integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS store_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_created ON products(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_categories_parent ON categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_product ON product_variants(product_id);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(
    current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role' = 'admin',
    false
  );
$$;

GRANT SELECT ON categories, brands, products, product_images, product_variants, store_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON categories, brands, products, product_images, product_variants TO authenticated;
GRANT UPDATE ON store_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON categories, brands, products, product_images, product_variants, store_settings TO service_role;

DROP POLICY IF EXISTS "catalog_read_all" ON categories;
CREATE POLICY "catalog_read_all" ON categories FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "catalog_write_admin" ON categories;
CREATE POLICY "catalog_write_admin" ON categories FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "catalog_update_admin" ON categories;
CREATE POLICY "catalog_update_admin" ON categories FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "catalog_delete_admin" ON categories;
CREATE POLICY "catalog_delete_admin" ON categories FOR DELETE TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "catalog_read_all" ON brands;
CREATE POLICY "catalog_read_all" ON brands FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "catalog_write_admin" ON brands;
CREATE POLICY "catalog_write_admin" ON brands FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "catalog_update_admin" ON brands;
CREATE POLICY "catalog_update_admin" ON brands FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "catalog_delete_admin" ON brands;
CREATE POLICY "catalog_delete_admin" ON brands FOR DELETE TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "catalog_read_all" ON products;
CREATE POLICY "catalog_read_all" ON products FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "catalog_write_admin" ON products;
CREATE POLICY "catalog_write_admin" ON products FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "catalog_update_admin" ON products;
CREATE POLICY "catalog_update_admin" ON products FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "catalog_delete_admin" ON products;
CREATE POLICY "catalog_delete_admin" ON products FOR DELETE TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "catalog_read_all" ON product_images;
CREATE POLICY "catalog_read_all" ON product_images FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "catalog_write_admin" ON product_images;
CREATE POLICY "catalog_write_admin" ON product_images FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "catalog_update_admin" ON product_images;
CREATE POLICY "catalog_update_admin" ON product_images FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "catalog_delete_admin" ON product_images;
CREATE POLICY "catalog_delete_admin" ON product_images FOR DELETE TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "catalog_read_all" ON product_variants;
CREATE POLICY "catalog_read_all" ON product_variants FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "catalog_write_admin" ON product_variants;
CREATE POLICY "catalog_write_admin" ON product_variants FOR INSERT TO authenticated WITH CHECK (is_admin());
DROP POLICY IF EXISTS "catalog_update_admin" ON product_variants;
CREATE POLICY "catalog_update_admin" ON product_variants FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
DROP POLICY IF EXISTS "catalog_delete_admin" ON product_variants;
CREATE POLICY "catalog_delete_admin" ON product_variants FOR DELETE TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "settings_read_all" ON store_settings;
CREATE POLICY "settings_read_all" ON store_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "settings_write_admin" ON store_settings;
CREATE POLICY "settings_write_admin" ON store_settings FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
