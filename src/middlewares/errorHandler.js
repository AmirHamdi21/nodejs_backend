const responseUtil = require('../utils/responseUtil');

/**
 * Global error handler middleware
 */
const errorHandler = (error, req, res, next) => {
  let statusCode = 500;
  let errorCode = 'INTERNAL_SERVER_ERROR';
  let message = 'Internal server error';
  let details = [];

  // Handle specific error types
  if (error.name === 'ValidationError' || error.message.includes('Validation')) {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = error.errors ? error.errors.map(err => err.message) : [error.message];
  } else if (error.name === 'AuthenticationError' || error.message.includes('Authentication')) {
    statusCode = 401;
    errorCode = 'AUTHENTICATION_ERROR';
    message = error.message || 'Authentication failed';
  } else if (error.name === 'AuthorizationError' || error.message.includes('Authorization')) {
    statusCode = 403;
    errorCode = 'AUTHORIZATION_ERROR';
    message = error.message || 'Access denied';
  } else if (error.name === 'NotFoundError' || error.message.includes('not found')) {
    statusCode = 404;
    errorCode = 'NOT_FOUND_ERROR';
    message = error.message || 'Resource not found';
  } else if (error.name === 'SequelizeValidationError') {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = error.errors.map(err => err.message);
  } else if (error.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    errorCode = 'CONFLICT_ERROR';
    message = 'Resource already exists';
    details = error.errors.map(err => `${err.path} must be unique`);
  } else if (error.name === 'SequelizeForeignKeyConstraintError') {
    statusCode = 400;
    errorCode = 'FOREIGN_KEY_ERROR';
    message = 'Invalid reference to related resource';
  } else if (error.code === 'EBADCSRFTOKEN') {
    statusCode = 403;
    errorCode = 'CSRF_ERROR';
    message = 'Invalid CSRF token';
  } else if (error.code === 'LIMIT_FILE_SIZE') {
    statusCode = 413;
    errorCode = 'FILE_TOO_LARGE';
    message = 'File size exceeds limit';
  } else if (error.message.includes('JWT')) {
    statusCode = 401;
    errorCode = 'JWT_ERROR';
    message = 'Invalid or expired token';
  }

  // Log error for debugging (in development)
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
      statusCode,
      path: req.path,
      method: req.method
    });
  }

  // Prepare error response
  const errorResponse = {
    success: false,
    error: {
      code: errorCode,
      message,
      details: process.env.NODE_ENV === 'development' ? details : [],
      timestamp: new Date().toISOString(),
      path: req.path
    }
  };

  // Add request ID if available
  if (req.id) {
    errorResponse.error.requestId = req.id;
  }

  responseUtil.send(res, statusCode, errorResponse);
};

/**
 * 404 Not Found handler
 */
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route ${req.originalUrl} not found`);
  error.name = 'NotFoundError';
  next(error);
};

/**
 * Async error wrapper
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler
};
