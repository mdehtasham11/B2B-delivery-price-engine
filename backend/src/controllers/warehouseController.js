const warehouseService = require('../services/warehouseService');
const warehouseRepo    = require('../repositories/warehouseRepository');

const listWarehouses = async (_req, res, next) => {
  try {
    const warehouses = await warehouseRepo.findAll();
    res.json({ success: true, data: warehouses });
  } catch (err) { next(err); }
};

const getNearestWarehouse = async (req, res, next) => {
  try {
    const { sellerId, productId } = req.query;

    if (!sellerId || !productId) {
      const err = new Error('Both sellerId and productId query parameters are required');
      err.statusCode = 400;
      throw err;
    }

    const result = await warehouseService.getNearestWarehouse(
      sellerId.trim(),
      productId.trim()
    );

    return res.status(200).json({
      success:           true,
      warehouseId:       result.warehouseId,
      warehouseName:     result.warehouseName,
      warehouseLocation: result.warehouseLocation,
      distanceKm:        result.distanceKm,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getNearestWarehouse, listWarehouses };
