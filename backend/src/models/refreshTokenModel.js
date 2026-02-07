// ============================================================
// Refresh Token Model — Manage refresh tokens di database
// ============================================================
const { pool } = require('../config/database');

const refreshTokenModel = {
  // Simpan refresh token baru
  create: async ({ userId, token, expiresAt }) => {
    const [result] = await pool.execute(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
      [userId, token, expiresAt]
    );
    return result.insertId;
  },

  // Cari refresh token
  findByToken: async (token) => {
    const [rows] = await pool.execute(
      'SELECT id, user_id, token, expires_at FROM refresh_tokens WHERE token = ?',
      [token]
    );
    return rows[0] || null;
  },

  // Hapus 1 refresh token (logout)
  deleteByToken: async (token) => {
    const [result] = await pool.execute(
      'DELETE FROM refresh_tokens WHERE token = ?',
      [token]
    );
    return result.affectedRows > 0;
  },

  // Hapus SEMUA refresh token milik user
  deleteAllByUserId: async (userId) => {
    const [result] = await pool.execute(
      'DELETE FROM refresh_tokens WHERE user_id = ?',
      [userId]
    );
    return result.affectedRows;
  },
};

module.exports = refreshTokenModel;