# HerSpace – Java Full Stack Migration Guide

This guide documents the complete migration of **HerSpace – The Fashion Hub** to a **Java 21 + Spring Boot 3.5 + MySQL 8.0 + React/TypeScript/Vite** architecture while preserving the existing frontend storefront (`src/`) completely intact.

> **Important Cloud Preview Note:** The AI Studio preview container only provides Node.js (`v22.x`). `java`, `javac`, `mvn`, `mysql`, and `docker` are not installed in this cloud container. To keep the live port 3000 preview running in AI Studio, `server.ts` and `server/` remain in the workspace here. When running locally on your machine, use the Spring Boot backend in `/backend` and follow Step 4 below to remove the legacy Express files.

---

## 1. Architecture Overview

- **Frontend (`/src`)**: React + TypeScript + Tailwind CSS + Vite (unchanged design, colors, animations, icons, product images, and responsive layout).
  - `src/services/api.ts` now supports `VITE_API_BASE_URL` (defaults to `/api`).
  - `vite.config.ts` proxies `/api` requests to `http://localhost:8080` (configurable via `VITE_BACKEND_URL`).
- **Backend (`/backend`)**: Java 21 LTS, Spring Boot 3.5.0, Spring MVC, Spring Data JPA, Hibernate 6 (`MySQLDialect`), Spring Security (stateless JWT + BCrypt 12 + RBAC), Maven.
  - `config/`: `CorsConfig`, `JsonUtils`, `SecurityContextUtils`
  - `security/`: `SecurityConfig`, `JwtTokenProvider`, `JwtAuthenticationFilter`
  - `exception/`: `GlobalExceptionHandler`, `ResourceNotFoundException`, `UnauthorizedException`, `ConflictException`
  - `entity/`: All 27 normalized MySQL entities matching `/database/schema.sql`
  - `repository/`: All 27 Spring Data JPA repositories
  - `dto/`: `AuthDtos`, `CatalogDtos`, `CartDtos`, `OrderDtos`, `ProfileDtos`, `AdminDtos`
  - `mapper/`: `ProductMapper` (returns enriched product payloads matching `src/types.ts`)
  - `service/`: `AuthService`, `UserService`, `CatalogService`, `CouponService`, `ReviewService`, `CartService`, `WishlistService`, `PaymentService`, `OrderService`, `LocationService`, `CommunityService`, `ChatbotService`, `AdminService`, `MembershipCalculationService`
  - `integration/`: `GeminiClient` (uses `x-goog-api-key` header and `gemini-2.5-flash`)
  - `controller/`: `HealthController`, `AuthController`, `HomeController`, `CategoryController`, `BrandController`, `ProductController`, `UserProfileController`, `AddressController`, `CartController`, `WishlistController`, `OrderController`, `MembershipController`, `OfferController`, `LocationController`, `CommunityController`, `ChatbotController`, `RecommendationController`, `AdminController`
- **Database (`/database`)**: MySQL 8.0 normalized schema with 27 tables:
  - `schema.sql` — Complete DDL for all 27 tables
  - `migrations/V2__full_ecommerce_normalization.sql` — Incremental upgrade script
  - `seed-data.sql` — Roles, membership tiers, 10 categories, featured brands, coupons, 10 products, 15 variants, inventory, promo banners, beauty articles

### Extended Frontend Modules Note
Extended discovery modules in `src/` that call `/discovery/*`, `/wardrobe/*`, `/tryon/*`, `/freebies/*`, or `/hub/*` are not backed by separate tables in the core 27-table MySQL schema; they gracefully stay isolated in the frontend or preview server until you add dedicated tables/controllers if desired.

---

## 2. Environment Variables (`.env`)

Never commit secrets or place server secrets in `VITE_*` variables. Set these in your shell or local `.env`:

```bash
DB_URL=jdbc:mysql://localhost:3306/herspace?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&characterEncoding=UTF-8
DB_USERNAME=herspace_user
DB_PASSWORD=your_strong_mysql_password

JWT_SECRET=replace_with_a_random_string_at_least_32_characters_long
JWT_EXPIRATION_MS=604800000

APP_URL=http://localhost:5173
GEMINI_API_KEY=your_server_side_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash

PAYMENT_GATEWAY_KEY=your_razorpay_key_id
PAYMENT_GATEWAY_SECRET=your_razorpay_key_secret
```

Optional frontend `.env.local` (if you don't use the Vite `/api` proxy):
```bash
VITE_API_BASE_URL=http://localhost:8080/api
```

---

## 3. Running Locally (MySQL + Spring Boot + Vite)

### A. Start MySQL 8.0 & Load Schema
Option 1 — Docker Compose:
```bash
docker compose up -d mysql
```
Option 2 — Local MySQL:
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p herspace < database/seed-data.sql
```

### B. Build & Run Spring Boot Backend
```bash
cd backend
mvn clean test
mvn spring-boot:run
```
Verify backend health:
```bash
curl http://localhost:8080/api/health
```

### C. Run React Frontend (Proxied to Spring Boot)
In the project root:
```bash
npm install
npx vite --port 5173
```
All `/api/*` requests from the React app will automatically proxy to `http://localhost:8080/api/*`.

---

## 4. Removing Legacy Node.js / Express Backend Locally

After cloning this repository locally and verifying Spring Boot is running on port 8080, completely remove the Node/Express backend:

```bash
rm -rf server.ts server/
npm uninstall express @types/express tsx
```

Then update the `"dev"` script in your local `package.json`:
```json
"dev": "vite --port 5173",
"build": "vite build",
"preview": "vite preview --port 4173"
```

*(Keep `vite`, `react`, `typescript`, `tailwindcss`, and `lucide-react` untouched so the frontend builds identically.)*

---

## 5. Key Business & Security Guarantees

- **Pricing Rules**: 18% GST on taxable amount after discounts; ₹30 standard delivery (free above ₹200); first 3 non-cancelled orders automatically receive **Free Delivery AND Zero GST**.
- **Password & Auth Security**: BCrypt (cost 12), stateless JWT Bearer auth, strict `ROLE_ADMIN` RBAC on `/api/admin/**`, ownership verification on profile, addresses, cart, wishlist, and orders.
- **Payment Integrity**: Constant-time HMAC-SHA256 Razorpay signature verification (`MessageDigest.isEqual`); card numbers, CVVs, and UPI PINs are never persisted.
- **Server-Side AI**: `GEMINI_API_KEY` stays strictly in Spring Boot (`GeminiClient`), passed via the `x-goog-api-key` HTTP header.
- **No Raw Errors**: `GlobalExceptionHandler` returns structured JSON errors without exposing stack traces or SQL details.
