/**
 * Send a successful JSON response
 */
const sendSuccess = (res, data = {}, statusCode = 200) => {
  res.status(statusCode).json({ success: true, ...data });
};

/**
 * Send an error JSON response
 */
const sendError = (res, message = 'An error occurred', statusCode = 500) => {
  res.status(statusCode).json({ success: false, message });
};

/**
 * Async handler wrapper — eliminates try/catch boilerplate
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = { sendSuccess, sendError, asyncHandler };
