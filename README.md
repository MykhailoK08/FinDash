# Personal Finance Dashboard (MERN)

A full-stack personal finance dashboard built with **MongoDB, Express, React, Node.js (MERN)**.
Built for a university dissertation project. Currently runs on realistic dummy banking data through
a dedicated **Banking Service Layer**, architected so it can later be swapped for the **TrueLayer
Open Banking API** without touching the frontend or the MongoDB models.

---

## 1. Tech Stack

**Frontend:** React 18, React Router DOM, Tailwind CSS, Axios, React Hook Form, React Icons, Recharts, React Hot Toast, Vite

**Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, bcryptjs, dotenv, cors, helmet, morgan, express-rate-limit

---

## 2. Project Structure

```
personal-finance-dashboard/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── assets/
│       ├── components/      # ui/, charts/, layout/
│       ├── layouts/         # DashboardLayout
│       ├── pages/           # auth/, dashboard/, Home, NotFound
│       ├── hooks/
│       ├── context/         # AuthContext, ThemeContext
│       ├── services/        # axios API calls
│       ├── utils/
│       └── routes/          # ProtectedRoute
└── server/                  # Express backend
    ├── config/db.js         # MongoDB connection
    ├── controllers/
    ├── middleware/          # auth, error handling, rate limiting
    ├── models/               # User, Account, Transaction, Budget, Goal
    ├── routes/
    ├── services/
    │   └── bankService.js   # ★ Banking Service Layer (data-source abstraction)
    ├── utils/
    ├── data/
    │   ├── dummyBankData.json
    │   └── generateDummyData.js
    └── uploads/
```

---

## 3. Setup

### Step 1 — MongoDB Atlas

1. Open `server/.env` (already created for you with your connection string).
2. If you need to change it later, edit `MONGO_URI` in `server/.env`.
3. In MongoDB Atlas → **Network Access**, add your current IP address (or `0.0.0.0/0` for
   development) or the server will not be able to connect.

> ⚠️ **Security note:** the connection string you gave me contains a real username and password.
> Because it was pasted into this chat, treat it as exposed — rotate the database user's password
> in Atlas once you're done testing, and never commit `server/.env` to git (it's already in
> `.gitignore`).

### Step 2 — Backend

```bash
cd server
npm install
npm run dev
```
Runs on **http://localhost:5000**. You should see `MongoDB Connected Successfully` in the console.

### Step 3 — Frontend

```bash
cd client
npm install
npm run dev
```
Runs on **http://localhost:5173**.

### That's it
Register a user in the UI, then go to **Accounts → Load Demo Bank Data** to populate your dashboard
with 2 accounts and 150 realistic transactions.

---

## 4. Environment Variables

**server/.env**
```
PORT=5000
MONGO_URI=<your MongoDB Atlas connection string>
JWT_SECRET=<a long random string>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**client/.env**
```
VITE_API_URL=http://localhost:5000/api
```

---

## 5. The Banking Service Layer (`server/services/bankService.js`)

This is the **only** file in the whole application that knows where banking data comes from. It
currently reads `server/data/dummyBankData.json` and exposes:

```js
getAccounts()
getTransactions(accountId?)
getDashboardSummary()
getBalance()
importDemoData()
```

`bankController.js` calls these methods and persists the result into MongoDB (`Account` /
`Transaction` collections) — the frontend **never** touches the JSON file directly; it only ever
calls Express APIs.

### Swapping in TrueLayer later

1. Create `server/services/trueLayerService.js` implementing the exact same five method names
   (OAuth/token handling goes inside that file).
2. In `bankController.js`, change:
   ```js
   const bankService = require('../services/bankService');
   ```
   to
   ```js
   const bankService = require('../services/trueLayerService');
   ```
3. Nothing else changes — controllers, routes, MongoDB models, and the entire React frontend stay
   exactly as they are, because they only ever talked to `bankService`'s method signatures, not to
   a JSON file or a specific bank API.

---

## 6. Feature Notes / What's Included

- JWT auth (register/login/logout), protected routes, profile update, change password
- Dashboard with live MongoDB-backed summary cards, recent transactions, budget & goal widgets, and 2 charts
- Accounts page with **Load Demo Bank Data** (duplicate-safe import via `externalId`)
- Transactions: full CRUD, search, category/type filters, sortable columns, pagination, CSV export
- Budgets: CRUD + progress bars + a "Recalculate" action that re-sums actual transactions per category
- Savings Goals: CRUD + progress bars
- Analytics: pie / bar / area charts (Recharts)
- Reports: monthly report (income/expense/category breakdown), yearly month-by-month table, CSV
  download and browser print (`window.print()`)
- Settings: profile, currency, password change, light/dark theme toggle (persisted, Tailwind `dark:` classes)
- Security: helmet, rate limiting (separate stricter limiter on auth routes), bcrypt password hashing,
  centralized error handler, Mongoose schema validation

### Deliberately kept simple (flagged so it's not a surprise in your dissertation writeup)
- PDF report generation isn't implemented — Reports page offers **CSV download + browser print**
  instead, which is easy to extend with a library like `pdfkit` if you need true PDF export.
- There's no CI pipeline, automated test suite, or Docker setup — for a dissertation build these
  can be added later without touching the architecture above.
- Account balances update optimistically when transactions are added/edited/deleted through the
  app UI; they are not re-derived from a running transaction ledger.

---

## 7. REST API Overview

| Resource | Routes |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET/PUT /api/auth/profile`, `PUT /api/auth/change-password` |
| Bank | `GET /api/bank/preview`, `POST /api/bank/import-demo` |
| Accounts | `GET /api/accounts`, `GET /api/accounts/:id`, `DELETE /api/accounts/:id` |
| Transactions | `GET/POST /api/transactions`, `GET/PUT/DELETE /api/transactions/:id`, `GET /api/transactions/export/csv` |
| Budgets | `GET/POST /api/budgets`, `PUT/DELETE /api/budgets/:id`, `POST /api/budgets/recalculate` |
| Goals | `GET/POST /api/goals`, `PUT/DELETE /api/goals/:id` |
| Dashboard | `GET /api/dashboard` |
| Reports | `GET /api/reports/monthly`, `GET /api/reports/category`, `GET /api/reports/yearly` |

All routes except `/register` and `/login` require `Authorization: Bearer <token>`.

---

## 8. Regenerating Dummy Data

```bash
cd server/data
node generateDummyData.js
```
Produces 2 accounts and 150 transactions across the 10 required categories with realistic dates,
merchants, and amounts.
