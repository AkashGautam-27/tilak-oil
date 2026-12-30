# TILAK OIL
## Product Requirements Document (PRD)

**Project Name:** Tilak Oil  
**Project Type:** Automobile Oil Shop Management & E-Commerce Platform  
**Version:** 1.0  
**Primary Roles:** Owner, Customer, Delivery Boy

---

# 1. Project Overview

Tilak Oil is a web-based automobile lubricants shop management and online ordering platform.

The shop sells automobile oils and lubricants from multiple companies and brands, including Castrol, Mobil, Shell, Servo, Gulf, Motul, etc.

The platform will allow the shop owner to manage the complete business, including products, companies, inventory, purchases, sales, customers, orders, delivery operations, billing and financial reports.

Customers will be able to browse available automobile products, search by brand or vehicle type, add products to their cart, place orders and track deliveries.

Delivery Boys will receive assigned orders, manage their deliveries and update delivery statuses.

The application will have three separate role-based dashboards with appropriate permissions.

# 2. Project Objectives

1. Digitize the complete oil shop management process.
2. Manage multiple companies and their products from a single platform.
3. Maintain accurate inventory and stock records.
4. Enable customers to purchase products online.
5. Provide an efficient order assignment and delivery management system.
6. Generate invoices and sales reports.
7. Track business revenue, purchases and profits.
8. Provide a smooth and responsive user experience.

# 3. User Roles & Permissions

The application will have exactly three primary roles:

1. Owner
2. Customer
3. Delivery Boy

## 3.1 OWNER (ADMIN)

The Owner has complete control over the business and application.

### A. Dashboard

Display important business information:

- Total Products
- Total Companies
- Total Categories
- Total Customers
- Total Orders
- Pending Orders
- Processing Orders
- Completed Orders
- Total Sales
- Today's Revenue
- Monthly Revenue
- Total Purchase Amount
- Estimated Profit
- Low Stock Products
- Active Delivery Boys

Dashboard analytics:
- Daily sales chart
- Monthly revenue chart
- Order status distribution
- Top-selling products
- Brand-wise sales
- Recent orders
- Recent transactions

### B. Company Management

The owner can manage multiple automobile oil companies.

Functionalities:
- Add Company
- Edit Company
- Delete Company
- Upload Company Logo
- View Company Details
- Activate/Deactivate Company
- View Products by Company

Company information:
- Company Name
- Company Logo
- Description
- Contact Information
- Website (optional)
- Status

### C. Category Management

Manage different automobile oil categories.

Default categories:
- Engine Oil
- Gear Oil
- Brake Oil
- Coolant
- Grease
- Transmission Oil
- Hydraulic Oil
- Chain Lubricant
- Other Lubricants

Functionalities:
- Add Category
- Edit Category
- Delete Category
- Upload Category Image
- Activate/Deactivate Category

### D. Product Management

The owner can manage all products available in the shop.

Product information:
- Product Name
- Company/Brand
- Category
- Product Description
- Product Image
- SKU / Barcode
- Vehicle Compatibility
- Oil Grade (5W-30, 10W-40, 15W-40 etc.)
- Packaging Size (500ml, 1L, 3L, 5L etc.)
- Purchase Price
- Selling Price
- MRP
- GST Percentage
- Available Stock
- Minimum Stock Level
- Product Status

Functionalities:
- Add Product
- Edit Product
- Delete Product
- View Product Details
- Search Products
- Filter by Brand
- Filter by Category
- Filter by Vehicle Type
- Manage Product Variants
- Update Product Pricing
- Manage Product Availability

Important: Different packaging sizes of the same oil should be manageable as separate variants with individual prices and stock quantities.

### E. Inventory Management

The inventory module will maintain accurate stock information.

Functionalities:
- View Current Stock
- Add Stock
- Update Stock
- Stock Adjustment
- Low Stock Alerts
- Out of Stock Alerts
- Damaged Product Management
- Expired Product Management (where applicable)
- Stock Movement History
- Product-wise Stock Reports

