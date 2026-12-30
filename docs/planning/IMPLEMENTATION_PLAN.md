# TILAK OIL — Technical Implementation Plan

**Project Name:** Tilak Oil  
**Document Type:** Technical Implementation Plan  
**Source Documents:** `docs/requirements/PRD.md` (v1.0), `docs/planning/PROJECT_PLAN.md`  
**Primary Roles:** `owner`, `customer`, `delivery_boy` (exactly three roles)  
**Status:** Planning Phase (Pre-Implementation)

---

## 1. System Architecture

Tilak Oil uses a decoupled three-tier architecture:

```text
[ Browser / Mobile Clients ]
   │
   ├── Public & Customer Storefront  (Next.js App Router)
   ├── Owner (Admin) Dashboard       (Next.js App Router)
   └── Delivery Boy Dashboard        (Next.js App Router)
          │
          │  HTTPS REST (/api/v1/*) + HttpOnly JWT Cookies + WebSocket (Socket.IO)
          ▼
[ Node.js + Express.js API Server ]
   ├── Middleware Pipeline (Helmet, CORS, RateLimit, CookieParser, Auth, RBAC, Validation)
   ├── Controllers (HTTP layer)
   ├── Services (Business logic + Mongoose transactions)
   ├── Models (Mongoose schemas + indexes)
   └── External Integrations (Cloudinary, Razorpay, Email/SMS/WA, PDF/CSV)
          │
          ▼
[ MongoDB Atlas (Replica Set) ]
```

### Architectural Principles
- **Single Source of Truth:** All pricing, GST, discount, delivery charge, stock availability, and order total calculations execute exclusively on the backend.
- **Strict Role Isolation:** Every endpoint verifies JWT authentication, active user status (`isActive: true`), role authorization, and resource ownership.
- **Transaction Safety:** Stock-mutating flows (purchase, confirm order, cancel order, offline sale, approved return) execute inside MongoDB multi-document transactions.
- **Auditability:** Append-only `orderTimelines` and `stockMovements` record who changed what, when, and why.

---

## 2. Frontend Architecture (Next.js)

- **Framework:** Next.js (App Router) + React + Tailwind CSS (TypeScript recommended; pending confirmation in Section 23).
- **Routing Strategy:** Role-segregated route groups:
  - `(public)`: `/`, `/products`, `/products/[id]`, `/login`, `/register`, `/forgot-password`, `/reset-password`
  - `(customer)`: `/cart`, `/checkout`, `/orders`, `/orders/[id]`, `/wishlist`, `/profile`, `/addresses`
  - `(owner)`: `/owner`, `/owner/companies`, `/owner/categories`, `/owner/products`, `/owner/inventory`, `/owner/suppliers`, `/owner/purchases`, `/owner/orders`, `/owner/deliveries`, `/owner/sales`, `/owner/customers`, `/owner/returns`, `/owner/reviews`, `/owner/reports`, `/owner/settings`
  - `(delivery)`: `/delivery`, `/delivery/orders`, `/delivery/orders/[id]`, `/delivery/history`, `/delivery/profile`
- **State Management:**
  - **Auth State:** React Context hydrated via `GET /api/v1/auth/me` (never storing tokens in `localStorage`).
  - **Server Data / Caching:** Lightweight fetch wrapper (or TanStack Query if selected during Phase 1) with `credentials: "include"`.
  - **Real-Time Notifications:** Socket.IO client hook pushing unread count and toast alerts into Notification Context.
  - **UI / Form State:** Local component state + schema validation mirroring backend rules.
- **Shared Component Structure:**
  - `components/ui/`: Button, Input, Select, Modal, Drawer, Table, Pagination, Badge, Tabs, Toast, Skeleton
  - `components/layout/`: CustomerHeader/Footer, OwnerSidebar/Topbar, DeliveryMobileNav
  - `components/shared/`: OrderTimeline, StatusBadge, VariantSelector, ConfirmDialog, EmptyState, ErrorBoundary
  - `components/charts/`: Recharts wrappers (`SalesLineChart`, `RevenueBarChart`, `OrderStatusPieChart`, `BrandSalesChart`)
- **Middleware / Guards:** Next.js `middleware.ts` checks session presence for protected route groups; actual role enforcement happens on the backend API and redirects gracefully on `401`/`403`.

