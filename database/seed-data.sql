-- HerSpace – The Fashion Hub | MySQL 8.0 Seed Data (Roles, Categories, Brands, Products, Variants, Inventory, Images, Coupons, Banners, Articles, Reviews)
USE herspace;

-- Roles
INSERT INTO roles (id, name, description) VALUES
(1, 'CUSTOMER', 'Standard HerSpace shopper account'),
(2, 'ADMIN', 'Storefront administrator with catalog, order, and moderation access')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- Membership tiers (configurable by administrators)
INSERT INTO memberships (tier, display_name, min_spend, discount_percent, benefits, sample_perks) VALUES
('ROSE', 'Rose Membership', 0.00, 0.00, JSON_ARRAY('Free registration & beauty profile', 'First 3 orders: Free Delivery & Zero GST', 'Welcome coupon HERSPACE10'), 'Seasonal mini card'),
('GOLD', 'Gold Membership', 5000.00, 5.00, JSON_ARRAY('5% member discount on orders', 'Birthday beauty reward voucher', 'Early festival preview', 'Selected complimentary samples'), '1 deluxe sample over ₹1,499'),
('PLATINUM', 'Platinum Membership', 10000.00, 10.00, JSON_ARRAY('10% premium discount on orders', 'Exclusive curated beauty gift box', 'Complimentary travel minis', 'Early access to launches', 'Priority customer care'), '2 deluxe minis + gift wrap')
ON DUPLICATE KEY UPDATE display_name = VALUES(display_name);

-- Categories (all 10 storefront categories)
INSERT INTO categories (id, name, slug, description, subcategories, display_order) VALUES
(1, 'Skincare', 'skincare', 'Cleansers, barrier serums, mineral sunscreens, moisturizers, toners and lip rituals.', JSON_ARRAY('Cleansers', 'Serums', 'Moisturizers', 'Sunscreens', 'Toners', 'Face Masks'), 1),
(2, 'Makeup', 'makeup', 'Skin tints, velvet lipsticks, foundations, blushes, liners, brushes and bridal kits.', JSON_ARRAY('Lipsticks', 'Foundations', 'Blush & Tint', 'Eyeliners', 'Mascaras', 'Primers'), 2),
(3, 'Haircare', 'haircare', 'Botanical shampoos, bond-repair masks, cold-pressed hair oils and anti-frizz elixirs.', JSON_ARRAY('Shampoos', 'Conditioners', 'Hair Oils', 'Hair Serums', 'Hair Masks'), 3),
(4, 'Fashion', 'fashion', 'Occasion dresses, kurtas, sarees, tailored separates and everyday luxury wear.', JSON_ARRAY('Dresses', 'Tops', 'Ethnic Wear', 'Co-ords', 'Sarees'), 4),
(5, 'Personal Care', 'personal-care', 'Fine fragrances, body mists, deodorants and everyday personal-care rituals.', JSON_ARRAY('Fragrances', 'Body Mists', 'Deodorants', 'Intimate Care'), 5),
(6, 'Jewellery', 'jewellery', 'Gold-plated hoops, pearl drops, minimalist necklaces, bracelets and rings.', JSON_ARRAY('Earrings', 'Necklaces', 'Rings', 'Bracelets'), 6),
(7, 'Footwear', 'footwear', 'Strappy heels, cushioned flats, minimalist sneakers and festive sandals.', JSON_ARRAY('Heels', 'Flats', 'Sneakers', 'Sandals'), 7),
(8, 'Handbags', 'handbags', 'Structured mini bags, shoulder totes, slings and evening clutches.', JSON_ARRAY('Mini Bags', 'Shoulder Bags', 'Totes', 'Clutches'), 8),
(9, 'Bath & Body', 'bath-body', 'Ceramide body lotions, whipped scrubs, shower gels and botanical bath essentials.', JSON_ARRAY('Body Lotions', 'Shower Gels', 'Body Scrubs', 'Body Butters'), 9),
(10, 'Accessories', 'accessories', 'UV400 sunglasses, rose-gold watches, satin scrunchies, belts and hair clips.', JSON_ARRAY('Sunglasses', 'Watches', 'Hair Accessories', 'Belts'), 10)
ON DUPLICATE KEY UPDATE name = VALUES(name), subcategories = VALUES(subcategories);

