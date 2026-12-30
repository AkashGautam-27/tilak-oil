# TILAK OIL — Development Project Plan

**Project Name:** Tilak Oil  
**Project Type:** Automobile Oil Shop Management & E-Commerce Platform  
**Source of Truth:** `docs/requirements/PRD.md` (v1.0)  
**Primary Roles:** Owner, Customer, Delivery Boy  
**Status:** Planning Phase (Pre-Implementation)

---

## 1. Project Overview

Tilak Oil is a web-based automobile lubricants shop management and online ordering platform. It serves a shop selling automobile oils and lubricants from multiple companies/brands (e.g., Castrol, Mobil, Shell, Servo, Gulf, Motul).

The platform provides three strictly isolated, role-based dashboards:
- **Owner (Admin):** Full control over companies, categories, products, variants, inventory, suppliers, purchases, offline/online sales & billing, customers, orders, delivery staff, returns/refunds, reports, analytics, notifications, and shop settings.
- **Customer:** Online storefront to browse/search/filter products, manage wishlist and cart, place home-delivery or shop-pickup orders, track orders chronologically, verify delivery with OTP, manage profile/addresses, and review purchased products.
- **Delivery Boy:** Owner-provisioned delivery staff dashboard to view assigned orders only, accept/start deliveries, report delivery issues, verify customer delivery OTP, record Cash on Delivery (COD) collections, and view delivery history/statistics.

---

## 2. Project Objectives

1. Digitize the complete oil shop management process.
2. Manage multiple companies and their products from a single platform.
3. Maintain accurate, transaction-safe inventory and stock records.
4. Enable customers to browse and purchase products online.
5. Provide an efficient order assignment, tracking, and OTP-verified delivery system.
6. Generate unique GST-compliant invoices and comprehensive business reports.
7. Track business revenue, purchases, supplier balances, customer ledgers, and estimated profits.
8. Provide a smooth, fast, secure, and responsive user experience across desktop, laptop, tablet, and mobile devices.

---

## 3. Technology Stack

Based on Section 10 of the PRD (final selections to be confirmed before Phase 1 initialization):

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js (App Router) / React | SSR/CSR web application, role-based portals, SEO for storefront |
| Styling | Tailwind CSS | Responsive, utility-first UI across desktop, tablet, and mobile |
| Backend | Node.js + Express.js | REST API server, business logic, RBAC middleware, webhooks |
| Database | MongoDB | Document database suited for products, variants, orders, and timelines |
| ODM | Mongoose | Schema modeling, validation, indexing, transactions (sessions) |
| Authentication | JWT in HTTP-only Cookies | Stateless session tokens with secure cookie storage & password hashing (`bcrypt`/`argon2`) |
| Image Storage | Cloudinary | Product images, company logos, category images, profile images |
| Payment Gateway | Razorpay | Online payment initiation, signature verification, webhook confirmation, refunds |
| Charts | Recharts | Owner dashboard analytics (daily sales, monthly revenue, order distribution, brand-wise sales) |
| Notifications | Socket.IO + Email + SMS/WhatsApp provider | Real-time in-app notifications, email alerts, OTP & status messaging |
| Invoice Generation | PDF Generation Library (e.g., PDFKit / Puppeteer) | Offline/online invoices and PDF report exports (+ CSV export) |
| Deployment | Vercel (Frontend) + Render (Backend) + MongoDB Atlas | Managed cloud hosting |

---

## 4. System Architecture

```text
[ Desktop / Tablet / Mobile Clients ]
   │
   ├── Customer Storefront & Dashboard
   ├── Owner (Admin) Dashboard
   └── Delivery Boy Dashboard
          │
          ▼  HTTPS (REST API + HTTP-only JWT Cookie + Socket.IO)
[ Next.js Frontend (Vercel) ]
          │
          ▼
[ Node.js + Express API Server (Render) ]
   ├── Auth & RBAC Middleware
   ├── Request Validation Layer
   ├── Business Logic Services (Order, Inventory, Billing, OTP, Payment, Notification)
   ├── Audit / Timeline Logger
   ├── Error Handling & Logging Middleware
   └── Socket.IO Event Emitter
          │
   ┌──────┼──────────┬──────────────┬─────────────────┐
   ▼      ▼          ▼              ▼                 ▼
MongoDB  Cloudinary Razorpay   Email/SMS/WA      PDF/CSV Generator
(Atlas)  (Media)    (Payments) (OTP & Alerts)    (Invoices/Reports)
```

### Core Architectural Principles
- **Strict Role Isolation:** Every API route enforces server-side authentication and role authorization; frontend route guards are convenience only.
- **Transaction-Safe Inventory:** MongoDB multi-document transactions (replica set / Atlas) are used for order confirmation, offline sales, purchase entries, cancellations, and approved returns.
- **Immutable Audit Trails:** Every order status change and stock movement writes an append-only record with timestamp, previous/new value, reason, and responsible user ID.
- **Verified External State:** Online payments are never trusted from the client alone; server-side Razorpay signature verification and/or webhooks are mandatory.

---

## 5. Frontend Architecture

