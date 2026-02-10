import crypto from 'crypto';
import ApiError from '../utils/ApiError.js';
import logger from '../config/logger.js';

/**
 * Global error handler middleware.
 * Catches all errors and returns structured JSON responses.
 * Must be registered LAST in the middleware chain.
 */
const errorHandler = (err, req, res, next) => {
  // Generate a unique request ID for tracking
  const requestId = req.requestId || crypto.randomUUID();

  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  let errorCode = err.errorCode || 'INTERNAL_ERROR';
  let errors = err.errors || [];

  // Handle specific error types

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = 'Validation failed';
    errors = Object.values(err.errors).map(e => ({
      field: e.path,
      message: e.message,
    }));
  }

  // Mongoose cast error (invalid ObjectId, etc.)
  if (err.name === 'CastError') {
    statusCode = 400;
    errorCode = 'INVALID_ID';
    message = `Invalid ${err.path}: ${err.value}`;
    errors = [];
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    errorCode = 'DUPLICATE_KEY';
    const field = Object.keys(err.keyValue)[0];
    message = `A record with this ${field} already exists`;
    errors = [{ field, message }];
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    errorCode = 'INVALID_TOKEN';
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    errorCode = 'TOKEN_EXPIRED';
    message = 'Token has expired';
  }

  // Log error
  if (statusCode >= 500) {
    logger.error({
      err,
      requestId,
      url: req.originalUrl,
      method: req.method,
    }, 'Internal server error');
  } else if (statusCode >= 400) {
    logger.warn({
      requestId,
      url: req.originalUrl,
      method: req.method,
      statusCode,
      errorCode,
    }, message);
  }

  // Send structured response
  const response = {
    success: false,
    error: {
      code: errorCode,
      message,
      ...(errors.length > 0 && { errors }),
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
    requestId,
  };

  res.status(statusCode).json(response);
};

export default errorHandler;
