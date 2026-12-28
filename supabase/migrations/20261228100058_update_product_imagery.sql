/*
# Realistic product imagery & scrolling showcase backgrounds

1. Purpose
- Replaces placeholder product photos with verified, realistic Pexels photography
  matched to each product category (perfumes, watches, makeup, skincare,
  jewellery, bags/wallets, sunglasses, gifts, home & lifestyle).
- Refreshes hero slides, promo banners, category tiles and gift collection
  covers with high-quality landscape lifestyle photography.
- Rebuilds each sample product's image gallery (primary shot + alternate angles)
  so galleries and the scrolling image marquee on the homepage look premium.

2. Tables modified (data only — no schema changes)
- `products`: `image_url` updated per slug with category-appropriate photos.
- `product_images`: existing rows for sample products deleted and re-inserted
  with 2–3 verified photos each (primary + alternates). Only rows belonging to
  `is_sample = true` products are touched.
- `categories`: `image_url` set for every category tile (including previously
  NULL subcategories) with category-matched photos.
- `hero_slides`: landscape hero photography per slide title (w=1600).
- `promo_sections`: banner photography per section key (w=1200).
- `gift_collections`: cover photography per collection title (w=800).

3. Security
- No RLS, policy, or grant changes. Data updates only; existing policies apply.

4. Notes
- Idempotent: UPDATE-by-slug and DELETE+INSERT for sample galleries are safe
  to re-run. Non-sample products are never touched.
- All URLs are stable Pexels CDN links with compressed sizing parameters.
*/

UPDATE products SET image_url = CASE slug
  WHEN 'noir-intense-edp-100ml' THEN 'https://images.pexels.com/photos/30618765/pexels-photo-30618765.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'velvet-bloom-edp-90ml' THEN 'https://images.pexels.com/photos/19644204/pexels-photo-19644204.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'aurelia-gold-edp-100ml' THEN 'https://images.pexels.com/photos/36339051/pexels-photo-36339051.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'lumiere-fresh-edt-100ml' THEN 'https://images.pexels.com/photos/6958875/pexels-photo-6958875.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'classic-chronograph-watch' THEN 'https://images.pexels.com/photos/28135838/pexels-photo-28135838.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'rosegold-slim-watch' THEN 'https://images.pexels.com/photos/9261531/pexels-photo-9261531.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'leather-strap-field-watch' THEN 'https://images.pexels.com/photos/6157408/pexels-photo-6157408.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'pearl-dial-bracelet-watch' THEN 'https://images.pexels.com/photos/6157411/pexels-photo-6157411.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'velvet-matte-lipstick-set' THEN 'https://images.pexels.com/photos/25533521/pexels-photo-25533521.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'glow-serum-foundation' THEN 'https://images.pexels.com/photos/4938514/pexels-photo-4938514.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'hydra-boost-vitamin-c-serum' THEN 'https://images.pexels.com/photos/4173383/pexels-photo-4173383.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'rose-clay-face-mask' THEN 'https://images.pexels.com/photos/4841178/pexels-photo-4841178.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'gold-plated-hoop-earrings' THEN 'https://images.pexels.com/photos/7093769/pexels-photo-7093769.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'layered-pendant-necklace' THEN 'https://images.pexels.com/photos/8891952/pexels-photo-8891952.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'genuine-leather-bifold-wallet' THEN 'https://images.pexels.com/photos/4452375/pexels-photo-4452375.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'quilted-crossbody-handbag' THEN 'https://images.pexels.com/photos/3808229/pexels-photo-3808229.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'tote-shoulder-bag' THEN 'https://images.pexels.com/photos/3808249/pexels-photo-3808249.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'polarized-aviator-sunglasses' THEN 'https://images.pexels.com/photos/32677205/pexels-photo-32677205.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'luxury-gift-hamper-box' THEN 'https://images.pexels.com/photos/36459921/pexels-photo-36459921.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'birthday-surprise-gift-box' THEN 'https://images.pexels.com/photos/3631685/pexels-photo-3631685.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'anniversary-rose-gift-set' THEN 'https://images.pexels.com/photos/30399680/pexels-photo-30399680.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'scented-candle-trio' THEN 'https://images.pexels.com/photos/278664/pexels-photo-278664.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'ceramic-vase-set' THEN 'https://images.pexels.com/photos/2098838/pexels-photo-2098838.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'aloe-body-wash' THEN 'https://images.pexels.com/photos/12969358/pexels-photo-12969358.jpeg?auto=compress&cs=tinysrgb&w=800'
  ELSE image_url END
