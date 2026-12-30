# Development Log — Tilak Oil

## Phases 1–6
- Phase 1: Monorepo setup, Express/Mongoose, Next.js 14 + Tailwind CSS, MongoDB Atlas health check.
- Phase 2: Email/password auth, JWT HTTP-only cookies, RBAC, Owner seed, Google OAuth 2.0.
- Phase 3: Company & Category CRUD, Stitch Design System tokens, `OwnerLayout`.
- Phase 4: Product & Variant CRUD + live Cloudinary multi-image integration.
- Phase 5: Supplier CRUD, variant-wise Inventory tracking with `InventoryMovement`, transactional Purchases.
- Phase 6: Owner Dashboard with MongoDB aggregation pipelines (`/owner/dashboard`).

## Phase 7: Customer Application
- Created Mongoose models: `Cart`, `Wishlist`, `Address`.
- Created public read-only catalog API (`/api/v1/catalog/home`, `/products`, `/products/:slug`) returning only active products/variants with real inventory stock.
- Created customer-only protected APIs (`/api/v1/cart`, `/api/v1/wishlist`, `/api/v1/addresses`) with server-side price recalculation, stock validation, duplicate wishlist prevention, and strict `req.user.id` data isolation.
- Built `StoreHeader.tsx` and customer storefront pages: `/`, `/products`, `/products/[slug]`, `/cart`, `/wishlist`, `/checkout` (prepared for Phase 8 payments), `/my-orders`, and `/profile`.
