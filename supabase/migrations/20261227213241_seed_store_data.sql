/*
# Seed categories, brands, sample products, hero slides, gift collections, settings

1. Purpose
   Populates the store with clearly marked SAMPLE content so the storefront
   and admin dashboard are usable immediately: category tree, brands, sample
   products with images, homepage hero slides, promo sections, gift
   collections, sample testimonials, and default store settings.

2. Data
   - Categories: perfumes (men's/women's), watches (men's/women's), beauty &
     cosmetics (makeup/skincare), jewellery, accessories (wallets, handbags,
     sunglasses), gift items (birthday, anniversary, wedding, him, her),
     home & lifestyle, personal care.
   - Brands: Aurelia, Noir Essentials, Timecraft, Lumière, Velvet Rose,
     Ammar Select (sample brand names).
   - 24 sample products across categories with Pexels imagery and realistic
     PKR pricing, all flagged is_sample = true.
   - 5 hero slides matching the homepage spec.
   - 4 promotional sections, 7 gift collections, 3 sample testimonials.
   - store_settings: shipping, announcement, social, contact, payment keys.

3. Security
   - No RLS changes; inserts run as migration (bypasses RLS).

4. Notes
   - Products reference categories/brands by stable slug lookups.
   - All sample rows are flagged so the admin can identify and replace them.
*/

INSERT INTO store_settings (key, value) VALUES
  ('shipping', '{"fee": 199, "free_threshold": 5000}'),
  ('announcement', '{"messages": ["Special Offers Available", "Free Delivery on Orders Above Rs. 5,000", "Explore Our Latest Collections"]}'),
  ('social', '{"whatsapp": "+92 300 0000000", "instagram": "", "facebook": "", "tiktok": ""}'),
  ('contact', '{"email": "hello@ammarstore.pk", "phone": "+92 300 0000000", "address": "Pakistan"}'),
  ('payment', '{"cod": true, "bank_transfer": true, "note": "Payment gateway integrations activate after credentials are configured and tested."}'),
  ('gift_budgets', '{"ranges": [{"label": "Under Rs. 1,000", "min": 0, "max": 1000}, {"label": "Rs. 1,000 - 3,000", "min": 1000, "max": 3000}, {"label": "Rs. 3,000 - 5,000", "min": 3000, "max": 5000}, {"label": "Above Rs. 5,000", "min": 5000, "max": null}]}')
ON CONFLICT (key) DO NOTHING;

