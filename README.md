# HerSpace

**Her Beauty. Her Style. Her Space.**

HerSpace is an AI-powered women's beauty and lifestyle e-commerce platform uniting skincare, makeup, haircare, fashion, accessories, personal care, loyalty rewards, community inspiration, and a Gemini-powered beauty consultant.

## Repository Structure

```text
HerSpace/
├── src/                  # Active live storefront preview (React + Vite + Tailwind + TypeScript)
├── server.ts             # Active live API runtime (Express + server-side Gemini Interactions API)
├── frontend/             # Standalone React + Vite + Axios client configured for Spring Boot
├── backend/              # Standalone Java 25 + Spring Boot 3.5 + Maven + Spring Security + JPA project
├── database/             # MySQL 8.0 schema.sql (22 tables), seed-data.sql, and migrations/
├── docs/                 # REST API documentation
├── docker-compose.yml    # Local MySQL 8 bootstrap
├── .env.example          # Root environment template (placeholders only)
└── README.md
```

> **Runtime Note:** The live preview environment runs the React storefront (`src/`) backed by the Express REST API (`server.ts`) with persistent JSON storage (`data/runtime-db.json`) and live server-side Gemini AI via `@google/genai`. The `database/` (MySQL 8), `backend/` (Java 25 / Spring Boot / Maven), and `frontend/` (Axios + React Router DOM) folders provide the complete standalone three-tier source deliverables for local or cloud deployment.

## Core Features

- **Editorial Storefront:** Curated hero campaign, category navigation (Skincare, Makeup, Haircare, Fashion & Accessories, Personal Care), bestseller/trending/new-arrival shelves, featured houses, verified customer reviews, and newsletter signup.
- **Catalog, Search & PDP:** Multi-facet filtering (category, product type, brand, price, rating, stock), sorting, variant selector, ingredients, usage instructions, reviews, similar items, and frequently paired items.
- **HerSpace AI Beauty Companion:** Floating assistant grounded in live database products with budget routines, shade/ingredient guidance, chat history, clear conversation, and strict medical-advice guardrails.
- **Membership & Rewards:** Rose (free), Gold (₹5,000 eligible spend, 5% off), and Platinum (₹10,000 eligible spend, 10% off) with automatic exclusions for cancelled or refunded orders.
- **Cart, Coupons & Sandbox Checkout:** Server-validated coupons (`WELCOME15`, `GLOW200`, `FESTIVE20`, `HERSPACEBOGO`), automatic membership discount, free shipping threshold (₹999), address management, and sandbox Razorpay/UPI verification or Cash on Delivery (zero card data collected).
- **Beauty Community:** Editorial guides with article reader, search/category filters, member likes, and authenticated tip submissions.
- **Admin Console:** Protected by role-based access control (`ADMIN`) with analytics, low-stock alerts, product & inventory editor, AI recommendation toggle, order status workflow, coupon manager, membership configuration, and review/community moderation.

## Environment Variables

Copy `.env.example` files and fill in your local secrets (never commit `.env`):

- **Root / Express runtime:** `GEMINI_API_KEY`, `APP_URL`, optional `ADMIN_BOOTSTRAP_PASSCODE`
- **Frontend (`frontend/.env`):** `VITE_API_BASE_URL`
- **Backend (`backend/.env`):** `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `GEMINI_API_KEY`, `JWT_SECRET`, `PAYMENT_GATEWAY_KEY`, `PAYMENT_GATEWAY_SECRET`

## Separate Run Instructions

### 1. Database (MySQL 8)
```bash
docker compose up -d mysql
```
Or import manually:
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p herspace < database/seed-data.sql
```

### 2. Backend (Java 25 + Spring Boot + Maven)
```bash
cd backend
cp .env.example .env
mvn test
mvn spring-boot:run
```

### 3. Frontend (Standalone Vite + Axios)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### 4. Root Full-Stack Preview (Express + Vite)
```bash
npm install
npm run dev
```

## GitHub Preparation

```bash
git init
git add .
git commit -m "Initial HerSpace project setup"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL before pushing.

## Security Safeguards

- `GEMINI_API_KEY` and payment credentials remain exclusively on the backend.
- Passwords are stored strictly as salted hashes (`scrypt` in Express runtime, `BCrypt` in Spring Boot).
- Auth tokens are held in memory rather than `localStorage`.
- All admin routes enforce role checks (`ADMIN`).
- First-run admin claiming locks automatically once claimed or when `ADMIN_BOOTSTRAP_PASSCODE` is set.
- Online payment flows run in sandbox mode without collecting or storing card details.
