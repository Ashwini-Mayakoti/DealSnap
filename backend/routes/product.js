const express = require('express');
const { getProduct, getMoreStores } = require('../controllers/productController');

const router = express.Router();

router.get('/', getProduct);
router.get('/more-stores', getMoreStores);

module.exports = router;