Suggested Next.js App Router organization:

```text
frontend/
├── src/
│   ├── app/
│   │   ├── (public)/          # Storefront home, products, product detail, auth pages
│   │   ├── (customer)/        # Cart, checkout, orders, tracking, wishlist, profile, reviews
│   │   ├── (owner)/owner/     # Owner dashboard, companies, categories, products, inventory,
│   │   │                      # suppliers, purchases, orders, deliveries, sales/billing,
│   │   │                      # customers, returns, reports, settings
│   │   └── (delivery)/delivery/ # Delivery dashboard, assigned orders, detail, history, profile
│   ├── components/
│   │   ├── ui/                # Reusable primitives (buttons, inputs, modals, tables, badges)
│   │   ├── layout/            # Navbars, sidebars, footers per role
│   │   ├── charts/            # Recharts wrappers for Owner analytics
│   │   └── shared/            # Order timeline, pagination, status pills, empty/error states
│   ├── lib/                   # API client (credentials: include), formatters, validators
│   ├── hooks/                 # Auth, cart, socket notifications, pagination hooks
│   ├── store/                 # Lightweight client state (auth user, cart count, notifications)
│   └── types/                 # Shared TypeScript interfaces matching API contracts
```

### Key Frontend Patterns
- **Route Groups & Middleware:** Separate layouts and navigation shells for Public/Customer, Owner, and Delivery Boy. Unauthorized role access redirects to the user's own dashboard or login.
- **Pagination & Filtering:** Server-driven pagination, search, sort, and filters for large product catalogs, orders, inventory logs, and reports.
- **Responsive Design:** Mobile-first layouts for Customer shopping and Delivery Boy on-the-road workflows; tablet/desktop-optimized tables and billing screens for Owner.
- **Print-Ready Invoices:** Dedicated invoice print view alongside downloadable PDF.

---

## 6. Backend Architecture

Suggested layered Express.js structure:

```text
backend/
├── src/
│   ├── config/        # env, db, cloudinary, razorpay, mail/sms
│   ├── models/        # Mongoose schemas & indexes
│   ├── controllers/   # HTTP request/response handlers
│   ├── services/      # Core business logic (stock, orders, billing, OTP, reports)
│   ├── routes/        # Versioned route definitions (/api/v1/...)
│   ├── middleware/    # auth, authorize(roles), validate, rateLimit, errorHandler, upload
│   ├── utils/         # invoiceNumber, otpGenerator, pdfBuilder, csvExporter, apiResponse
│   ├── sockets/       # Socket.IO auth & room management (user/role rooms)
│   └── app.js / server.js
```

### Key Backend Conventions
- **Layered Separation:** Controllers handle HTTP; Services contain reusable business rules and database transactions; Models define schemas and indexes.
- **Consistent API Responses:** Standardized JSON envelope (`success`, `message`, `data`, `pagination`/`errors`).
- **Centralized Error Handling:** Typed application errors (`400`, `401`, `403`, `404`, `409`, `422`, `500`) without leaking stack traces in production.
- **Deactivated User Check:** Auth middleware checks `isActive` on the user record so deactivated users are immediately blocked from accessing APIs or logging in.

---

## 7. Database Architecture

- **Engine:** MongoDB (Atlas in staging/production; local replica set or Atlas dev cluster locally to support multi-document transactions).
- **ODM:** Mongoose with strict schema validation, `timestamps: true`, and explicit compound indexes.
- **Data Integrity Rules:**
  - Product packaging sizes (500ml, 1L, 3L, 5L, etc.) are modeled as separate **ProductVariant** documents with independent SKU/barcode, pricing (purchase, selling, MRP, GST%), stock quantity, and minimum stock level.
  - Monetary fields use integer paise or `Decimal128` (decision tracked under Section 18) to avoid floating-point rounding bugs.
  - Soft deactivation (`isActive` / `status`) for companies, categories, suppliers, products, and users to preserve historical invoices and order records.
  - Unique sequence generator collection (`counters`) for sequential, unique invoice numbers and order numbers.

---

## 8. Database Collections and Relationships