Inventory rules:
- Stock increases when new purchases are recorded.
- Stock decreases when an order is confirmed according to the defined fulfillment process.
- Cancelled orders should restore reserved stock.
- Returned products should be added back only after inspection and approval.
- The system must prevent sales beyond available stock.

### F. Supplier Management

Manage the suppliers from whom the shop purchases products.

Supplier information:
- Supplier Name
- Company Name
- Contact Number
- Email
- Address
- GSTIN (optional)

Functionalities:
- Add Supplier
- Edit Supplier
- Delete/Deactivate Supplier
- View Supplier Details
- Supplier Purchase History
- Supplier Payment Records
- Supplier Outstanding Balance

### G. Purchase Management

Maintain records of products purchased from suppliers.

Functionalities:
- Create Purchase Entry
- Select Supplier
- Add Multiple Products
- Enter Product Quantity
- Enter Purchase Price
- Apply Tax
- Add Invoice Number
- Select Purchase Date
- Record Payment Status
- Generate Purchase Report

Purchase statuses:
- Paid
- Partially Paid
- Unpaid

After saving a purchase entry, the corresponding product inventory must increase.

### H. Order Management

The owner can manage all customer orders.

Functionalities:
- View All Orders
- View Order Details
- Confirm Orders
- Reject Orders
- Process Orders
- Mark Orders Ready for Dispatch
- Assign Delivery Boy
- Reassign Delivery Boy
- Cancel Orders
- Manage Returns
- View Order History

Order statuses:

1. Pending
2. Confirmed
3. Processing
4. Ready for Dispatch
5. Assigned to Delivery Boy
6. Out for Delivery
7. Delivered
8. Cancelled
9. Returned

The owner can view:
- Customer Information
- Ordered Products
- Product Quantities
- Total Amount
- Payment Method
- Payment Status
- Delivery Address
- Assigned Delivery Boy
- Order Timeline

### I. Delivery Boy Management

The owner can manage delivery staff.

Functionalities:
- Add Delivery Boy
- Edit Delivery Boy Details
- Activate/Deactivate Account
- View Delivery Boy Profile
- Assign Orders
- Reassign Orders
- View Assigned Deliveries
- View Completed Deliveries
- View Cancelled Deliveries
- Track Delivery Performance

Delivery Boy information:
- Full Name
- Mobile Number
- Email
- Profile Image
- Address
- Password/Account Credentials
- Account Status

### J. Sales & Billing Management

The owner can manage offline and online sales.

Offline Sales:
- Create New Sale
- Add Multiple Products
- Select Existing Customer
- Add Walk-in Customer
- Update Quantities
- Apply Discounts
- Calculate GST
- Select Payment Method
- Generate Invoice
- Print Invoice

Payment methods:
- Cash
- UPI
- Card
- Online Payment

Billing information:
- Invoice Number
- Customer Details
- Product Details
- Quantity
- Unit Price
- Discount
- GST
- Final Amount
- Payment Status
- Transaction Date

### K. Customer Management

Functionalities:
- View All Customers
- Add Customer
- Edit Customer
- View Customer Profile
- View Purchase History
- View Order History
- View Customer Ledger
- Manage Outstanding Payments

### L. Return & Refund Management

Functionalities:
- View Return Requests
- Approve/Reject Return Requests
- Record Return Reason
- Inspect Returned Products
- Update Inventory
- Process Refunds
- Maintain Return History

### M. Reports & Analytics

Business reports:
- Daily Sales Report
- Weekly Sales Report
- Monthly Sales Report
- Yearly Sales Report
- Product-wise Sales Report
- Brand-wise Sales Report
- Category-wise Sales Report
- Purchase Report
- Inventory Report
- Low Stock Report
- Profit & Loss Report
- GST Report
- Delivery Performance Report
- Customer Purchase Report

Allow reports to be filtered by date and exported as PDF or CSV.

### N. Settings

- Shop Name
- Shop Logo
- Shop Address
- Contact Number
- Email
- GSTIN
- Invoice Configuration
- Tax Configuration
- Delivery Charges
- Minimum Order Amount
- Shop Opening/Closing Information
- Owner Profile
- Password Management

---

## 3.2 CUSTOMER

