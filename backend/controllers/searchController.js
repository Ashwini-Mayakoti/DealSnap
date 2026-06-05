const { searchProducts, getTrendingByCategory } = require('../services/serpApiService');

const CATEGORIES = [
  { id: 'mobiles', label: 'Mobiles', query: 'smartphone mobile phone', icon: '📱' },
  { id: 'laptops', label: 'Laptops', query: 'laptop notebook', icon: '💻' },
  { id: 'appliances', label: 'Appliances', query: 'home appliances refrigerator', icon: '🏠' },
  { id: 'fashion', label: 'Fashion', query: 'clothing fashion trending', icon: '👗' },
  { id: 'audio', label: 'Audio', query: 'headphones earbuds speaker', icon: '🎧' },
  { id: 'cameras', label: 'Cameras', query: 'digital camera DSLR', icon: '📷' },
];

exports.search = async (req, res, next) => {
  try {
    const { q, sort_by, min_price, max_price, page } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Search query is required.' });
    }

    const results = await searchProducts({
      query: q.trim(),
      sortBy: sort_by ? parseInt(sort_by) : undefined,
      minPrice: min_price ? parseFloat(min_price) : undefined,
      maxPrice: max_price ? parseFloat(max_price) : undefined,
      page: page ? parseInt(page) : 0,
    });

    res.json({ success: true, ...results });
  } catch (error) {
    if (error.response?.status === 429) {
      return res.status(429).json({ success: false, message: 'API rate limit reached. Please try again later.' });
    }
    if (error.response?.status === 401) {
      return res.status(500).json({ success: false, message: 'Invalid API configuration.' });
    }
    next(error);
  }
};

exports.getTrending = async (req, res, next) => {
  try {
    const trendingData = await Promise.allSettled(
      CATEGORIES.map(async (cat) => ({
        ...cat,
        products: await getTrendingByCategory(cat.query),
      }))
    );

    const categories = trendingData
      .filter((r) => r.status === 'fulfilled')
      .map((r) => r.value);

    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

exports.getCategories = (req, res) => {
  res.json({ success: true, categories: CATEGORIES });
};
