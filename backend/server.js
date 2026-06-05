const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const validateEnv = require('./utils/validateEnv');
validateEnv();

const connectDB = require('./config/db');
const { serpApiLimiter, authLimiter } = require('./middleware/rateLimiter');

// Route imports
const authRoutes = require('./routes/auth');
const searchRoutes = require('./routes/search');
const productRoutes = require('./routes/product');
const wishlistRoutes = require('./routes/wishlist');

const app = express();

// Connect to MongoDB
connectDB();

// Security & middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes (with targeted rate limiters)
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/search', serpApiLimiter, searchRoutes);
app.use('/api/product', serpApiLimiter, productRoutes);
app.use('/api/wishlist', wishlistRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'DealSnap API is running', timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 DealSnap server running on port ${PORT}`);
});