---

## 3. Backend Architecture (Node.js + Express)

- **Runtime:** Node.js (LTS) + Express.js.
- **Directory Layout:**
  - `src/config/`: `env.js`, `db.js`, `cloudinary.js`, `razorpay.js`, `mailer.js`
  - `src/models/`: One Mongoose model per collection
  - `src/controllers/`: Thin HTTP handlers parsing validated inputs and calling services
  - `src/services/`: Pure business logic, transaction orchestration, external API calls
  - `src/routes/`: Express routers mounted under `/api/v1`
  - `src/middleware/`: `authenticate`, `authorize`, `validate`, `upload`, `rateLimit`, `errorHandler`
  - `src/validators/`: Zod/Joi schemas per module
  - `src/utils/`: `apiResponse`, `apiError`, `asyncHandler`, `counters`, `otp`, `pdf`, `csv`
  - `src/sockets/`: Socket.IO JWT auth and room assignment (`user:<id>`, `role:owner`, etc.)
- **Global Response Format:**
  - Success: `{ success: true, message: "...", data: ..., pagination?: { page, limit, total, totalPages } }`
  - Error: `{ success: false, message: "...", code: "...", errors?: [] }`

---

## 4. Database Architecture (MongoDB + Mongoose)

- **Engine:** MongoDB Atlas (replica set required for ACID multi-document transactions).
- **ODM:** Mongoose with `timestamps: true` and strict schema enforcement.
- **Conventions:**
  - Soft deactivation (`isActive: Boolean`) for `users`, `companies`, `categories`, `products`, `productVariants`, `suppliers` to preserve historical invoice and order integrity.
  - Sequential unique identifiers (`ORD-YYYY-0001`, `INV-YYYY-0001`) generated atomically via `counters` collection using `findOneAndUpdate(..., { $inc: { seq: 1 } }, { upsert: true, new: true })`.
  - Monetary values stored consistently (integer paise or `Decimal128` — see Section 23).

---

## 5. Database Collections and Schemas

