// ============================================================
// Auth Controller — Logika Register, Login, Logout, dll
// ============================================================
const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');
const refreshTokenModel = require('../models/refreshTokenModel');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getRefreshTokenExpiry,
} = require('../utils/tokenHelper');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const logger = require('../utils/logger');

const BCRYPT_SALT_ROUNDS = 12;

const authController = {
  // ============================================================
  // REGISTER — POST /api/auth/register
  // ============================================================
  register: async (req, res, next) => {
    try {
      const { name, email, password } = req.body;

      // 1. Cek email sudah dipakai atau belum
      const existingUser = await userModel.findByEmail(email);
      if (existingUser) {
        return sendError(res, 409, 'Email sudah terdaftar. Gunakan email lain.');
      }

      // 2. Hash password (acak agar aman)
      const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

      // 3. Simpan user baru ke database
      const newUser = await userModel.create({
        name,
        email,
        hashedPassword,
        role: 'customer',
      });

      logger.info(`New user registered: ${email} (ID: ${newUser.id})`);

      // 4. Buatkan token (auto-login setelah register)
      const accessToken = generateAccessToken(newUser);
      const refreshToken = generateRefreshToken(newUser);

      // 5. Simpan refresh token ke database
      await refreshTokenModel.create({
        userId: newUser.id,
        token: refreshToken,
        expiresAt: getRefreshTokenExpiry(),
      });

      // 6. Kirim response sukses
      return sendSuccess(res, 201, 'Registrasi berhasil.', {
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
        accessToken,
        refreshToken,
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================
  // LOGIN — POST /api/auth/login
  // ============================================================
  login: async (req, res, next) => {
    try {
      const { email, password } = req.body;

      // 1. Cari user berdasarkan email
      const user = await userModel.findByEmail(email);
      if (!user) {
        return sendError(res, 401, 'Email atau password salah.');
      }

      // 2. Cek password benar atau tidak
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return sendError(res, 401, 'Email atau password salah.');
      }

      // 3. Buatkan token
      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      // 4. Simpan refresh token
      await refreshTokenModel.create({
        userId: user.id,
        token: refreshToken,
        expiresAt: getRefreshTokenExpiry(),
      });

      logger.info(`User logged in: ${email} (ID: ${user.id})`);

      return sendSuccess(res, 200, 'Login berhasil.', {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        accessToken,
        refreshToken,
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================
  // REFRESH TOKEN — POST /api/auth/refresh
  // ============================================================
  refreshAccessToken: async (req, res, next) => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return sendError(res, 400, 'Refresh token wajib disertakan.');
      }

      // 1. Cek token JWT valid
      const decoded = verifyRefreshToken(refreshToken);
      if (!decoded) {
        return sendError(res, 401, 'Refresh token tidak valid atau expired.');
      }

      // 2. Cek token masih ada di database
      const storedToken = await refreshTokenModel.findByToken(refreshToken);
      if (!storedToken) {
        return sendError(res, 401, 'Refresh token sudah tidak berlaku.');
      }

      // 3. Cek user masih ada
      const user = await userModel.findById(decoded.id);
      if (!user) {
        return sendError(res, 401, 'User tidak ditemukan.');
      }

      // 4. Buatkan access token baru
      const newAccessToken = generateAccessToken(user);

      return sendSuccess(res, 200, 'Token berhasil diperbarui.', {
        accessToken: newAccessToken,
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================
  // LOGOUT — POST /api/auth/logout
  // ============================================================
  logout: async (req, res, next) => {
    try {
      const { refreshToken } = req.body;

      if (refreshToken) {
        await refreshTokenModel.deleteByToken(refreshToken);
      }

      logger.info(`User logged out: ID ${req.user.id}`);
      return sendSuccess(res, 200, 'Logout berhasil.');
    } catch (error) {
      next(error);
    }
  },

  // ============================================================
  // GET PROFILE — GET /api/auth/profile
  // ============================================================
  getProfile: async (req, res, next) => {
    try {
      const user = await userModel.findById(req.user.id);

      if (!user) {
        return sendError(res, 404, 'User tidak ditemukan.');
      }

      return sendSuccess(res, 200, 'Profil berhasil diambil.', { user });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = authController;