INSERT INTO categories (name, slug, description, image_url, parent_id, sort_order) VALUES
  ('Perfumes', 'perfumes', 'Fragrances for every personality', 'https://images.pexels.com/photos/965989/pexels-photo-965989.jpeg?auto=compress&cs=tinysrgb&w=800', NULL, 1),
  ('Watches', 'watches', 'Timepieces that complete your look', 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=800', NULL, 2),
  ('Beauty & Cosmetics', 'beauty-cosmetics', 'Makeup and skincare essentials', 'https://images.pexels.com/photos/2112866/pexels-photo-2112866.jpeg?auto=compress&cs=tinysrgb&w=800', NULL, 3),
  ('Jewellery', 'jewellery', 'Elegant pieces for every occasion', 'https://images.pexels.com/photos/1191531/pexels-photo-1191531.jpeg?auto=compress&cs=tinysrgb&w=800', NULL, 4),
  ('Fashion Accessories', 'fashion-accessories', 'Wallets, handbags and sunglasses', 'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=800', NULL, 5),
  ('Gift Items', 'gift-items', 'Thoughtful gifts for every moment', 'https://images.pexels.com/photos/821649/pexels-photo-821649.jpeg?auto=compress&cs=tinysrgb&w=800', NULL, 6),
  ('Home & Lifestyle', 'home-lifestyle', 'Decor and lifestyle picks', 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800', NULL, 7),
  ('Personal Care', 'personal-care', 'Everyday care essentials', 'https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=800', NULL, 8)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, description, parent_id, sort_order)
SELECT v.name, v.slug, v.description, c.id, v.sort_order
FROM (VALUES
  ('Men''s Perfumes', 'mens-perfumes', 'Bold and classic fragrances', 'perfumes', 1),
  ('Women''s Perfumes', 'womens-perfumes', 'Elegant signature scents', 'perfumes', 2),
  ('Men''s Watches', 'mens-watches', 'Classic and modern timepieces', 'watches', 1),
  ('Women''s Watches', 'womens-watches', 'Graceful watches for her', 'watches', 2),
  ('Makeup', 'makeup', 'Color cosmetics for every look', 'beauty-cosmetics', 1),
  ('Skincare', 'skincare', 'Glow-giving skincare routines', 'beauty-cosmetics', 2),
  ('Wallets', 'wallets', 'Leather wallets for men and women', 'fashion-accessories', 1),
  ('Handbags', 'handbags', 'Statement bags and clutches', 'fashion-accessories', 2),
  ('Sunglasses', 'sunglasses', 'Style and sun protection', 'fashion-accessories', 3),
  ('Birthday Gifts', 'birthday-gifts', 'Make their day special', 'gift-items', 1),
  ('Anniversary Gifts', 'anniversary-gifts', 'Celebrate the milestones', 'gift-items', 2),
  ('Wedding Gifts', 'wedding-gifts', 'Blessings beautifully wrapped', 'gift-items', 3),
  ('Gifts for Him', 'gifts-for-him', 'Curated picks for men', 'gift-items', 4),
  ('Gifts for Her', 'gifts-for-her', 'Curated picks for women', 'gift-items', 5)
) AS v(name, slug, description, parent_slug, sort_order)
JOIN categories c ON c.slug = v.parent_slug
WHERE NOT EXISTS (SELECT 1 FROM categories x WHERE x.slug = v.slug);

INSERT INTO brands (name, slug) VALUES
  ('Aurelia', 'aurelia'),
  ('Noir Essentials', 'noir-essentials'),
  ('Timecraft', 'timecraft'),
  ('Lumière', 'lumiere'),
  ('Velvet Rose', 'velvet-rose'),
  ('Ammar Select', 'ammar-select')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (name, slug, sku, description, category_id, brand_id, price, compare_at_price, stock, image_url, is_featured, is_trending, is_bestseller, rating_avg, rating_count, is_sample) VALUES
  ('Noir Intense Eau de Parfum 100ml', 'noir-intense-edp-100ml', 'AP-1001', 'A deep, confident fragrance with notes of amber, oud and vanilla. Long-lasting and perfect for evening wear. Sample product.', (SELECT id FROM categories WHERE slug='mens-perfumes'), (SELECT id FROM brands WHERE slug='noir-essentials'), 4599, 5999, 40, 'https://images.pexels.com/photos/965989/pexels-photo-965989.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 4.6, 38, true),
  ('Velvet Bloom Eau de Parfum 90ml', 'velvet-bloom-edp-90ml', 'AP-1002', 'A soft floral fragrance with rose, jasmine and a hint of musk. Elegant for daily wear. Sample product.', (SELECT id FROM categories WHERE slug='womens-perfumes'), (SELECT id FROM brands WHERE slug='velvet-rose'), 5299, 6499, 35, 'https://images.pexels.com/photos/1191531/pexels-photo-1191531.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 4.7, 41, true),
  ('Aurelia Gold Eau de Parfum 100ml', 'aurelia-gold-edp-100ml', 'AP-1003', 'A warm oriental blend of saffron, sandalwood and amber. A statement scent. Sample product.', (SELECT id FROM categories WHERE slug='mens-perfumes'), (SELECT id FROM brands WHERE slug='aurelia'), 6499, 7999, 28, 'https://images.pexels.com/photos/264950/pexels-photo-264950.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, false, 4.5, 24, true),
  ('Lumière Fresh Eau de Toilette 100ml', 'lumiere-fresh-edt-100ml', 'AP-1004', 'Crisp citrus and marine notes for a clean, energizing feel. Sample product.', (SELECT id FROM categories WHERE slug='womens-perfumes'), (SELECT id FROM brands WHERE slug='lumiere'), 3899, 4599, 50, 'https://images.pexels.com/photos/1961791/pexels-photo-1961791.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, false, 4.3, 17, true),
  ('Classic Chronograph Watch', 'classic-chronograph-watch', 'AW-2001', 'Stainless steel chronograph with date window and luminous hands. Sample product.', (SELECT id FROM categories WHERE slug='mens-watches'), (SELECT id FROM brands WHERE slug='timecraft'), 8999, 11999, 22, 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 4.8, 52, true),
  ('Rosegold Slim Watch', 'rosegold-slim-watch', 'AW-2002', 'Slim mesh-band watch with minimalist dial. Lightweight and refined. Sample product.', (SELECT id FROM categories WHERE slug='womens-watches'), (SELECT id FROM brands WHERE slug='timecraft'), 7499, 9499, 30, 'https://images.pexels.com/photos/9978725/pexels-photo-9978725.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, false, 4.6, 33, true),
  ('Leather Strap Field Watch', 'leather-strap-field-watch', 'AW-2003', 'Rugged field watch with genuine leather strap and sapphire-coated glass. Sample product.', (SELECT id FROM categories WHERE slug='mens-watches'), (SELECT id FROM brands WHERE slug='timecraft'), 9999, 12999, 18, 'https://images.pexels.com/photos/125779/pexels-photo-125779.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 4.7, 29, true),
  ('Pearl Dial Bracelet Watch', 'pearl-dial-bracelet-watch', 'AW-2004', 'Delicate bracelet watch with mother-of-pearl dial. Sample product.', (SELECT id FROM categories WHERE slug='womens-watches'), (SELECT id FROM brands WHERE slug='timecraft'), 6999, 8999, 25, 'https://images.pexels.com/photos/277390/pexels-photo-277390.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, false, 4.4, 21, true),
  ('Velvet Matte Lipstick Set', 'velvet-matte-lipstick-set', 'AB-3001', 'Set of 5 long-wear matte lipsticks in everyday shades. Sample product.', (SELECT id FROM categories WHERE slug='makeup'), (SELECT id FROM brands WHERE slug='velvet-rose'), 2499, 3299, 60, 'https://images.pexels.com/photos/2533266/pexels-photo-2533266.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 4.5, 47, true),
  ('Glow Serum Foundation', 'glow-serum-foundation', 'AB-3002', 'Medium-coverage serum foundation with a natural dewy finish. Sample product.', (SELECT id FROM categories WHERE slug='makeup'), (SELECT id FROM brands WHERE slug='lumiere'), 3199, 3899, 45, 'https://images.pexels.com/photos/3785147/pexels-photo-3785147.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, false, 4.3, 19, true),
  ('Hydra Boost Vitamin C Serum', 'hydra-boost-vitamin-c-serum', 'AB-3003', 'Brightening vitamin C serum with hyaluronic acid for daily glow. Sample product.', (SELECT id FROM categories WHERE slug='skincare'), (SELECT id FROM brands WHERE slug='lumiere'), 2899, 3699, 55, 'https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 4.7, 63, true),
  ('Rose Clay Face Mask', 'rose-clay-face-mask', 'AB-3004', 'Gentle clarifying clay mask with rose extract. Sample product.', (SELECT id FROM categories WHERE slug='skincare'), (SELECT id FROM brands WHERE slug='velvet-rose'), 1699, 2199, 48, 'https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, false, 4.2, 12, true),
  ('Gold Plated Hoop Earrings', 'gold-plated-hoop-earrings', 'AJ-4001', 'Lightweight gold-plated hoops for everyday elegance. Sample product.', (SELECT id FROM categories WHERE slug='jewellery'), (SELECT id FROM brands WHERE slug='ammar-select'), 1899, 2499, 70, 'https://images.pexels.com/photos/1191531/pexels-photo-1191531.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, true, 4.4, 26, true),
  ('Layered Pendant Necklace', 'layered-pendant-necklace', 'AJ-4002', 'Trendy layered chain with crystal pendant. Sample product.', (SELECT id FROM categories WHERE slug='jewellery'), (SELECT id FROM brands WHERE slug='ammar-select'), 2299, 2999, 40, 'https://images.pexels.com/photos/1191569/pexels-photo-1191569.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, false, 4.5, 15, true),
  ('Genuine Leather Bifold Wallet', 'genuine-leather-bifold-wallet', 'AA-5001', 'Classic bifold wallet in full-grain leather with RFID protection. Sample product.', (SELECT id FROM categories WHERE slug='wallets'), (SELECT id FROM brands WHERE slug='ammar-select'), 2799, 3499, 65, 'https://images.pexels.com/photos/1640772/pexels-photo-1640772.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 4.6, 44, true),
  ('Quilted Crossbody Handbag', 'quilted-crossbody-handbag', 'AA-5002', 'Elegant quilted crossbody with gold-tone chain strap. Sample product.', (SELECT id FROM categories WHERE slug='handbags'), (SELECT id FROM brands WHERE slug='ammar-select'), 4299, 5499, 26, 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, false, 4.5, 31, true),
  ('Tote Shoulder Bag', 'tote-shoulder-bag', 'AA-5003', 'Spacious tote bag with interior pockets for everyday use. Sample product.', (SELECT id FROM categories WHERE slug='handbags'), (SELECT id FROM brands WHERE slug='ammar-select'), 3899, 4899, 30, 'https://images.pexels.com/photos/916649/pexels-photo-916649.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 4.3, 18, true),
  ('Polarized Aviator Sunglasses', 'polarized-aviator-sunglasses', 'AA-5004', 'UV400 polarized aviators with metal frame and case. Sample product.', (SELECT id FROM categories WHERE slug='sunglasses'), (SELECT id FROM brands WHERE slug='ammar-select'), 2599, 3299, 58, 'https://images.pexels.com/photos/1478442/pexels-photo-1478442.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, true, 4.4, 27, true),
  ('Luxury Gift Hamper Box', 'luxury-gift-hamper-box', 'AG-6001', 'Curated hamper with mini perfume, wallet and chocolate box in premium packaging. Sample product.', (SELECT id FROM categories WHERE slug='gift-items'), (SELECT id FROM brands WHERE slug='ammar-select'), 7499, 9499, 15, 'https://images.pexels.com/photos/821649/pexels-photo-821649.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 4.9, 35, true),
  ('Birthday Surprise Gift Box', 'birthday-surprise-gift-box', 'AG-6002', 'Festive box with scented candle, mug and greeting card. Sample product.', (SELECT id FROM categories WHERE slug='birthday-gifts'), (SELECT id FROM brands WHERE slug='ammar-select'), 3299, 4199, 24, 'https://images.pexels.com/photos/1050244/pexels-photo-1050244.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, false, 4.5, 20, true),
  ('Anniversary Rose Gift Set', 'anniversary-rose-gift-set', 'AG-6003', 'Rose-scented diffuser, frame and trinket dish in keepsake box. Sample product.', (SELECT id FROM categories WHERE slug='anniversary-gifts'), (SELECT id FROM brands WHERE slug='ammar-select'), 4999, 6299, 18, 'https://images.pexels.com/photos/1721934/pexels-photo-1721934.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, false, 4.7, 14, true),
  ('Scented Candle Trio', 'scented-candle-trio', 'AH-7001', 'Set of three soy candles in vanilla, sandalwood and rose. Sample product.', (SELECT id FROM categories WHERE slug='home-lifestyle'), (SELECT id FROM brands WHERE slug='noir-essentials'), 2299, 2899, 42, 'https://images.pexels.com/photos/4046567/pexels-photo-4046567.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, false, 4.4, 16, true),
  ('Ceramic Vase Set', 'ceramic-vase-set', 'AH-7002', 'Minimal ceramic vases in matte finish, set of 2. Sample product.', (SELECT id FROM categories WHERE slug='home-lifestyle'), (SELECT id FROM brands WHERE slug='ammar-select'), 3199, 3899, 20, 'https://images.pexels.com/photos/6492399/pexels-photo-6492399.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, false, 4.2, 9, true),
  ('Aloe & Botanic Body Wash', 'aloe-body-wash', 'APC-8001', 'Refreshing aloe body wash for all skin types. Sample product.', (SELECT id FROM categories WHERE slug='personal-care'), (SELECT id FROM brands WHERE slug='lumiere'), 1299, 1699, 80, 'https://images.pexels.com/photos/3735619/pexels-photo-3735619.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, false, 4.1, 11, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_images (product_id, image_url, alt_text, sort_order)
SELECT p.id, p.image_url, p.name, 0 FROM products p
WHERE NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id);

INSERT INTO hero_slides (title, subtitle, cta_text, cta_url, image_url, mobile_image_url, sort_order) VALUES
  ('Discover Something Special', 'Explore a world of perfumes, watches, beauty essentials, and thoughtful gifts.', 'Explore Collections', '/products', 'https://images.pexels.com/photos/821649/pexels-photo-821649.jpeg?auto=compress&cs=tinysrgb&w=1600', 'https://images.pexels.com/photos/821649/pexels-photo-821649.jpeg?auto=compress&cs=tinysrgb&w=900', 1),
  ('Find Your Signature Fragrance', 'Explore fragrances for every personality and occasion.', 'Shop Perfumes', '/category/perfumes', 'https://images.pexels.com/photos/965989/pexels-photo-965989.jpeg?auto=compress&cs=tinysrgb&w=1600', 'https://images.pexels.com/photos/965989/pexels-photo-965989.jpeg?auto=compress&cs=tinysrgb&w=900', 2),
  ('Style That Makes a Statement', 'Discover watches and accessories that complete your look.', 'Explore Watches', '/category/watches', 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=1600', 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=900', 3),
  ('Make Every Moment Memorable', 'Thoughtful gifts for birthdays, anniversaries, celebrations, and special occasions.', 'Discover Gifts', '/gifts', 'https://images.pexels.com/photos/1050244/pexels-photo-1050244.jpeg?auto=compress&cs=tinysrgb&w=1600', 'https://images.pexels.com/photos/1050244/pexels-photo-1050244.jpeg?auto=compress&cs=tinysrgb&w=900', 4),
  ('Your Beauty, Your Style', 'Discover beauty and skincare essentials for your everyday routine.', 'Shop Beauty', '/category/beauty-cosmetics', 'https://images.pexels.com/photos/2112866/pexels-photo-2112866.jpeg?auto=compress&cs=tinysrgb&w=1600', 'https://images.pexels.com/photos/2112866/pexels-photo-2112866.jpeg?auto=compress&cs=tinysrgb&w=900', 5);

INSERT INTO promo_sections (title, subtitle, cta_text, cta_url, image_url, section_key, sort_order) VALUES
  ('Seasonal Offers', 'Special discounts on selected fragrances and watches.', 'Shop the Sale', '/products?onSale=true', 'https://images.pexels.com/photos/264950/pexels-photo-264950.jpeg?auto=compress&cs=tinysrgb&w=1200', 'seasonal', 1),
  ('New Collections', 'Fresh arrivals across beauty, accessories and home.', 'See What''s New', '/products?sort=newest', 'https://images.pexels.com/photos/3785147/pexels-photo-3785147.jpeg?auto=compress&cs=tinysrgb&w=1200', 'new', 2),
  ('Gift Bundles', 'Ready-to-gift boxes, wrapped and ready to delight.', 'Browse Gift Bundles', '/gifts', 'https://images.pexels.com/photos/821649/pexels-photo-821649.jpeg?auto=compress&cs=tinysrgb&w=1200', 'bundles', 3),
  ('Limited-Time Campaign', 'Handpicked favourites at special prices, while stocks last.', 'View Deals', '/products?onSale=true', 'https://images.pexels.com/photos/2533266/pexels-photo-2533266.jpeg?auto=compress&cs=tinysrgb&w=1200', 'limited', 4);

INSERT INTO gift_collections (title, subtitle, occasion, recipient, image_url, cta_url, sort_order) VALUES
  ('Birthday Gifts', 'Bright, joyful picks to make their day', 'birthday', NULL, 'https://images.pexels.com/photos/1050244/pexels-photo-1050244.jpeg?auto=compress&cs=tinysrgb&w=800', '/gifts?occasion=birthday', 1),
  ('Anniversary Gifts', 'Celebrate every milestone together', 'anniversary', NULL, 'https://images.pexels.com/photos/1721934/pexels-photo-1721934.jpeg?auto=compress&cs=tinysrgb&w=800', '/gifts?occasion=anniversary', 2),
  ('Wedding Gifts', 'Blessings, beautifully wrapped', 'wedding', NULL, 'https://images.pexels.com/photos/821649/pexels-photo-821649.jpeg?auto=compress&cs=tinysrgb&w=800', '/gifts?occasion=wedding', 3),
  ('Gifts for Him', 'Curated picks for the men you love', NULL, 'him', 'https://images.pexels.com/photos/1640772/pexels-photo-1640772.jpeg?auto=compress&cs=tinysrgb&w=800', '/gifts?recipient=him', 4),
  ('Gifts for Her', 'Thoughtful picks for the women you love', NULL, 'her', 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800', '/gifts?recipient=her', 5),
  ('Gifts for Friends', 'Small tokens of friendship', NULL, 'friends', 'https://images.pexels.com/photos/2273826/pexels-photo-2273826.jpeg?auto=compress&cs=tinysrgb&w=800', '/gifts?recipient=friends', 6),
  ('Gifts for Family', 'Warm gestures for the whole family', NULL, 'family', 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800', '/gifts?recipient=family', 7);

INSERT INTO testimonials (author_name, location, rating, comment, is_approved, is_sample) VALUES
  ('Sample Customer', 'Lahore', 5, 'Beautiful packaging and quick delivery. The perfume smelled amazing. (Sample testimonial for development.)', true, true),
  ('Sample Customer', 'Karachi', 4, 'Great selection of gifts. Found the perfect anniversary present. (Sample testimonial for development.)', true, true),
  ('Sample Customer', 'Islamabad', 5, 'Easy ordering and the watch was exactly as pictured. (Sample testimonial for development.)', true, true);
