const Seller = require('../models/Seller');

const findBySellerId = (sellerId) =>
  Seller.findOne({ sellerId, isActive: true }).lean();

const findAll = () =>
  Seller.find({ isActive: true }).lean();

const countAll = () =>
  Seller.countDocuments();

const create = (data) =>
  Seller.create(data);

module.exports = { findBySellerId, findAll, countAll, create };
