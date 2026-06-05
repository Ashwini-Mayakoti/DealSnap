const mongoose = require('mongoose');

const wishlistItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  title: { type: String, required: true },
  price: { type: String },
  extractedPrice: { type: Number },
  thumbnail: { type: String },
  source: { type: String },
  sourceIcon: { type: String },
  rating: { type: Number },
  reviews: { type: Number },
  delivery: { type: String },
  immersiveProductPageToken: { type: String },
  addedAt: { type: Date, default: Date.now },
});

const wishlistSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  items: [wishlistItemSchema],
  updatedAt: { type: Date, default: Date.now },
});

wishlistSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Wishlist', wishlistSchema);