| Collection | Key Fields | Relationships / References |
|---|---|---|
| `users` | `name`, `mobile`, `email`, `passwordHash`, `role` (`owner`/`customer`/`delivery_boy`), `avatarUrl`, `address`, `isActive` | Referenced by Orders, Sales, Reviews, Notifications, StockMovements |
| `addresses` | `userId`, `label`, `name`, `mobile`, `street`, `city`, `state`, `pinCode`, `isDefault` | `userId → users` (multiple addresses per customer) |
| `companies` | `name`, `logoUrl`, `description`, `contactInfo`, `website`, `isActive` | One-to-many with `products` |
| `categories` | `name`, `imageUrl`, `description`, `isActive` | One-to-many with `products` (seeded with 9 default categories from PRD) |
| `products` | `name`, `companyId`, `categoryId`, `description`, `images[]`, `vehicleCompatibility[]`, `oilGrade`, `specifications`, `isActive` | `companyId → companies`, `categoryId → categories`; one-to-many with `productVariants` |
| `productVariants` | `productId`, `packagingSize`, `sku`, `barcode`, `purchasePrice`, `sellingPrice`, `mrp`, `gstPercent`, `stockQty`, `minStockLevel`, `isActive` | `productId → products`; referenced by Cart, Orders, Purchases, Sales, StockMovements |
| `stockMovements` | `variantId`, `type` (`purchase`/`sale`/`order_reserve`/`order_restore`/`return`/`adjustment`/`damaged`/`expired`), `qtyChange`, `prevQty`, `newQty`, `refType`, `refId`, `reason`, `performedBy` | `variantId → productVariants`, `performedBy → users` |
| `suppliers` | `name`, `companyName`, `mobile`, `email`, `address`, `gstin`, `outstandingBalance`, `isActive` | One-to-many with `purchases` and `supplierPayments` |
| `purchases` | `supplierId`, `invoiceNumber`, `purchaseDate`, `items[]` (`variantId`, `qty`, `unitPrice`, `tax`), `subtotal`, `taxTotal`, `grandTotal`, `paidAmount`, `paymentStatus` (`paid`/`partially_paid`/`unpaid`) | `supplierId → suppliers`, `items.variantId → productVariants` |
| `supplierPayments` | `supplierId`, `purchaseId`, `amount`, `method`, `date`, `notes` | `supplierId → suppliers`, `purchaseId → purchases` |
| `carts` | `customerId`, `items[]` (`variantId`, `qty`), `couponCode` | `customerId → users` (unique) |
| `wishlists` | `customerId`, `productIds[]` / `variantIds[]` | `customerId → users` (unique) |
| `coupons` | `code`, `discountType`, `value`, `minOrderAmount`, `validFrom`, `validTo`, `isActive` | Applied on Cart/Order checkout |
| `orders` | `orderNumber`, `customerId`, `items[]` (`variantId`, `nameSnapshot`, `qty`, `unitPrice`, `gstPercent`), `deliveryType` (`home_delivery`/`shop_pickup`), `deliveryAddress`, `notes`, `subtotal`, `discount`, `gstTotal`, `deliveryCharge`, `grandTotal`, `paymentMethod` (`cod`/`upi`/`online`), `paymentStatus`, `razorpayOrderId`, `razorpayPaymentId`, `status`, `assignedDeliveryBoyId`, `deliveryOtpHash`, `deliveryIssue`, `deliveredAt`, `cashCollected`, `cashCollectedAt` | `customerId → users`, `assignedDeliveryBoyId → users` |
| `orderTimelines` | `orderId`, `status`, `note`, `updatedBy`, `timestamp` | `orderId → orders`, `updatedBy → users` |
| `sales` | `invoiceNumber`, `saleType` (`offline`/`online`), `orderId` (optional), `customerId` (optional), `walkInCustomer`, `items[]`, `subtotal`, `discount`, `gstTotal`, `grandTotal`, `paymentMethod` (`cash`/`upi`/`card`/`online`), `paymentStatus`, `createdBy` | `customerId → users`, `orderId → orders` |
| `customerLedger` | `customerId`, `entryType` (`debit`/`credit`), `amount`, `refType`, `refId`, `notes`, `date` | `customerId → users` |
| `returns` | `orderId`, `customerId`, `items[]`, `reason`, `status` (`requested`/`approved`/`rejected`/`refunded`), `inspectionNotes`, `restockApproved`, `refundAmount`, `refundStatus`, `processedBy` | `orderId → orders`, `customerId → users` |
| `reviews` | `productId`, `customerId`, `orderId`, `rating`, `comment` | `productId → products`, `customerId → users` (verified purchase) |
| `notifications` | `userId`, `role`, `type`, `title`, `message`, `refType`, `refId`, `isRead` | `userId → users` |
| `settings` | `shopName`, `logoUrl`, `address`, `mobile`, `email`, `gstin`, `invoiceConfig`, `taxConfig`, `deliveryCharges`, `minOrderAmount`, `openingHours` | Singleton document |
| `counters` | `_id` (`invoice`, `order`), `seq` | Atomic increment via `findOneAndUpdate` |

### Key Indexes
- `users`: unique `email`, unique `mobile`, `role + isActive`
- `products`: `companyId`, `categoryId`, `isActive`, text index on `name` + `description`
- `productVariants`: unique `sku`, sparse unique `barcode`, `productId`, `stockQty`
- `orders`: unique `orderNumber`, `customerId + createdAt`, `assignedDeliveryBoyId + status`, `status`
- `sales`: unique `invoiceNumber`, `createdAt`, `customerId`
- `notifications`: `userId + isRead + createdAt`

---

## 9. Role-Based Access Control (Owner, Customer, Delivery Boy)

Matches Section 4 of the PRD:

