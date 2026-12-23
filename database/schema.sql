-- HerSpace – The Fashion Hub | Complete Normalized MySQL 8.0 Schema
-- Covers: roles, users, user_profiles, addresses, categories, brands, products,
-- product_variants, product_images, inventory, product_reviews, cart, cart_items,
-- wishlist, wishlist_items, coupons, orders, order_items, payments, memberships,
-- membership_transactions, chatbot_conversations, chatbot_messages,
-- beauty_articles, community_posts, promo_banners, newsletter_subscribers.

CREATE DATABASE IF NOT EXISTS herspace
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE herspace;

-- 1. roles
CREATE TABLE IF NOT EXISTS roles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. users
CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NULL,
  role_id BIGINT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  reset_token_hash VARCHAR(255) NULL,
  reset_token_expires_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id),
  INDEX idx_users_role (role),
  INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- 3. user_profiles (personalized beauty & style profile)
CREATE TABLE IF NOT EXISTS user_profiles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  skin_type VARCHAR(60) NULL,
  skin_concerns JSON NULL,
  hair_type VARCHAR(60) NULL,
  hair_concerns JSON NULL,
  preferred_makeup_styles JSON NULL,
  favourite_brands JSON NULL,
  product_preferences JSON NULL,
  shopping_budget DECIMAL(10,2) NULL CHECK (shopping_budget IS NULL OR shopping_budget >= 0),
  preferred_colours JSON NULL,
  fashion_preferences JSON NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. addresses (supports Home / Work / Other + area / locality)
CREATE TABLE IF NOT EXISTS addresses (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  label VARCHAR(60) NOT NULL DEFAULT 'Home',
  recipient_name VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  line1 VARCHAR(255) NOT NULL,
  line2 VARCHAR(255) NULL,
  area VARCHAR(150) NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postal_code VARCHAR(15) NOT NULL,
  country VARCHAR(80) NOT NULL DEFAULT 'India',
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_addresses_user (user_id),
  INDEX idx_addresses_pin (postal_code)
) ENGINE=InnoDB;

-- 5. categories (supports hierarchical subcategories via parent_id + subcategories JSON)
CREATE TABLE IF NOT EXISTS categories (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  parent_id BIGINT NULL,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(140) NOT NULL UNIQUE,
  description VARCHAR(500) NULL,
  hero_image_url VARCHAR(500) NULL,
  subcategories JSON NULL,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_categories_parent FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL,
  INDEX idx_categories_parent (parent_id)
) ENGINE=InnoDB;

-- 6. brands
CREATE TABLE IF NOT EXISTS brands (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  slug VARCHAR(140) NOT NULL UNIQUE,
  origin VARCHAR(80) NULL,
  tagline VARCHAR(255) NULL,
  description TEXT NULL,
  official_url VARCHAR(500) NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 7. products
CREATE TABLE IF NOT EXISTS products (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  brand_id BIGINT NOT NULL,
  category_id BIGINT NOT NULL,
  subcategory VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  original_price DECIMAL(10,2) NOT NULL CHECK (original_price >= price),
  description TEXT NOT NULL,
  ingredients TEXT NULL,
  benefits JSON NULL,
  how_to_use TEXT NULL,
  variants JSON NULL,
  option_definitions JSON NULL,
  finish VARCHAR(40) NULL,
  spf_rating VARCHAR(40) NULL,
  size_chart_key VARCHAR(80) NULL,
  image_status ENUM('VERIFIED', 'PLACEHOLDER') NOT NULL DEFAULT 'VERIFIED',
  skin_types JSON NULL,
  hair_types JSON NULL,
  occasions JSON NULL,
  tags JSON NULL,
  rating_avg DECIMAL(3,2) NOT NULL DEFAULT 0.00 CHECK (rating_avg BETWEEN 0 AND 5),
  review_count INT NOT NULL DEFAULT 0,
  is_trending BOOLEAN NOT NULL DEFAULT FALSE,
  is_bestseller BOOLEAN NOT NULL DEFAULT FALSE,
  is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE,
  is_ai_recommended BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_brand FOREIGN KEY (brand_id) REFERENCES brands(id),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_products_category (category_id),
  INDEX idx_products_brand (brand_id),
  INDEX idx_products_subcategory (subcategory),
  INDEX idx_products_price (price),
  FULLTEXT INDEX ftx_products_search (name, description, subcategory)
) ENGINE=InnoDB;

-- 8. product_variants (foundation/lipstick shades, clothing/footwear/jewellery sizes)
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
  CONSTRAINT fk_product_variants_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_variants_product (product_id),
  INDEX idx_variants_availability (availability)
) ENGINE=InnoDB;

