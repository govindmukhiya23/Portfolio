import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, _next) {
  const status = err.statusCode || err.status || (err.name === 'ValidationError' ? 400 : 500);
  if (status >= 500) {
    logger.error('Unhandled server error', { error: err.message, path: req.originalUrl, method: req.method });
  }

  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Duplicate record already exists' });
  }

  res.status(status).json({
    success: false,
    message: status >= 500 && env.NODE_ENV === 'production' ? 'Internal server error' : err.message || 'Request failed'
  });
}