| Functionality | Owner | Customer | Delivery Boy |
|---|---|---|---|
| Dashboard | Yes | Yes | Yes |
| Company Management | Yes | No | No |
| Category Management | Yes | No | No |
| Product Management | Yes | No | No |
| Browse Products | Yes | Yes | No |
| Inventory Management | Yes | No | No |
| Supplier Management | Yes | No | No |
| Purchase Management | Yes | No | No |
| Sales & Billing | Yes | No | No |
| Place Online Order | No | Yes | No |
| Manage All Orders | Yes | No | No |
| View Own Orders | Yes | Yes | Assigned Only |
| Assign / Reassign Delivery Boy | Yes | No | No |
| Update Delivery Status | No | No | Assigned Orders Only |
| Delivery OTP Verification | No | No | Yes |
| Customer Management | Yes | No | No |
| Reviews & Ratings | Manage | Yes (Purchased Only) | No |
| Reports & Analytics | Yes | No | No |
| Manage Staff (Delivery Boys) | Yes | No | No |
| Profile Management | Yes | Yes | Yes |

### Enforcement Rules
- Delivery Boy accounts are created **only** by the Owner; no public delivery boy registration endpoint exists.
- Deactivated users cannot log in and existing tokens are rejected immediately.
- Delivery Boys cannot independently cancel orders or modify order prices.
- Financial reports and supplier/purchase data are strictly Owner-only.
- Customers can only see active products and can only view/cancel their own eligible orders.

---

## 10. Complete Development Roadmap

| Phase | Name | Primary Focus |
|---|---|---|
| 1 | Project Setup & Core Architecture | Monorepo/repo setup, tooling, base configs, DB connection, layout shells |
| 2 | Authentication, RBAC & Settings | Login/register, JWT cookies, role guards, Owner-created staff, shop settings |
| 3 | Companies, Categories & Products | Brand/category CRUD, products with packaging variants, media uploads |
| 4 | Inventory, Suppliers & Purchases | Stock tracking, movements, alerts, damaged/expired, supplier ledger, purchase entries |
| 5 | Customer Storefront & Catalog | Home page, product browsing/search/filters, product details, wishlist |
| 6 | Shopping Cart, Checkout & Online Payments | Cart, coupons, GST/delivery calc, checkout, Razorpay integration |
| 7 | Order Management & Timeline | Full order lifecycle, status transitions, timeline audit log, customer tracking |
| 8 | Delivery Boy Portal & OTP Verification | Staff assignment, delivery workflow, issues, OTP verification, COD collection |
| 9 | Offline Sales, Billing & Customer Ledger | POS billing, walk-in customers, PDF invoices, customer ledger |
| 10 | Returns, Refunds & Reviews | Return requests, inspection, restocking, Razorpay refunds, verified reviews |
| 11 | Dashboards, Reports & Notifications | Owner/Customer/Delivery analytics, Recharts, PDF/CSV exports, Socket.IO/Email/SMS |
| 12 | QA Testing, Security Hardening & Deployment | E2E/integration tests, security audit, performance tuning, Vercel/Render deploy |

---

## 11. & 12. All 12 Development Phases — Tasks and Deliverables

### Phase 1: Project Setup & Core Architecture
- **Objective:** Establish the development environment, repository structure, coding standards, and skeleton frontend/backend applications without business features.
- **Features to Implement:** Health-check endpoint, centralized error/response utilities, database connection, environment config validation, base responsive layouts for 3 portals.
- **Backend Tasks:** Initialize Node.js + Express app, configure CORS/cookies/Helmet/rate-limiting, Mongoose connection with transaction support check, logger setup, `GET /api/v1/health`.
- **Frontend Tasks:** Initialize Next.js + Tailwind CSS app, configure API client helper, route groups `(public)`, `(customer)`, `(owner)`, `(delivery)`, base design tokens & reusable UI primitives.
- **Database Tasks:** Provision MongoDB dev instance/Atlas cluster (replica set enabled), configure `counters` collection helper.
- **Expected Deliverables:** Running frontend & backend skeletons, `.env.example` files, linting/formatting config, updated `DEVELOPMENT_LOG.md`.
- **Testing Requirements:** Health check returns `200`, DB connects cleanly, frontend reaches backend with CORS + credentials.
- **Completion Criteria:** Both servers boot cleanly from documented commands with zero errors.

### Phase 2: Authentication, RBAC & Shop Settings
- **Objective:** Implement secure authentication for all three roles, strict server-side RBAC, Owner-only Delivery Boy account creation, and Shop Settings.
- **Features to Implement:** Customer registration/login/logout, forgot/reset password, profile management, Owner-created Delivery Boy accounts, activate/deactivate users, Shop Settings CRUD.
- **Backend Tasks:** `users`, `settings` models; password hashing; JWT HTTP-only cookie issuance/refresh/logout; `authenticate` & `authorize(roles)` middleware checking `isActive`; password reset token flow; Owner endpoints to create/edit/toggle Delivery Boys; `GET/PUT /api/v1/settings`.
- **Frontend Tasks:** Login, Customer Register, Forgot/Reset Password pages; Profile & Change Password pages per role; Owner Delivery Boy management page (add/edit/activate/deactivate/profile); Owner Shop Settings page.
- **Database Tasks:** Indexes on `users.email`, `users.mobile`, `users.role`; seed initial Owner account (via script, not hardcoded password) and default `settings` document.
- **Expected Deliverables:** Complete auth + RBAC foundation across all roles and configurable shop settings.
- **Testing Requirements:** Role isolation tests (403 across roles), deactivated user blocked on login and API call, public Delivery Boy registration absent.
- **Completion Criteria:** All 3 roles authenticate securely and cannot access unauthorized routes or APIs.

