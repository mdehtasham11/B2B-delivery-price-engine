const Customer = require('../models/Customer');

const findByCustomerId = (customerId) =>
  Customer.findOne({ customerId, isActive: true }).lean();

const findAll = () =>
  Customer.find({ isActive: true }).lean();

const countAll = () =>
  Customer.countDocuments();

const create = (data) =>
  Customer.create(data);

module.exports = { findByCustomerId, findAll, countAll, create };
