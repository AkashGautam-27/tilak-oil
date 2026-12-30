# Deployment Guide — Tilak Oil

## 1. MongoDB Atlas
- Create a replica set cluster (required for ACID transactions).
- Add Render's outbound IPs (or `0.0.0.0/0` temporarily) to Network Access.
- Create a dedicated database user and copy `MONGO_URI`.

## 2. Backend Deployment (Render)
- Root directory: `backend/`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:
  - `NODE_ENV=production`
  - `PORT=5000`
  - `MONGO_URI=<atlas-uri>`
  - `FRONTEND_URL=https://<your-vercel-domain>`
  - `JWT_SECRET=<64-char-random-secret>`
  - `JWT_EXPIRES_IN=7d`
  - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
  - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
  - `EMAIL_USER`, `EMAIL_APP_PASSWORD`

## 3. Frontend Deployment (Vercel)
- Root directory: `frontend/`
- Build command: `npm run build`
- Environment variables:
  - `NEXT_PUBLIC_API_URL=https://<your-render-domain>/api/v1`
  - `NEXT_PUBLIC_GOOGLE_CLIENT_ID=<google-client-id>`
  - `NEXT_PUBLIC_RAZORPAY_KEY_ID=<rzp-key-id>`

## 4. External Services Checklist
- **Google OAuth:** Add production frontend origin to Authorized JavaScript Origins.
- **Razorpay Webhook:** Set URL to `https://<your-render-domain>/api/v1/payments/razorpay/webhook`, subscribe to `payment.captured` & `payment.failed`, match `RAZORPAY_WEBHOOK_SECRET`.
- **Gmail SMTP:** Enable 2-Step Verification and generate a 16-char App Password for `EMAIL_APP_PASSWORD`.

## 5. Production Smoke Checklist
- Verify `GET /api/v1/health` returns `"database": "connected"`.
- Seed initial Owner account via `seedOwner.js` using env vars.
- Test login, logout, Google Sign-In, product image upload, COD order, Razorpay test payment, delivery OTP email, POS invoice, and CSV export.