-- 9. product_images
CREATE TABLE IF NOT EXISTS product_images (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  alt_text VARCHAR(255) NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_images_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_product_images_product (product_id)
) ENGINE=InnoDB;

-- 10. inventory (product-level inventory tracking & low-stock alerts)
CREATE TABLE IF NOT EXISTS inventory (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT NOT NULL UNIQUE,
  stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  low_stock_threshold INT NOT NULL DEFAULT 10 CHECK (low_stock_threshold >= 0),
  reserved_quantity INT NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_inventory_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 11. product_reviews
CREATE TABLE IF NOT EXISTS product_reviews (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT NOT NULL,
  user_id BIGINT NULL,
  reviewer_name VARCHAR(120) NOT NULL,
  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title VARCHAR(180) NOT NULL,
  comment TEXT NOT NULL,
  is_verified_purchase BOOLEAN NOT NULL DEFAULT FALSE,
  status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'APPROVED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reviews_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_reviews_product_status (product_id, status)
) ENGINE=InnoDB;

-- 12. cart
CREATE TABLE IF NOT EXISTS cart (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  coupon_code VARCHAR(40) NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 13. cart_items (supports product variants)
CREATE TABLE IF NOT EXISTS cart_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  cart_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  variant_id BIGINT NULL,
  variant_code VARCHAR(100) NULL,
  variant_sku VARCHAR(100) NULL,
  variant_label VARCHAR(160) NOT NULL DEFAULT 'Standard',
  variant_options_json JSON NULL,
  variant_image_url VARCHAR(500) NULL,
  variant_shade_hex VARCHAR(20) NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cart_items_cart FOREIGN KEY (cart_id) REFERENCES cart(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_items_variant FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE SET NULL,
  UNIQUE KEY uq_cart_product_variant (cart_id, product_id, variant_label)
) ENGINE=InnoDB;

-- 14. wishlist (one wishlist container per user)
CREATE TABLE IF NOT EXISTS wishlist (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_wishlist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 15. wishlist_items (normalized saved products with selected shade/size/variant)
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
  CONSTRAINT fk_wishlist_items_wishlist FOREIGN KEY (wishlist_id) REFERENCES wishlist(id) ON DELETE CASCADE,
  CONSTRAINT fk_wishlist_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_wishlist_items_variant FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE SET NULL,
  UNIQUE KEY uq_wishlist_product (wishlist_id, product_id)
) ENGINE=InnoDB;

-- 16. coupons
CREATE TABLE IF NOT EXISTS coupons (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE,
  title VARCHAR(160) NOT NULL,
  description VARCHAR(400) NULL,
  discount_type ENUM('PERCENTAGE', 'FIXED', 'BOGO', 'FREE_SHIPPING') NOT NULL,
  discount_value DECIMAL(10,2) NOT NULL CHECK (discount_value >= 0),
  min_order_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  max_discount_amount DECIMAL(10,2) NULL,
  min_tier ENUM('ROSE', 'GOLD', 'PLATINUM') NULL,
  applicable_category_slugs JSON NULL,
  applicable_subcategories JSON NULL,
  first_order_only BOOLEAN NOT NULL DEFAULT FALSE,
  valid_from DATE NOT NULL,
  valid_until DATE NOT NULL,
  usage_limit INT NULL,
  used_count INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 17. orders (GST 18%, ₹30 delivery free > ₹200, first-3-orders free delivery & zero GST)
CREATE TABLE IF NOT EXISTS orders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(40) NOT NULL UNIQUE,
  user_id BIGINT NOT NULL,
  shipping_address_json JSON NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL CHECK (subtotal >= 0),
  coupon_code VARCHAR(40) NULL,
  coupon_discount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  membership_discount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  delivery_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  gst_rate DECIMAL(5,2) NOT NULL DEFAULT 18.00,
  gst_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  is_first_three_orders BOOLEAN NOT NULL DEFAULT FALSE,
  total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0),
  order_status ENUM('PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED') NOT NULL DEFAULT 'PLACED',
  payment_status ENUM('PENDING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED', 'COD_PENDING') NOT NULL DEFAULT 'PENDING',
  payment_method ENUM('COD', 'UPI', 'GOOGLE_PAY', 'PHONEPE', 'PAYTM', 'CREDIT_CARD', 'DEBIT_CARD', 'NET_BANKING', 'RAZORPAY_SANDBOX', 'UPI_SANDBOX') NOT NULL,
  tracking_number VARCHAR(80) NULL,
  free_gift_note VARCHAR(255) NULL,
  return_reason VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_status (order_status)
) ENGINE=InnoDB;

-- 18. order_items
CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  variant_id BIGINT NULL,
  variant_code VARCHAR(100) NULL,
  variant_sku VARCHAR(100) NULL,
  product_name VARCHAR(200) NOT NULL,
  brand_name VARCHAR(120) NOT NULL,
  image_url VARCHAR(500) NULL,
  variant_label VARCHAR(160) NULL,
  variant_options_json JSON NULL,
  variant_shade_hex VARCHAR(20) NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  line_total DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_order_items_variant FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 19. payments (never stores card numbers, CVVs or UPI PINs)
CREATE TABLE IF NOT EXISTS payments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT NOT NULL,
  provider VARCHAR(60) NOT NULL DEFAULT 'RAZORPAY',
  provider_order_id VARCHAR(120) NULL,
  provider_payment_id VARCHAR(120) NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  status ENUM('CREATED', 'VERIFIED', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'CREATED',
  signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX idx_payments_order (order_id)
) ENGINE=InnoDB;

-- 20. memberships
CREATE TABLE IF NOT EXISTS memberships (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  tier ENUM('ROSE', 'GOLD', 'PLATINUM') NOT NULL UNIQUE,
  display_name VARCHAR(60) NOT NULL,
  min_spend DECIMAL(10,2) NOT NULL CHECK (min_spend >= 0),
  discount_percent DECIMAL(5,2) NOT NULL CHECK (discount_percent BETWEEN 0 AND 100),
  benefits JSON NOT NULL,
  sample_perks VARCHAR(255) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 21. membership_transactions
CREATE TABLE IF NOT EXISTS membership_transactions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  order_id BIGINT NULL,
  transaction_type ENUM('ORDER_SPEND', 'REFUND_REVERSAL', 'REWARD_REDEEMED', 'TIER_UPGRADE', 'POINTS_EARNED', 'REVIEW_REWARD') NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  description VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_membership_tx_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_membership_tx_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
  INDEX idx_membership_tx_user (user_id)
) ENGINE=InnoDB;

-- 22. chatbot_conversations
CREATE TABLE IF NOT EXISTS chatbot_conversations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  session_key VARCHAR(120) NOT NULL,
  user_id BIGINT NULL,
  title VARCHAR(180) NOT NULL DEFAULT 'Beauty Consultation',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_chatbot_conv_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_chatbot_conv_session (session_key)
) ENGINE=InnoDB;

