const rateLimit = require('express-rate-limit');

/**
 * Tighter limiter for routes that hit SerpAPI (costs credits)
 * 30 requests per 5 minutes per IP
 */
const serpApiLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 30,
  message: {
    success: false,
    message: 'Too many search requests. Please wait a few minutes before trying again.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Auth limiter — prevent brute force
 * 10 attempts per 15 minutes per IP
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { serpApiLimiter, authLimiter };