| Collection | Key Fields & Types | Notable Indexes / Constraints |
|---|---|---|
| `users` | `name`, `mobile`, `email`, `passwordHash`, `role` (`owner`/`customer`/`delivery_boy`), `avatarUrl`, `address`, `isActive`, `resetTokenHash`, `resetTokenExp` | unique `email`, unique `mobile`, `{ role, isActive }` |
| `addresses` | `userId`, `label`, `name`, `mobile`, `street`, `city`, `state`, `pinCode`, `isDefault` | `{ userId }` |
| `companies` | `name`, `logoUrl`, `description`, `contactInfo`, `website`, `isActive` | unique `name` |
| `categories` | `name`, `imageUrl`, `description`, `isActive` | unique `name` |
| `products` | `name`, `companyId`, `categoryId`, `description`, `images[]`, `vehicleCompatibility[]`, `oilGrade`, `specifications` (Map/Mixed), `isFeatured`, `isActive` | `{ companyId }`, `{ categoryId }`, `{ isActive }`, text index `{ name, description }` |
| `productVariants` | `productId`, `packagingSize`, `sku`, `barcode`, `purchasePrice`, `sellingPrice`, `mrp`, `gstPercent`, `stockQty`, `minStockLevel`, `isActive` | unique `sku`, sparse unique `barcode`, `{ productId }`, `{ stockQty }` |
| `stockMovements` | `variantId`, `type`, `qtyChange`, `prevQty`, `newQty`, `refType`, `refId`, `reason`, `performedBy` | `{ variantId, createdAt: -1 }` |
| `suppliers` | `name`, `companyName`, `mobile`, `email`, `address`, `gstin`, `outstandingBalance`, `isActive` | `{ name }`, `{ isActive }` |
| `purchases` | `supplierId`, `invoiceNumber`, `purchaseDate`, `items[]`, `subtotal`, `taxTotal`, `grandTotal`, `paidAmount`, `paymentStatus`, `createdBy` | `{ supplierId, purchaseDate: -1 }`, `{ invoiceNumber }` |
| `supplierPayments` | `supplierId`, `purchaseId`, `amount`, `method`, `date`, `notes`, `recordedBy` | `{ supplierId, date: -1 }` |
| `carts` | `customerId`, `items[]` (`variantId`, `qty`), `couponCode` | unique `customerId` |
| `wishlists` | `customerId`, `productIds[]` | unique `customerId` |
| `coupons` | `code`, `discountType`, `value`, `minOrderAmount`, `validFrom`, `validTo`, `isActive` | unique `code` |
| `orders` | `orderNumber`, `customerId`, `items[]`, `deliveryType`, `deliveryAddress`, `notes`, `subtotal`, `discount`, `gstTotal`, `deliveryCharge`, `grandTotal`, `paymentMethod`, `paymentStatus`, `razorpayOrderId`, `razorpayPaymentId`, `status`, `assignedDeliveryBoyId`, `deliveryOtpHash`, `deliveryOtpExp`, `deliveryOtpAttempts`, `deliveryIssue`, `deliveredAt`, `cashCollected`, `cashCollectedAt` | unique `orderNumber`, `{ customerId, createdAt: -1 }`, `{ assignedDeliveryBoyId, status }`, `{ status }` |
| `orderTimelines` | `orderId`, `status`, `note`, `updatedBy`, `timestamp` | `{ orderId, timestamp: 1 }` |
| `sales` | `invoiceNumber`, `saleType` (`offline`/`online`), `orderId`, `customerId`, `walkInCustomer`, `items[]`, `subtotal`, `discount`, `gstTotal`, `grandTotal`, `paymentMethod`, `paymentStatus`, `createdBy` | unique `invoiceNumber`, `{ createdAt: -1 }`, `{ customerId }` |
| `customerLedger` | `customerId`, `entryType` (`debit`/`credit`), `amount`, `refType`, `refId`, `notes`, `date` | `{ customerId, date: -1 }` |
| `returns` | `orderId`, `customerId`, `items[]`, `reason`, `status`, `inspectionNotes`, `restockApproved`, `refundAmount`, `refundStatus`, `razorpayRefundId`, `processedBy` | `{ orderId }`, `{ status }` |
| `reviews` | `productId`, `customerId`, `orderId`, `rating` (1–5), `comment` | unique `{ productId, customerId }` |
| `notifications` | `userId`, `role`, `type`, `title`, `message`, `refType`, `refId`, `isRead` | `{ userId, isRead, createdAt: -1 }` |
| `settings` | `shopName`, `logoUrl`, `address`, `mobile`, `email`, `gstin`, `invoiceConfig`, `taxConfig`, `deliveryCharges`, `minOrderAmount`, `openingHours` | Singleton |
| `counters` | `_id` (`invoice` / `order`), `seq` | `_id` unique |

---

## 6. Entity Relationships

```text
companies (1) ──── (N) products (1) ──── (N) productVariants
categories (1) ─── (N) products
productVariants (1) ── (N) stockMovements
suppliers (1) ──── (N) purchases (1) ── (N) supplierPayments
users [customer] (1) ── (N) addresses
users [customer] (1) ── (1) carts
users [customer] (1) ── (1) wishlists
users [customer] (1) ── (N) orders (1) ── (N) orderTimelines
users [delivery_boy] (1) ── (N) orders (via assignedDeliveryBoyId)
orders (1) ──── (0..N) returns
orders (0..1) ── (0..1) sales
users [customer] (0..1) ── (N) sales
users [customer] (1) ── (N) customerLedger
products (1) ──── (N) reviews ──── (N) users [customer]
users (1) ──── (N) notifications
```

---

## 7. API Architecture and Endpoint Planning

All routes are prefixed with `/api/v1`:

| Module | Base Path | Key Endpoints | Allowed Roles |
|---|---|---|---|
| Health | `/health` | `GET /` | Public |
| Auth | `/auth` | `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `POST /forgot-password`, `POST /reset-password`, `PUT /change-password`, `PUT /profile` | Public / Auth |
| Settings | `/settings` | `GET /`, `PUT /` | Public (read subset) / `owner` |
| Companies | `/companies` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`, `PATCH /:id/status` | Public/Auth (read) / `owner` (write) |
| Categories | `/categories` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`, `PATCH /:id/status` | Public/Auth (read) / `owner` (write) |
| Products | `/products` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`, `POST /:id/variants`, `PUT /variants/:variantId`, `DELETE /variants/:variantId` | Public/Auth (read active) / `owner` (write) |
| Inventory | `/inventory` | `GET /`, `GET /alerts`, `GET /movements`, `POST /adjust`, `POST /damaged`, `POST /expired` | `owner` |
| Suppliers | `/suppliers` | `GET /`, `POST /`, `GET /:id`, `PUT /:id`, `DELETE /:id`, `POST /:id/payments`, `GET /:id/history` | `owner` |
| Purchases | `/purchases` | `GET /`, `POST /`, `GET /:id`, `PATCH /:id/payment` | `owner` |
| Staff (Delivery Boys) | `/staff/delivery-boys` | `GET /`, `POST /`, `GET /:id`, `PUT /:id`, `PATCH /:id/status`, `GET /:id/performance` | `owner` |
| Customers | `/customers` | `GET /`, `POST /`, `GET /:id`, `PUT /:id`, `GET /:id/ledger`, `POST /:id/ledger` | `owner` |
| Addresses | `/addresses` | `GET /`, `POST /`, `PUT /:id`, `DELETE /:id` | `customer` |
| Wishlist | `/wishlist` | `GET /`, `POST /:productId`, `DELETE /:productId`, `POST /:productId/move-to-cart` | `customer` |
| Cart | `/cart` | `GET /`, `POST /items`, `PUT /items/:variantId`, `DELETE /items/:variantId`, `POST /coupon`, `DELETE /coupon` | `customer` |
| Payments | `/payments` | `POST /razorpay/create-order`, `POST /razorpay/verify`, `POST /razorpay/webhook` | `customer` / Webhook |
| Orders | `/orders` | `POST /`, `GET /my`, `GET /`, `GET /:id`, `PATCH /:id/status`, `PATCH /:id/assign`, `POST /:id/cancel`, `POST /:id/reorder`, `GET /:id/timeline` | `customer` / `owner` (role-scoped) |
| Deliveries | `/deliveries` | `GET /dashboard`, `GET /assigned`, `GET /history`, `GET /:orderId`, `PATCH /:orderId/accept`, `PATCH /:orderId/out-for-delivery`, `POST /:orderId/issue`, `POST /:orderId/verify-otp`, `POST /:orderId/cod-collected` | `delivery_boy` |
| Sales & Billing | `/sales` | `GET /`, `POST /offline`, `GET /:id`, `GET /:id/invoice-pdf` | `owner` (customer can fetch own online invoice) |
| Returns | `/returns` | `POST /`, `GET /`, `GET /:id`, `PATCH /:id/review`, `POST /:id/refund` | `customer` (create/own) / `owner` (manage) |
| Reviews | `/reviews` | `GET /product/:productId`, `POST /`, `PUT /:id`, `DELETE /:id` | Public (read) / `customer` (own) / `owner` (manage) |
| Reports | `/reports` | `GET /dashboard`, `GET /:reportType` (`?from=&to=&format=json|pdf|csv`) | `owner` |
| Notifications | `/notifications` | `GET /`, `PATCH /:id/read`, `PATCH /read-all` | Auth (own only) |

---

## 8. Authentication and Authorization (RBAC)

- **Models:** `users` (`role`: `owner` | `customer` | `delivery_boy`, `isActive`, `passwordHash`).
- **Controllers & Services:** `authController`, `authService` (hash/verify password, sign JWT, reset token lifecycle).
- **Middleware:**
  - `authenticate`: reads JWT from `HttpOnly` cookie, verifies signature, loads user `{ _id, role, isActive }`, rejects if missing or `!isActive` (`401`).
  - `authorize(...allowedRoles)`: verifies `allowedRoles.includes(req.user.role)`, else `403`.
- **Role Rules:**
  - `customer` self-registers via `/auth/register`.
  - `delivery_boy` created exclusively by `owner` via `/staff/delivery-boys`; no public signup route exists.
  - `owner` seeded once via secure CLI setup script (no hardcoded credentials).
- **Validation & Errors:** Enforce valid email/mobile uniqueness, password strength, generic login error messages (no user enumeration), rate-limit login/forgot-password.
- **Testing:** Verify 401 for unauthenticated/deactivated users, 403 across every role boundary.
- **Dependencies:** Foundation required by all other modules.

---

## 9. Owner Module Implementation

Covers Owner Dashboard, Companies, Categories, Products/Variants, Delivery Boy Management, Customer Management, and Shop Settings (Inventory, Purchases, Orders, Sales, Returns, Reports are detailed in Sections 12–18).

