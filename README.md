# B2B Delivery Pricing Engine

Full-stack application that calculates B2B shipping charges from sellers to Kirana stores across India.

- **Backend** — Node.js + Express + MongoDB REST API (`/backend`)
- **Frontend** — React + Vite + Tailwind + shadcn/ui (`/frontend`)

## Repository Layout

```
.
├── backend/          # Express API (see backend/README.md for full docs)
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── seed/
│   │   └── utils/
│   ├── tests/
│   ├── .env.example
│   └── package.json
└── frontend/         # Vite + React UI
    ├── src/
    │   ├── components/
    │   └── lib/
    └── package.json
```

## Quick Start

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # then fill MONGODB_URI
npm run seed                # seed sample sellers / products / customers / warehouses
npm run dev                 # starts on http://localhost:3000
```

Optional — add a fresh dummy customer + product and run an end-to-end
calculation against the live API:

```bash
npm run seed:dummy
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                 # starts on http://localhost:5173
```

Vite proxies `/api/*` and `/health` to `http://localhost:3000`, so run
both servers in parallel during development.

## Features

- Auto-selects the nearest warehouse between seller and customer
- Distance-based transport strategy (Aeroplane / Truck / Mini Van)
- Standard & Express delivery surcharges
- CRUD endpoints for sellers, customers, products, and warehouses
- Interactive calculator UI with live-fetched dropdowns that reflect
  newly-added entities automatically

## Shipping Formula (Summary)

| Distance | Transport | Rate |
|----------|-----------|------|
| ≥ 500 km | Aeroplane | ₹1 / km / kg |
| 100–499 km | Truck | ₹2 / km / kg |
| 0–99 km | Mini Van | ₹3 / km / kg |

| Speed | Formula |
|-------|---------|
| standard | ₹10 base + (distance × weight × transport rate) |
| express | ₹10 base + ₹1.2/kg + (distance × weight × transport rate) |

Chargeable weight = `max(actualWeight, (L × W × H) / 5000)`.

Full API reference and business-logic details are in [backend/README.md](./backend/README.md).
