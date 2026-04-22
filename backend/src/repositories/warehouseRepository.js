const Warehouse = require('../models/Warehouse');

const findAllOperational = () =>
  Warehouse.find({ isOperational: true }).lean();

const findAll = () =>
  Warehouse.find({}).lean();

const findByWarehouseId = (warehouseId) =>
  Warehouse.findOne({ warehouseId }).lean();

module.exports = { findAllOperational, findAll, findByWarehouseId };
