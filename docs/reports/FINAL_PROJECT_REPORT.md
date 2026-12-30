# Final Project Report — Tilak Oil

**Project Name:** Tilak Oil  
**Project Type:** Automobile Oil Shop Management & E-Commerce Platform  
**Status:** Phases 1–12 Complete (Ready for Deployment)  
**Roles:** `owner`, `customer`, `delivery_boy` (exactly three roles)

---

## 1. Architecture & Technology Stack
- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS (Google Stitch "Precision Automotive" design tokens), Vercel target.
- **Backend:** Node.js (ES Modules), Express.js, Mongoose, Helmet, CORS, rate limiting, cookie-parser, Render target.
- **Database:** MongoDB Atlas (replica set supporting ACID multi-document transactions).
- **Integrations:** Google OAuth 2.0, Cloudinary (multi-image uploads), Razorpay (online payments + webhooks), Nodemailer + Gmail SMTP (6-digit delivery OTP & branded alerts).

## 2. Implemented Modules (Phases 1–12)
1. **Setup & Core Architecture:** Health check, centralized error handling, env config.
2. **Auth & RBAC:** Email/password + bcrypt, JWT HTTP-only cookies, Google OAuth 2.0, Owner-only CLI seeding (`seedOwner.js`).
3. **Company & Category Management:** Owner CRUD, search, pagination, status toggle, deletion guards.
4. **Product & Variant Management:** Multi-variant SKUs, auto-calculated discount, Cloudinary multi-image uploader.
5. **Suppliers, Inventory & Purchases:** Variant-wise stock, immutable `InventoryMovement` log, atomic stock updates, transactional `Draft → Received → Cancelled` purchases.
6. **Owner Dashboard:** Real-time MongoDB aggregations for KPIs, restock alerts, and recent activity.
7. **Customer Storefront:** `/`, `/products`, `/products/[slug]`, `/cart`, `/wishlist`, `/checkout`, `/my-orders`, `/profile`, `/my-returns`.
8. **Orders & Payments:** Transactional stock reservation, status workflow, idempotent cancellation/restoration, COD & Razorpay HMAC/webhook verification.
9. **Delivery Boy Module:** Owner-provisioned accounts, order assignment, mobile-first `/delivery/*` portal, SHA-256 hashed 6-digit OTP via Gmail SMTP (5-min expiry, max 5 attempts), COD collection.
10. **Sales, POS & Reports:** Walk-in POS billing, unique invoices, printable invoice view, real POS+Online sales reports without double-counting, CSV export.
11. **Notifications & Returns:** In-app `NotificationBell` across all 3 roles with dedupe, Gmail SMTP alerts, customer return requests, owner approve/reject/receive/refund workflow.
12. **QA, Security & Deployment Prep:** Full RBAC security matrix verified, production build passing (31/31 pages), deployment guide finalized.

## 3. Database Models (14 Collections)
`User`, `Company`, `Category`, `Product`, `Supplier`, `Inventory`, `InventoryMovement`, `Purchase`, `Cart`, `Wishlist`, `Address`, `Order`, `Sale`, `Settings`, `Notification`, `ReturnRequest`.

## 4. Security Highlights
- Passwords hashed with `bcryptjs`; JWTs stored exclusively in HTTP-only cookies (`secure` + `sameSite: "none"` in prod).
- Every protected route enforces `authenticate` (including live `isActive` check) and `authorize(...roles)`.
- Public registration strictly assigns `customer`; Delivery Boy accounts are Owner-only; Owner seeded via CLI env vars.
- All prices, discounts, taxes, and totals recalculated on the backend; Razorpay signatures and webhooks verified with HMAC-SHA256.
- Delivery OTPs stored as SHA-256 hashes (`select: false`) with 5-minute expiry and 5-attempt cap.
- File uploads restricted to JPEG/PNG/WEBP, max 5 MB; old Cloudinary assets cleaned up on replace/delete.

## 5. Verification Summary
- **Backend RBAC & Security Matrix:** 14/14 checks **PASS**.
- **Frontend Production Build:** **PASS** (31/31 static & dynamic pages compiled cleanly).
- **Known Non-Blocking Notes:** `npm audit` reports transitive advisories in `multer@1.x` / dependencies (can upgrade `multer` to v2 pre-production); ensure production env vars are set on Vercel and Render before going live.
