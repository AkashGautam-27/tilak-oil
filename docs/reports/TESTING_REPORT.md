# Testing Report — Tilak Oil

## Phase 12 Security & RBAC Matrix (Live MongoDB Atlas)
- `GET /api/v1/health`: **PASS** (`200`)
- `GET /api/v1/companies` (unauth): **PASS** (`401`)
- `GET /api/v1/orders` (unauth): **PASS** (`401`)
- `GET /api/v1/delivery/dashboard` (unauth): **PASS** (`401`)
- `GET /api/v1/notifications` (unauth): **PASS** (`401`)
- Customer → `/companies`: **PASS** (`403`)
- Customer → `/dashboard/overview`: **PASS** (`403`)
- Customer → `/reports/sales`: **PASS** (`403`)
- Customer → `/delivery/dashboard`: **PASS** (`403`)
- Customer → `/delivery-boys`: **PASS** (`403`)
- Owner → `/dashboard/overview`: **PASS** (`200`)
- Owner → `/reports/sales`: **PASS** (`200`)
- Owner → `/products/invalid-id`: **PASS** (`400`)
- Public → `/catalog/home`: **PASS** (`200`)

## Production Build
- `npm --prefix frontend run build`: **PASS** (31/31 pages compiled & type-checked).
