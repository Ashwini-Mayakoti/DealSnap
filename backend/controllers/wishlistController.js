const Wishlist = require('../models/Wishlist');

exports.getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = { items: [] };
    }
    res.json({ success: true, items: wishlist.items || [] });
  } catch (error) {
    next(error);
  }
};

exports.addToWishlist = async (req, res, next) => {
  try {
    const {
      productId, title, price, extractedPrice, thumbnail,
      source, sourceIcon, rating, reviews, delivery, immersiveProductPageToken,
    } = req.body;

    if (!productId || !title) {
      return res.status(400).json({ success: false, message: 'productId and title are required.' });
    }

    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user._id, items: [] });
    }

    // Check for duplicate
    const exists = wishlist.items.some((item) => item.productId === productId);
    if (exists) {
      return res.status(409).json({ success: false, message: 'Product already in wishlist.' });
    }

    wishlist.items.push({
      productId, title, price, extractedPrice, thumbnail,
      source, sourceIcon, rating, reviews, delivery, immersiveProductPageToken,
    });

    await wishlist.save();
    res.status(201).json({ success: true, message: 'Added to wishlist.', items: wishlist.items });
  } catch (error) {
    next(error);
  }
};

exports.removeFromWishlist = async (req, res, next) => {
  try {
    const productId = decodeURIComponent(req.params.productId);
    const wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      return res.status(404).json({ success: false, message: 'Wishlist not found.' });
    }

    wishlist.items = wishlist.items.filter((item) => item.productId !== productId);
    await wishlist.save();
    res.json({ success: true, message: 'Removed from wishlist.', items: wishlist.items });
  } catch (error) {
    next(error);
  }
};

exports.clearWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (wishlist) {
      wishlist.items = [];
      await wishlist.save();
    }
    res.json({ success: true, message: 'Wishlist cleared.' });
  } catch (error) {
    next(error);
  }
};