-- Featured Brands
INSERT INTO brands (id, name, slug, origin, tagline, description, is_featured) VALUES
(1, 'Kaya Botanica', 'kaya-botanica', 'Jaipur', 'Clinical Indian Botanicals', 'Small-batch serums uniting niacinamide and saffron hydrosols.', TRUE),
(2, 'Maison Velours', 'maison-velours', 'Mumbai', 'Parisian Pigments, Indian Undertones', 'Weightless matte lipsticks and soft-focus complexion artistry.', TRUE),
(3, 'Aurelia Hair Lab', 'aurelia-hair-lab', 'Bengaluru', 'Scalp-First Hair Rituals', 'Silicone-free cold-pressed oils and amino-acid repair masks.', TRUE),
(4, 'Serein Atelier', 'serein-atelier', 'New Delhi', 'Quiet Feminine Silhouettes', 'Structured vegan leather totes, rose-gold timepieces and freshwater pearls.', TRUE),
(5, 'Nectar & Dew', 'nectar-and-dew', 'Kochi', 'Slow Fragrance & Bath', 'Fine eau de parfum and ceramide-rich body care.', TRUE),
(6, 'CeraVe', 'cerave', 'USA', 'Developed With Dermatologists', 'Essential ceramide barrier creams and gentle cleansers.', TRUE),
(7, 'Minimalist', 'minimalist', 'India', 'Science-Backed Actives', 'Transparent, fragrance-free clinical skincare.', TRUE),
(8, 'COSRX', 'cosrx', 'South Korea', 'Expecting Tomorrow', 'Snail mucin essences and gentle daily actives.', TRUE),
(9, 'Beauty of Joseon', 'beauty-of-joseon', 'South Korea', 'Modern Hanbang Rituals', 'Rice + Probiotics sunscreen and glow serums.', TRUE),
(10, 'Laneige', 'laneige', 'South Korea', 'Water Science Luxury', 'Lip sleeping masks and deep hydration care.', TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Coupons
INSERT INTO coupons (code, title, description, discount_type, discount_value, min_order_amount, max_discount_amount, first_order_only, valid_from, valid_until, is_active) VALUES
('HERSPACE10', 'Welcome 10% Off', '10% off your HerSpace order across all categories.', 'PERCENTAGE', 10.00, 0.00, 500.00, FALSE, '2026-01-01', '2027-12-31', TRUE),
('WELCOME15', 'First Order Welcome', '15% off your very first HerSpace order.', 'PERCENTAGE', 15.00, 499.00, 500.00, TRUE, '2026-01-01', '2027-12-31', TRUE),
('GLOW200', 'Skincare Glow Offer', 'Flat ₹200 off orders above ₹1,199.', 'FIXED', 200.00, 1199.00, 200.00, FALSE, '2026-01-01', '2027-12-31', TRUE),
('FESTIVE20', 'Festival Radiance Sale', '20% off curated orders over ₹2,499.', 'PERCENTAGE', 20.00, 2499.00, 900.00, FALSE, '2026-01-01', '2027-12-31', TRUE),
('FREESHIP', 'Free Standard Delivery', 'Complimentary courier shipping on any order.', 'FREE_SHIPPING', 0.00, 0.00, 30.00, FALSE, '2026-01-01', '2027-12-31', TRUE)
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- Core Products
INSERT INTO products (id, sku, name, slug, brand_id, category_id, subcategory, price, original_price, description, ingredients, benefits, how_to_use, variants, skin_types, hair_types, occasions, tags, rating_avg, review_count, is_trending, is_bestseller, is_new_arrival) VALUES
(1, 'HS-SKN-001', 'Saffron & 10% Niacinamide Radiance Serum', 'saffron-niacinamide-radiance-serum', 1, 1, 'Serums', 799.00, 999.00, 'Lightweight brightening serum that visibly refines uneven tone and calms excess oil.', 'Aqua, Niacinamide 10%, Saffron Extract, Hyaluronic Acid, Zinc PCA', JSON_ARRAY('Brightens dullness', 'Refines pores', 'Strengthens moisture barrier'), 'Apply 3 drops on damp cleansed skin morning and night before moisturizer.', JSON_ARRAY('30 ml', '50 ml'), JSON_ARRAY('oily', 'combination', 'acne-prone', 'normal'), JSON_ARRAY(), JSON_ARRAY('everyday', 'college'), JSON_ARRAY('budget-under-1000', 'bestseller'), 4.80, 184, TRUE, TRUE, FALSE),
(2, 'HS-SKN-002', 'Invisible Gel Sunscreen SPF 50 PA++++', 'invisible-gel-sunscreen-spf50', 1, 1, 'Sunscreens', 549.00, 699.00, 'Zero white-cast aqua gel sunscreen designed specifically for humid climates and oily skin.', 'Aqua, Uvinul A Plus, Tinosorb S, Centella Asiatica, Panthenol', JSON_ARRAY('Broad-spectrum SPF 50', 'Matte velvet finish', 'No eye sting'), 'Apply two finger-lengths evenly across face and neck 15 minutes before sun exposure.', JSON_ARRAY('50 g', '100 g'), JSON_ARRAY('oily', 'combination', 'sensitive'), JSON_ARRAY(), JSON_ARRAY('everyday', 'college', 'outdoor'), JSON_ARRAY('budget-under-1000', 'oily-skin'), 4.90, 246, TRUE, TRUE, FALSE),
(3, 'HS-MKP-001', 'Velours Matte Lipstick — Burgundy & Rosewood', 'velours-matte-lipstick', 2, 2, 'Lipsticks', 899.00, 1150.00, 'High-pigment cushioned velvet matte lipstick enriched with squalane and rosehip butter.', 'Squalane, Rosehip Seed Oil, Kaolin Clay, Vitamin E, Mineral Pigments', JSON_ARRAY('One-swipe color', '8-hour comfort wear', 'Non-drying matte'), 'Outline cupid bow with precision tip and glide across lips.', JSON_ARRAY('Deep Burgundy', 'Dusty Rosewood', 'Spiced Chai', 'Nude Velvet'), JSON_ARRAY('all'), JSON_ARRAY(), JSON_ARRAY('wedding', 'party', 'everyday'), JSON_ARRAY('bestseller', 'gift-worthy'), 4.85, 162, TRUE, TRUE, FALSE),
(4, 'HS-MKP-002', 'Silk Second-Skin Liquid Foundation', 'silk-second-skin-foundation', 2, 2, 'Foundations', 1299.00, 1599.00, 'Breathable medium-buildable foundation formulated for warm, neutral and golden Indian undertones.', 'Aqua, Dimethicone, Squalane, Niacinamide, Iron Oxides', JSON_ARRAY('12-hour soft-matte wear', 'Non-comedogenic', 'Sweat resistant'), 'Blend 1–2 pumps from center of face outward with a damp sponge.', JSON_ARRAY('110 Ivory', '220 Warm Sand', '310 Golden Honey', '420 Rich Caramel'), JSON_ARRAY('all'), JSON_ARRAY(), JSON_ARRAY('office', 'wedding', 'party'), JSON_ARRAY('bestseller'), 4.78, 129, TRUE, TRUE, TRUE),
(5, 'HS-HRC-001', 'Rosemary & Argan Anti-Frizz Hair Elixir', 'rosemary-argan-hair-elixir', 3, 3, 'Hair Oils', 749.00, 950.00, 'Featherweight botanical oil blend that tames humidity frizz and restores mirror shine.', 'Argania Spinosa Oil, Rosemary Leaf Oil, Camellia Seed Oil, Vitamin E', JSON_ARRAY('Controls frizz for 48h', 'Heat protection up to 210°C', 'Adds luminous shine'), 'Warm 2 drops between palms and smooth through mid-lengths and ends.', JSON_ARRAY('50 ml', '100 ml'), JSON_ARRAY(), JSON_ARRAY('frizzy', 'dry', 'wavy', 'curly'), JSON_ARRAY('everyday', 'party'), JSON_ARRAY('budget-under-1000', 'frizz-care'), 4.75, 118, TRUE, FALSE, TRUE),
(6, 'HS-FSH-001', 'Blush Satin Midi Slip Dress', 'blush-satin-midi-slip-dress', 4, 4, 'Dresses', 2499.00, 3299.00, 'Fluid bias-cut satin midi dress with adjustable delicate straps and pearl sheen.', 'Recycled Viscose Satin, French Seam Finish', JSON_ARRAY('Fluid drape', 'Breathable satin', 'Adjustable straps'), 'Style with strappy champagne heels and minimal pearl drops.', JSON_ARRAY('XS', 'S', 'M', 'L', 'XL'), JSON_ARRAY('all'), JSON_ARRAY(), JSON_ARRAY('party', 'date-night', 'wedding'), JSON_ARRAY('trending', 'new-arrival'), 4.84, 82, TRUE, TRUE, TRUE),
(7, 'HS-PRC-001', 'Atelier Rose & Iris Eau de Parfum', 'atelier-rose-iris-edp', 5, 5, 'Fragrances', 2499.00, 2999.00, 'Modern floral balancing crushed Damask rose, powdery lavender iris and warm cedarwood.', 'Alcohol Denat., Parfum, Rose Damascena, Orris Root, Soft Musk', JSON_ARRAY('Long-lasting 8–10 hours', 'IFRA compliant', 'Refillable crystal bottle'), 'Mist gently on pulse points without rubbing.', JSON_ARRAY('50 ml', '100 ml'), JSON_ARRAY('all'), JSON_ARRAY(), JSON_ARRAY('wedding', 'party', 'date-night'), JSON_ARRAY('luxury', 'gift-worthy'), 4.90, 94, TRUE, TRUE, TRUE),
(8, 'HS-JWL-001', 'Champagne Pearl & Gold Drop Earrings', 'champagne-pearl-gold-drops', 4, 6, 'Earrings', 1199.00, 1499.00, '18k gold-vermeil sculpted hoops suspended with luminous freshwater pearls.', '18k Gold Vermeil on 925 Sterling Silver, Freshwater Pearls', JSON_ARRAY('Hypoallergenic', 'Tarnish resistant', 'Featherweight comfort'), 'Store flat inside the velvet pouch after wear.', JSON_ARRAY('Standard', 'Petite (18mm)'), JSON_ARRAY('all'), JSON_ARRAY(), JSON_ARRAY('wedding', 'office', 'party'), JSON_ARRAY('gift-worthy', 'bestseller'), 4.88, 76, TRUE, TRUE, FALSE),
(9, 'HS-FTW-001', 'Ivory Strappy Block Heels', 'ivory-strappy-block-heels', 4, 7, 'Heels', 2199.00, 2799.00, 'Cushioned memory-foam block heels designed for effortless all-day wedding and brunch wear.', 'Vegan Nappa Leather, Memory Foam Insole, Anti-Slip Sole', JSON_ARRAY('2.5-inch balanced heel', 'Double-padded footbed', 'Adjustable buckle'), 'Pair with sarees, kurtas or tailored midi dresses.', JSON_ARRAY('UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'), JSON_ARRAY('all'), JSON_ARRAY(), JSON_ARRAY('wedding', 'party'), JSON_ARRAY('trending'), 4.72, 64, TRUE, FALSE, TRUE),
(10, 'HS-HBG-001', 'Structured Ivory Mini Top-Handle Bag', 'structured-ivory-mini-bag', 4, 8, 'Mini Bags', 2899.00, 3499.00, 'Clean architectural mini handbag crafted in pebbled vegan leather with brushed gold hardware.', 'Recycled Pebble PU, Cotton Twill Lining, Gold-Tone Brass Clasp', JSON_ARRAY('Convertible crossbody chain', 'Interior card slot', 'Scratch-resistant finish'), 'Pair with silk kurtas, midi dresses, or tailored linen separates.', JSON_ARRAY('Ivory Cream', 'Dusty Mauve', 'Espresso'), JSON_ARRAY('all'), JSON_ARRAY(), JSON_ARRAY('wedding', 'party', 'office'), JSON_ARRAY('new-arrival', 'editorial'), 4.82, 67, TRUE, FALSE, TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Product Variants (shades, sizes, volumes)
INSERT INTO product_variants (variant_code, product_id, sku, label, options_json, price, original_price, stock_quantity, availability, shade_hex, finish, undertone) VALUES
('VAR-SKN-001-30', 1, 'HS-SKN-001-30ML', '30 ml', JSON_OBJECT('size', '30 ml'), 799.00, 999.00, 40, 'IN_STOCK', NULL, NULL, NULL),
('VAR-SKN-001-50', 1, 'HS-SKN-001-50ML', '50 ml', JSON_OBJECT('size', '50 ml'), 1199.00, 1499.00, 25, 'IN_STOCK', NULL, NULL, NULL),
('VAR-MKP-001-BRG', 3, 'HS-MKP-001-BRG', 'Deep Burgundy', JSON_OBJECT('shade', 'Deep Burgundy'), 899.00, 1150.00, 35, 'IN_STOCK', '#6B243B', 'Matte', 'Cool'),
('VAR-MKP-001-RSW', 3, 'HS-MKP-001-RSW', 'Dusty Rosewood', JSON_OBJECT('shade', 'Dusty Rosewood'), 899.00, 1150.00, 28, 'IN_STOCK', '#B56576', 'Matte', 'Neutral'),
('VAR-MKP-001-SPC', 3, 'HS-MKP-001-SPC', 'Spiced Chai', JSON_OBJECT('shade', 'Spiced Chai'), 899.00, 1150.00, 22, 'IN_STOCK', '#9E5847', 'Matte', 'Warm'),
('VAR-MKP-002-110', 4, 'HS-MKP-002-110', '110 Ivory', JSON_OBJECT('shade', '110 Ivory'), 1299.00, 1599.00, 18, 'IN_STOCK', '#F2D5BE', 'Satin', 'Neutral'),
('VAR-MKP-002-220', 4, 'HS-MKP-002-220', '220 Warm Sand', JSON_OBJECT('shade', '220 Warm Sand'), 1299.00, 1599.00, 30, 'IN_STOCK', '#DDB18B', 'Satin', 'Warm'),
('VAR-MKP-002-310', 4, 'HS-MKP-002-310', '310 Golden Honey', JSON_OBJECT('shade', '310 Golden Honey'), 1299.00, 1599.00, 24, 'IN_STOCK', '#C69065', 'Satin', 'Warm'),
('VAR-MKP-002-420', 4, 'HS-MKP-002-420', '420 Rich Caramel', JSON_OBJECT('shade', '420 Rich Caramel'), 1299.00, 1599.00, 20, 'IN_STOCK', '#9B6540', 'Satin', 'Warm'),
('VAR-FSH-001-S', 6, 'HS-FSH-001-S', 'S', JSON_OBJECT('size', 'S'), 2499.00, 3299.00, 14, 'IN_STOCK', NULL, NULL, NULL),
('VAR-FSH-001-M', 6, 'HS-FSH-001-M', 'M', JSON_OBJECT('size', 'M'), 2499.00, 3299.00, 18, 'IN_STOCK', NULL, NULL, NULL),
('VAR-FSH-001-L', 6, 'HS-FSH-001-L', 'L', JSON_OBJECT('size', 'L'), 2499.00, 3299.00, 10, 'IN_STOCK', NULL, NULL, NULL),
('VAR-FTW-001-5', 9, 'HS-FTW-001-UK5', 'UK 5', JSON_OBJECT('size', 'UK 5'), 2199.00, 2799.00, 12, 'IN_STOCK', NULL, NULL, NULL),
('VAR-FTW-001-6', 9, 'HS-FTW-001-UK6', 'UK 6', JSON_OBJECT('size', 'UK 6'), 2199.00, 2799.00, 15, 'IN_STOCK', NULL, NULL, NULL),
('VAR-FTW-001-7', 9, 'HS-FTW-001-UK7', 'UK 7', JSON_OBJECT('size', 'UK 7'), 2199.00, 2799.00, 11, 'IN_STOCK', NULL, NULL, NULL)
ON DUPLICATE KEY UPDATE stock_quantity = VALUES(stock_quantity);

-- Product Inventory rows
INSERT INTO inventory (product_id, stock_quantity, low_stock_threshold, reserved_quantity) VALUES
(1, 65, 10, 0),
(2, 80, 12, 0),
(3, 85, 15, 0),
(4, 92, 12, 0),
(5, 50, 10, 0),
(6, 42, 8, 0),
(7, 36, 8, 0),
(8, 28, 6, 0),
(9, 38, 8, 0),
(10, 24, 5, 0)
ON DUPLICATE KEY UPDATE stock_quantity = VALUES(stock_quantity);

-- Promo Banners
INSERT INTO promo_banners (id, kicker, title, subtitle, cta_label, target_path, coupon_code, is_active, display_order) VALUES
(1, 'NEW SEASON EDIT', 'Your World. Your Beauty. Your Style.', 'Free delivery above ₹200 · First 3 orders get Free Delivery & Zero GST.', 'Shop Skincare', '/skincare', 'HERSPACE10', TRUE, 1),
(2, 'VELVET COLOUR STUDIO', 'Shades crafted for every Indian undertone', 'Explore weightless matte lipsticks and breathable second-skin tints.', 'Explore Makeup', '/makeup', 'GLOW200', TRUE, 2)
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- Editorial Beauty Articles
INSERT INTO beauty_articles (id, slug, category, title, excerpt, body, author_name, read_time_minutes, cover_image_url, is_published) VALUES
(1, 'morning-barrier-routine-india', 'Skincare', 'The 4-Step Barrier Routine for Humid Indian Mornings', 'Layer niacinamide, gel hydration, and invisible SPF 50 without heaviness.', 'Start with a gentle pH-balanced cleanser, apply 3 drops of 10% niacinamide on damp skin, seal with a featherweight ceramide gel, and finish with two finger-lengths of broad-spectrum gel SPF 50.', 'Meera Nair', 4, '/images/skincare-banner.jpg', TRUE),
(2, 'finding-your-lipstick-undertone', 'Makeup', 'How to Match Velvet Lip Shades to Warm & Neutral Undertones', 'From dusty rosewood to deep burgundy, choose colors that brighten instantly.', 'Look at the veins on your inner wrist in daylight. Warm undertones glow in spiced chai and terracotta; cool undertones shine in berry and burgundy; neutral tones flatter rosewood effortlessly.', 'Ananya Kapoor', 3, '/images/makeup-banner.jpg', TRUE)
ON DUPLICATE KEY UPDATE title = VALUES(title);
