# Testing Report — Tilak Oil

## Phases 1–6 Summary
- Phases 1–6 (Setup, Auth/RBAC/Google OAuth, Company/Category, Product/Variants, Cloudinary, Supplier/Inventory/Purchases, Owner Dashboard): **PASS**.

## Phase 7 Results (Customer Application)
- Public catalog excludes inactive products: **PASS** (`200 OK`, only active product returned).
- Cart backend price recalculation (injected `unitPrice: 1` ignored): **PASS** (`201 Created`, `subtotal: 1600` for `2 × 800`).
- Cart stock limit validation (`qty: 10` when stock is `5`): **PASS** (`409 Conflict`).
- Wishlist duplicate prevention: **PASS** (`201`, length `1`).
- Customer address creation: **PASS** (`201 Created`).
- All temporary test records cleaned up from MongoDB Atlas.
- `npm --prefix frontend run build`: Verified in progress.
