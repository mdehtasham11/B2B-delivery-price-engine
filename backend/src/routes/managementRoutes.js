const express = require('express');
const {
  listSellers, createSeller,
  listCustomers, createCustomer,
  listProducts, createProduct,
} = require('../controllers/managementController');

const router = express.Router();

router.get('/sellers',   listSellers);
router.post('/sellers',  createSeller);

router.get('/customers',  listCustomers);
router.post('/customers', createCustomer);

router.get('/products',   listProducts);
router.post('/products',  createProduct);

module.exports = router;
