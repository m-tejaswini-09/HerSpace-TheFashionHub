-- V2 Migration: Upgrade existing HerSpace V1 schema to full normalized Spring Boot schema
-- Run on existing V1 databases after backing up data.
USE herspace;

-- 1. Roles table
CREATE TABLE IF NOT EXISTS roles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO roles (name, description) VALUES
  ('CUSTOMER', 'Standard HerSpace shopper account'),
  ('ADMIN', 'Storefront administrator with catalog, order, and moderation access')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- 2. Link users.role_id -> roles.id
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS role_id BIGINT NULL AFTER phone;

UPDATE users u
JOIN roles r ON r.name = u.role
SET u.role_id = r.id
WHERE u.role_id IS NULL;

-- 3. Add area column to addresses
ALTER TABLE addresses
  ADD COLUMN IF NOT EXISTS area VARCHAR(150) NULL AFTER line2;

-- 4. Add subcategories JSON & brand official_url
ALTER TABLE categories
  ADD COLUMN IF NOT EXISTS subcategories JSON NULL AFTER hero_image_url;

ALTER TABLE brands
  ADD COLUMN IF NOT EXISTS official_url VARCHAR(500) NULL AFTER description;

-- 5. Add product metadata columns
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS option_definitions JSON NULL AFTER variants,
  ADD COLUMN IF NOT EXISTS finish VARCHAR(40) NULL AFTER option_definitions,
  ADD COLUMN IF NOT EXISTS spf_rating VARCHAR(40) NULL AFTER finish,
  ADD COLUMN IF NOT EXISTS size_chart_key VARCHAR(80) NULL AFTER spf_rating,
  ADD COLUMN IF NOT EXISTS image_status ENUM('VERIFIED', 'PLACEHOLDER') NOT NULL DEFAULT 'VERIFIED' AFTER size_chart_key;

-- 6. Product variants table
CREATE TABLE IF NOT EXISTS product_variants (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  variant_code VARCHAR(100) NOT NULL UNIQUE,
  product_id BIGINT NOT NULL,
  sku VARCHAR(100) NOT NULL UNIQUE,
  label VARCHAR(160) NOT NULL,
  options_json JSON NULL,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  original_price DECIMAL(10,2) NOT NULL CHECK (original_price >= price),
  stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  availability ENUM('IN_STOCK', 'OUT_OF_STOCK', 'DISCONTINUED') NOT NULL DEFAULT 'IN_STOCK',
  images_json JSON NULL,
  shade_code VARCHAR(40) NULL,
  shade_hex VARCHAR(20) NULL,
  finish VARCHAR(60) NULL,
  undertone VARCHAR(60) NULL,
  dimensions VARCHAR(120) NULL,
  weight VARCHAR(60) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_variants_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Cart item variant metadata
ALTER TABLE cart_items
  ADD COLUMN IF NOT EXISTS variant_id BIGINT NULL AFTER product_id,
  ADD COLUMN IF NOT EXISTS variant_code VARCHAR(100) NULL AFTER variant_id,
  ADD COLUMN IF NOT EXISTS variant_sku VARCHAR(100) NULL AFTER variant_code,
  ADD COLUMN IF NOT EXISTS variant_options_json JSON NULL AFTER variant_label,
  ADD COLUMN IF NOT EXISTS variant_image_url VARCHAR(500) NULL AFTER variant_options_json,
  ADD COLUMN IF NOT EXISTS variant_shade_hex VARCHAR(20) NULL AFTER variant_image_url;

-- 8. Orders GST, first-3-orders perk, tracking & expanded payment methods
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS gst_rate DECIMAL(5,2) NOT NULL DEFAULT 18.00 AFTER delivery_charge,
  ADD COLUMN IF NOT EXISTS gst_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00 AFTER gst_rate,
  ADD COLUMN IF NOT EXISTS is_first_three_orders BOOLEAN NOT NULL DEFAULT FALSE AFTER gst_amount,
  ADD COLUMN IF NOT EXISTS tracking_number VARCHAR(80) NULL AFTER payment_method;

ALTER TABLE orders
  MODIFY COLUMN payment_method ENUM('COD', 'UPI', 'GOOGLE_PAY', 'PHONEPE', 'PAYTM', 'CREDIT_CARD', 'DEBIT_CARD', 'NET_BANKING', 'RAZORPAY_SANDBOX', 'UPI_SANDBOX') NOT NULL;

ALTER TABLE coupons
  MODIFY COLUMN discount_type ENUM('PERCENTAGE', 'FIXED', 'BOGO', 'FREE_SHIPPING') NOT NULL;

-- 9. Wishlist items table (normalized from flat wishlist)
CREATE TABLE IF NOT EXISTS wishlist_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  wishlist_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  variant_id BIGINT NULL,
  variant_code VARCHAR(100) NULL,
  variant_sku VARCHAR(100) NULL,
  variant_label VARCHAR(160) NULL,
  variant_options_json JSON NULL,
  variant_image_url VARCHAR(500) NULL,
  variant_shade_hex VARCHAR(20) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_wishlist_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. Promo banners & newsletter subscribers
CREATE TABLE IF NOT EXISTS promo_banners (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  kicker VARCHAR(100) NOT NULL,
  title VARCHAR(220) NOT NULL,
  subtitle VARCHAR(400) NOT NULL,
  cta_label VARCHAR(80) NOT NULL,
  target_path VARCHAR(255) NOT NULL,
  coupon_code VARCHAR(40) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