### Phase 3: Companies, Categories & Product Management
- **Objective:** Enable the Owner to build the multi-brand lubricant catalog with variant-level packaging sizes, pricing, and media.
- **Features to Implement:** Company CRUD & logo upload, Category CRUD & image upload (with 9 PRD default categories), Product CRUD, Product Variants (packaging sizes with individual SKU/barcode, prices, GST%, stock, min stock), search/filter.
- **Backend Tasks:** `companies`, `categories`, `products`, `productVariants` models; Cloudinary upload service; CRUD APIs with pagination, brand/category/vehicle/grade filters, soft deactivation; validation schemas.
- **Frontend Tasks:** Owner Company, Category, and Product management pages with image uploaders, variant editor table, search, and filters.
- **Database Tasks:** Indexes on `companyId`, `categoryId`, `sku`, `barcode`, text index on product name/description; seed the 9 default categories from the PRD.
- **Expected Deliverables:** Full Owner catalog management with multi-variant products and Cloudinary media.
- **Testing Requirements:** Duplicate SKU rejection, variant price/stock isolation, company/category deactivation behavior, upload validation.
- **Completion Criteria:** Owner can create companies, categories, and multi-variant products with images and filter them accurately.

### Phase 4: Inventory, Suppliers & Purchase Management
- **Objective:** Implement accurate inventory control, stock movement auditing, supplier records, and purchase entries that auto-increment stock.
- **Features to Implement:** Current stock view, add/update/adjust stock, low/out-of-stock alerts, damaged/expired tracking, stock movement history, product-wise stock reports, Supplier CRUD + payments + outstanding balance, Purchase entries (paid/partially paid/unpaid) with auto stock increase.
- **Backend Tasks:** `stockMovements`, `suppliers`, `purchases`, `supplierPayments` models; transactional Purchase creation service that increments `productVariants.stockQty`, logs `stockMovements`, and updates supplier balance; stock adjustment/damaged/expired APIs.
- **Frontend Tasks:** Owner Inventory dashboard (alerts, adjustments, history), Supplier management & payment ledger pages, Purchase entry form & history.
- **Database Tasks:** Compound indexes on `stockMovements` (`variantId + createdAt`), `purchases` (`supplierId + purchaseDate`), `productVariants.stockQty`.
- **Expected Deliverables:** Fully audited, transaction-safe inventory and supplier purchase workflow.
- **Testing Requirements:** Purchase atomically increases stock and logs movement; negative stock prevented; partial supplier payment updates outstanding balance accurately.
- **Completion Criteria:** Saving a purchase reliably updates inventory and supplier balances; every stock change has a movement record.

### Phase 5: Customer Storefront & Catalog Browsing
- **Objective:** Deliver the public/customer-facing storefront with browsing, search, filters, product details, and wishlist.
- **Features to Implement:** Home page (promotional banner, featured companies, popular/best-selling/new arrival/recommended products, categories, special offers), Browse/Search/Filter (company, category, vehicle type, oil grade, price range, sort by price/popularity), Product Details (variant selector showing price/MRP/discount/stock/specs), Wishlist.
- **Backend Tasks:** Public catalog APIs (only active products/companies/categories) with pagination & sorting; `wishlists` model & CRUD + move-to-cart endpoint.
- **Frontend Tasks:** Responsive Customer Home, Product Listing (filters + sort + pagination), Product Detail page (variant switcher, stock badge, specs), Wishlist page.
- **Database Tasks:** Ensure catalog query indexes prevent collection scans; optimize image transforms via Cloudinary URL params.
- **Expected Deliverables:** Fast, responsive online catalog and wishlist for customers.
- **Testing Requirements:** Inactive/deleted products never appear to customers; filters, search, and pagination return accurate subsets.
- **Completion Criteria:** Customers can discover, filter, inspect variants, and wishlist active products on mobile and desktop.

### Phase 6: Shopping Cart, Checkout & Online Payments
- **Objective:** Enable customers to add variants to cart, apply coupons, calculate GST/delivery charges, and complete checkout with COD, UPI, or Razorpay online payment.
- **Features to Implement:** Cart CRUD, subtotal/coupon/GST/delivery charge calculation, stock validation before checkout, Checkout form (address/pickup, notes, payment method), Razorpay order creation & verification, webhook handler.
- **Backend Tasks:** `carts`, `addresses`, `coupons` models; pricing calculation service (single source of truth on backend); stock availability check; Razorpay order + HMAC signature verification + webhook endpoint.
- **Frontend Tasks:** Cart drawer/page, Checkout flow (saved/new address selector, Home Delivery vs Shop Pickup, payment selector, order summary), Razorpay checkout integration, order confirmation screen.
- **Database Tasks:** Unique index on `carts.customerId`; index on `coupons.code` and `addresses.userId`.
- **Expected Deliverables:** End-to-end checkout with server-calculated totals and verified online payments.
- **Testing Requirements:** Out-of-stock or over-quantity items blocked at cart/checkout; client cannot tamper with prices/totals; failed/unverified payment does not mark order paid.
- **Completion Criteria:** Customers can place valid orders via COD/UPI/Online payment with accurate server-side totals.