- **Models:** `companies`, `categories`, `products`, `productVariants`, `users`, `customerLedger`, `settings`.
- **Routes / Controllers / Services:** `companyController/Service`, `categoryController/Service`, `productController/Service`, `staffController/Service`, `customerController/Service`, `settingsController/Service`, `cloudinaryService`.
- **Frontend Pages:** `/owner`, `/owner/companies`, `/owner/categories`, `/owner/products`, `/owner/deliveries`, `/owner/customers`, `/owner/settings`.
- **State Management:** Paginated table state, modal form state, image upload progress, dashboard KPI & chart filter state.
- **Business Logic:**
  - Packaging sizes (500ml, 1L, 3L, 5L) stored as independent `productVariants` with unique SKU/barcode and separate stock/price/GST.
  - Deactivating a company/category hides its products from customers without deleting historical records.
- **Permissions:** `owner` only for all mutations and financial/staff views.
- **Validation & Errors:** Reject duplicate company/category names, duplicate SKUs/barcodes, invalid image MIME/size, selling price below validation rules.
- **Testing:** CRUD tests, image upload validation, soft deactivation visibility checks.
- **Dependencies:** Requires Section 8 (Auth/RBAC).

---

## 10. Customer Module Implementation

Covers Storefront Home, Product Browsing/Filtering, Product Details, Wishlist, Cart, Checkout, Order Tracking, Profile/Addresses, and Reviews.

- **Models:** `products`, `productVariants`, `companies`, `categories`, `wishlists`, `carts`, `addresses`, `coupons`, `orders`, `reviews`.
- **Routes / Controllers / Services:** `catalogService`, `wishlistController/Service`, `cartController/Service`, `addressController`, `pricingService`, `reviewController/Service`.
- **Frontend Pages:** `/`, `/products`, `/products/[id]`, `/wishlist`, `/cart`, `/checkout`, `/orders`, `/orders/[id]`, `/profile`, `/addresses`.
- **State Management:** Auth context, Cart context (synced with backend), Filter query-param state (URL-driven for shareability/back button).
- **Business Logic:**
  - Only `isActive: true` products under active companies/categories are returned.
  - Cart & checkout validate `stockQty >= requestedQty` on the server.
  - Reviews require a delivered order containing that product (`orderId` verified server-side).
- **Permissions:** Public for catalog/reviews read; `customer` only for cart, wishlist, addresses, checkout, own orders, and own reviews.
- **Validation & Errors:** Reject out-of-stock checkout (`409 Conflict`), invalid coupons, unauthorized order/review access.
- **Testing:** Filter accuracy, out-of-stock prevention, verified-purchase review enforcement, price-tampering resistance.
- **Dependencies:** Requires Sections 8, 9, 14, 15.

---

## 11. Delivery Boy Module Implementation

Covers Delivery Dashboard, Assigned Orders, Delivery Status Flow, Issue Reporting, OTP Verification, COD Collection, History, and Profile.

- **Models:** `orders`, `orderTimelines`, `users`.
- **Routes / Controllers / Services:** `deliveryController`, `deliveryService`, `otpService`.
- **Frontend Pages:** `/delivery`, `/delivery/orders`, `/delivery/orders/[id]`, `/delivery/history`, `/delivery/profile`.
- **State Management:** Active deliveries list, OTP verification modal state, issue-report form state, COD collection confirmation state.
- **Business Logic:**
  - Every query filters strictly by `assignedDeliveryBoyId: req.user._id`.
  - Allowed status transitions: `assigned` → `accepted` → `out_for_delivery` → `delivered` (OTP required) OR issue report (`delivery_failed` with reason: Customer Unavailable, Address Not Found, Customer Rejected Order, Delivery Failed).
  - Delivery Boy **cannot** cancel orders, change prices, or view unassigned orders.
  - OTP verified via constant-time hash comparison; expiry and max retry limit enforced.
- **Permissions:** `delivery_boy` only; scoped to assigned orders.
- **Validation & Errors:** Reject invalid OTP (`400`), expired OTP, missing issue reason, unauthorized order IDs (`403`/`404`).
- **Testing:** Strict scoping test, OTP gate test (cannot mark `delivered` without valid OTP), COD collection record test.
- **Dependencies:** Requires Sections 8, 14, 17.