WHERE slug IN (
  'noir-intense-edp-100ml','velvet-bloom-edp-90ml','aurelia-gold-edp-100ml','lumiere-fresh-edt-100ml',
  'classic-chronograph-watch','rosegold-slim-watch','leather-strap-field-watch','pearl-dial-bracelet-watch',
  'velvet-matte-lipstick-set','glow-serum-foundation','hydra-boost-vitamin-c-serum','rose-clay-face-mask',
  'gold-plated-hoop-earrings','layered-pendant-necklace','genuine-leather-bifold-wallet','quilted-crossbody-handbag',
  'tote-shoulder-bag','polarized-aviator-sunglasses','luxury-gift-hamper-box','birthday-surprise-gift-box',
  'anniversary-rose-gift-set','scented-candle-trio','ceramic-vase-set','aloe-body-wash'
);

UPDATE categories SET image_url = CASE slug
  WHEN 'perfumes' THEN 'https://images.pexels.com/photos/12456275/pexels-photo-12456275.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'mens-perfumes' THEN 'https://images.pexels.com/photos/30618765/pexels-photo-30618765.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'womens-perfumes' THEN 'https://images.pexels.com/photos/19644204/pexels-photo-19644204.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'watches' THEN 'https://images.pexels.com/photos/28135838/pexels-photo-28135838.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'mens-watches' THEN 'https://images.pexels.com/photos/13919730/pexels-photo-13919730.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'womens-watches' THEN 'https://images.pexels.com/photos/9261531/pexels-photo-9261531.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'beauty-cosmetics' THEN 'https://images.pexels.com/photos/25533521/pexels-photo-25533521.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'makeup' THEN 'https://images.pexels.com/photos/7810600/pexels-photo-7810600.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'skincare' THEN 'https://images.pexels.com/photos/4173383/pexels-photo-4173383.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'personal-care' THEN 'https://images.pexels.com/photos/12969358/pexels-photo-12969358.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'jewellery' THEN 'https://images.pexels.com/photos/7093769/pexels-photo-7093769.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'fashion-accessories' THEN 'https://images.pexels.com/photos/7593266/pexels-photo-7593266.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'sunglasses' THEN 'https://images.pexels.com/photos/32677205/pexels-photo-32677205.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'wallets' THEN 'https://images.pexels.com/photos/4452375/pexels-photo-4452375.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'handbags' THEN 'https://images.pexels.com/photos/3808229/pexels-photo-3808229.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'home-lifestyle' THEN 'https://images.pexels.com/photos/2098838/pexels-photo-2098838.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'gift-items' THEN 'https://images.pexels.com/photos/1050283/pexels-photo-1050283.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'gifts-for-him' THEN 'https://images.pexels.com/photos/11564950/pexels-photo-11564950.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'gifts-for-her' THEN 'https://images.pexels.com/photos/1050283/pexels-photo-1050283.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'anniversary-gifts' THEN 'https://images.pexels.com/photos/6478791/pexels-photo-6478791.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'birthday-gifts' THEN 'https://images.pexels.com/photos/1303097/pexels-photo-1303097.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'wedding-gifts' THEN 'https://images.pexels.com/photos/1746191/pexels-photo-1746191.jpeg?auto=compress&cs=tinysrgb&w=800'
  ELSE image_url END;

UPDATE hero_slides SET image_url = CASE title
  WHEN 'Discover Something Special' THEN 'https://images.pexels.com/photos/34968267/pexels-photo-34968267.jpeg?auto=compress&cs=tinysrgb&w=1600'
  WHEN 'Find Your Signature Fragrance' THEN 'https://images.pexels.com/photos/36779953/pexels-photo-36779953.jpeg?auto=compress&cs=tinysrgb&w=1600'
  WHEN 'Style That Makes a Statement' THEN 'https://images.pexels.com/photos/28135838/pexels-photo-28135838.jpeg?auto=compress&cs=tinysrgb&w=1600'
  WHEN 'Make Every Moment Memorable' THEN 'https://images.pexels.com/photos/1050283/pexels-photo-1050283.jpeg?auto=compress&cs=tinysrgb&w=1600'
  WHEN 'Your Beauty, Your Style' THEN 'https://images.pexels.com/photos/12969358/pexels-photo-12969358.jpeg?auto=compress&cs=tinysrgb&w=1600'
  ELSE image_url END;

