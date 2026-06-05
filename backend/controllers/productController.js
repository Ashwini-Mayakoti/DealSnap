const { getProductDetails } = require('../services/serpApiService');

exports.getProduct = async (req, res, next) => {
  try {
    const { token } = req.query;
    const { more_stores } = req.query;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Product token is required.' });
    }

    const product = await getProductDetails({
      pageToken: token,
      moreStores: more_stores === 'true',
    });

    res.json({ success: true, product });
  } catch (error) {
    if (error.response?.status === 429) {
      return res.status(429).json({ success: false, message: 'API rate limit reached. Please try again later.' });
    }
    next(error);
  }
};

exports.getMoreStores = async (req, res, next) => {
  try {
    const { token } = req.query;
    if (!token) {
      return res.status(400).json({ success: false, message: 'Next page token is required.' });
    }

    const details = await getProductDetails({ pageToken: token, moreStores: true });
    res.json({ success: true, stores: details.stores, storesNextPageToken: details.storesNextPageToken });
  } catch (error) {
    next(error);
  }
};
