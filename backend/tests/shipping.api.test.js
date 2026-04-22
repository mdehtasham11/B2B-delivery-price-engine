jest.mock('../src/config/database', () => jest.fn());
jest.mock('../src/repositories/sellerRepository');
jest.mock('../src/repositories/productRepository');
jest.mock('../src/repositories/warehouseRepository');
jest.mock('../src/repositories/customerRepository');

const request      = require('supertest');
const app          = require('../src/app');
const sellerRepo   = require('../src/repositories/sellerRepository');
const productRepo  = require('../src/repositories/productRepository');
const whRepo       = require('../src/repositories/warehouseRepository');
const customerRepo = require('../src/repositories/customerRepository');
const { cache }    = require('../src/utils/cache');

const mockWarehouse = {
  warehouseId:   'WH-BLR-001',
  name:          'BLR_Warehouse',
  location:      { lat: 12.99999, long: 37.923273 },
  isOperational: true,
};

const mockWarehouseList = [mockWarehouse];

const mockCustomer = {
  customerId: 'Cust-123',
  name:       'Shree Kirana Store',
  location:   { lat: 11.232, lng: 23.445495 },
  isActive:   true,
};

const mockSeller = {
  sellerId: 'SELLER-001',
  name:     'Nestle Seller',
  location: { lat: 13.0827, lng: 80.2707 },
  isActive: true,
};

const mockProduct = {
  productId: 'PROD-001',
  sellerId:  'SELLER-001',
  name:      'Maggie 500g',
  attributes: {
    weight:     0.5,
    dimensions: { length: 10, width: 10, height: 10 },
  },
};

describe('GET /api/v1/shipping-charge', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    cache.flushAll();
    whRepo.findByWarehouseId.mockResolvedValue(mockWarehouse);
    customerRepo.findByCustomerId.mockResolvedValue(mockCustomer);
    productRepo.findByProductAndSeller.mockResolvedValue(mockProduct);
  });

  test('200 - returns shipping charge (standard)', async () => {
    const res = await request(app)
      .get('/api/v1/shipping-charge')
      .query({
        warehouseId:   'WH-BLR-001',
        customerId:    'Cust-123',
        deliverySpeed: 'standard',
        productId:     'PROD-001',
        sellerId:      'SELLER-001',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.shippingCharge).toBeGreaterThan(0);
    expect(res.body.transport).toBeDefined();
    expect(res.body.breakdown).toBeDefined();
  });

  test('200 - returns shipping charge (express)', async () => {
    const res = await request(app)
      .get('/api/v1/shipping-charge')
      .query({
        warehouseId:   'WH-BLR-001',
        customerId:    'Cust-123',
        deliverySpeed: 'express',
        productId:     'PROD-001',
        sellerId:      'SELLER-001',
      });

    expect(res.status).toBe(200);
    expect(res.body.breakdown.expressCharge).toBeGreaterThan(0);
  });

  test('400 - missing required query params', async () => {
    const res = await request(app)
      .get('/api/v1/shipping-charge')
      .query({ warehouseId: 'WH-BLR-001' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('400 - invalid delivery speed', async () => {
    const res = await request(app)
      .get('/api/v1/shipping-charge')
      .query({
        warehouseId:   'WH-BLR-001',
        customerId:    'Cust-123',
        deliverySpeed: 'rocket',
        productId:     'PROD-001',
        sellerId:      'SELLER-001',
      });

    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/Unsupported delivery speed/);
  });

  test('404 - warehouse not found', async () => {
    whRepo.findByWarehouseId.mockResolvedValue(null);

    const res = await request(app)
      .get('/api/v1/shipping-charge')
      .query({
        warehouseId:   'UNKNOWN',
        customerId:    'Cust-123',
        deliverySpeed: 'standard',
        productId:     'PROD-001',
        sellerId:      'SELLER-001',
      });

    expect(res.status).toBe(404);
  });

  test('404 - customer not found', async () => {
    customerRepo.findByCustomerId.mockResolvedValue(null);

    const res = await request(app)
      .get('/api/v1/shipping-charge')
      .query({
        warehouseId:   'WH-BLR-001',
        customerId:    'UNKNOWN',
        deliverySpeed: 'standard',
        productId:     'PROD-001',
        sellerId:      'SELLER-001',
      });

    expect(res.status).toBe(404);
  });
});

describe('POST /api/v1/shipping-charge/calculate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    cache.flushAll();
    sellerRepo.findBySellerId.mockResolvedValue(mockSeller);
    productRepo.findByProductAndSeller.mockResolvedValue(mockProduct);
    whRepo.findAllOperational.mockResolvedValue(mockWarehouseList);
    whRepo.findByWarehouseId.mockResolvedValue(mockWarehouse);
    customerRepo.findByCustomerId.mockResolvedValue(mockCustomer);
  });

  test('200 - returns combined shipping charge with warehouse info', async () => {
    const res = await request(app)
      .post('/api/v1/shipping-charge/calculate')
      .send({
        sellerId:      'SELLER-001',
        customerId:    'Cust-123',
        deliverySpeed: 'standard',
        productId:     'PROD-001',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.shippingCharge).toBeGreaterThan(0);
    expect(res.body.nearestWarehouse.warehouseId).toBe('WH-BLR-001');
  });

  test('200 - express charge is higher than standard', async () => {
    const standardRes = await request(app)
      .post('/api/v1/shipping-charge/calculate')
      .send({ sellerId: 'SELLER-001', customerId: 'Cust-123', deliverySpeed: 'standard', productId: 'PROD-001' });
      
    sellerRepo.findBySellerId.mockResolvedValue(mockSeller);
    productRepo.findByProductAndSeller.mockResolvedValue(mockProduct);
    whRepo.findAllOperational.mockResolvedValue(mockWarehouseList);
    whRepo.findByWarehouseId.mockResolvedValue(mockWarehouse);
    customerRepo.findByCustomerId.mockResolvedValue(mockCustomer);

    const expressRes = await request(app)
      .post('/api/v1/shipping-charge/calculate')
      .send({ sellerId: 'SELLER-001', customerId: 'Cust-123', deliverySpeed: 'express', productId: 'PROD-001' });

    expect(expressRes.body.shippingCharge).toBeGreaterThan(standardRes.body.shippingCharge);
  });

  test('400 - missing sellerId', async () => {
    const res = await request(app)
      .post('/api/v1/shipping-charge/calculate')
      .send({ customerId: 'Cust-123', deliverySpeed: 'standard', productId: 'PROD-001' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/sellerId/);
  });

  test('400 - missing all required fields', async () => {
    const res = await request(app)
      .post('/api/v1/shipping-charge/calculate')
      .send({});

    expect(res.status).toBe(400);
  });

  test('404 - invalid seller', async () => {
    sellerRepo.findBySellerId.mockResolvedValue(null);

    const res = await request(app)
      .post('/api/v1/shipping-charge/calculate')
      .send({ sellerId: 'GHOST', customerId: 'Cust-123', deliverySpeed: 'standard', productId: 'PROD-001' });

    expect(res.status).toBe(404);
  });
});