-- 23. chatbot_messages
CREATE TABLE IF NOT EXISTS chatbot_messages (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  conversation_id BIGINT NOT NULL,
  role ENUM('user', 'assistant') NOT NULL,
  content TEXT NOT NULL,
  recommended_product_ids JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_chatbot_msg_conv FOREIGN KEY (conversation_id) REFERENCES chatbot_conversations(id) ON DELETE CASCADE,
  INDEX idx_chatbot_msg_conv (conversation_id)
) ENGINE=InnoDB;

-- 24. beauty_articles
CREATE TABLE IF NOT EXISTS beauty_articles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(180) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL,
  title VARCHAR(220) NOT NULL,
  excerpt VARCHAR(400) NOT NULL,
  body TEXT NOT NULL,
  author_name VARCHAR(120) NOT NULL,
  read_time_minutes INT NOT NULL DEFAULT 4,
  cover_image_url VARCHAR(500) NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 25. community_posts
CREATE TABLE IF NOT EXISTS community_posts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NULL,
  author_name VARCHAR(120) NOT NULL,
  category VARCHAR(80) NOT NULL,
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  likes_count INT NOT NULL DEFAULT 0,
  status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'APPROVED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_community_posts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_community_status (status)
) ENGINE=InnoDB;

-- 26. promo_banners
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

-- 27. newsletter_subscribers
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
