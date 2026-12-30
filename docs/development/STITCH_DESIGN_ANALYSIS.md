# Stitch Design Analysis — Tilak Oil

**Source Directory:** `stitch_tilak_oil_platform_ui_ux/`  
**Design System Name:** Tilak Oil — Precision Automotive  
**Mode:** Unified Light Mode  
**Analysis Date:** 2026-12-31  
**Status:** Inspection Complete (No UI Implemented Yet)

---

## 1. Extracted Screens & Assets Inventory

All 6 screens and design docs are present in `stitch_tilak_oil_platform_ui_ux/`:

| # | Folder | Role / Scope | Files |
|---|---|---|---|
| 1 | `sign_in_tilak_oil/` | Shared Auth (`owner`, `customer`, `delivery_boy`) | `code.html`, `screen.png` |
| 2 | `customer_home_tilak_oil/` | Customer | `code.html`, `screen.png`, `images/image_1.png`, `images/image_2.png` |
| 3 | `product_catalog_tilak_oil/` | Customer | `code.html`, `screen.png`, `images/image_1.png`, `images/image_2.png`, `images/image_3.png` |
| 4 | `product_detail_tilak_oil/` | Customer | `code.html`, `screen.png`, `images/image_1.png` |
| 5 | `owner_admin_dashboard_tilak_oil/` | Owner (Admin) | `code.html`, `screen.png` |
| 6 | `delivery_boy_app_tilak_oil/` | Delivery Boy | `code.html`, `screen.png` |

**Supporting Documentation:**
- `tilak_oil_design_system.md` — Full color, typography, spacing, shape, motion, voice, and component spec.
- `product_intelligence.md` — Domain research, competitor positioning, and target user needs.

---

## 2. Role Coverage Confirmation

All **three roles** required by the PRD are covered in the Stitch export:
- **Customer:** **Covered** — 3 dedicated storefront screens (Home, Product Catalog, Product Detail) + shared Sign In.
- **Owner (Admin):** **Covered** — 1 Admin Dashboard screen (`owner_admin_dashboard_tilak_oil`) + shared Sign In.
- **Delivery Boy:** **Covered** — 1 mobile-first Delivery App screen (`delivery_boy_app_tilak_oil`) + shared Sign In.

*(Note: Secondary screens such as Cart, Checkout, Order Tracking, Wishlist, Profile, Owner CRUD pages, Inventory, Suppliers, Purchases, Offline Sales/POS, Returns, Reports, Settings, Delivery History, and Customer Registration are **not** included as separate Stitch screens and will be designed using the same design system tokens during their respective phases.)*

---

## 3. Design System Tokens

### Color Palette
| Token | Hex | Usage |
|---|---|---|
| `primary` | `#0F294A` | Deep Navy Blue — navbars, admin sidebar, primary buttons, key headers |
| `primary-container` | `#EBF1FF` | Soft navy tint container |
| `secondary` | `#1D6FE8` | Electric Blue — active tabs, filter chips, links, focus rings |
| `secondary-container` | `#D8E2FF` | Active/info tint container |
| `accent` | `#C2410C` | Automotive Orange — discount tags, low-stock alerts, Add to Cart / Verify OTP CTAs |
| `accent-container` | `#FFEDE7` | Orange tint container |
| `background` | `#F4F6F9` | Cool light-grey page canvas |
| `surface` | `#FFFFFF` | Cards, tables, modals |
| `surface-container-low` | `#F8FAFC` | Subtle alternating rows / secondary surfaces |
| `outline-variant` | `#E2E8F0` | Crisp `1px` borders |
| `on-surface` | `#111827` | Primary charcoal text |
| `on-surface-variant` | `#4B5563` | Muted slate labels |
| `success` / `warning` / `error` | `#15803D` / `#B45309` / `#BF0715` | Status pills, alerts, validation states |

### Typography Triad
- **Display & Headings:** `Red Hat Display` (40px/30px display, 28px/22px/18px headings)
- **Body & UI Labels:** `Lato` (16px/14px/12px copy & labels)
- **Technical & Numbers:** `Red Hat Mono` (SKU codes, SAE viscosity grades `5W-30`, GSTIN, OTP inputs, `tabular-nums` prices)

### Layout, Spacing, Shapes & Motion
- **Grid:** 12-column desktop (`max-w-7xl` for Customer storefront, full-bleed fluid shell with `256px` left sidebar for Owner Admin); mobile-first single column (`390px`, `44px+` touch targets) for Delivery Boy.
- **Spacing:** Strict `4px`/`8px` grid (`gutter-xs: 4px`, `sm: 8px`, `md: 16px`, `lg: 24px`, `xl: 32px`, `section: 48px`).
- **Elevation:** Tonal stepping (`#F4F6F9` → `#FFFFFF`) + `1px #E2E8F0` borders + subtle `shadow-sm`/`shadow-md`.
- **Border Radius:** `8px` default (buttons, inputs, tables), `12px` cards/KPIs, `16px` modals/hero banners, `9999px` pills/chips/avatars.
- **Motion:** Crisp `120ms ease-out` state changes, `220ms` surface enter, `150ms` exit.

---

## 4. Reusable Components & Common Patterns
- **Buttons:** Primary Navy (`#0F294A`), Accent Orange (`#C2410C`), Secondary/Outline, Icon buttons, Button with Icon.
- **Badges & Pills:** Status pills (success/warning/error/info), numeric count badges, viscosity/grade chips (`SAE 5W-30`), stock alerts.
- **Cards:** Product card, KPI metric widget, elevated/interactive action cards.
- **Inputs:** Text field, icon search/input field, OTP monospace input.
- **Tables:** Standard, interactive, and selectable data tables for Owner operations.
- **Formatting:** Indian Rupee (`₹`) with comma grouping and `tabular-nums` for prices, GST totals, and stock counts.

---

## 5. Comparison with Existing Tilak Oil Project Structure

| Area | Existing Project (`frontend/`) | Stitch Design Export | Alignment Plan |
|---|---|---|---|
| Framework | Next.js 14 App Router + Tailwind CSS + TypeScript | Static HTML + `screen.png` previews | Convert into modular React/Next.js components inside `frontend/src/` |
| Styling | Default Tailwind CSS (no custom theme tokens yet) | Custom color, typography, radius, spacing tokens | Add tokens to `tailwind.config.ts` and load `Red Hat Display`, `Lato`, `Red Hat Mono` via `next/font/google` |
| Auth (`/login`, `/register`) | Functional Phase 2 email/password + Google OAuth | `sign_in_tilak_oil` | Restyle existing `/login` & `/register` keeping `AuthContext` and `GoogleSignInButton` intact |
| Customer (`/`) | Auth-aware placeholder page | Home, Product Catalog, Product Detail | Implement in Phases 5+ using Stitch assets (`images/*.png`) copied cleanly to `frontend/public/` |
| Owner (`/owner`) | Protected minimal shell | `owner_admin_dashboard_tilak_oil` (`256px` sidebar + fluid shell) | Implement layout & modules across Phases 3–11 |
| Delivery Boy (`/delivery`) | Protected minimal shell | `delivery_boy_app_tilak_oil` (mobile-first single column) | Implement mobile portal in Phase 8 |
| Existing Auth & Backend | Fully working Phase 2 + Google OAuth + MongoDB Atlas | UI-only mockups | Keep backend/auth untouched; wire real API data during each phase |

---

## 6. Rules Followed
- No existing application code was modified.
- No UI was implemented yet.
- No Stitch files were deleted or renamed.
- Existing Phase 2 authentication and Google OAuth remain untouched.
- Phase 3 has not been started.
