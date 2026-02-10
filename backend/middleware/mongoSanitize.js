/**
 * Custom MongoDB sanitization middleware compatible with Express 5.
 * Strips keys starting with '$' or containing '.' from req.body and req.params
 * to prevent NoSQL injection attacks.
 *
 * Express 5 makes req.query a read-only getter, so we only sanitize
 * req.body and req.params (the main injection vectors).
 */

function sanitize(obj) {
  if (obj === null || typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map(sanitize);
  }

  const cleaned = {};
  for (const key of Object.keys(obj)) {
    // Strip keys starting with '$' (MongoDB operators)
    if (key.startsWith('$')) continue;
    // Strip keys containing '.' (MongoDB dot notation)
    if (key.includes('.')) continue;

    cleaned[key] = sanitize(obj[key]);
  }
  return cleaned;
}

const mongoSanitize = (req, res, next) => {
  if (req.body) {
    req.body = sanitize(req.body);
  }
  if (req.params) {
    req.params = sanitize(req.params);
  }
  next();
};

export default mongoSanitize;
