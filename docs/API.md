# HerSpace – REST API Reference (Spring Boot Backend)

Base URL: `http://localhost:8080/api` (or via Vite proxy `/api`)

Authentication: Pass `Authorization: Bearer <jwt>` for protected routes. Optional `X-Session-Key` tracks guest chatbot sessions.

---

## Health & Home
- `GET /api/health` — Backend status check (`UP`).
- `GET /api/home` — Banners, categories, trending, bestsellers, new arrivals, AI-recommended products, featured brands, beauty articles.

## Authentication (`/api/auth`)
- `POST /api/auth/register` — `{ fullName, email, password, phone? }` → `{ token, user }` (BCrypt 12 rounds; creates profile, cart, wishlist).
- `POST /api/auth/login` — `{ email, password }` → `{ token, user }`.
- `GET /api/auth/me` *(Auth)* — Current user details.
- `POST /api/auth/forgot-password` — `{ email }` → generates SHA-256 hashed 30-min reset token.
- `POST /api/auth/reset-password` — `{ token, newPassword }` → updates password.
- `POST /api/auth/logout` — `{ ok: true }`.

## Profile & Delivery Addresses
- `GET /api/profile` *(Auth)* — User, beauty/style preferences, saved addresses.
- `PUT /api/profile` *(Auth)* — Update `fullName`, `phone`.
- `PUT /api/profile/preferences` *(Auth)* — Update skin/hair/fashion preferences and budget.
- `GET /api/addresses` *(Auth)* — List saved addresses (default first).
- `POST /api/addresses` *(Auth)* — Create address (`Home` / `Work` / `Other`, `area`, `postalCode`, etc.).
- `PUT /api/addresses/{id}` *(Auth)* — Update address (ownership verified).
- `PATCH /api/addresses/{id}/default` *(Auth)* — Set default address.
- `DELETE /api/addresses/{id}` *(Auth)* — Delete address (auto-promotes next if default removed).

## Location & PIN Serviceability
- `GET /api/location/reverse?lat={lat}&lon={lon}` — Reverse geocode via OpenStreetMap Nominatim.
- `GET /api/location/search?q={query}` — Search Indian cities, areas, localities, PIN codes.
- `GET /api/location/serviceability?pincode={6digits}` — Live India Post PIN verification and estimated delivery dates.

## Catalog, Search & Reviews
- `GET /api/categories` — All 10 categories with subcategories and product counts.
- `GET /api/categories/{idOrSlug}` — Category metadata + products.
- `GET /api/brands` — Featured and partner brands with product counts.
- `GET /api/products` — Query params: `q`, `category`, `brand`, `subcategory`, `minPrice`, `maxPrice`, `minRating`, `trending`, `bestseller`, `newArrival`, `inStockOnly`, `sort` (`price_asc`, `price_desc`, `rating`, `discount`, `newest`, `popular`).
- `GET /api/products/search?q={q}` — Keyword search.
- `GET /api/products/category/{categoryId}` — Products by category ID or slug.
- `GET /api/products/{idOrSlug}` — Enriched product, variants, images, approved reviews, similar & paired products.
- `POST /api/products/{productId}/reviews` *(Auth)* — Submit review (auto-verifies purchase, recalculates rating).
- `GET /api/recommendations` — Curated AI-recommended products.
- `GET /api/offers` — Active coupons and promotions.

## Cart & Wishlist *(Auth)*
- `GET /api/cart` — Items, subtotal, coupon discount, membership discount, **GST (18%)**, **delivery charge (₹30, free > ₹200)**, **first 3 orders free delivery & zero GST**, final total.
- `POST /api/cart/items` — `{ productId, quantity, variantId?, variantCode?, variantLabel?, variantOptions?, variantImageUrl?, variantShadeHex? }`.
- `PUT /api/cart/items/{id}` — `{ quantity }` (`0` removes item).
- `DELETE /api/cart/items/{id}` — Remove cart item.
- `POST /api/cart/coupon` — `{ couponCode }` (apply or clear).
- `DELETE /api/cart/coupon` — Remove applied coupon.
- `GET /api/wishlist` — Saved products with selected variant details.
- `POST /api/wishlist/{productId}` — Save product + optional variant snapshot.
- `DELETE /api/wishlist/{productId}` — Remove saved product.

## Orders & Payments *(Auth)*
- `GET /api/orders` — Order history for authenticated user.
- `POST /api/orders` — Atomic order placement from cart, stock validation & decrement, membership spend ledger, payment initialization.
- `GET /api/orders/{id}` — Single order detail (owner or `ROLE_ADMIN`).
- `POST /api/orders/{id}/verify-sandbox-payment` — Verify Razorpay payment via HMAC-SHA256 (`MessageDigest.isEqual`) when `PAYMENT_GATEWAY_SECRET` is configured.
- `POST /api/orders/{id}/return` — Cancel/return order, restock inventory/variants, reverse membership spend.

## Membership, Community & Newsletter
- `GET /api/membership` — Public list of `ROSE` / `GOLD` / `PLATINUM` tiers.
- `GET /api/membership/progress` *(Auth)* — Current tier, eligible spend, remaining to next tier, transaction ledger.
- `GET /api/membership/rewards` *(Auth)* — Tier perks and active offers.
- `GET /api/community` — Approved community posts.
- `POST /api/community/posts` *(Auth)* — Publish post.
- `POST /api/community/posts/{id}/like` *(Auth)* — Like post.
- `POST /api/newsletter` — Subscribe email.

## AI Beauty Assistant (Gemini — Server-Side Only)
- `GET /api/chatbot/history` — Conversation history (MySQL-backed).
- `POST /api/chatbot/message` — `{ message }` → calls `gemini-2.5-flash` via `x-goog-api-key` header with live catalog context and persists messages.
- `DELETE /api/chatbot/history` — Clears conversation history.

## Admin *(ROLE_ADMIN Required)*
- `GET /api/admin/analytics` — Sales, orders, customers, low stock, orders-by-status, recent orders.
- `POST /api/admin/products` — Create product + initial inventory + primary image.
- `PUT /api/admin/products/{id}` — Update product.
- `PATCH /api/admin/products/{id}/inventory` — Update stock quantity & low-stock threshold.
- `DELETE /api/admin/products/{id}` — Soft-delete (`isActive = false`).
- `GET /api/admin/orders` — List all orders.
- `PATCH /api/admin/orders/{id}/status` — Update status & tracking number.
- `GET /api/admin/users` — List all users with spend & membership tier.
- `GET /api/admin/coupons`, `POST /api/admin/coupons`, `PUT /api/admin/coupons/{id}` — Coupon management.
- `GET /api/admin/memberships`, `PUT /api/admin/memberships/{tier}` — Membership tier rules.
- `GET /api/admin/moderation`, `PATCH /api/admin/reviews/{id}`, `PATCH /api/admin/community/{id}` — Content moderation.
