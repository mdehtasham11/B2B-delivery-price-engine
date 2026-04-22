/**
 * Adds a dummy seller (if none exists), dummy product, and dummy customer
 * via the live REST API, then runs the shipping-charge calculation end-to-end
 * so you can verify the full pipeline works.
 *
 * Usage:
 *   npm run seed:dummy
 *
 * Requires the API to be running (npm run dev).
 */

require('dotenv').config();

// Match server.js DNS override so MongoDB Atlas SRV lookup succeeds on Windows.
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const http     = require('http');
const mongoose = require('mongoose');
const Warehouse = require('../models/Warehouse');

const HOST = process.env.API_HOST || 'localhost';
const PORT = Number(process.env.API_PORT || process.env.PORT || 3000);

const DEFAULT_WAREHOUSES = [
  {
    warehouseId:   'WH-BLR-001',
    name:          'BLR_Warehouse',
    location:      { lat: 12.9716, long: 77.5946 },
    address:       { city: 'Bengaluru', state: 'Karnataka', pincode: '560001' },
    capacityKg:    50000,
    isOperational: true,
    contactPhone:  '080-12345678',
  },
  {
    warehouseId:   'WH-MUMB-001',
    name:          'MUMB_Warehouse',
    location:      { lat: 19.076, long: 72.8777 },
    address:       { city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
    capacityKg:    75000,
    isOperational: true,
    contactPhone:  '022-12345678',
  },
  {
    warehouseId:   'WH-DEL-001',
    name:          'DEL_Warehouse',
    location:      { lat: 28.6139, long: 77.209 },
    address:       { city: 'New Delhi', state: 'Delhi', pincode: '110001' },
    capacityKg:    80000,
    isOperational: true,
    contactPhone:  '011-12345678',
  },
];

// ─── Tiny HTTP helper (no external deps) ──────────────────────────────────────

const request = (method, path, body) =>
  new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        host: HOST,
        port: PORT,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
        },
      },
      (res) => {
        let chunks = '';
        res.on('data', (c) => { chunks += c; });
        res.on('end', () => {
          try {
            const parsed = chunks ? JSON.parse(chunks) : {};
            resolve({ status: res.statusCode, body: parsed });
          } catch {
            resolve({ status: res.statusCode, body: chunks });
          }
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });

const expectOk = (label, res) => {
  if (res.status >= 200 && res.status < 300) return res.body;
  const msg = res.body?.message || JSON.stringify(res.body);
  throw new Error(`${label} failed (HTTP ${res.status}): ${msg}`);
};

// ─── Dummy payloads ───────────────────────────────────────────────────────────

const dummySeller = {
  name: 'Dummy Masala Seller',
  phone: '9999000001',
  email: 'dummy.masala@example.com',
  lat: 19.076,
  lng: 72.8777,
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400001',
  gstNumber: '27DUMMY0001F1Z5',
};

const dummyCustomer = {
  name: 'Dummy Corner Kirana',
  phone: '9999000002',
  email: 'dummy.kirana@example.com',
  lat: 28.7041,
  lng: 77.1025,
  city: 'New Delhi',
  state: 'Delhi',
  pincode: '110001',
};

const dummyProductFor = (sellerId) => ({
  sellerId,
  name: 'Dummy Garam Masala 200g',
  description: 'Test product for calculation pipeline',
  category: 'Groceries',
  sellingPrice: 150,
  weight: 0.25,
  length: 12,
  width: 8,
  height: 4,
  stockQuantity: 500,
});

// ─── Main ─────────────────────────────────────────────────────────────────────

const main = async () => {
  console.log(`→ Using API at http://${HOST}:${PORT}`);

  // 0. Health check
  try {
    const health = await request('GET', '/health');
    if (health.status !== 200) throw new Error('Bad health status');
  } catch (err) {
    console.error(`✗ Cannot reach API at http://${HOST}:${PORT}. Is the backend running? (npm run dev)`);
    console.error(`  Underlying error: ${err.message}`);
    process.exit(1);
  }

  // 1. Ensure at least one operational warehouse exists (via direct DB insert,
  //    because there is no create-warehouse HTTP endpoint).
  const warehousesRes = expectOk('GET /warehouse', await request('GET', '/api/v1/warehouse'));
  const hasOperationalWarehouse =
    Array.isArray(warehousesRes.data) && warehousesRes.data.some((w) => w.isOperational);

  if (!hasOperationalWarehouse) {
    console.log('· No operational warehouses found — inserting defaults via MongoDB…');
    await mongoose.connect(process.env.MONGODB_URI);
    for (const w of DEFAULT_WAREHOUSES) {
      await Warehouse.updateOne({ warehouseId: w.warehouseId }, { $set: w }, { upsert: true });
    }
    await mongoose.disconnect();
    console.log(`✔ Upserted ${DEFAULT_WAREHOUSES.length} warehouses`);
  } else {
    console.log(`✔ Found ${warehousesRes.data.length} warehouse(s) already in DB`);
  }

  // 2. Ensure at least one seller exists
  let sellerId;
  const sellersRes = expectOk('GET /sellers', await request('GET', '/api/v1/sellers'));
  if (Array.isArray(sellersRes.data) && sellersRes.data.length > 0) {
    sellerId = sellersRes.data[0].sellerId;
    console.log(`✔ Using existing seller: ${sellerId} (${sellersRes.data[0].name})`);
  } else {
    console.log('· No sellers found — creating a dummy seller…');
    const created = expectOk('POST /sellers', await request('POST', '/api/v1/sellers', dummySeller));
    sellerId = created.data.sellerId;
    console.log(`✔ Created seller: ${sellerId} (${created.data.name})`);
  }

  // 3. Add dummy customer
  console.log('· Adding dummy customer…');
  const customerRes = expectOk('POST /customers', await request('POST', '/api/v1/customers', dummyCustomer));
  const customerId = customerRes.data.customerId;
  console.log(`✔ Created customer: ${customerId} (${customerRes.data.name})`);

  // 4. Add dummy product (linked to seller)
  console.log('· Adding dummy product…');
  const productRes = expectOk('POST /products', await request('POST', '/api/v1/products', dummyProductFor(sellerId)));
  const productId = productRes.data.productId;
  console.log(`✔ Created product:  ${productId} (${productRes.data.name})  for seller ${sellerId}`);

  // 5. Run the full calculation
  console.log('\n→ POST /api/v1/shipping-charge/calculate');
  const calcBody = {
    sellerId,
    customerId,
    productId,
    deliverySpeed: 'standard',
  };
  console.log('  payload:', JSON.stringify(calcBody));

  const calc = await request('POST', '/api/v1/shipping-charge/calculate', calcBody);
  if (calc.status < 200 || calc.status >= 300) {
    console.error(`✗ Calculation failed (HTTP ${calc.status})`);
    console.error('  body:', JSON.stringify(calc.body, null, 2));
    process.exit(1);
  }

  const r = calc.body;
  console.log('\n─ Shipping Quote ──────────────────────────────');
  console.log(`  Nearest warehouse : ${r.nearestWarehouse?.warehouseId} (${r.nearestWarehouse?.warehouseName || '—'})`);
  console.log(`  Distance          : ${r.distanceKm} km`);
  console.log(`  Transport mode    : ${r.transport}`);
  console.log(`  Delivery speed    : ${r.deliverySpeed}`);
  console.log(`  Chargeable weight : ${r.chargeableWeight} kg`);
  console.log(`  Shipping charge   : ₹${r.shippingCharge}`);
  if (r.breakdown) {
    console.log('  Breakdown         :');
    for (const [k, v] of Object.entries(r.breakdown)) console.log(`    - ${k}: ${v}`);
  }
  console.log('────────────────────────────────────────────────');
  console.log('✔ End-to-end calculation succeeded.\n');

  console.log('Also try the "express" speed:');
  const expressCalc = expectOk(
    'POST /calculate (express)',
    await request('POST', '/api/v1/shipping-charge/calculate', { ...calcBody, deliverySpeed: 'express' })
  );
  console.log(`  Express charge    : ₹${expressCalc.shippingCharge}  (${expressCalc.transport}, ${expressCalc.distanceKm} km)`);

  console.log('\nYou can now open the UI — the new customer and product should appear in the dropdowns.');
};

main().catch((err) => {
  console.error('\n✗ Script failed:', err.message);
  process.exit(1);
});
