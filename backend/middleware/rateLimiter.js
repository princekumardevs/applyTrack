import rateLimit from 'express-rate-limit';
import ApiError from '../utils/ApiError.js';

/**
 * Rate limiter configurations for different endpoint categories.
 */

// General API rate limiter: 100 requests per minute per IP
export const generalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false,  // Disable the `X-RateLimit-*` headers
  handler: (req, res) => {
    const error = ApiError.tooManyRequests('Too many requests, please try again later');
    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.errorCode,
        message: error.message,
      },
    });
  },
});

// Auth endpoints: 10 requests per minute (login, register, etc.)
export const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    const error = ApiError.tooManyRequests('Too many auth attempts, please try again later');
    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.errorCode,
        message: error.message,
      },
    });
  },
});

// Registration: 5 requests per minute
export const registrationLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    const error = ApiError.tooManyRequests('Too many registration attempts, please try again later');
    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.errorCode,
        message: error.message,
      },
    });
  },
});

// Password reset: 3 requests per hour per email
export const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    const error = ApiError.tooManyRequests('Too many password reset attempts, please try again in an hour');
    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.errorCode,
        message: error.message,
      },
    });
  },
});
