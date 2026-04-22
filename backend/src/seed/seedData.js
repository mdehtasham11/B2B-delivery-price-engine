require('dotenv').config();
const mongoose  = require('mongoose');
const Customer  = require('../models/Customer');
const Seller    = require('../models/Seller');
const Product   = require('../models/Product');
const Warehouse = require('../models/Warehouse');

// ─── Seed data ────────────────────────────────────────────────────────────────

const warehouses = [
  {
    warehouseId:   'WH-BLR-001',
    name:          'BLR_Warehouse',
    location:      { lat: 12.99999, long: 37.923273 },
    address:       { city: 'Bengaluru', state: 'Karnataka', pincode: '560001' },
    capacityKg:    50000,
    isOperational: true,
    contactPhone:  '080-12345678',
  },
  {
    warehouseId:   'WH-MUMB-001',
    name:          'MUMB_Warehouse',
    location:      { lat: 11.99999, long: 27.923273 },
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

const sellers = [
  {
    sellerId:  'SELLER-001',
    name:      'Nestle Seller',
    phone:     '9800000001',
    email:     'nestle@seller.com',
    location:  { lat: 13.0827, lng: 80.2707 },   // Chennai
    address:   { city: 'Chennai', state: 'Tamil Nadu', pincode: '600001' },
    gstNumber: '33AAACN0055F1ZR',
  },
  {
    sellerId:  'SELLER-002',
    name:      'Rice Seller',
    phone:     '9800000002',
    email:     'rice@seller.com',
    location:  { lat: 17.385, lng: 78.4867 },    // Hyderabad
    address:   { city: 'Hyderabad', state: 'Telangana', pincode: '500001' },
    gstNumber: '36AAACR1234F1ZT',
  },
  {
    sellerId:  'SELLER-003',
    name:      'Sugar Seller',
    phone:     '9800000003',
    email:     'sugar@seller.com',
    location:  { lat: 18.5204, lng: 73.8567 },   // Pune
    address:   { city: 'Pune', state: 'Maharashtra', pincode: '411001' },
    gstNumber: '27AAACS5678F1ZP',
  },
];

const products = [
  {
    productId:    'PROD-001',
    sellerId:     'SELLER-001',
    name:         'Maggie 500g Packet',
    description:  'Nestlé Maggi 2-Minute Noodles 500g pack',
    category:     'Snacks',
    sellingPrice: 10,
    attributes: {
      weight:     0.5,
      dimensions: { length: 10, width: 10, height: 10 },
    },
    stockQuantity: 5000,
  },
  {
    productId:    'PROD-002',
    sellerId:     'SELLER-002',
    name:         'Rice Bag 10Kg',
    description:  'Premium basmati rice 10 kg bag',
    category:     'Staples',
    sellingPrice: 500,
    attributes: {
      weight:     10,
      dimensions: { length: 1000, width: 800, height: 500 },
    },
    stockQuantity: 1000,
  },
  {
    productId:    'PROD-003',
    sellerId:     'SELLER-003',
    name:         'Sugar Bag 25kg',
    description:  'Refined white sugar 25 kg bag',
    category:     'Staples',
    sellingPrice: 700,
    attributes: {
      weight:     25,
      dimensions: { length: 1000, width: 900, height: 600 },
    },
    stockQuantity: 800,
  },
  {
    productId:    'PROD-004',
    sellerId:     'SELLER-001',
    name:         'Nestle KitKat Box (50 pcs)',
    description:  'Bulk box of KitKat chocolate bars',
    category:     'Snacks',
    sellingPrice: 1500,
    attributes: {
      weight:     3,
      dimensions: { length: 40, width: 30, height: 20 },
    },
    stockQuantity: 200,
  },
];

const customers = [
  {
    customerId: 'Cust-123',
    name:       'Shree Kirana Store',
    phone:      '9847000001',
    email:      'shree.kirana@example.com',
    location:   { lat: 11.232, lng: 23.445495 },
    address:    { city: 'Gadag', state: 'Karnataka', pincode: '582101' },
  },
  {
    customerId: 'Cust-124',
    name:       'Andheri Mini Mart',
    phone:      '9101000002',
    email:      'andheri.mart@example.com',
    location:   { lat: 17.232, lng: 33.445495 },
    address:    { city: 'Nanded', state: 'Maharashtra', pincode: '431601' },
  },
  {
    customerId: 'Cust-125',
    name:       'Delhi Quick Shop',
    phone:      '9811000003',
    email:      'delhi.quickshop@example.com',
    location:   { lat: 28.7041, lng: 77.1025 },
    address:    { city: 'New Delhi', state: 'Delhi', pincode: '110001' },
  },
];

// ─── Seeder function ──────────────────────────────────────────────────────────

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for seeding...');

    await Promise.all([
      Warehouse.deleteMany({}),
      Seller.deleteMany({}),
      Product.deleteMany({}),
      Customer.deleteMany({}),
    ]);
    console.log('Existing data cleared.');

    await Warehouse.insertMany(warehouses);
    console.log(`✔  Seeded ${warehouses.length} warehouses`);

    await Seller.insertMany(sellers);
    console.log(`✔  Seeded ${sellers.length} sellers`);

    await Product.insertMany(products);
    console.log(`✔  Seeded ${products.length} products`);

    await Customer.insertMany(customers);
    console.log(`✔  Seeded ${customers.length} customers`);

    console.log('\nSeed Summary:');
    console.log('  Seller IDs  :', sellers.map((s)  => s.sellerId).join(', '));
    console.log('  Product IDs :', products.map((p) => p.productId).join(', '));
    console.log('  Customer IDs:', customers.map((c)=> c.customerId).join(', '));
    console.log('  Warehouse IDs:', warehouses.map((w) => w.warehouseId).join(', '));

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seed();
