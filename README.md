# Tilak Oil

Tilak Oil is a full-stack automobile oil and lubricants shop management and e-commerce platform with strictly isolated role-based dashboards for **Owner**, **Customer**, and **Delivery Boy**.

## Live Links
- **Frontend (Vercel):** https://tilak-oil.vercel.app
- **Backend API (Render):** https://tilak-oil.onrender.com/api/v1
- **Health Check:** https://tilak-oil.onrender.com/api/v1/health

## Tech Stack
- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS (Light / Dark / System theme)
- **Backend:** Node.js (ES Modules), Express.js, Mongoose, Helmet, CORS, Rate Limiting
- **Database:** MongoDB Atlas (replica set with ACID transactions)
- **Integrations:** Google OAuth 2.0, Cloudinary (multi-image uploads), Razorpay (online payments + COD), Nodemailer + Gmail SMTP (6-digit delivery OTP & notifications)

## Local Development
```bash
# Backend
cd backend && npm install && npm run dev

# Frontend
cd frontend && npm install && npm run dev
```

## Documentation
- [PRD](docs/requirements/PRD.md)
- [Project Plan](docs/planning/PROJECT_PLAN.md)
- [Implementation Plan](docs/planning/IMPLEMENTATION_PLAN.md)
- [Stitch Design Analysis](docs/development/STITCH_DESIGN_ANALYSIS.md)
- [Development Log](docs/development/DEVELOPMENT_LOG.md)
- [Testing Report](docs/reports/TESTING_REPORT.md)
- [Final Project Report](docs/reports/FINAL_PROJECT_REPORT.md)
- [Deployment Guide](docs/deployment/DEPLOYMENT_GUIDE.md)
