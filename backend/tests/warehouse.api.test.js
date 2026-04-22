jest.mock('../src/config/database', () => jest.fn());
jest.mock('../src/repositories/sellerRepository');
jest.mock('../src/repositories/productRepository');
jest.mock('../src/repositories/warehouseRepository');

const request     = require('supertest');
const app         = require('../src/app');
const sellerRepo  = require('../src/repositories/sellerRepository');
const productRepo = require('../src/repositories/productRepository');
const whRepo      = require('../src/repositories/warehouseRepository');
const { cache }   = require('../src/utils/cache');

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

const mockWarehouses = [
  {
    warehouseId:   'WH-BLR-001',
    name:          'BLR_Warehouse',
    location:      { lat: 12.99999, long: 37.923273 },
    isOperational: true,
  },
  {
    warehouseId:   'WH-MUMB-001',
    name:          'MUMB_Warehouse',
    location:      { lat: 11.99999, long: 27.923273 },
    isOperational: true,
  },
];

describe('GET /api/v1/warehouse/nearest', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    cache.flushAll();
    sellerRepo.findBySellerId.mockResolvedValue(mockSeller);
    productRepo.findByProductAndSeller.mockResolvedValue(mockProduct);
    whRepo.findAllOperational.mockResolvedValue(mockWarehouses);
  });

  test('200 - returns nearest warehouse', async () => {
    const res = await request(app)
      .get('/api/v1/warehouse/nearest')
      .query({ sellerId: 'SELLER-001', productId: 'PROD-001' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.warehouseId).toBeDefined();
    expect(res.body.warehouseLocation).toBeDefined();
    expect(res.body.distanceKm).toBeGreaterThan(0);
  });

  test('400 - missing sellerId', async () => {
    const res = await request(app)
      .get('/api/v1/warehouse/nearest')
      .query({ productId: 'PROD-001' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/sellerId/);
  });

  test('400 - missing productId', async () => {
    const res = await request(app)
      .get('/api/v1/warehouse/nearest')
      .query({ sellerId: 'SELLER-001' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/productId/);
  });

  test('404 - seller not found', async () => {
    sellerRepo.findBySellerId.mockResolvedValue(null);

    const res = await request(app)
      .get('/api/v1/warehouse/nearest')
      .query({ sellerId: 'UNKNOWN', productId: 'PROD-001' });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('404 - product not found for seller', async () => {
    productRepo.findByProductAndSeller.mockResolvedValue(null);

    const res = await request(app)
      .get('/api/v1/warehouse/nearest')
      .query({ sellerId: 'SELLER-001', productId: 'PROD-999' });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('503 - no operational warehouses', async () => {
    whRepo.findAllOperational.mockResolvedValue([]);

    const res = await request(app)
      .get('/api/v1/warehouse/nearest')
      .query({ sellerId: 'SELLER-001', productId: 'PROD-001' });

    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
  });
});
