// ============================================================
// Global Error Handler — Tangkap semua error tak terduga
// ============================================================
const logger = require('../utils/logger');
const { sendError } = require('../utils/responseHelper');

const errorHandler = (err, req, res, next) => {
  logger.error(`${err.message}`, { stack: err.stack, url: req.originalUrl });

  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'Terjadi kesalahan pada server.'
      : err.message || 'Internal Server Error';

  return sendError(res, statusCode, message);
};

module.exports = errorHandler;