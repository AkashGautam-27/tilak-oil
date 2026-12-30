# Development Log — Tilak Oil

## Phase 1: Project Setup & Architecture
- Created monorepo structure (`backend/` and `frontend/`).
- Configured Express.js, Mongoose, Helmet, CORS, cookie-parser, rate limiting, centralized error handling, and `GET /api/v1/health`.
- Configured Next.js 14 App Router, TypeScript, Tailwind CSS, and `src/lib/api.ts`.
- Verified MongoDB Atlas connectivity via `backend/.env` and configured `frontend/.env.local`.

## Phase 2: Authentication & Role-Based Access Control (RBAC)
- Added `bcryptjs` and `jsonwebtoken` to `backend/package.json`.
- Created `User` Mongoose model (`name`, `email`, `phone`, `password`, `role`: `owner` | `customer` | `delivery_boy`, `isActive`, timestamps).
- Implemented JWT HTTP-only cookie helpers (`backend/src/utils/jwt.js`).
- Implemented `auth.service.js` and `auth.controller.js` for `/register`, `/login`, `/logout`, `/me`.
- Created `auth.middleware.js` (`authenticate` and `authorize(...roles)`).
- Created secure backend-only CLI owner seeding script (`backend/src/scripts/seedOwner.js`).
- Implemented frontend `AuthContext`, `ProtectedRoute`, `/login`, `/register`, minimal protected `/owner` and `/delivery` route shells, and auth-aware `/`.

## Phase 2 Enhancement: Google OAuth 2.0
- Added `google-auth-library` to `backend/package.json`.
- Added `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `backend/src/config/env.js` and `backend/.env.example`.
- Added `NEXT_PUBLIC_GOOGLE_CLIENT_ID` placeholder to `frontend/.env.example`.
- Extended `User` model with `authProvider` (`local` | `google`) and sparse unique `googleId`.
- Added `POST /api/v1/auth/google` verifying Google ID tokens on the backend, requiring `email_verified === true`, preserving existing account roles, rejecting deactivated users, and creating new accounts strictly as `customer`.
- Added `loginWithGoogle` to `AuthContext` and reusable `GoogleSignInButton` integrated into `/login` and `/register`.
