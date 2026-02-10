import crypto from 'crypto';

/**
 * Middleware to generate and attach a unique request ID to each request.
 * Used for tracing requests through logs and error responses.
 */
const requestId = (req, res, next) => {
  req.requestId = req.headers['x-request-id'] || crypto.randomUUID();
  res.setHeader('X-Request-Id', req.requestId);
  next();
};

export default requestId;