---

## 12. Inventory and Stock Management Logic

- **Models:** `productVariants`, `stockMovements`.
- **Routes / Controllers / Services:** `inventoryController`, `inventoryService`.
- **Frontend Pages:** `/owner/inventory` (tabs: Current Stock, Alerts, Damaged/Expired, Movement History).
- **Business Logic:**
  - All stock mutations execute via `inventoryService.adjustStock({ variantId, qtyChange, type, refType, refId, reason, performedBy, session })`.
  - Atomically checks `stockQty + qtyChange >= 0` for deductions to prevent overselling under concurrent requests.
  - Every change writes an immutable `stockMovements` record with `prevQty` and `newQty`.
  - Low-stock alert triggered when `stockQty <= minStockLevel` and `stockQty > 0`; out-of-stock alert when `stockQty === 0`.
  - Cancelled orders restore reserved stock **once** (idempotent check against existing movement record).
  - Returned products restock **only** when Owner marks `restockApproved: true` after inspection.
- **Permissions:** `owner` only.
- **Validation & Errors:** Reject negative adjustment exceeding available stock (`409`); require reason for manual/damaged/expired adjustments.
- **Testing:** Concurrency test on last unit, negative stock prevention, alert threshold checks, idempotent cancellation restore.
- **Dependencies:** Requires Section 9 (Products/Variants). Used by Sections 13, 14, 16, and Returns.

---

## 13. Purchase and Supplier Management

- **Models:** `suppliers`, `purchases`, `supplierPayments`, `productVariants`, `stockMovements`.
- **Routes / Controllers / Services:** `supplierController/Service`, `purchaseController/Service`.
- **Frontend Pages:** `/owner/suppliers`, `/owner/suppliers/[id]`, `/owner/purchases`, `/owner/purchases/new`.
- **Business Logic:**
  - Creating a purchase runs in a MongoDB transaction:
    1. Save `purchases` record with server-calculated `subtotal`, `taxTotal`, `grandTotal`, and `paymentStatus` (`paid`/`partially_paid`/`unpaid`).
    2. For each item, increment `productVariants.stockQty` and append `stockMovements` (`type: "purchase"`).
    3. Update `suppliers.outstandingBalance` by `grandTotal - paidAmount`.
    4. If `paidAmount > 0`, insert a `supplierPayments` record.
- **Permissions:** `owner` only.
- **Validation & Errors:** Reject empty item lists, non-positive qty/price, `paidAmount > grandTotal`, inactive supplier.
- **Testing:** Transactional rollback if one variant fails; balance accuracy on partial payments.
- **Dependencies:** Requires Sections 8, 9, 12.

---

## 14. Order and Delivery Workflow

- **Canonical Order Status State Machine:**
  - `pending` → `confirmed` | `cancelled`
  - `confirmed` → `processing` | `cancelled`
  - `processing` → `ready_for_dispatch` | `cancelled`
  - `ready_for_dispatch` → `assigned` | `delivered` *(if shop pickup)* | `cancelled`
  - `assigned` → `accepted` | `assigned` *(reassign)* | `cancelled`
  - `accepted` → `out_for_delivery` | `delivery_failed`
  - `out_for_delivery` → `delivered` *(OTP verified)* | `delivery_failed`
  - `delivery_failed` → `assigned` *(re-attempt)* | `cancelled` | `returned`
  - `delivered` → `returned` *(via approved Return)*
- **Controllers & Services:** `orderController`, `orderService`, `orderStateMachine`.
- **Frontend Pages:** `/owner/orders`, `/owner/orders/[id]`, `/orders`, `/orders/[id]`.
- **Business Logic:** Every transition validates `(currentStatus, nextStatus, actorRole)`, updates `orders.status`, inserts an `orderTimelines` entry, triggers inventory updates where applicable, and emits notifications.
- **Permissions:** Customer creates/views/cancels eligible own orders; Owner confirms/processes/assigns/cancels; Delivery Boy executes assigned delivery steps.
- **Testing:** Every valid/invalid transition tested; timeline audit completeness verified.
- **Dependencies:** Requires Sections 8, 9, 12, 15, 17.

---

## 15. Payment Integration (Razorpay + COD)

