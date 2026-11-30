# Hemos Backend — Blood Donation Management API

A production-ready **Node.js + Express.js** backend for the **Hemos** emergency blood donation platform, combining **MongoDB (Mongoose)** for operational data, **PostgreSQL (Sequelize)** for relational/analytics ledgers, **JWT + Google OAuth 2.0** authentication, **Firebase Admin SDK** integration, and **EJS Server-Side Rendering (SSR)**.

---

## Tech Stack

- **Runtime & Framework**: Node.js 18+, Express.js
- **Primary Database**: MongoDB + Mongoose ODM
- **Relational & Analytics Database**: PostgreSQL + Sequelize ORM
- **Authentication & Authorization**: JWT (Access + Refresh tokens), bcryptjs, Passport.js (`LocalStrategy`, `JwtStrategy`, `GoogleStrategy` OAuth 2.0)
- **Cloud / Notifications**: Firebase Admin SDK
- **Server-Side Rendering**: EJS + `express-ejs-layouts`
- **Validation & Security**: `express-validator`, `helmet`, `cors`, `express-rate-limit`, `compression`, `morgan`
- **Testing**: Jest + Supertest

---

## Architecture Overview

```
                     ┌──────────────────────────┐
                     │   React Frontend / SSR   │
                     └────────────┬─────────────┘
                                  │ HTTP / REST / EJS
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Express.js Server (src/server.js)             │
│  Helmet · CORS · Rate Limiter · Passport (JWT/Local/OAuth)      │
├─────────────────────────────────┬───────────────────────────────┤
│     MongoDB (Mongoose)          │   PostgreSQL (Sequelize)      │
│  • Users, Donors, Hospitals     │  • UserProfiles               │
│  • BloodBanks, Inventory        │  • DonationRecords (ledger)   │
│  • EmergencyRequests (+chat)    │  • RequestLogs                │
│  • DonationCamps, AbuseReports  │  • InventorySnapshots         │
│  • AuditLogs (90-day TTL)       │  • AnalyticsEvents (JSONB)    │
└─────────────────────────────────┴───────────────────────────────┘
```

---

## Prerequisites

- **Node.js** >= 18.0
- **MongoDB** >= 6.0 (local or Atlas)
- **PostgreSQL** >= 14.0 (optional for analytics; server degrades gracefully if unavailable)

---

## Installation

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database and OAuth credentials
```

### Seeding Sample Data

```bash
npm run seed
```

Default seeded credentials:
- **Admin**: `admin@hemos.org` / `admin123`
- **Hospital**: `hospital@stjude.org` / `hospital123`
- **Donor**: `arjun@donor.org` / `donor123`

### Running the Server

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | HTTP server port | `5000` |
| `NODE_ENV` | `development`, `production`, or `test` | `development` |
| `MONGODB_URI` | MongoDB connection URI | `mongodb://localhost:27017/hemos` |
| `PG_HOST` | PostgreSQL host | `localhost` |
| `PG_PORT` | PostgreSQL port | `5432` |
| `PG_DB` | PostgreSQL database name | `hemos` |
| `PG_USER` | PostgreSQL username | `postgres` |
| `PG_PASSWORD` | PostgreSQL password | — |
| `JWT_SECRET` | Secret for signing access tokens | — |
| `JWT_EXPIRES_IN` | Access token TTL | `7d` |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID | — |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 Client Secret | — |
| `GOOGLE_CALLBACK_URL` | Google OAuth callback URL | `http://localhost:5000/api/auth/google/callback` |
| `FIREBASE_PROJECT_ID` | Firebase Admin project ID | — |
| `FIREBASE_CLIENT_EMAIL` | Firebase service account email | — |
| `FIREBASE_PRIVATE_KEY` | Firebase private key (escaped `\n`) | — |
| `SESSION_SECRET` | Express session secret | — |
| `FRONTEND_URL` | Allowed CORS origin | `http://localhost:3000` |

---

## API Endpoints

### Health & SSR
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/` | Public | SSR landing page (`index.ejs`) |
| `GET` | `/dashboard` | Public | SSR admin dashboard (`dashboard.ejs`) |
| `GET` | `/api/health` | Public | API & MongoDB health check |

### Authentication (`/api/auth`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user (+ optional Donor profile) |
| `POST` | `/api/auth/login` | Public | Login with email/password, returns JWT + refresh token |
| `POST` | `/api/auth/refresh` | Public | Refresh access token |
| `POST` | `/api/auth/logout` | Public | Invalidate refresh token |
| `GET` | `/api/auth/google` | Public | Initiate Google OAuth 2.0 flow |
| `GET` | `/api/auth/google/callback` | Public | Google OAuth callback |
| `GET` | `/api/auth/me` | JWT | Get current authenticated user & donor profile |

### Donors (`/api/donors`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/donors` | Public | List donors (filter: `bloodGroup`, `isAvailable`, `maxDistance`) |
| `GET` | `/api/donors/:id` | Public | Get donor by ID |
| `PUT` | `/api/donors/:id` | JWT (Owner/Admin) | Update donor profile |
| `PATCH` | `/api/donors/:id/availability` | JWT (Owner/Admin) | Toggle donor availability |
| `GET` | `/api/donors/:id/history` | Public | Get donor donation history |
| `GET` | `/api/donors/:id/badges` | Public | Get donor badges |

