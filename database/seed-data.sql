-- HerSpace MySQL 8.0 Demonstration Seed Data
USE herspace;

-- Membership tiers (configurable by administrators)
INSERT INTO memberships (tier, display_name, min_spend, discount_percent, benefits, sample_perks) VALUES
('ROSE', 'Rose Membership', 0.00, 0.00, JSON_ARRAY('Free registration & beauty profile', 'Welcome coupon WELCOME15', 'Selected seasonal offers'), 'Seasonal mini card'),
('GOLD', 'Gold Membership', 5000.00, 5.00, JSON_ARRAY('5% member discount on orders', 'Birthday beauty reward voucher', 'Early festival preview', 'Selected complimentary samples'), '1 deluxe sample over ₹1,499'),
('PLATINUM', 'Platinum Membership', 10000.00, 10.00, JSON_ARRAY('10% premium discount on orders', 'Exclusive curated beauty gift box', 'Complimentary travel minis', 'Early access to launches', 'Priority customer care'), '2 deluxe minis + gift wrap')
ON DUPLICATE KEY UPDATE display_name = VALUES(display_name);

-- Categories
INSERT INTO categories (id, name, slug, description, display_order) VALUES
(1, 'Skincare', 'skincare', 'Cleansers, barrier serums, mineral sunscreens, moisturizers, toners and lip rituals.', 1),
(2, 'Makeup', 'makeup', 'Skin tints, velvet lipsticks, luminous blushes, liners, brushes and bridal kits.', 2),
(3, 'Haircare', 'haircare', 'Botanical shampoos, bond-repair masks, cold-pressed hair oils and anti-frizz elixirs.', 3),
(4, 'Fashion & Accessories', 'fashion', 'Occasion dresses, curated handbags, minimalist watches, pearls and everyday essentials.', 4),
(5, 'Personal Care', 'personal-care', 'Fine fragrances, whipped body lotions, botanical washes and calm bath rituals.', 5)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Brands
INSERT INTO brands (id, name, slug, origin, tagline, description, is_featured) VALUES
(1, 'Kaya Botanica', 'kaya-botanica', 'Jaipur', 'Clinical Indian Botanicals', 'Small-batch serums uniting niacinamide and saffron hydrosols.', TRUE),
(2, 'Maison Velours', 'maison-velours', 'Mumbai', 'Parisian Pigments, Indian Undertones', 'Weightless matte lipsticks and soft-focus complexion artistry.', TRUE),
(3, 'Aurelia Hair Lab', 'aurelia-hair-lab', 'Bengaluru', 'Scalp-First Hair Rituals', 'Silicone-free cold-pressed oils and amino-acid repair masks.', TRUE),
(4, 'Serein Atelier', 'serein-atelier', 'New Delhi', 'Quiet Feminine Silhouettes', 'Structured vegan leather totes, rose-gold timepieces and freshwater pearls.', TRUE),
(5, 'Nectar & Dew', 'nectar-and-dew', 'Kochi', 'Slow Fragrance & Bath', 'Fine eau de parfum and ceramide-rich body care.', TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Coupons
INSERT INTO coupons (code, title, description, discount_type, discount_value, min_order_amount, max_discount_amount, first_order_only, valid_from, valid_until, is_active) VALUES
('WELCOME15', 'First Order Welcome', '15% off your very first HerSpace order.', 'PERCENTAGE', 15.00, 499.00, 500.00, TRUE, '2026-01-01', '2027-12-31', TRUE),
('GLOW200', 'Skincare Glow Offer', 'Flat ₹200 off orders above ₹1,199.', 'FIXED', 200.00, 1199.00, 200.00, FALSE, '2026-01-01', '2027-12-31', TRUE),
('FESTIVE20', 'Festival Radiance Sale', '20% off curated orders over ₹2,499.', 'PERCENTAGE', 20.00, 2499.00, 900.00, FALSE, '2026-01-01', '2027-12-31', TRUE),
('HERSPACEBOGO', 'Buy 1 Get 1 Essentials', 'Enjoy an equivalent discount on pairing two items above ₹1,500.', 'BOGO', 350.00, 1500.00, 350.00, FALSE, '2026-01-01', '2027-12-31', TRUE)
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- Sample Products (synced with runtime Express server seed store)
INSERT INTO products (id, sku, name, slug, brand_id, category_id, subcategory, price, original_price, description, ingredients, benefits, how_to_use, variants, skin_types, hair_types, occasions, tags, rating_avg, review_count, is_trending, is_bestseller, is_new_arrival) VALUES
(1, 'HS-SKN-001', 'Saffron & 10% Niacinamide Radiance Serum', 'saffron-niacinamide-radiance-serum', 1, 1, 'Serums', 799.00, 999.00, 'Lightweight brightening serum that visibly refines uneven tone and calms excess oil.', 'Aqua, Niacinamide 10%, Saffron Extract, Hyaluronic Acid, Zinc PCA', JSON_ARRAY('Brightens dullness', 'Refines pores', 'Strengthens moisture barrier'), 'Apply 3 drops on damp cleansed skin morning and night before moisturizer.', JSON_ARRAY('30 ml', '50 ml'), JSON_ARRAY('oily', 'combination', 'acne-prone', 'normal'), JSON_ARRAY(), JSON_ARRAY('everyday', 'college'), JSON_ARRAY('budget-under-1000', 'bestseller'), 4.80, 184, TRUE, TRUE, FALSE),
(2, 'HS-SKN-002', 'Invisible Gel Sunscreen SPF 50 PA++++', 'invisible-gel-sunscreen-spf50', 1, 1, 'Sunscreens', 549.00, 699.00, 'Zero white-cast aqua gel sunscreen designed specifically for humid climates and oily skin.', 'Aqua, Uvinul A Plus, Tinosorb S, Centella Asiatica, Panthenol', JSON_ARRAY('Broad-spectrum SPF 50', 'Matte velvet finish', 'No eye sting'), 'Apply two finger-lengths evenly across face and neck 15 minutes before sun exposure.', JSON_ARRAY('50 g', '100 g'), JSON_ARRAY('oily', 'combination', 'sensitive'), JSON_ARRAY(), JSON_ARRAY('everyday', 'college', 'outdoor'), JSON_ARRAY('budget-under-1000', 'oily-skin'), 4.90, 246, TRUE, TRUE, FALSE),
(3, 'HS-MKP-001', 'Velours Matte Lipstick — Burgundy & Rosewood', 'velours-matte-lipstick', 2, 2, 'Lipsticks', 899.00, 1150.00, 'High-pigment cushioned velvet matte lipstick enriched with squalane and rosehip butter.', 'Squalane, Rosehip Seed Oil, Kaolin Clay, Vitamin E, Mineral Pigments', JSON_ARRAY('One-swipe color', '8-hour comfort wear', 'Non-drying matte'), 'Outline cupid bow with precision tip and glide across lips. Blot lightly for a diffused stain.', JSON_ARRAY('Deep Burgundy', 'Dusty Rosewood', 'Spiced Chai', 'Nude Velvet'), JSON_ARRAY('all'), JSON_ARRAY(), JSON_ARRAY('wedding', 'party', 'everyday'), JSON_ARRAY('bestseller', 'gift-worthy'), 4.85, 162, TRUE, TRUE, FALSE),
(4, 'HS-HRC-001', 'Rosemary & Argan Anti-Frizz Hair Elixir', 'rosemary-argan-hair-elixir', 3, 3, 'Hair Oils', 749.00, 950.00, 'Featherweight botanical oil blend that tames humidity frizz and restores mirror shine.', 'Argania Spinosa Oil, Rosemary Leaf Oil, Camellia Seed Oil, Vitamin E', JSON_ARRAY('Controls frizz for 48h', 'Heat protection up to 210°C', 'Adds luminous shine'), 'Warm 2 drops between palms and smooth through mid-lengths and ends on towel-dried or dry hair.', JSON_ARRAY('50 ml', '100 ml'), JSON_ARRAY(), JSON_ARRAY('frizzy', 'dry', 'wavy', 'curly'), JSON_ARRAY('everyday', 'party'), JSON_ARRAY('budget-under-1000', 'frizz-care'), 4.75, 118, TRUE, FALSE, TRUE),
(5, 'HS-PRC-001', 'Atelier Rose & Iris Eau de Parfum', 'atelier-rose-iris-edp', 5, 5, 'Fragrances', 2499.00, 2999.00, 'A delicate modern floral balancing crushed Damask rose, powdery lavender iris and warm cedarwood.', 'Alcohol Denat., Parfum, Rose Damascena, Orris Root, Soft Musk', JSON_ARRAY('Long-lasting 8–10 hours', 'IFRA compliant', 'Refillable crystal bottle'), 'Mist gently on pulse points—wrists, collarbone, and behind ears—without rubbing.', JSON_ARRAY('50 ml', '100 ml'), JSON_ARRAY('all'), JSON_ARRAY(), JSON_ARRAY('wedding', 'party', 'date-night'), JSON_ARRAY('luxury', 'gift-worthy'), 4.90, 94, TRUE, TRUE, TRUE),
(6, 'HS-FSH-001', 'Structured Ivory Mini Top-Handle Bag', 'structured-ivory-mini-bag', 4, 4, 'Handbags', 2899.00, 3499.00, 'Clean architectural mini handbag crafted in pebbled vegan leather with brushed gold hardware.', 'Recycled Pebble PU, Cotton Twill Lining, Gold-Tone Brass Clasp', JSON_ARRAY('Convertible crossbody chain', 'Interior card slot', 'Scratch-resistant finish'), 'Pair with silk kurtas, midi dresses, or crisp tailored linen separates.', JSON_ARRAY('Ivory Cream', 'Dusty Mauve', 'Espresso'), JSON_ARRAY('all'), JSON_ARRAY(), JSON_ARRAY('wedding', 'party', 'office'), JSON_ARRAY('new-arrival', 'editorial'), 4.82, 67, TRUE, FALSE, TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 50 Branded Skincare Houses (Indian, Global Dermatological & K-Beauty)
INSERT INTO brands (id, name, slug, origin, tagline, description, is_featured) VALUES
(101, 'Minimalist', 'minimalist', 'India', 'Science-Backed Actives', 'Transparent, fragrance-free clinical skincare.', TRUE),
(102, 'Dot & Key', 'dot-and-key', 'India', 'Fruit-Powered Barrier Care', 'Superfruit gels, SPFs and barrier creams.', TRUE),
(103, 'The Derma Co', 'the-derma-co', 'India', 'Dermatologist Formulated', 'Targeted treatments and gel sunscreens.', TRUE),
(104, 'Plum', 'plum', 'India', 'Clean Vegan Goodness', 'Vegan rice water and niacinamide skincare.', FALSE),
(105, 'Foxtale', 'foxtale', 'India', 'Efficacy Meets Comfort', 'Barrier-friendly Indian skincare.', FALSE),
(106, 'Deconstruct', 'deconstruct', 'India', 'Information Before Formulation', 'Gentle beginner actives and matte SPFs.', FALSE),
(107, 'Aqualogica', 'aqualogica', 'India', 'Hydration Lock Technology', 'Dewy water-light sunscreens.', FALSE),
(108, 'Mamaearth', 'mamaearth', 'India', 'Toxin-Free Everyday Care', 'Everyday botanical skincare.', FALSE),
(109, 'Pilgrim', 'pilgrim', 'India', 'World Beauty Secrets', 'Global botanical blends.', FALSE),
(110, 'Re''equil', 'reequil', 'India', 'Derma-Tested Reliability', 'Matte dry-touch sunscreens.', FALSE),
(111, 'Suganda', 'suganda', 'India', 'Gentle Mindful Actives', 'Fragrance-free sensitive skin serums.', FALSE),
(112, 'Earth Rhythm', 'earth-rhythm', 'India', 'Sustainable Clean Science', 'Phyto-ceramide barrier care.', FALSE),
(113, 'Dr. Sheth''s', 'dr-sheths', 'India', 'Formulated for Indian Skin', 'Ceramide and Vitamin C sun care.', FALSE),
(114, 'Conscious Chemist', 'conscious-chemist', 'India', 'Unapologetically Potent', 'Berry bright sunscreens and serums.', FALSE),
(115, 'Simple Kind to Skin', 'simple-kind-to-skin', 'UK', 'Pure Kindness, Zero Harshness', 'Soap-free sensitive cleansers.', FALSE),
(116, 'Brinton', 'brinton', 'India', 'Clinical Dermatology Trusted', 'Pharmacy UV Doux silicone sunscreens.', FALSE),
(117, 'Chemist at Play', 'chemist-at-play', 'India', 'Ceramides in Every Step', 'Ceramide-infused hydrating care.', FALSE),
(118, 'Ponds', 'ponds', 'Global', 'Timeless Radiance Since 1846', 'Super Light Gel hyaluronic care.', FALSE),
(119, 'Lakmé', 'lakme', 'India', 'Modern Indian Beauty Icon', '9to5 Vitamin C+ serums and care.', FALSE),
(120, 'Good Vibes', 'good-vibes', 'India', 'Accessible Botanical Rituals', 'Budget-friendly rosehip serums.', FALSE),
(121, 'CeraVe', 'cerave', 'USA', 'Developed With Dermatologists', 'Essential ceramide barrier creams.', TRUE),
(122, 'Cetaphil', 'cetaphil', 'Switzerland', 'Gentle Skin Science', 'Iconic gentle skin cleansers.', TRUE),
(123, 'Neutrogena', 'neutrogena', 'USA', 'Hydration Backed by Science', 'Hydro Boost water gel moisturizers.', FALSE),
(124, 'The Ordinary', 'the-ordinary', 'Canada', 'Clinical Formulations With Integrity', 'Single-active serums.', TRUE),
(125, 'Clinique', 'clinique', 'USA', 'Allergy Tested, 100% Fragrance Free', 'Moisture Surge 100H hydration.', FALSE),
(126, 'Kiehl''s', 'kiehls', 'USA', 'Apothecary Skincare Heritage', 'Ultra Facial Cream with squalane.', FALSE),
(127, 'La Roche-Posay', 'la-roche-posay', 'France', 'Thermal Spring Dermatology', 'Anthelios UV fluid sunscreens.', TRUE),
(128, 'Bioderma', 'bioderma', 'France', 'Ecobiology at the Service of Skin', 'Sensibio gentle cleansers.', FALSE),
(129, 'Paula''s Choice', 'paulas-choice', 'USA', 'Smart, Safe Beauty', '2% BHA liquid exfoliant toners.', FALSE),
(130, 'Aveeno', 'aveeno', 'USA', 'Prebiotic Oat Comfort', 'Calm + Restore oat gel care.', FALSE),
(131, 'Eucerin', 'eucerin', 'Germany', 'Life-Changing Dermatological Care', 'Anti-pigment dual serums.', FALSE),
(132, 'Olay', 'olay', 'USA', 'Ageless Niacinamide & Peptides', 'Regenerist peptide creams.', FALSE),
(133, 'Nivea', 'nivea', 'Germany', 'Trusted Moisture for Generations', 'Soft light moisturising creams.', FALSE),
(134, 'Garnier', 'garnier', 'France', 'Green Science for Every Day', 'Vitamin C brightening serums.', FALSE),
(135, 'L''Oréal Paris', 'loreal-paris', 'France', 'Because You''re Worth It', 'Revitalift hyaluronic serums.', FALSE),
(136, 'COSRX', 'cosrx', 'South Korea', 'Expecting Tomorrow', 'Snail 96 Mucin Power Essence.', TRUE),
(137, 'Beauty of Joseon', 'beauty-of-joseon', 'South Korea', 'Modern Hanbang Rituals', 'Relief Sun Rice + Probiotics.', TRUE),
(138, 'Laneige', 'laneige', 'South Korea', 'Water Science Luxury', 'Lip Sleeping Mask and hydration.', TRUE),
(139, 'Innisfree', 'innisfree', 'South Korea', 'Jeju Island Botanicals', 'Green Tea Seed Hyaluronic Serum.', FALSE),
(140, 'Anua', 'anua', 'South Korea', 'Keep Things Simple', 'Heartleaf 77% Soothing Toner.', FALSE),
(141, 'SKIN1004', 'skin1004', 'South Korea', 'Pure Madagascar Centella', 'Hyalu-Cica Water-Fit Sun Serum.', FALSE),
(142, 'Some By Mi', 'some-by-mi', 'South Korea', 'Clean Botanical Clarity', 'AHA BHA PHA Miracle Toner.', FALSE),
(143, 'Isntree', 'isntree', 'South Korea', 'Pure & Honest Ingredients', 'Hyaluronic Acid Watery Sun Gel.', FALSE),
(144, 'Round Lab', 'round-lab', 'South Korea', 'Inspired by Korean Nature', '1025 Dokdo Hydrating Toner.', FALSE),
(145, 'Torriden', 'torriden', 'South Korea', 'Your Skin Is Our Planet', 'DIVE-IN 5D Hyaluronic Serum.', FALSE),
(146, 'Dr. Jart+', 'dr-jart', 'South Korea', 'Derma Meets Art', 'Ceramidin Skin Barrier Cream.', FALSE),
(147, 'Etude', 'etude', 'South Korea', 'Gentle SoonJung Simplicity', 'SoonJung 2x Barrier Cream.', FALSE),
(148, 'Purito', 'purito', 'South Korea', 'Clean Earth, Calm Skin', 'Oat-In Calming Gel Cream.', FALSE),
(149, 'Klairs', 'klairs', 'South Korea', 'Simple, But Enough', 'Supple Preparation Unscented Toner.', FALSE),
(150, 'TIRTIR', 'tirtir', 'South Korea', 'Trust in Radiance', 'Milk Skin Rice & Niacinamide Toner.', FALSE)
ON DUPLICATE KEY UPDATE name = VALUES(name);