- **Models:** `orders`, `sales`.
- **Routes / Controllers / Services:** `paymentController`, `paymentService` (Razorpay SDK wrapper).
- **Flows:**
  - **COD:** Order created with `paymentMethod: "cod"`, `paymentStatus: "pending"`. Delivery Boy marks `cashCollected: true` upon delivery, flipping `paymentStatus` to `"paid"`.
  - **Online / UPI (via Razorpay):**
    1. Backend creates Razorpay order using server-calculated `grandTotal` (in paise).
    2. Frontend opens Razorpay Checkout modal.
    3. Frontend submits `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature` to `POST /payments/razorpay/verify`.
    4. Backend verifies HMAC-SHA256 signature using `RAZORPAY_KEY_SECRET`.
    5. Backup `POST /payments/razorpay/webhook` verifies `X-Razorpay-Signature` against raw request body for idempotent reconciliation.
- **Permissions:** `customer` for initiation/verification; signature-verified public webhook for Razorpay.
- **Validation & Errors:** Never mark order `paid` from client callback alone; ignore duplicate webhook deliveries idempotently.
- **Testing:** Valid/invalid signature tests, webhook replay idempotency, COD collection state transition.
- **Dependencies:** Requires Section 14 (Orders).

---

## 16. Sales and Invoice Generation

- **Models:** `sales`, `customerLedger`, `counters`, `productVariants`, `stockMovements`, `settings`.
- **Routes / Controllers / Services:** `salesController`, `salesService`, `invoicePdfService`.
- **Frontend Pages:** `/owner/sales`, `/owner/sales/new` (POS screen), `/owner/sales/[id]` (print view + PDF download).
- **Business Logic:**
  - Offline sale executes in a MongoDB transaction:
    1. Generate unique `invoiceNumber` from `counters`.
    2. Deduct stock atomically via `inventoryService` and log `stockMovements` (`type: "sale"`).
    3. Compute subtotal, discount, GST, and grand total on backend.
    4. Record `sales` document (`saleType: "offline"`) and update `customerLedger` if linked to a registered customer with outstanding balance.
  - Invoice PDF generated from `sales` + `settings` (shop name, logo, GSTIN, address, itemized table, GST, final amount).
- **Permissions:** `owner` creates/lists offline sales; `customer` may download PDF only for their own online order invoice.
- **Validation & Errors:** Block sales exceeding available stock; enforce unique `invoiceNumber`.
- **Testing:** Concurrent invoice number uniqueness; GST/discount math; PDF rendering sanity check.
- **Dependencies:** Requires Sections 8, 9, 12.

---

## 17. Notifications System

- **Models:** `notifications`.
- **Services:** `notificationService` (saves DB record + emits Socket.IO event + dispatches optional Email/SMS/WhatsApp).
- **Events (per PRD Section 8):**
  - **Owner:** New order, order cancelled, low stock alert, new customer registration, delivery completed, payment received, return request received.
  - **Customer:** Order confirmed, processing, ready, delivery boy assigned, out for delivery, delivered, cancelled, refund processed.
  - **Delivery Boy:** New order assigned, reassigned, delivery cancelled, delivery instructions updated.
- **Frontend Components:** `NotificationBell`, `NotificationDrawer`, live toast listener.
- **Permissions:** Users can only read/mark-read their own notifications.
- **Dependencies:** Hooked into Sections 8, 12, 14, 15, and Returns.

---

## 18. Reports and Analytics

- **Routes / Controllers / Services:** `reportController`, `reportService` (MongoDB aggregation pipelines), `exportService` (PDF & CSV).
- **Owner Dashboard KPIs:** Total products/companies/categories/customers/orders, pending/processing/completed orders, total sales, today's revenue, monthly revenue, total purchases, estimated profit, low-stock count, active delivery boys.
- **Charts (Recharts):** Daily sales, monthly revenue, order status distribution, top-selling products, brand-wise sales.
- **14 Exportable Reports (Date-Filtered, PDF/CSV):**
  Daily/Weekly/Monthly/Yearly Sales, Product-wise/Brand-wise/Category-wise Sales, Purchase, Inventory, Low Stock, Profit & Loss, GST, Delivery Performance, Customer Purchase.