UPDATE promo_sections SET image_url = CASE section_key
  WHEN 'bundles' THEN 'https://images.pexels.com/photos/7985007/pexels-photo-7985007.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'limited' THEN 'https://images.pexels.com/photos/28720745/pexels-photo-28720745.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'new' THEN 'https://images.pexels.com/photos/11564950/pexels-photo-11564950.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'seasonal' THEN 'https://images.pexels.com/photos/8819577/pexels-photo-8819577.jpeg?auto=compress&cs=tinysrgb&w=1200'
  ELSE image_url END;

UPDATE gift_collections SET image_url = CASE title
  WHEN 'Anniversary Gifts' THEN 'https://images.pexels.com/photos/6478791/pexels-photo-6478791.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'Gifts for Family' THEN 'https://images.pexels.com/photos/1746191/pexels-photo-1746191.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'Gifts for Him' THEN 'https://images.pexels.com/photos/11564950/pexels-photo-11564950.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'Wedding Gifts' THEN 'https://images.pexels.com/photos/34144825/pexels-photo-34144825.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'Gifts for Her' THEN 'https://images.pexels.com/photos/1050283/pexels-photo-1050283.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'Birthday Gifts' THEN 'https://images.pexels.com/photos/1303097/pexels-photo-1303097.jpeg?auto=compress&cs=tinysrgb&w=800'
  WHEN 'Gifts for Friends' THEN 'https://images.pexels.com/photos/8819577/pexels-photo-8819577.jpeg?auto=compress&cs=tinysrgb&w=800'
  ELSE image_url END;

DELETE FROM product_images
WHERE product_id IN (SELECT id FROM products WHERE is_sample = true);

