const Product = require('../models/Product');

const findByProductId = (productId) =>
  Product.findOne({ productId, isAvailable: true }).lean();

const findByProductAndSeller = (productId, sellerId) =>
  Product.findOne({ productId, sellerId, isAvailable: true }).lean();

const findAll = (sellerId) => {
  const filter = { isAvailable: true };
  if (sellerId) filter.sellerId = sellerId;
  return Product.find(filter).lean();
};

const countAll = () =>
  Product.countDocuments();

const create = (data) =>
  Product.create(data);

module.exports = { findByProductId, findByProductAndSeller, findAll, countAll, create };
