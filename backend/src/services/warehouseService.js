/**
 * Business logic for finding the nearest warehouse to a seller.
 *
 * Flow:
 *  1. Validate seller & product exist.
 *  2. Fetch all operational warehouses.
 *  3. Use Haversine to compute distance from seller location to each warehouse.
 *  4. Return the warehouse with the minimum distance.
 *  5. Cache the result for subsequent identical requests.
 */

const sellerRepo   = require('../repositories/sellerRepository');
const productRepo  = require('../repositories/productRepository');
const warehouseRepo= require('../repositories/warehouseRepository');
const { haversineDistance } = require('../utils/geoUtils');
const { cache, buildKey }   = require('../utils/cache');

const CACHE_PREFIX = 'nearest-warehouse';

const getNearestWarehouse = async (sellerId, productId) => {

  // 1. Check cache
  const cacheKey    = buildKey(CACHE_PREFIX, { sellerId, productId });
  const cachedValue = cache.get(cacheKey);
  if (cachedValue) return cachedValue;

  // 2. Validate seller
  const seller = await sellerRepo.findBySellerId(sellerId);
  if (!seller) {
    const err = new Error(`Seller with ID "${sellerId}" not found or inactive`);
    err.statusCode = 404;
    throw err;
  }

  // 3. Validate product belongs to seller
  const product = await productRepo.findByProductAndSeller(productId, sellerId);
  if (!product) {
    const err = new Error(
      `Product with ID "${productId}" not found for seller "${sellerId}"`
    );
    err.statusCode = 404;
    throw err;
  }

  // 4. Fetch all operational warehouses
  const warehouses = await warehouseRepo.findAllOperational();
  if (!warehouses || warehouses.length === 0) {
    const err = new Error('No operational warehouses available at this time');
    err.statusCode = 503;
    throw err;
  }

  // 5. Find nearest by Haversine distance
  let nearest     = null;
  let minDistance = Infinity;

  for (const wh of warehouses) {
    const dist = haversineDistance(seller.location, {
      lat: wh.location.lat,
      lng: wh.location.long,
    });
    if (dist < minDistance) {
      minDistance = dist;
      nearest     = wh;
    }
  }

  const result = {
    warehouseId:       nearest.warehouseId,
    warehouseName:     nearest.name,
    warehouseLocation: { lat: nearest.location.lat, long: nearest.location.long },
    distanceKm:        minDistance,
  };

  // 6. Store in cache
  cache.set(cacheKey, result);

  return result;
};

module.exports = { getNearestWarehouse };