The Customer can browse products and purchase automobile oils through the platform.

### A. Customer Authentication

Functionalities:
- Customer Registration
- Login
- Logout
- Forgot Password
- Password Reset
- Profile Management

Registration information:
- Full Name
- Mobile Number
- Email
- Password

### B. Customer Dashboard / Home Page

Display:
- Promotional Banner
- Featured Companies
- Popular Products
- Best-Selling Products
- New Arrivals
- Product Categories
- Recommended Products
- Special Offers

### C. Product Browsing

Customers can browse all available products.

Functionalities:
- View All Products
- Browse by Company
- Browse by Category
- Browse by Vehicle Type
- Browse by Oil Grade
- Search Products
- Filter by Price
- Sort by Price
- Sort by Popularity
- View Available Stock

### D. Product Details

Display:
- Product Images
- Product Name
- Brand
- Category
- Description
- Oil Grade
- Compatible Vehicle Types
- Packaging Size
- Selling Price
- MRP
- Discount
- Availability
- Product Specifications

### E. Shopping Cart

Functionalities:
- Add to Cart
- Remove from Cart
- Update Quantity
- View Cart
- Calculate Subtotal
- Apply Coupon
- Calculate GST
- Calculate Delivery Charges
- View Final Amount

The system must validate product availability before checkout.

### F. Checkout

Checkout information:
- Customer Name
- Mobile Number
- Delivery Address
- City
- State
- PIN Code
- Order Notes (optional)

Delivery options:
- Home Delivery
- Shop Pickup

Payment options:
- Cash on Delivery
- UPI
- Online Payment

Order summary:
- Products
- Quantities
- Subtotal
- Discount
- GST
- Delivery Charges
- Final Amount

### G. Order Management

Functionalities:
- Place Order
- View My Orders
- View Order Details
- Track Order
- Cancel Eligible Orders
- View Order Status
- View Delivery Information
- Reorder Products

### H. Order Tracking

Display a chronological order timeline:

1. Order Placed
2. Order Confirmed
3. Processing
4. Ready for Dispatch
5. Delivery Boy Assigned
6. Out for Delivery
7. Delivered

Display delivery boy information once assigned:
- Name
- Contact Number
- Delivery Status

### I. Wishlist

Functionalities:
- Add Product to Wishlist
- Remove Product from Wishlist
- View Wishlist
- Move Product to Cart

### J. Customer Profile

Functionalities:
- View Profile
- Edit Profile
- Change Password
- Manage Multiple Addresses
- View Order History
- View Payment History
- Manage Wishlist

### K. Reviews & Ratings

Functionalities:
- Rate Purchased Products
- Write Product Reviews
- Edit Own Review
- View Other Customers' Reviews

Only customers who have purchased a product should be allowed to review it.

---

## 3.3 DELIVERY BOY

The Delivery Boy will manage the orders assigned by the owner and complete deliveries.

### A. Delivery Boy Authentication

Functionalities:
- Login
- Logout
- Forgot Password
- Change Password
- View Profile

Delivery Boy accounts will be created and managed by the owner.

Public delivery boy registration will not be available.

### B. Delivery Dashboard

Display:
- Total Assigned Orders
- Pending Deliveries
- Today's Deliveries
- Completed Deliveries
- Cancelled Deliveries
- Active Delivery Tasks

### C. Assigned Orders

The Delivery Boy can view only orders assigned to their account.

Order information:
- Order ID
- Customer Name
- Customer Mobile Number
- Delivery Address
- Ordered Products
- Product Quantities
- Total Order Amount
- Payment Method
- Payment Status
- Order Date

### D. Delivery Management

Functionalities:
- View Assigned Orders
- Accept Assigned Delivery
- View Delivery Details
- Start Delivery
- Mark Order as Out for Delivery
- Mark Order as Delivered
- Report Delivery Issue
- View Delivery History

Delivery status flow:

1. Assigned
2. Accepted
3. Out for Delivery
4. Delivered

Additional issue statuses:
- Customer Unavailable
- Address Not Found
- Customer Rejected Order
- Delivery Failed

Delivery Boys cannot independently cancel orders or modify order prices.

