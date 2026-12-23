# HerSpace – GitHub Pages & Java Spring Boot Production Deployment Guide

This guide connects your **GitHub Pages frontend** (`https://m-tejaswini-09.github.io/HerSpace-TheFashionHub/`) to a separately hosted **Java 21 + Spring Boot 3.5 + MySQL 8.0** backend.

> **Why GitHub Pages alone cannot run the full backend:** GitHub Pages only serves static HTML, CSS, JavaScript, and images. It cannot run Java Spring Boot, MySQL 8.0, or keep server-side secrets (`DB_PASSWORD`, `JWT_SECRET`, `GEMINI_API_KEY`, `PAYMENT_GATEWAY_SECRET`).

---

## 1. Root Causes Fixed for GitHub Pages

1. **`.github/workflows/static.yml`** previously uploaded the raw repository (`path: '.'`) without building Vite, so browsers received raw `/src/main.tsx`. It now installs dependencies, runs `tsc --noEmit`, builds with `VITE_BASE_PATH=/HerSpace-TheFashionHub/`, copies `dist/404.html` + `dist/.nojekyll`, and uploads **only `./dist`**.
2. **`vite.config.ts`** now configures `base: '/HerSpace-TheFashionHub/'` for GitHub Pages builds (`GITHUB_ACTIONS=true` or `VITE_BASE_PATH`) while keeping `/` for local dev and root previews.
3. **Asset paths** (`/assets/...` and `/src/assets/...`) now resolve through `src/utils/assetUrl.ts` using `import.meta.env.BASE_URL`, fixing broken category tiles, promotional banners, product photos, article covers, try-on previews, and the PDF catalogue link on GitHub Pages.
4. **Routing & Refresh 404s**: `src/context/StoreContext.tsx` now preserves `/HerSpace-TheFashionHub/` during `pushState` navigation, and `public/404.html` + `index.html` safely restore deep links on refresh.
5. **Production CORS**: `CorsConfig.java` and `application.properties` explicitly allow `https://m-tejaswini-09.github.io` (exact origin, no wildcard `*` with credentials).
6. **Backend API Base URL**: `src/services/api.ts` reads `VITE_API_BASE_URL` and automatically appends `/api` if omitted.

---

## 2. Host MySQL 8.0 (All 27 Tables Preserved)

Provision a managed MySQL 8.0 database (for example **Aiven for MySQL**, **Railway MySQL**, or **DigitalOcean Managed MySQL**).

Load your existing schema and seed data once:

```bash
mysql -h <MYSQL_HOST> -P <MYSQL_PORT> -u <MYSQL_USER> -p < database/schema.sql
mysql -h <MYSQL_HOST> -P <MYSQL_PORT> -u <MYSQL_USER> -p herspace < database/seed-data.sql
```

Build your cloud JDBC URL with TLS enabled:

```text
jdbc:mysql://<MYSQL_HOST>:<MYSQL_PORT>/herspace?sslMode=REQUIRED&serverTimezone=UTC&characterEncoding=UTF-8
```

---

## 3. Deploy Java Spring Boot Backend (Docker)

### Option A: Render (using included `render.yaml`)
1. Go to Render Dashboard → **New** → **Blueprint** → select `m-tejaswini-09/HerSpace-TheFashionHub`.
2. Render reads `render.yaml` and builds `backend/Dockerfile` automatically (`SPRING_PROFILES_ACTIVE=prod`).
3. Enter these environment variables in the Render Dashboard (**never** commit them to GitHub):
   - `DB_URL` — your cloud MySQL 8.0 JDBC URL
   - `DB_USERNAME` — database user
   - `DB_PASSWORD` — database password
   - `GEMINI_API_KEY` — your Google Gemini API key
   - `PAYMENT_GATEWAY_KEY` / `PAYMENT_GATEWAY_SECRET` — Razorpay credentials (optional in sandbox)
   - `APP_URL` — `https://m-tejaswini-09.github.io` (already set in `render.yaml`)
   - `JWT_SECRET` — auto-generated 256-bit secret by Render
4. Verify your deployed backend:
   ```bash
   curl https://<your-backend-host>/api/health
   ```
   Expected: `{"status":"UP","service":"herspace-backend",...}`

### Option B: Railway / Fly.io
Deploy the `backend/` folder using `backend/Dockerfile` and set the same environment variables above (plus a strong random `JWT_SECRET` of at least 32 characters).

---

## 4. Connect GitHub Pages Frontend to Your Backend

1. In GitHub: open **Settings** → **Secrets and variables** → **Actions** → **Variables** tab.
2. Add a **Repository Variable** (NOT a secret — this URL is public in the browser bundle):
   - Name: `VITE_API_BASE_URL`
   - Value: `https://<your-backend-host>/api`
3. In GitHub: open **Settings** → **Pages** → set **Source** to **GitHub Actions**.
4. Push to `main` (or trigger **Actions** → **Deploy HerSpace Frontend to GitHub Pages** → **Run workflow**).

---

## 5. Exact Git Commands to Publish Changes

```bash
git status
git add .
git commit -m "Fix GitHub Pages Vite build, subpath assets, SPA routing, and Spring Boot prod config"
git push origin main
```

---

## 6. Feature Status Before vs. After Backend Hosting

| Area | Works on GitHub Pages alone | Requires hosted Spring Boot + MySQL |
| --- | --- | --- |
| Homepage layout, hero banners, category tiles, glossy luxury UI, animations | Yes | — |
| Guest cart & wishlist UI (`localStorage` persistence) | Yes (local only) | Syncs across devices/accounts via MySQL |
| Product catalog, search, filters, sorting, product variants, details | — | Yes (`/api/products`, `/api/categories`, `/api/brands`) |
| Auth (register, login, JWT sessions, password reset), profiles, addresses | — | Yes (`/api/auth/**`, `/api/profile/**`, `/api/addresses/**`) |
| Live location detection & PIN serviceability | — | Yes (`/api/location/**`) |
| Checkout, orders, returns, GST/first-3-orders server validation, memberships | — | Yes (`/api/cart/**`, `/api/orders/**`, `/api/membership/**`) |
| Community posts, newsletter, reviews | — | Yes (`/api/community/**`, `/api/newsletter`) |
| Gemini beauty assistant | — | Yes (`/api/chatbot/**` — keeps `GEMINI_API_KEY` server-side) |
| Admin dashboard & controls (`ROLE_ADMIN`) | — | Yes (`/api/admin/**`) |
