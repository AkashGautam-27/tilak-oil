# Testing Report — Tilak Oil

## Phase 1 Results
- `GET /api/v1/health` (MongoDB Atlas connected): **PASS** (`200 OK`, `"database": "connected"`).
- `npm --prefix frontend run build`: **PASS**.

## Phase 2 Results (Email/Password Auth & RBAC)
- `JWT_SECRET` (64 chars) & `JWT_EXPIRES_IN` (`7d`): **PASS**.
- Owner seed script (`node src/scripts/seedOwner.js`): **PASS**.
- Unauthenticated `GET /api/v1/auth/me`: **PASS** (`401 UNAUTHORIZED`).
- Empty `POST /api/v1/auth/register`: **PASS** (`422 VALIDATION_ERROR`).
- Customer register with injected `role: "owner"`: **PASS** (`201`, role forced to `customer`, `password` omitted, cookie set).
- Duplicate email register: **PASS** (`409 Conflict`).
- Customer login: **PASS** (`200 OK`, `HttpOnly` cookie set).
- Customer `GET /api/v1/auth/me`: **PASS** (`200 OK`).
- Logout: **PASS** (`200 OK`, cookie cleared).
- Owner login: **PASS** (`200 OK`, role `owner`).
- `authorize('owner')`: **PASS** (`customer` → `403`, `delivery_boy` → `403`, `owner` → `ALLOWED`).

## Phase 2 Enhancement Results (Google OAuth 2.0)
- New Google customer creation: **PASS** (`role: "customer"`, `password` omitted, JWT generated).
- Existing Google customer login: **PASS** (same user ID returned, `role: "customer"`).
- Existing account role preservation on Google link: **PASS** (`delivery_boy` remained `delivery_boy`).
- Deactivated account blocked on Google login: **PASS** (`403 ACCOUNT_DEACTIVATED`).
- Unconfigured Google Client ID guard: **PASS** (`500 GOOGLE_NOT_CONFIGURED`).
- Temporary test user deleted from MongoDB Atlas after run.
- `npm --prefix frontend run build`: **PASS** (all 8 static routes built cleanly).
