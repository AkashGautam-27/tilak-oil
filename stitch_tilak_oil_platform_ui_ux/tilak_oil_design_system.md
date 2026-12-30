---
name: "Tilak Oil — Precision Automotive"
description: "Unified light-mode design system for Tilak Oil's multi-role automotive lubricants e-commerce storefront, owner operations dashboard, and mobile delivery app."
---

## Overview

Tilak Oil's design language balances **consumer automotive retail trust** with **industrial operational clarity**. Built for three distinct roles—Customers (car/bike owners and workshops), the Shop Owner (Admin), and Delivery Boys—the system uses crisp white and cool light-grey surfaces, authoritative Deep Navy Blue navigation and headers, Electric Blue interactive states, and high-visibility Orange accents reserved for promotional offers, stock alerts, and primary transactional actions.

The aesthetic is **Corporate / Modern** with technical precision: clean 8px grid alignment, tabular numerals for prices, GST totals, viscosity grades, and stock counts, and clear visual hierarchy without decorative clutter.

## Colors

The palette pairs Deep Navy Blue (`primary`) for brand authority and structural headers with Electric Blue (`secondary`) for links, active filters, and secondary actions. A vibrant burnt-orange (`accent`) draws immediate attention to discount badges, low-stock warnings, and primary checkout/dispatch CTAs. Neutral surfaces step from pure white (`surface-container-lowest`) to cool light grey (`background` / `surface-container-low`) so product photography and data tables stand out cleanly.

- **Primary (`#0F294A`):** Deep Navy Blue for top navbars, admin sidebar, primary buttons, and key headers.
- **Secondary (`#1D6FE8`):** Electric Blue for active tabs, filter chips, links, and focus rings.
- **Accent (`#C2410C`):** High-visibility Automotive Orange for offer tags, urgent alerts, and "Add to Cart" / "Verify OTP" highlights.
- **Surfaces & Text:** Pure white cards on `#F4F6F9` cool light-grey canvas, with dark charcoal (`#111827`) primary text and muted slate (`#4B5563`) secondary labels.

```yaml
colors:
  primary: "#0F294A"
  on-primary: "#FFFFFF"
  primary-container: "#EBF1FF"
  on-primary-container: "#0F294A"
  secondary: "#1D6FE8"
  on-secondary: "#FFFFFF"
  secondary-container: "#D8E2FF"
  on-secondary-container: "#002E6C"
  accent: "#C2410C"
  on-accent: "#FFFFFF"
  accent-container: "#FFEDE7"
  on-accent-container: "#5A1C00"
  background: "#F4F6F9"
  on-background: "#111827"
  surface: "#FFFFFF"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F8FAFC"
  surface-container: "#EFF4FF"
  surface-container-high: "#E2E8F0"
  surface-container-highest: "#CBD5E1"
  on-surface: "#111827"
  on-surface-variant: "#4B5563"
  outline: "#64748B"
  outline-variant: "#E2E8F0"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  error: "#BF0715"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#93000B"
```

## Typography

A technical, high-legibility triad: **Red Hat Display** brings geometric precision to section headings and product titles; **Lato** handles all UI copy, product descriptions, and form labels with open counters; **Red Hat Mono** renders SKU codes, SAE viscosity grades (`5W-30`, `10W-40`), GST numbers, OTP inputs, and tabular financial figures.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Display"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Display"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Red Hat Display"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Lato"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Lato"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Lato"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens (Customer storefront and Owner Admin dashboard) use a **12-column grid** (`max-w-7xl` for storefront, full-bleed fluid shell with `256px` left sidebar for Owner Admin). Delivery Boy screens use a **mobile-first single-column** layout (`390px` viewport) with generous `44px+` touch targets for one-handed field operation. All spacing follows a strict **4px/8px grid**.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established primarily through **tonal surface stepping** (`#F4F6F9` canvas -> `#FFFFFF` cards) paired with crisp `1px` `outline-variant` (`#E2E8F0`) borders. Modals, dropdowns, and sticky headers use subtle, cool-tinted ambient elevation (`shadow-sm` / `shadow-md`) without heavy drop shadows or glassmorphism blur.

## Shapes

Controlled, mechanical corner radii reflect automotive engineering: `8px` (`DEFAULT`) for buttons, inputs, and table containers; `12px` (`md`) for product cards and KPI widgets; `16px` (`lg`) for modals and hero banners; and `full` (`9999px`) for status pills, viscosity chips, and avatars.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and immediate (`120ms` ease-out for button hover, tab switches, and card borders; `220ms` cubic-bezier for drawers and modals). Nothing loops or bounces.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, knowledgeable, and practical—speaking like a trusted automotive parts specialist. Avoid marketing fluff.
- **Capitalisation:** Sentence case for headings, labels, and table headers; uppercase monospace for technical specs (`SAE 5W-30`, `API SP`, `GSTIN`).
- **Button labels:** Action-oriented verb phrases (`Add to Cart`, `Generate GST Invoice`, `Verify OTP & Complete`, `Assign Rider`).
- **Numbers & currency:** Indian Rupee (`₹`) with comma grouping (`₹1,450`, `₹48,920`) and `tabular-nums` on all prices, quantities, and stock counts.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
