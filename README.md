# Maahavira Gold by Saroj Metal — Retail E-Commerce Demonstration Platform

A responsive B2C e-commerce demonstration application for **Maahavira Gold by Saroj Metal** (Mumbai, India) featuring **three interconnected role-based panels** powered by a shared LocalStorage-backed persistent state layer (`StoreContext`).

## Brand Assets & Product Catalogue
- **Original Logos**: Extracted cleanly from the official leaflet into `public/assets/logos/maahavira-gold-logo.png` and `public/assets/logos/saroj-metal-logo.png`.
- **43 Catalogue Products**: Every item from `SM 01` through `SM 112` (including separate entries for `SM 79` 6-pcs and `SM 80` 9-pcs Square Gold Dinner Sets) is seeded in `src/data/catalogue.ts` with its original photo in `public/assets/products/`.
- **Official Leaflet Viewer**: Full 2-page leaflet previews and downloadable PDF available at `/catalogue`.

> **Demonstration Disclaimer**: Because official retail prices, inventory counts, GSTIN, official phone/email/street address, and courier APIs were not provided in the source leaflet, all INR pricing, stock figures, invoices, payment dialogues, and policy texts are editable demonstration data.

## Local Setup

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Demonstration Access (`/demo`)

Visit `/demo` for one-click role switching and a **Reset Demo Data** action, or sign in via the dedicated portals:

| Role | Login Route | Demo Email | Demo Password |
| --- | --- | --- | --- |
| Customer | `/login` | `customer@demo.example` | `CustomerDemo123!` |
| Admin / Owner | `/admin/login` | `admin@demo.example` | `AdminDemo123!` |
| Employee | `/employee/login` | `employee@demo.example` | `EmployeeDemo123!` |

## Demo Coupons
- `DEMO10` — 10% off (max ₹500 on orders ₹1,500+)
- `FESTIVE250` — Flat ₹250 off (orders ₹2,000+)

## Production Migration Notes
1. Replace `StoreContext` LocalStorage persistence with a backend database (PostgreSQL / Firestore) and REST/RPC endpoints.
2. Replace simulated authentication with server-side hashed credentials / OAuth / JWT sessions and RBAC middleware.
3. Integrate an Indian payment gateway (e.g., Razorpay / Cashfree / Stripe India) with webhook signature verification.
4. Connect real courier tracking APIs, official Saroj Metal GSTIN/contact records, and transactional email/WhatsApp notifications.
