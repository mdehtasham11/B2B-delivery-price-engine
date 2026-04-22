/**
 * Business logic for calculating shipping charges.
 *
 * Shipping charge formula:
 *   base_shipping = distance (km) × weight (kg) × transport_rate
 *
 * Transport rate is determined by distance (Strategy Pattern):
 *   ≥ 500 km  → Aeroplane → 1 Rs/km/kg
 *   100–499 km → Truck     → 2 Rs/km/kg
 *   0–99 km   → Mini Van  → 3 Rs/km/kg
 *
 * Delivery speed surcharges (Strategy Pattern):
 *   Standard → Rs 10 base + base_shipping
 *   Express  → Rs 10 base + Rs 1.2/kg + base_shipping
 */

const customerRepo  = require('../repositories/customerRepository');
const warehouseRepo = require('../repositories/warehouseRepository');
const productRepo   = require('../repositories/productRepository');
const { haversineDistance }     = require('../utils/geoUtils');
const { getTransportStrategy }  = require('../utils/transportStrategy');
const { getDeliveryStrategy }   = require('../utils/deliverySpeedStrategy');
const { cache, buildKey }       = require('../utils/cache');

const CACHE_PREFIX = 'shipping-charge';

/**
 * Calculates the shipping charge for delivering from a warehouse to a customer.
 * - 'standard' | 'express'
 * - chargeable weight of the product
 */

const calculateShippingCharge = async (warehouseId, customerId, deliverySpeed, weightKg) => {

  // 1. Check cache
  const cacheKey    = buildKey(CACHE_PREFIX, { warehouseId, customerId, deliverySpeed, weightKg });
  const cachedValue = cache.get(cacheKey);
  if (cachedValue) return cachedValue;

  // 2. Validate warehouse
  const warehouse = await warehouseRepo.findByWarehouseId(warehouseId);
  if (!warehouse) {
    const err = new Error(`Warehouse with ID "${warehouseId}" not found or not operational`);
    err.statusCode = 404;
    throw err;
  }
  if (!warehouse.isOperational) {
    const err = new Error(`Warehouse "${warehouseId}" is currently not operational`);
    err.statusCode = 422;
    throw err;
  }

  // 3. Validate customer
  const customer = await customerRepo.findByCustomerId(customerId);
  if (!customer) {
    const err = new Error(`Customer with ID "${customerId}" not found or inactive`);
    err.statusCode = 404;
    throw err;
  }

  // 4. Resolve delivery strategy (validates speed early)
  const deliveryStrategy = getDeliveryStrategy(deliverySpeed);

  // 5. Calculate distance (warehouse → customer)
  const warehouseCoords = { lat: warehouse.location.lat, lng: warehouse.location.long };
  const customerCoords  = { lat: customer.location.lat,  lng: customer.location.lng  };
  const distanceKm      = haversineDistance(warehouseCoords, customerCoords);

  // 6. Pick transport mode (Strategy Pattern)
  const transportStrategy = getTransportStrategy(distanceKm);
  const baseShipping      = transportStrategy.calculate(distanceKm, weightKg);

  // 7. Apply delivery speed surcharges
  const { totalCharge, breakdown } = deliveryStrategy.apply(baseShipping, weightKg);

  const result = {
    shippingCharge: totalCharge,
    transport:      transportStrategy.name,
    distanceKm,
    deliverySpeed:  deliveryStrategy.name,
    breakdown,
  };

  // 8. Store in cache
  cache.set(cacheKey, result);

  return result;
};

/**
 * Combined service: resolves the nearest warehouse for a seller's product,
 * then calculates the full shipping charge to the customer.
 */

const calculateCombinedShipping = async (sellerId, customerId, deliverySpeed, productId) => {
  const warehouseService = require('./warehouseService');

  // Resolve nearest warehouse
  const nearestWarehouse = await warehouseService.getNearestWarehouse(sellerId, productId);

  // Resolve product weight (chargeable weight)
  const product = await productRepo.findByProductAndSeller(productId, sellerId);
  // product existence already validated inside getNearestWarehouse; safe to use directly
  const chargeableWeight = Math.max(
    product.attributes.weight,
    (product.attributes.dimensions.length *
      product.attributes.dimensions.width *
      product.attributes.dimensions.height) / 5000
  );

  // Calculate shipping from nearest warehouse to customer
  const shippingResult = await calculateShippingCharge(
    nearestWarehouse.warehouseId,
    customerId,
    deliverySpeed,
    chargeableWeight
  );

  return {
    shippingCharge:   shippingResult.shippingCharge,
    transport:        shippingResult.transport,
    distanceKm:       shippingResult.distanceKm,
    deliverySpeed:    shippingResult.deliverySpeed,
    breakdown:        shippingResult.breakdown,
    chargeableWeight,
    nearestWarehouse: {
      warehouseId:       nearestWarehouse.warehouseId,
      warehouseName:     nearestWarehouse.warehouseName,
      warehouseLocation: nearestWarehouse.warehouseLocation,
    },
  };
};

module.exports = { calculateShippingCharge, calculateCombinedShipping };
