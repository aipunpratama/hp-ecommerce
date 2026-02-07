const { sendError } = require('../utils/responseHelper');

const customerOnlyMiddleware = (req, res, next) => {
  if (!req.user) {
    return sendError(res, 401, 'Akses ditolak. Silakan login dulu.');
  }

  if (req.user.role !== 'customer') {
    return sendError(res, 403, 'Fitur ini hanya tersedia untuk customer.');
  }

  next();
};

module.exports = customerOnlyMiddleware;