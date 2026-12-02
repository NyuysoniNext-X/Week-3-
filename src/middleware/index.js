const { authenticate, authorize, optionalAuth } = require('./auth');
const { validate } = require('./validate');
const { errorHandler, notFound, AppError } = require('./errorHandler');

module.exports = {
  authenticate,
  authorize,
  optionalAuth,
  validate,
  errorHandler,
  notFound,
  AppError
};