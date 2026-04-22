# B2B E-Commerce Shipping Charge Estimator

A Node.js + Express + MongoDB REST API that calculates shipping charges for a B2B Kirana-store marketplace.

## Architecture & Design Patterns

| Pattern | Where Used |
|---------|-----------|
| **Strategy** | `transportStrategy.js` — selects transport mode (Aeroplane / Truck / MiniVan) at runtime based on distance |
| **Strategy** | `deliverySpeedStrategy.js` — applies Standard or Express surcharge without if/else sprawl |
| **Repository** | `src/repositories/` — all DB queries are isolated, services never touch Mongoose directly |
| **Service Layer** | `src/services/` — pure business logic, no HTTP knowledge |

---

## Project Structure

```
├── src/
│   ├── app.js                    # Express setup
│   ├── server.js                 # Entry point
│   ├── config/
│   │   └── database.js           # MongoDB connection
│   ├── models/                   # Mongoose schemas
│   │   ├── Customer.js
│   │   ├── Seller.js
│   │   ├── Product.js
│   │   └── Warehouse.js
│   ├── repositories/             # Data-access layer
│   │   ├── customerRepository.js
│   │   ├── sellerRepository.js
│   │   ├── productRepository.js
│   │   └── warehouseRepository.js
│   ├── services/                 # Business logic
│   │   ├── warehouseService.js
│   │   └── shippingService.js
│   ├── controllers/
│   │   ├── warehouseController.js
│   │   └── shippingController.js
│   ├── routes/
│   │   ├── warehouseRoutes.js
│   │   └── shippingRoutes.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── notFound.js
│   ├── utils/
│   │   ├── geoUtils.js            # Haversine distance
│   │   ├── transportStrategy.js   # Strategy: transport mode
│   │   ├── deliverySpeedStrategy.js # Strategy: delivery speed
│   │   └── cache.js               # node-cache wrapper
│   └── seed/
│       └── seedData.js
└── tests/
    ├── geoUtils.test.js
    ├── transportStrategy.test.js
    ├── deliverySpeedStrategy.test.js
    ├── warehouse.api.test.js
    └── shipping.api.test.js
```

---

## Entities

### Customer (Kirana Store)
| Field | Description |
|-------|-------------|
| customerId | Unique identifier (e.g. `Cust-123`) |
| name | Store name |
| phone | Contact number |
| email | Email address |
| location | `{ lat, lng }` |
| address | Street, city, state, pincode |

### Seller
| Field | Description |
|-------|-------------|
| sellerId | Unique identifier |
| name | Business name |
| location | `{ lat, lng }` |
| gstNumber | GST registration |

### Product
| Field | Description |
|-------|-------------|
| productId | Unique identifier |
| sellerId | Owning seller |
| sellingPrice | Price in Rs |
| attributes.weight | kg |
| attributes.dimensions | length × width × height in cm |

> **Chargeable weight** = `max(actual weight, volumetric weight)` where volumetric = `l×w×h / 5000`

### Warehouse
| Field | Description |
|-------|-------------|
| warehouseId | Unique identifier |
| name | e.g. `BLR_Warehouse` |
| location | `{ lat, long }` |
| isOperational | Active flag |

---

## Shipping Logic

### Transport Mode (Strategy Pattern)
| Distance | Mode | Rate |
|----------|------|------|
| ≥ 500 km | Aeroplane | Rs 1 / km / kg |
| 100–499 km | Truck | Rs 2 / km / kg |
| 0–99 km | Mini Van | Rs 3 / km / kg |

### Delivery Speed (Strategy Pattern)
| Speed | Formula |
|-------|---------|
| `standard` | Rs 10 + (distance × weight × transport rate) |
| `express` | Rs 10 + Rs 1.2/kg + (distance × weight × transport rate) |

---

## Getting Started

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally or a cloud URI

### Install & Run

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your MONGODB_URI if needed

# 3. Seed sample data
npm run seed

# 4. Start server
npm run dev        # development (nodemon)
npm start          # production
```

Server starts on `http://localhost:3000`

## API Reference

### 1. Get Nearest Warehouse
```
GET /api/v1/warehouse/nearest?sellerId=SELLER-001&productId=PROD-001
```
**Response 200:**
```json
{
  "success": true,
  "warehouseId": "WH-BLR-001",
  "warehouseName": "BLR_Warehouse",
  "warehouseLocation": { "lat": 12.99999, "long": 37.923273 },
  "distanceKm": 824.5
}
```

---

### 2. Get Shipping Charge (warehouse → customer)
```
GET /api/v1/shipping-charge?warehouseId=WH-BLR-001&customerId=Cust-123&deliverySpeed=standard&productId=PROD-001&sellerId=SELLER-001
```
**Response 200:**
```json
{
  "success": true,
  "shippingCharge": 150.00,
  "transport": "Truck",
  "distanceKm": 420.3,
  "deliverySpeed": "standard",
  "chargeableWeight": 0.5,
  "breakdown": {
    "baseCourierCharge": 10,
    "shippingCharge": 140.0,
    "expressCharge": 0
  }
}
```

---

### 3. Calculate Combined Shipping (seller → nearest warehouse → customer)
```
POST /api/v1/shipping-charge/calculate
Content-Type: application/json

{
  "sellerId": "SELLER-001",
  "customerId": "Cust-123",
  "deliverySpeed": "express",
  "productId": "PROD-001"
}
```
**Response 200:**
```json
{
  "success": true,
  "shippingCharge": 180.00,
  "transport": "Truck",
  "distanceKm": 420.3,
  "deliverySpeed": "express",
  "chargeableWeight": 0.5,
  "breakdown": {
    "baseCourierCharge": 10,
    "shippingCharge": 140.0,
    "expressCharge": 0.6
  },
  "nearestWarehouse": {
    "warehouseId": "WH-BLR-001",
    "warehouseName": "BLR_Warehouse",
    "warehouseLocation": { "lat": 12.99999, "long": 37.923273 }
  }
}
```

### Health Check
```
GET /health
```

---

## Caching

Responses for `/nearest` and `/shipping-charge` are cached in memory with a configurable TTL.

```env
CACHE_TTL_SECONDS=300   # default: 5 minutes
```

Cache keys are deterministically derived from query parameters, so identical requests are served instantly.
