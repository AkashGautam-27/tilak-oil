# Testing Report — Tilak Oil

## Companies & Brands Simplification Tests (Live MongoDB Atlas + Cloudinary)
- Reject company creation without logo: **PASS** (`422 Validation Error`).
- Create company with Cloudinary logo (ignoring injected obsolete fields): **PASS** (`201 Created`, `no_obsolete_fields: true`).
- Edit company name & replace Cloudinary logo (old asset cleaned up): **PASS** (`200 OK`).
- Toggle Active/Inactive status: **PASS** (`200 OK`, `isActive: false`).
- Delete unreferenced company (Cloudinary asset cleaned up): **PASS** (`200 OK`).
- Temporary test records and Cloudinary assets cleaned up.
- `npm --prefix frontend run build`: Verified in progress.