### E. Customer Communication

Functionalities:
- Call Customer
- View Customer Contact Details
- View Delivery Address
- View Special Delivery Instructions

### F. Delivery Confirmation

Before marking an order as delivered, the delivery boy must confirm delivery.

Confirmation options:
- Enter Delivery OTP
- Confirm Delivery
- Record Delivery Time

For OTP verification:
- A unique OTP is generated for the order.
- Customer receives the OTP.
- Delivery Boy enters the OTP.
- The system verifies the OTP.
- Order status changes to Delivered.

### G. Payment Collection

For Cash on Delivery orders:

- View Amount to Collect
- Mark Cash as Collected
- Record Collection Details
- View Payment Collection History

For online prepaid orders, the delivery boy should see that payment is already completed.

### H. Delivery History

Functionalities:
- View Completed Deliveries
- View Failed Deliveries
- View Cancelled Deliveries
- View Delivery Dates
- View Payment Collection Records

### I. Delivery Boy Profile

- View Personal Details
- Update Profile Image
- Change Password
- View Account Status
- View Delivery Statistics

---

# 4. Role-Based Access Control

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
| Assign Delivery Boy | Yes | No | No |
| Update Delivery Status | No | No | Assigned Orders |
| Delivery OTP Verification | No | No | Yes |
| Customer Management | Yes | No | No |
| Reviews & Ratings | Manage | Yes | No |
| Reports & Analytics | Yes | No | No |
| Manage Staff | Yes | No | No |
| Profile Management | Yes | Yes | Yes |

# 5. Complete Business Workflow

## 5.1 Product Management Workflow

1. Owner creates a company.
2. Owner creates product categories.
3. Owner adds products.
4. Owner adds product variants and pricing.
5. Owner records available stock.
6. Products become visible to customers.

## 5.2 Purchase Workflow

1. Owner adds supplier details.
2. Owner creates a purchase entry.
3. Owner selects supplier.
4. Owner adds purchased products and quantities.
5. Owner records purchase invoice.
6. System updates inventory automatically.

## 5.3 Customer Order Workflow

1. Customer registers or logs in.
2. Customer browses products.
3. Customer adds products to cart.
4. Customer proceeds to checkout.
5. Customer selects delivery or shop pickup.
6. Customer selects payment method.
7. Customer places an order.
8. Owner receives the order notification.
9. Owner confirms the order.
10. Owner processes and prepares products.
11. Owner assigns a Delivery Boy for home delivery.
12. Delivery Boy completes the delivery.
13. Customer verifies delivery using OTP.
14. Order is marked as Delivered.

## 5.4 Delivery Workflow

1. Owner assigns an order to a Delivery Boy.
2. Delivery Boy receives a notification.
3. Delivery Boy views order information.
4. Delivery Boy accepts the assignment.
5. Delivery Boy starts the delivery.
6. Status changes to Out for Delivery.
7. Delivery Boy contacts the customer if required.
8. Delivery Boy reaches the delivery address.
9. Customer shares the delivery OTP.
10. Delivery Boy verifies OTP.
11. Order status changes to Delivered.

## 5.5 Offline Sales Workflow

1. Customer visits the physical shop.
2. Owner opens the sales/billing module.
3. Owner selects or adds a customer.
4. Owner adds products to the bill.
5. Owner enters quantities.
6. System calculates the total amount and GST.
7. Owner selects payment method.
8. Owner confirms the sale.
9. System deducts stock.
10. System generates the invoice.

---

# 6. Order Status Management

The application must maintain a consistent order status system.

| Status | Responsible Role |
|---|---|
| Pending | System |
| Confirmed | Owner |
| Processing | Owner |
| Ready for Dispatch | Owner |
| Assigned | Owner |
| Accepted | Delivery Boy |
| Out for Delivery | Delivery Boy |
| Delivered | Delivery Boy + OTP |
| Cancelled | Owner / Eligible Customer |
| Delivery Failed | Delivery Boy |
| Returned | Owner |

Every order status change should be recorded in an order timeline with timestamp and responsible user.

---

# 7. Important Business Rules

