// ============================================================
// User Model — Semua query ke tabel 'users'
// ============================================================
const { pool } = require('../config/database');

const userModel = {
  // Cari user berdasarkan email
  findByEmail: async (email) => {
    const [rows] = await pool.execute(
      'SELECT id, name, email, password, role, created_at FROM users WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  },

  // Cari user berdasarkan ID (tanpa password)
  findById: async (id) => {
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  // Buat user baru
  create: async ({ name, email, hashedPassword, role = 'customer' }) => {
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );
    return { id: result.insertId, name, email, role };
  },

  countCustomers: async () => {
    const [rows] = await pool.execute(
      "SELECT COUNT(*) as total FROM users WHERE role = 'customer'"
    );
    return rows[0].total;
  },
};

module.exports = userModel;