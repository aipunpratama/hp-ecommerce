// ============================================================
// Role Middleware — Cek apakah user punya izin (admin/customer)
//
// Contoh pakai:
//   router.post('/products', authMiddleware, roleMiddleware('admin'), controller);
//   → Hanya admin yang boleh akses
// ============================================================
const { sendError } = require('../utils/responseHelper');

const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Akses ditolak. Silakan login dulu.');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 403, 'Akses ditolak. Anda tidak punya izin.');
    }

    next();
  };
};

module.exports = roleMiddleware;