### Phase 7: Order Management & Chronological Timeline
- **Objective:** Build the complete Owner and Customer order management workflows with strict state transitions and timeline auditing.
- **Features to Implement:** Order list/detail views, Owner actions (confirm, reject, process, ready for dispatch, assign/reassign delivery boy, cancel), Customer actions (my orders, order detail, chronological tracking timeline, cancel eligible orders, reorder), order timeline logging.
- **Backend Tasks:** `orders`, `orderTimelines` models; state-machine validator enforcing valid status transitions and responsible roles; transactional stock reservation/deduction on confirm and restoration on cancel; reorder endpoint.
- **Frontend Tasks:** Owner Orders table/filters/detail/action panel; Customer My Orders & Order Tracking page with visual timeline and assigned delivery boy info.
- **Database Tasks:** Indexes on `orders.orderNumber`, `orders.customerId + createdAt`, `orders.status`, `orderTimelines.orderId`.
- **Expected Deliverables:** Reliable order lifecycle management shared by Owner and Customer views.
- **Testing Requirements:** Invalid status transitions rejected; cancellation restores stock once (idempotent); customers cannot view other customers' orders.
- **Completion Criteria:** Orders move cleanly from Pending to Ready for Dispatch/Assigned/Cancelled with complete audit timelines.

### Phase 8: Delivery Boy Portal & OTP Verification
- **Objective:** Implement the isolated Delivery Boy portal for managing assigned orders, reporting issues, verifying delivery OTPs, and recording COD collections.
- **Features to Implement:** Delivery Dashboard KPIs, Assigned Orders list (scoped strictly to logged-in delivery boy), Accept/Start/Out for Delivery/Deliver flow, Issue reporting (Customer Unavailable, Address Not Found, Customer Rejected Order, Delivery Failed), Call Customer link, OTP generation & verification, COD cash collection tracking, Delivery History & Profile/Stats.
- **Backend Tasks:** Scoped delivery endpoints (`assignedDeliveryBoyId === req.user.id`); secure hashed OTP generation (sent to customer) with verification + expiry/attempt limit; issue reporting API; COD collection recording API; Owner delivery performance aggregation.
- **Frontend Tasks:** Mobile-first Delivery Boy Dashboard, Assigned Orders list, Delivery Detail (contact, map/address, instructions, status actions, OTP input modal, COD collection confirm), Delivery History, Profile page.
- **Database Tasks:** Index on `orders.assignedDeliveryBoyId + status`; store `deliveryOtpHash` (never plain text).
- **Expected Deliverables:** Complete OTP-gated delivery workflow and COD collection ledger.
- **Testing Requirements:** Delivery boy cannot view unassigned orders, cancel orders, or mark delivered without valid OTP; invalid OTP fails cleanly.
- **Completion Criteria:** Delivery completes only upon valid OTP verification; COD collection and timestamps are recorded accurately.

### Phase 9: Offline Sales, Billing & Customer Ledger
- **Objective:** Enable the Owner to create offline POS sales, generate unique GST invoices (PDF/print), manage customers, and track customer ledgers/outstanding payments.
- **Features to Implement:** Offline POS Sale (select existing or add walk-in customer, multi-product, quantities, discount, GST, payment method: Cash/UPI/Card/Online), unique invoice numbering & PDF/print view, Customer Management (list, add, edit, profile, order/purchase history, ledger, outstanding payments).
- **Backend Tasks:** `sales`, `customerLedger` models; transactional offline sale service deducting stock + logging `stockMovements` + incrementing `counters.invoice` + updating ledger; PDF invoice generator; customer CRUD & ledger APIs.
- **Frontend Tasks:** Owner POS/Billing screen (fast variant lookup, live totals, print/PDF invoice button); Owner Customers list, detail, history, and ledger pages.
- **Database Tasks:** Unique index on `sales.invoiceNumber`; index on `customerLedger.customerId + date`.
- **Expected Deliverables:** Working offline billing/invoicing and customer ledger system.
- **Testing Requirements:** Stock deducted atomically on sale; overselling blocked; invoice numbers strictly unique under concurrent requests.
- **Completion Criteria:** Owner can bill walk-in or registered customers, print/download GST invoices, and manage customer balances.

