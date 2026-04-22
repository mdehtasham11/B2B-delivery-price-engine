const express = require('express');
const { getNearestWarehouse, listWarehouses } = require('../controllers/warehouseController');

const router = express.Router();

router.get('/',        listWarehouses);
router.get('/nearest', getNearestWarehouse);

module.exports = router;
