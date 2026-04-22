const shippingService = require('../services/shippingService');
const productRepo     = require('../repositories/productRepository');
const sellerRepo      = require('../repositories/sellerRepository');

const getShippingCharge = async (req, res, next) => {
  try {
    const { warehouseId, customerId, deliverySpeed, productId, sellerId } = req.query;

    const missing = [];
    if (!warehouseId)  missing.push('warehouseId');
    if (!customerId)   missing.push('customerId');
    if (!deliverySpeed)missing.push('deliverySpeed');
    if (!productId)    missing.push('productId');
    if (!sellerId)     missing.push('sellerId');

    if (missing.length > 0) {
      const err = new Error(`Missing required query parameters: ${missing.join(', ')}`);
      err.statusCode = 400;
      throw err;
    }

    const product = await productRepo.findByProductAndSeller(productId, sellerId);
    if (!product) {
      const err = new Error(
        `Product "${productId}" not found for seller "${sellerId}"`
      );
      err.statusCode = 404;
      throw err;
    }

    const chargeableWeight = Math.max(
      product.attributes.weight,
      (product.attributes.dimensions.length *
        product.attributes.dimensions.width *
        product.attributes.dimensions.height) / 5000
    );

    const result = await shippingService.calculateShippingCharge(
      warehouseId.trim(),
      customerId.trim(),
      deliverySpeed.trim().toLowerCase(),
      chargeableWeight
    );

    return res.status(200).json({
      success:         true,
      shippingCharge:  result.shippingCharge,
      transport:       result.transport,
      distanceKm:      result.distanceKm,
      deliverySpeed:   result.deliverySpeed,
      chargeableWeight,
      breakdown:       result.breakdown,
    });
  } catch (err) {
    next(err);
  }
};

const calculateShipping = async (req, res, next) => {
  try {
    const { sellerId, customerId, deliverySpeed, productId } = req.body;

    const missing = [];
    if (!sellerId)     missing.push('sellerId');
    if (!customerId)   missing.push('customerId');
    if (!deliverySpeed)missing.push('deliverySpeed');
    if (!productId)    missing.push('productId');

    if (missing.length > 0) {
      const err = new Error(`Missing required fields: ${missing.join(', ')}`);
      err.statusCode = 400;
      throw err;
    }

    const result = await shippingService.calculateCombinedShipping(
      sellerId.trim(),
      customerId.trim(),
      deliverySpeed.trim().toLowerCase(),
      productId.trim()
    );

    return res.status(200).json({
      success:          true,
      shippingCharge:   result.shippingCharge,
      transport:        result.transport,
      distanceKm:       result.distanceKm,
      deliverySpeed:    result.deliverySpeed,
      chargeableWeight: result.chargeableWeight,
      breakdown:        result.breakdown,
      nearestWarehouse: result.nearestWarehouse,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getShippingCharge, calculateShipping };