### Phase 10: Returns, Refunds & Reviews/Ratings
- **Objective:** Complete post-delivery workflows including return inspection/restocking, refund processing, and verified-purchase product reviews.
- **Features to Implement:** Return request creation, Owner approve/reject, inspection notes, conditional inventory restock (only after inspection & approval), refund processing & history; Customer rating/review/edit on purchased products, Owner review moderation.
- **Backend Tasks:** `returns`, `reviews` models; return workflow service (restocks `productVariants` + logs `stockMovements` only when `restockApproved === true`); Razorpay refund integration; verified-purchase check on review creation.
- **Frontend Tasks:** Owner Returns & Refunds management page; Customer return request flow; Customer review form/list on Product Detail page; Owner review moderation view.
- **Database Tasks:** Index on `returns.orderId`, `returns.status`; unique compound index on `reviews` (`productId + customerId`).
- **Expected Deliverables:** Audited return/refund pipeline and verified review system.
- **Testing Requirements:** Rejected/uninspected returns do not restock inventory; customers cannot review unpurchased products.
- **Completion Criteria:** Returns, restocks, refunds, and verified reviews operate end-to-end per PRD rules.

### Phase 11: Dashboards, Reports & Notifications
- **Objective:** Build analytics dashboards for all roles, exportable business reports (PDF/CSV), and real-time/multi-channel notifications.
- **Features to Implement:**
  - Owner Dashboard KPIs & Recharts (daily sales, monthly revenue, order status distribution, top-selling products, brand-wise sales, recent orders/transactions).
  - 14 PRD Reports with date filters and PDF/CSV export: Daily/Weekly/Monthly/Yearly Sales, Product-wise/Brand-wise/Category-wise Sales, Purchase, Inventory, Low Stock, Profit & Loss, GST, Delivery Performance, Customer Purchase.
  - Role-specific in-app + email/SMS notifications (Socket.IO) for all events listed in PRD Section 8.
- **Backend Tasks:** MongoDB aggregation pipelines for KPIs & reports; PDF & CSV streaming exporters; `notifications` model + Socket.IO rooms + email/SMS dispatch hooks on order/stock/delivery/payment/return events.
- **Frontend Tasks:** Owner Dashboard with Recharts, Reports Center with date pickers and export buttons, Notification bell/drawer with real-time updates and unread counts across all 3 roles.
- **Database Tasks:** Verify aggregation indexes on `sales.createdAt`, `orders.createdAt`, `purchases.purchaseDate`, `notifications.userId + isRead`.
- **Expected Deliverables:** Complete analytics, reporting exports, and live notification system.
- **Testing Requirements:** Report totals match raw sales/purchase/inventory records; non-owners blocked from reports (403); real-time alerts deliver only to intended recipients.
- **Completion Criteria:** All 14 reports export cleanly as PDF/CSV and match transactional data.

### Phase 12: QA Testing, Security Hardening & Deployment
- **Objective:** Validate the entire platform end-to-end, harden security/performance, and deploy to production.
- **Features to Implement:** Automated test suite, security hardening, performance/image optimization, production deployment & monitoring.
- **Backend Tasks:** Rate limiting, Helmet headers, strict CORS allowlist, input sanitization, log review, graceful shutdown, production env setup on Render.
- **Frontend Tasks:** Build optimization, Lighthouse/responsive QA (desktop, laptop, tablet, mobile), error boundaries, loading skeletons, production deploy on Vercel.
- **Database Tasks:** MongoDB Atlas production cluster, automated backups, IP allowlist, index review.
- **Expected Deliverables:** Deployed production application, completed `docs/reports/TESTING_REPORT.md`, completed `docs/deployment/DEPLOYMENT_GUIDE.md`.
- **Testing Requirements:** Full E2E walkthrough of all 5 PRD workflows (Product, Purchase, Customer Order, Delivery + OTP, Offline Sales), RBAC penetration checks, payment webhook tests.
- **Completion Criteria:** All 13 PRD Project Success Criteria verified in staging/production.

---

## 13. API Development Strategy

- **Base Path:** `/api/v1` (versioned RESTful API).
- **Resource Grouping:** `/auth`, `/settings`, `/companies`, `/categories`, `/products`, `/variants`, `/inventory`, `/suppliers`, `/purchases`, `/customers`, `/cart`, `/wishlist`, `/coupons`, `/orders`, `/deliveries`, `/sales`, `/returns`, `/reviews`, `/reports`, `/notifications`.
- **Query Standards:** Consistent `?page=1&limit=20&search=...&sort=...&from=...&to=...` parameters for all list endpoints.
- **Validation:** Schema validation middleware (e.g., Zod / Joi) on `body`, `params`, and `query` before controller execution.
- **Idempotency:** Safe retries for payment webhooks, order cancellations, and stock restoration checks.
- **Documentation:** Maintain API contract specs (OpenAPI/Swagger or Postman collection) alongside each phase.

---

## 14. Authentication and Security Strategy

- **Passwords:** Hash with `bcrypt` (cost ≥ 10) or `argon2`. Never return `passwordHash` in API responses.
- **Sessions:** Signed JWT stored in `HttpOnly`, `Secure` (prod), `SameSite=Lax/None` cookies to mitigate XSS token theft.
- **Authorization:** Server-side `authenticate` + `authorize(...roles)` + resource-ownership checks (e.g., customer owns order; delivery boy is assigned order).
- **Deactivated Accounts:** Every authenticated request verifies `isActive === true`.
- **OTP Security:** Cryptographically random 6-digit OTP stored as a hash with expiration and max retry limit.
- **Payments:** Verify Razorpay HMAC signature server-side and handle webhooks using raw body verification.
- **Hardening:** Helmet headers, CORS restricted to allowed frontend origins, rate limiting on auth/OTP endpoints, input sanitization against NoSQL injection (`$gt`, `$where`), strict file-type/size validation for uploads.