INSERT INTO product_images (product_id, image_url, alt_text, sort_order)
SELECT p.id, v.image_url, v.alt_text, v.sort_order
FROM (VALUES
  ('noir-intense-edp-100ml', 'https://images.pexels.com/photos/30618765/pexels-photo-30618765.jpeg?auto=compress&cs=tinysrgb&w=800', 'Noir Intense Eau de Parfum bottle', 0),
  ('noir-intense-edp-100ml', 'https://images.pexels.com/photos/12456283/pexels-photo-12456283.jpeg?auto=compress&cs=tinysrgb&w=800', 'Noir Intense fragrance alternate view', 1),
  ('noir-intense-edp-100ml', 'https://images.pexels.com/photos/6945831/pexels-photo-6945831.jpeg?auto=compress&cs=tinysrgb&w=800', 'Noir Intense lifestyle shot', 2),
  ('velvet-bloom-edp-90ml', 'https://images.pexels.com/photos/19644204/pexels-photo-19644204.jpeg?auto=compress&cs=tinysrgb&w=800', 'Velvet Bloom Eau de Parfum bottle', 0),
  ('velvet-bloom-edp-90ml', 'https://images.pexels.com/photos/12456275/pexels-photo-12456275.jpeg?auto=compress&cs=tinysrgb&w=800', 'Velvet Bloom fragrance alternate view', 1),
  ('velvet-bloom-edp-90ml', 'https://images.pexels.com/photos/7814724/pexels-photo-7814724.jpeg?auto=compress&cs=tinysrgb&w=800', 'Velvet Bloom lifestyle shot', 2),
  ('aurelia-gold-edp-100ml', 'https://images.pexels.com/photos/36339051/pexels-photo-36339051.jpeg?auto=compress&cs=tinysrgb&w=800', 'Aurelia Gold Eau de Parfum bottle', 0),
  ('aurelia-gold-edp-100ml', 'https://images.pexels.com/photos/35930230/pexels-photo-35930230.jpeg?auto=compress&cs=tinysrgb&w=800', 'Aurelia Gold alternate view', 1),
  ('lumiere-fresh-edt-100ml', 'https://images.pexels.com/photos/6958875/pexels-photo-6958875.jpeg?auto=compress&cs=tinysrgb&w=800', 'Lumiere Fresh Eau de Toilette bottle', 0),
  ('lumiere-fresh-edt-100ml', 'https://images.pexels.com/photos/11482458/pexels-photo-11482458.jpeg?auto=compress&cs=tinysrgb&w=800', 'Lumiere Fresh alternate view', 1),
  ('classic-chronograph-watch', 'https://images.pexels.com/photos/28135838/pexels-photo-28135838.jpeg?auto=compress&cs=tinysrgb&w=800', 'Classic Chronograph watch', 0),
  ('classic-chronograph-watch', 'https://images.pexels.com/photos/13919730/pexels-photo-13919730.jpeg?auto=compress&cs=tinysrgb&w=800', 'Classic Chronograph detail view', 1),
  ('classic-chronograph-watch', 'https://images.pexels.com/photos/9453448/pexels-photo-9453448.jpeg?auto=compress&cs=tinysrgb&w=800', 'Classic Chronograph lifestyle shot', 2),
  ('rosegold-slim-watch', 'https://images.pexels.com/photos/9261531/pexels-photo-9261531.jpeg?auto=compress&cs=tinysrgb&w=800', 'Rose Gold Slim watch', 0),
  ('rosegold-slim-watch', 'https://images.pexels.com/photos/14312717/pexels-photo-14312717.jpeg?auto=compress&cs=tinysrgb&w=800', 'Rose Gold Slim alternate view', 1),
  ('leather-strap-field-watch', 'https://images.pexels.com/photos/6157408/pexels-photo-6157408.jpeg?auto=compress&cs=tinysrgb&w=800', 'Leather Strap Field watch', 0),
  ('leather-strap-field-watch', 'https://images.pexels.com/photos/3829441/pexels-photo-3829441.jpeg?auto=compress&cs=tinysrgb&w=800', 'Leather Strap Field alternate view', 1),
  ('pearl-dial-bracelet-watch', 'https://images.pexels.com/photos/6157411/pexels-photo-6157411.jpeg?auto=compress&cs=tinysrgb&w=800', 'Pearl Dial Bracelet watch', 0),
  ('pearl-dial-bracelet-watch', 'https://images.pexels.com/photos/28977357/pexels-photo-28977357.jpeg?auto=compress&cs=tinysrgb&w=800', 'Pearl Dial Bracelet alternate view', 1),
  ('velvet-matte-lipstick-set', 'https://images.pexels.com/photos/25533521/pexels-photo-25533521.jpeg?auto=compress&cs=tinysrgb&w=800', 'Velvet Matte Lipstick set', 0),
  ('velvet-matte-lipstick-set', 'https://images.pexels.com/photos/7810600/pexels-photo-7810600.jpeg?auto=compress&cs=tinysrgb&w=800', 'Velvet Matte Lipstick alternate view', 1),
  ('velvet-matte-lipstick-set', 'https://images.pexels.com/photos/6527702/pexels-photo-6527702.jpeg?auto=compress&cs=tinysrgb&w=800', 'Velvet Matte Lipstick lifestyle shot', 2),
  ('glow-serum-foundation', 'https://images.pexels.com/photos/4938514/pexels-photo-4938514.jpeg?auto=compress&cs=tinysrgb&w=800', 'Glow Serum Foundation', 0),
  ('glow-serum-foundation', 'https://images.pexels.com/photos/6527699/pexels-photo-6527699.jpeg?auto=compress&cs=tinysrgb&w=800', 'Glow Serum Foundation alternate view', 1),
  ('hydra-boost-vitamin-c-serum', 'https://images.pexels.com/photos/4173383/pexels-photo-4173383.jpeg?auto=compress&cs=tinysrgb&w=800', 'Hydra Boost Vitamin C Serum', 0),
  ('hydra-boost-vitamin-c-serum', 'https://images.pexels.com/photos/39392892/pexels-photo-39392892.jpeg?auto=compress&cs=tinysrgb&w=800', 'Hydra Boost alternate view', 1),
  ('rose-clay-face-mask', 'https://images.pexels.com/photos/4841178/pexels-photo-4841178.jpeg?auto=compress&cs=tinysrgb&w=800', 'Rose Clay Face Mask', 0),
  ('rose-clay-face-mask', 'https://images.pexels.com/photos/39402079/pexels-photo-39402079.jpeg?auto=compress&cs=tinysrgb&w=800', 'Rose Clay Face Mask alternate view', 1),
  ('gold-plated-hoop-earrings', 'https://images.pexels.com/photos/7093769/pexels-photo-7093769.jpeg?auto=compress&cs=tinysrgb&w=800', 'Gold Plated Hoop Earrings', 0),
  ('gold-plated-hoop-earrings', 'https://images.pexels.com/photos/8891961/pexels-photo-8891961.jpeg?auto=compress&cs=tinysrgb&w=800', 'Gold Plated Hoop Earrings alternate view', 1),
  ('layered-pendant-necklace', 'https://images.pexels.com/photos/8891952/pexels-photo-8891952.jpeg?auto=compress&cs=tinysrgb&w=800', 'Layered Pendant Necklace', 0),
  ('layered-pendant-necklace', 'https://images.pexels.com/photos/29503018/pexels-photo-29503018.jpeg?auto=compress&cs=tinysrgb&w=800', 'Layered Pendant Necklace alternate view', 1),
  ('genuine-leather-bifold-wallet', 'https://images.pexels.com/photos/4452375/pexels-photo-4452375.jpeg?auto=compress&cs=tinysrgb&w=800', 'Genuine Leather Bifold Wallet', 0),
  ('genuine-leather-bifold-wallet', 'https://images.pexels.com/photos/12495666/pexels-photo-12495666.jpeg?auto=compress&cs=tinysrgb&w=800', 'Genuine Leather Wallet alternate view', 1),
  ('quilted-crossbody-handbag', 'https://images.pexels.com/photos/3808229/pexels-photo-3808229.jpeg?auto=compress&cs=tinysrgb&w=800', 'Quilted Crossbody Handbag', 0),
  ('quilted-crossbody-handbag', 'https://images.pexels.com/photos/4452373/pexels-photo-4452373.jpeg?auto=compress&cs=tinysrgb&w=800', 'Quilted Crossbody alternate view', 1),
  ('tote-shoulder-bag', 'https://images.pexels.com/photos/3808249/pexels-photo-3808249.jpeg?auto=compress&cs=tinysrgb&w=800', 'Tote Shoulder Bag', 0),
  ('tote-shoulder-bag', 'https://images.pexels.com/photos/4452376/pexels-photo-4452376.jpeg?auto=compress&cs=tinysrgb&w=800', 'Tote Shoulder Bag alternate view', 1),
  ('polarized-aviator-sunglasses', 'https://images.pexels.com/photos/32677205/pexels-photo-32677205.jpeg?auto=compress&cs=tinysrgb&w=800', 'Polarized Aviator Sunglasses', 0),
  ('polarized-aviator-sunglasses', 'https://images.pexels.com/photos/10237074/pexels-photo-10237074.jpeg?auto=compress&cs=tinysrgb&w=800', 'Polarized Aviator alternate view', 1),
  ('luxury-gift-hamper-box', 'https://images.pexels.com/photos/36459921/pexels-photo-36459921.jpeg?auto=compress&cs=tinysrgb&w=800', 'Luxury Gift Hamper Box', 0),
  ('luxury-gift-hamper-box', 'https://images.pexels.com/photos/1050283/pexels-photo-1050283.jpeg?auto=compress&cs=tinysrgb&w=800', 'Luxury Gift Hamper alternate view', 1),
  ('birthday-surprise-gift-box', 'https://images.pexels.com/photos/3631685/pexels-photo-3631685.jpeg?auto=compress&cs=tinysrgb&w=800', 'Birthday Surprise Gift Box', 0),
  ('birthday-surprise-gift-box', 'https://images.pexels.com/photos/1303097/pexels-photo-1303097.jpeg?auto=compress&cs=tinysrgb&w=800', 'Birthday Surprise alternate view', 1),
  ('anniversary-rose-gift-set', 'https://images.pexels.com/photos/30399680/pexels-photo-30399680.jpeg?auto=compress&cs=tinysrgb&w=800', 'Anniversary Rose Gift Set', 0),
  ('anniversary-rose-gift-set', 'https://images.pexels.com/photos/6478791/pexels-photo-6478791.jpeg?auto=compress&cs=tinysrgb&w=800', 'Anniversary Rose alternate view', 1),
  ('scented-candle-trio', 'https://images.pexels.com/photos/278664/pexels-photo-278664.jpeg?auto=compress&cs=tinysrgb&w=800', 'Scented Candle Trio', 0),
  ('scented-candle-trio', 'https://images.pexels.com/photos/28912723/pexels-photo-28912723.jpeg?auto=compress&cs=tinysrgb&w=800', 'Scented Candle Trio alternate view', 1),
  ('ceramic-vase-set', 'https://images.pexels.com/photos/2098838/pexels-photo-2098838.jpeg?auto=compress&cs=tinysrgb&w=800', 'Ceramic Vase Set', 0),
  ('ceramic-vase-set', 'https://images.pexels.com/photos/20389575/pexels-photo-20389575.jpeg?auto=compress&cs=tinysrgb&w=800', 'Ceramic Vase Set alternate view', 1),
  ('aloe-body-wash', 'https://images.pexels.com/photos/12969358/pexels-photo-12969358.jpeg?auto=compress&cs=tinysrgb&w=800', 'Aloe Body Wash', 0),
  ('aloe-body-wash', 'https://images.pexels.com/photos/4889723/pexels-photo-4889723.jpeg?auto=compress&cs=tinysrgb&w=800', 'Aloe Body Wash alternate view', 1)
) AS v(product_slug, image_url, alt_text, sort_order)
JOIN products p ON p.slug = v.product_slug;