- **Permissions:** `owner` only (`403` for all other roles).
- **Testing:** Reconcile aggregated totals against raw `sales`, `purchases`, and `productVariants` records; verify CSV/PDF headers and formatting.
- **Dependencies:** Requires Sections 12, 13, 14, 16.

---

## 19. Error Handling and Validation

- **Request Validation:** Zod/Joi schemas run before every controller; invalid payloads return `422` with structured field errors.
- **Typed App Errors:** `AppError(statusCode, message, code)` caught by `asyncHandler` and formatted by centralized `errorHandler`.
- **Mongoose Errors:** Map `CastError` → `400`, duplicate key `11000` → `409`, `ValidationError` → `422`.
- **Production Safety:** Never leak stack traces, DB URIs, or internal error objects to clients. Log full details server-side with request ID.

---

## 20. Security Implementation

- **Transport & Headers:** HTTPS only in prod, `helmet` security headers, strict CORS allowlist with `credentials: true`.
- **Auth & Sessions:** `bcrypt`/`argon2` password hashing, `HttpOnly` + `Secure` + `SameSite` JWT cookies, immediate rejection of deactivated users.
- **Injection & Abuse Prevention:** Schema validation, strip MongoDB operator keys (`$`, `.`) from untrusted input, rate limiting on `/auth/*` and `/deliveries/*/verify-otp`.
- **File Uploads:** Validate MIME type (JPEG/PNG/WEBP) and size limit before streaming to Cloudinary.
- **Payment & OTP Security:** HMAC-SHA256 verification on Razorpay callbacks/webhooks; hashed OTP with expiry and attempt cap.

---

## 21. Testing Strategy

- **Unit Tests (Jest/Vitest):** Pricing/GST/discount math, state machine transitions, OTP hashing/verification, invoice numbering formatter.
- **Integration Tests (Supertest + MongoDB replica set test instance):** Auth/RBAC matrix across all 3 roles, transactional purchase/order/sale stock updates, idempotent cancellation, Razorpay signature verification.
- **E2E Tests (Playwright):** All 5 PRD workflows end-to-end on desktop and mobile viewports (Product Setup → Purchase → Customer Order → Delivery + OTP → Offline Sale → Return/Refund).
- **Reporting:** Track test results and defect resolutions in `docs/reports/TESTING_REPORT.md`.

---

## 22. Deployment Architecture

- **Frontend (Vercel):** Next.js app deployed from `frontend/`, env vars `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `NEXT_PUBLIC_SOCKET_URL`.
- **Backend (Render):** Express + Socket.IO web service deployed from `backend/`, env vars `NODE_ENV`, `PORT`, `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, `CLOUDINARY_*`, `RAZORPAY_*`, `EMAIL_*`/`SMS_*`.
- **Database (MongoDB Atlas):** Replica set cluster with automated daily backups, least-privilege DB user, and restricted network access.
- **Media (Cloudinary):** Dedicated folder structure (`tilak-oil/companies`, `tilak-oil/categories`, `tilak-oil/products`, `tilak-oil/avatars`).
- **Runbook:** Final operational checklist and rollback procedures maintained in `docs/deployment/DEPLOYMENT_GUIDE.md`.

---

## 23. Unresolved Decisions & Assumptions (Consistent with `PROJECT_PLAN.md`)

1. **Stock Deduction Timing:** Reserve immediately on `pending` order placement vs deduct on `confirmed`.
2. **Canonical Order Status List:** Reconcile PRD §3.1.H (9 statuses) vs PRD §6 (11 statuses). Plan uses the 11-status list from §6 pending approval.
3. **UPI Payment Flow:** Online UPI handled inside Razorpay checkout vs manual UPI confirmation.
4. **Delivery OTP Channel:** SMS, WhatsApp, Email, and/or visible inside Customer Order Tracking.
5. **GST Pricing Mode & Split:** GST-inclusive vs GST-exclusive prices; single GST line vs CGST/SGST/IGST split on invoices.
6. **Customer Cancellation Window:** Exact status cutoff (recommended: `pending` and `confirmed`).
7. **Money Storage Format:** Integer paise vs `Decimal128` (currency assumed INR ₹).
8. **Coupon Scope:** Basic Owner coupon CRUD in Phase 6 vs deferring per PRD §12.
9. **Repo & Language Choice:** Monorepo (`frontend/` + `backend/`) vs separate repos; TypeScript vs JavaScript.