---

## 15. Testing Strategy

- **Unit Tests:** Pricing/GST/discount calculations, OTP verification, state-machine transitions, invoice numbering, report math.
- **Integration Tests:** API endpoints with in-memory/test MongoDB replica set covering auth, RBAC, transactions, stock reservation/restoration, and purchases.
- **End-to-End (E2E) Tests:** Critical user flows across desktop and mobile viewports (Product setup → Purchase → Customer Order → Delivery + OTP → Offline Sale → Return/Refund).
- **Security Checks:** Cross-role access tests (Customer/Delivery Boy hitting Owner routes), IDOR checks on orders/invoices, deactivated user checks, price-tampering checks.
- **Documentation:** All test runs, bugs, and sign-offs logged in `docs/reports/TESTING_REPORT.md`.

---

## 16. Deployment Strategy

- **Environments:** `development` (local), `staging` (preview/QA), `production` (live).
- **Frontend:** Vercel connected to the repository with automatic preview builds and production env vars (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`).
- **Backend:** Render Web Service with production env vars (`MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_*`, `RAZORPAY_*`, `EMAIL_*`/`SMS_*`, `FRONTEND_URL`).
- **Database:** MongoDB Atlas (replica set required for transactions) with automated daily backups and restricted network access.
- **Post-Deploy Checklist:** Health check, CORS/cookie verification across domains, Razorpay webhook URL registration, Socket.IO connectivity check, seed Owner account safely.
- **Runbook:** Full steps documented in `docs/deployment/DEPLOYMENT_GUIDE.md` during Phase 12.

---

## 17. Dependencies Between Development Phases

```text
Phase 1 (Setup)
  └── Phase 2 (Auth, RBAC & Settings)
        ├── Phase 3 (Companies, Categories & Products)
        │     ├── Phase 4 (Inventory, Suppliers & Purchases)
        │     └── Phase 5 (Customer Storefront & Catalog)
        │           └── Phase 6 (Cart, Checkout & Payments)
        │                 └── Phase 7 (Order Management & Timeline)
        │                       ├── Phase 8 (Delivery Boy Portal & OTP)
        │                       └── Phase 10 (Returns, Refunds & Reviews)
        ├── Phase 9 (Offline Sales, Billing & Customer Ledger)  [depends on Phases 2, 3, 4]
        └── Phase 11 (Dashboards, Reports & Notifications)      [depends on Phases 4, 7, 8, 9, 10]
              └── Phase 12 (QA, Security Hardening & Deployment)
```

---

## 18. Ambiguities & Open Questions (Clarification Needed Before Implementation)

To avoid unsupported assumptions, the following items from the PRD need confirmation before coding begins:

1. **Stock Deduction Timing (Section 3.1.E vs 5.3):** Should stock be *reserved* immediately when a Customer places a `Pending` order (to prevent two customers ordering the last unit simultaneously), or deducted only when the Owner changes the status to `Confirmed`?
2. **Order Status Naming Consistency (Section 3.1.H vs 6):** Section 3.1.H lists 9 statuses (`Assigned to Delivery Boy`, etc.), while Section 6 lists 11 statuses (`Assigned`, `Accepted`, `Delivery Failed`). Confirm the canonical enum list (recommended: the 11-status list in Section 6).
3. **UPI Payment Flow (Section 3.1.J & 3.2.F):** Will online **UPI** be processed inside Razorpay checkout (recommended) or recorded as manual UPI transfer requiring Owner verification?
4. **Delivery OTP Channel (Section 3.3.F & 8):** Which channel will deliver the OTP to customers (SMS, WhatsApp, Email, and/or visible inside the Customer Order Tracking page)?
5. **Eligible Cancellation Window (Section 3.2.G):** Up to which order status can a Customer cancel an order (e.g., `Pending` and `Confirmed` only, before `Processing` or `Out for Delivery`)?
6. **GST Calculation Rule (Section 3.1.D, 3.1.J, 3.2.E):** Are product `sellingPrice` and `MRP` **GST-inclusive** or **GST-exclusive**?
7. **Money Precision & Currency:** Confirm INR (₹) as the single currency and whether prices are stored as integer paise or `Decimal128`.
8. **Repository Layout:** Confirm whether to use a single monorepo (`frontend/` + `backend/`) or separate repositories.
9. **TypeScript vs JavaScript:** Confirm TypeScript (recommended for type safety across API contracts) or plain JavaScript for frontend and backend.
10. **Coupon Management Scope (Section 3.2.E vs 12):** Cart mentions "Apply Coupon", while Future Enhancements lists "Discount and Coupon Management". Should basic Owner coupon creation be included in Phase 6 or deferred?
11. **Tax/Invoice Details:** Does the shop require CGST/SGST (intra-state) vs IGST (inter-state) split on invoices, or a single GST line item?
