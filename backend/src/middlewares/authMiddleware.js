// ============================================================
// Auth Middleware — Cek apakah user sudah login (punya token)
//
// Alur:
// 1. Frontend kirim header → Authorization: Bearer xxxxx
// 2. Middleware ambil token "xxxxx"
// 3. Cek token valid? → lanjut ke controller
//                     → tolak dengan error 401
// ============================================================
const { verifyAccessToken } = require('../utils/tokenHelper');
const { sendError } = require('../utils/responseHelper');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 401, 'Akses ditolak. Token tidak ditemukan.');
    }

    const token = authHeader.split(' ')[1];

    const decoded = verifyAccessToken(token);
    if (!decoded) {
      return sendError(res, 401, 'Token tidak valid atau sudah expired.');
    }

    // Simpan data user ke request (bisa diakses di controller)
    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return sendError(res, 401, 'Autentikasi gagal.');
  }
};

module.exports = authMiddleware;