const sellerRepo   = require('../repositories/sellerRepository');
const customerRepo = require('../repositories/customerRepository');
const productRepo  = require('../repositories/productRepository');

const pad = (n) => String(n).padStart(3, '0');

// ─── Sellers ──────────────────────────────────────────────────────────────────

const listSellers = async (req, res, next) => {
  try {
    const sellers = await sellerRepo.findAll();
    res.json({ success: true, data: sellers });
  } catch (err) { next(err); }
};

const createSeller = async (req, res, next) => {
  try {
    const { name, phone, email, lat, lng, city, state, pincode, gstNumber } = req.body;
    const missing = [];
    if (!name)  missing.push('name');
    if (!phone) missing.push('phone');
    if (lat === undefined || lat === '') missing.push('lat');
    if (lng === undefined || lng === '') missing.push('lng');
    if (missing.length) {
      const err = new Error(`Missing required fields: ${missing.join(', ')}`);
      err.statusCode = 400; throw err;
    }
    const count    = await sellerRepo.countAll();
    const sellerId = `SELLER-${pad(count + 1)}`;
    const seller   = await sellerRepo.create({
      sellerId, name, phone, email,
      location: { lat: Number(lat), lng: Number(lng) },
      address: { city, state, pincode },
      gstNumber,
    });
    res.status(201).json({ success: true, data: seller });
  } catch (err) { next(err); }
};

// ─── Customers ────────────────────────────────────────────────────────────────

const listCustomers = async (req, res, next) => {
  try {
    const customers = await customerRepo.findAll();
    res.json({ success: true, data: customers });
  } catch (err) { next(err); }
};

const createCustomer = async (req, res, next) => {
  try {
    const { name, phone, email, lat, lng, city, state, pincode } = req.body;
    const missing = [];
    if (!name)  missing.push('name');
    if (!phone) missing.push('phone');
    if (lat === undefined || lat === '') missing.push('lat');
    if (lng === undefined || lng === '') missing.push('lng');
    if (missing.length) {
      const err = new Error(`Missing required fields: ${missing.join(', ')}`);
      err.statusCode = 400; throw err;
    }
    const count      = await customerRepo.countAll();
    const customerId = `CUST-${pad(count + 1)}`;
    const customer   = await customerRepo.create({
      customerId, name, phone, email,
      location: { lat: Number(lat), lng: Number(lng) },
      address: { city, state, pincode },
    });
    res.status(201).json({ success: true, data: customer });
  } catch (err) { next(err); }
};

// ─── Products ─────────────────────────────────────────────────────────────────

const listProducts = async (req, res, next) => {
  try {
    const products = await productRepo.findAll(req.query.sellerId);
    res.json({ success: true, data: products });
  } catch (err) { next(err); }
};

const createProduct = async (req, res, next) => {
  try {
    const {
      sellerId, name, description, category,
      sellingPrice, weight, length, width, height, stockQuantity,
    } = req.body;
    const missing = [];
    if (!sellerId)     missing.push('sellerId');
    if (!name)         missing.push('name');
    if (!sellingPrice) missing.push('sellingPrice');
    if (!weight)       missing.push('weight');
    if (!length)       missing.push('length');
    if (!width)        missing.push('width');
    if (!height)       missing.push('height');
    if (missing.length) {
      const err = new Error(`Missing required fields: ${missing.join(', ')}`);
      err.statusCode = 400; throw err;
    }
    const count     = await productRepo.countAll();
    const productId = `PROD-${pad(count + 1)}`;
    const product   = await productRepo.create({
      productId, sellerId, name, description,
      category: category || 'Other',
      sellingPrice: Number(sellingPrice),
      attributes: {
        weight: Number(weight),
        dimensions: { length: Number(length), width: Number(width), height: Number(height) },
      },
      stockQuantity: Number(stockQuantity) || 0,
    });
    res.status(201).json({ success: true, data: product });
  } catch (err) { next(err); }
};

module.exports = { listSellers, createSeller, listCustomers, createCustomer, listProducts, createProduct };
