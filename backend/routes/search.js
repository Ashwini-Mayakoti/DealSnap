const express = require('express');
const { search, getTrending, getCategories } = require('../controllers/searchController');

const router = express.Router();

router.get('/', search);
router.get('/trending', getTrending);
router.get('/categories', getCategories);

module.exports = router;