1. Only the owner can add, edit or delete companies.
2. Only the owner can add or modify product information.
3. Customers can only see active products.
4. Out-of-stock products cannot be ordered.
5. Customers can only view their own orders.
6. Delivery Boys can only access orders assigned to them.
7. Delivery Boys cannot access owner or customer dashboards.
8. Only the owner can assign and reassign delivery orders.
9. Stock must be updated consistently when orders are placed, cancelled or returned.
10. A delivery cannot be marked completed without valid OTP verification.
11. Online payment status must be verified through the payment gateway.
12. Every invoice must have a unique invoice number.
13. All important business transactions must be recorded.
14. Financial reports must be accessible only to the owner.
15. Deactivated users must not be able to log in.

# 8. Notifications System

The application should support notifications for important events.

### Owner Notifications
- New Order Received
- Order Cancelled
- Low Stock Alert
- New Customer Registration
- Delivery Completed
- Payment Received
- Return Request Received

### Customer Notifications
- Order Confirmed
- Order Processing
- Order Ready
- Delivery Boy Assigned
- Out for Delivery
- Order Delivered
- Order Cancelled
- Refund Processed

### Delivery Boy Notifications
- New Order Assigned
- Order Reassigned
- Delivery Cancelled
- Delivery Instructions Updated

Notification channels can include in-app notifications, email and SMS/WhatsApp integrations.

# 9. Non-Functional Requirements

### Performance
- Fast page loading.
- Optimized product images.
- Efficient database queries.
- Pagination for large product and order lists.

### Security
- Secure authentication.
- Password hashing.
- Role-based access control.
- Server-side authorization.
- Input validation.
- Secure payment verification.
- Protection against unauthorized API access.

### Responsiveness
The application must work properly on:
- Desktop
- Laptop
- Tablet
- Mobile Devices

### Reliability
- Accurate stock calculations.
- Consistent order management.
- Proper payment status verification.
- Transaction-safe inventory updates.
- Error handling and logging.

### Scalability
The architecture should support:
- Multiple product companies.
- Thousands of products.
- Multiple delivery boys.
- Large numbers of customers and orders.

# 10. Suggested Technology Stack

The technology stack can be selected during implementation.

| Layer | Suggested Technology |
|---|---|
| Frontend | Next.js / React |
| Styling | Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT / HTTP-only Cookies |
| Image Storage | Cloudinary |
| Payment Gateway | Razorpay |
| Charts | Recharts |
| Notifications | Socket.IO / Email / SMS |
| Invoice Generation | PDF Generation Library |
| Deployment | Vercel + Render |

# 11. Main Application Modules

The application should be organized into these modules:

1. Authentication & Authorization
2. Owner Dashboard
3. Customer Dashboard
4. Delivery Boy Dashboard
5. Company Management
6. Category Management
7. Product Management
8. Inventory Management
9. Supplier Management
10. Purchase Management
11. Order Management
12. Delivery Management
13. Customer Management
14. Sales & Billing
15. Payment Management
16. Return & Refund Management
17. Reports & Analytics
18. Notifications
19. Application Settings

# 12. Future Enhancements

These features can be considered after the initial application is stable:

- Barcode Scanner
- QR Code Product Search
- WhatsApp Order Notifications
- Live Delivery Tracking
- Automatic Reorder Suggestions
- Advanced Business Analytics
- Multiple Shop Branches
- Loyalty Points
- Discount and Coupon Management
- Supplier Purchase Automation

# 13. Project Success Criteria

The project will be considered successful when:

1. Owner can manage companies, categories and products.
2. Owner can manage inventory and purchases.
3. Owner can generate bills for offline sales.
4. Customers can browse and purchase products online.
5. Owner can receive and manage customer orders.
6. Owner can assign orders to delivery boys.
7. Delivery Boys can manage assigned deliveries.
8. Customers can track their orders.
9. OTP-based delivery confirmation works correctly.
10. Sales, purchase and inventory reports show accurate data.
11. All three roles have properly isolated permissions.
12. The application works smoothly on desktop and mobile devices.

---

**End of PRD – Tilak Oil v1.0**
