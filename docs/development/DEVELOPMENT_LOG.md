# Development Log — Tilak Oil

## Companies & Brands Simplification Update
- Updated `backend/src/models/company.model.js` to keep only `name` (required, unique), `logoUrl` (required), `logoPublicId` (internal Cloudinary reference), and `isActive` (plus timestamps). Removed `description`, `contactInfo`, and `website`.
- Updated `backend/src/services/company.service.js` and `company.controller.js`:
  - Enforced required logo on creation (`422`).
  - Serialized API responses without obsolete fields (`_id`, `name`, `logoUrl`, `isActive`, `createdAt`, `updatedAt`).
  - Automatically deletes old Cloudinary logo assets when replacing a logo or deleting an unreferenced company.
  - Preserved product-reference deletion protection.
- Updated `frontend/src/app/owner/companies/page.tsx` to use ONLY Company Name and direct Cloudinary logo upload (`folder: "companies"`) with live preview, Replace Logo button, and Active/Inactive status toggle.