### Emergency Requests (`/api/requests`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/requests` | Public | List emergency requests (`status`, `urgency`, `bloodGroup`) |
| `POST` | `/api/requests` | JWT | Create a new emergency blood request |
| `GET` | `/api/requests/:id` | Public | Get request details |
| `PATCH` | `/api/requests/:id/status` | Hospital/Admin | Update request status |
| `PATCH` | `/api/requests/:id/verify` | Hospital/Admin | Verify medical request |
| `PATCH` | `/api/requests/:id/reject` | Hospital/Admin | Reject/close request |
| `PATCH` | `/api/requests/:id/confirm-donation` | Hospital/Admin | Confirm donation & issue certificate |
| `POST` | `/api/requests/:id/chat` | JWT | Send in-request chat message |
| `GET` | `/api/requests/:id/chat` | Public | Get request chat messages |

### Inventory (`/api/inventory`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/inventory` | Public | List all blood group inventory items |
| `GET` | `/api/inventory/alerts` | Public | Get low-stock alerts (`?threshold=5`) |
| `PATCH` | `/api/inventory/:bloodGroup` | Hospital/Admin | Update stock units for a blood group |

### Hospitals & Blood Banks
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/hospitals` | Public | List hospitals (`name`, `city`) |
| `GET` | `/api/hospitals/:id` | Public | Get hospital details |
| `GET` | `/api/bloodbanks` | Public | List blood banks |
| `GET` | `/api/bloodbanks/:id` | Public | Get blood bank with current stock |

### Donation Camps (`/api/camps`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/camps` | Public | List donation camps |
| `POST` | `/api/camps` | Hospital/Admin | Create a new donation camp |
| `POST` | `/api/camps/:id/rsvp` | JWT | Toggle RSVP for a camp |
| `GET` | `/api/camps/:id` | Public | Get camp details |

### Admin (`/api/admin`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/admin/abuse-reports` | Admin | List abuse reports |
| `PATCH` | `/api/admin/abuse-reports/:id` | Admin | Resolve abuse report (`banned` / `dismissed`) |
| `GET` | `/api/admin/audit-logs` | Admin | List system audit logs |
| `GET` | `/api/admin/stats` | Admin | Get platform statistics |

---

## Testing

```bash
npm test
```

---

## Project Structure

```
backend/
├── .env.example
├── package.json
├── README.md
├── tests/
│   └── app.test.js
└── src/
    ├── server.js
    ├── config/
    │   ├── database.js
    │   ├── firebase.js
    │   └── passport.js
    ├── controllers/
    │   ├── adminController.js
    │   ├── authController.js
    │   ├── campController.js
    │   ├── donorController.js
    │   ├── hospitalController.js
    │   ├── inventoryController.js
    │   ├── requestController.js
    │   └── ssrController.js
    ├── middleware/
    │   ├── auth.js
    │   ├── errorHandler.js
    │   └── validate.js
    ├── models/
    │   ├── mongo/
    │   │   ├── AbuseReport.js
    │   │   ├── AuditLog.js
    │   │   ├── BloodBank.js
    │   │   ├── DonationCamp.js
    │   │   ├── Donor.js
    │   │   ├── EmergencyRequest.js
    │   │   ├── Hospital.js
    │   │   ├── Inventory.js
    │   │   ├── User.js
    │   │   └── index.js
    │   └── sql/
    │       ├── AnalyticsEvent.js
    │       ├── DonationRecord.js
    │       ├── InventorySnapshot.js
    │       ├── RequestLog.js
    │       ├── UserProfile.js
    │       └── index.js
    ├── routes/
    │   ├── admin.js
    │   ├── auth.js
    │   ├── camps.js
    │   ├── donors.js
    │   ├── hospitals.js
    │   ├── index.js
    │   ├── inventory.js
    │   ├── requests.js
    │   └── ssr.js
    ├── seeds/
    │   └── seed.js
    ├── utils/
    │   ├── bloodCompatibility.js
    │   └── helpers.js
    └── views/
        ├── dashboard.ejs
        ├── error.ejs
        ├── index.ejs
        └── layout.ejs
```
