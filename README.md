# Batchly R-Team Admin

Internal admin console for managing Batchly businesses, subscriptions, and billing.

## Prerequisites

- Node.js **18.13+**
- Java 17+
- MariaDB with `batchly-backend` running on port **8085**

## Dev credentials (seeded on backend startup)

- **Email:** `admin@rteam.batchly`
- **Password:** `Admin@123`
- **App context:** `BATCHLY_ADMIN`

## Run

```bash
# Terminal 1 — backend
cd ../batchly-backend
mvn spring-boot:run

# Terminal 2 — admin UI
cd batchly-rteam-admin
npm install
npm start
```

Admin UI: http://localhost:4201

CRM UI continues on http://localhost:4200 with `appContext: BATCHLY`.

## Features

- **Dashboard** — business counts, trial accounts, overdue payments
- **Businesses** — list, detail, activate/deactivate, users, generate monthly due
- **Business Types** — manage `business_types` (add / edit / delete)
- **Plans** — manage SaaS plans and plan pricing (add / edit / delete)
- **Billing** — cross-tenant payment ledger, mark paid, waive

## API

All admin endpoints are under `/api/admin/**` and require `ROLE_PLATFORM_ADMIN` JWT.
