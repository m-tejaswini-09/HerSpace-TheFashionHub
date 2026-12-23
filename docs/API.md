# HerSpace REST API Reference

Base URL: `/api` (Express runtime preview) or `http://localhost:8080/api` (Spring Boot backend)

## Authentication
- `POST /api/auth/register` — Register customer account (BCrypt/scrypt hashed password).
- `POST /api/auth/login` — Authenticate and receive signed Bearer token.
- `POST /api/auth/logout` — Clear session.
- `POST /api/auth/forgot-password` — Generate single-use password reset token.
- `POST /api/auth/reset-password` — Update password using valid reset token.
- `GET /api/auth/me` — Fetch signed-in user profile.

## Catalog & Recommendations
- `GET /api/home` — Homepage banners, categories, trending, bestsellers, new arrivals, articles, reviews.
- `GET /api/categories` / `GET /api/categories/{id}`
- `GET /api/brands`
- `GET /api/products` — Supports `category`, `subcategory`, `brand`, `q`, `minPrice`, `maxPrice`, `minRating`, `inStockOnly`, `filter`, `sort`.
- `GET /api/products/search?q=...`
- `GET /api/products/category/{categoryId}`
- `GET /api/products/{id}` — Full product details, reviews, similar items, frequently paired items.
- `POST /api/products/{id}/reviews` — Authenticated review creation.
- `GET /api/recommendations` — Profile- and budget-aware explainable recommendations.
- `GET /api/offers` — Active coupons, promo banners, seasonal markdowns.

## Cart, Wishlist & Orders
- `GET /api/cart` / `POST /api/cart/items` / `PUT /api/cart/items/{id}` / `DELETE /api/cart/items/{id}`
- `POST /api/cart/coupon` — Backend-validated coupon evaluation.
- `GET /api/wishlist` / `POST /api/wishlist` / `DELETE /api/wishlist/{productId}`
- `POST /api/orders` / `GET /api/orders` / `GET /api/orders/{id}`
- `POST /api/orders/{id}/verify-sandbox-payment` — Sandbox payment signature verification.
- `POST /api/orders/{id}/return` — Cancel or request return with stock & membership spend reversal.

## Membership & Rewards
- `GET /api/membership` — Public tiers + current user status if signed in.
- `GET /api/membership/progress` — Eligible cumulative spend and progress to next tier.
- `GET /api/membership/rewards` — Eligible coupons and sample perks.

## HerSpace AI Assistant
- `GET /api/chatbot/history`
- `POST /api/chatbot/message` — Retrieves matching HerSpace catalog products before calling server-side Gemini API.
- `DELETE /api/chatbot/history`

## Community & Newsletter
- `GET /api/community` — Articles & approved member tips with search/category filtering.
- `POST /api/community/posts` — Submit a community beauty tip.
- `POST /api/community/posts/{id}/like`
- `POST /api/newsletter`

## Admin Console (`ROLE_ADMIN` required)
- `GET /api/admin/analytics`
- `GET / POST / PUT /api/admin/products`
- `GET /api/admin/orders` & `PUT /api/admin/orders/{id}/status`
- `GET /api/admin/users`
- `GET / POST / PUT /api/admin/coupons`
- `GET / PUT /api/admin/memberships`
- `GET /api/admin/moderation`, `PUT /api/admin/reviews/{id}`, `PUT /api/admin/community/{id}`
