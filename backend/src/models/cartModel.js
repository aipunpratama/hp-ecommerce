const { pool } = require('../config/database');

const cartModel = {
  // ============================================================
  // Ambil semua item di keranjang milik user tertentu
  // JOIN ke tabel products untuk ambil info produk
  // ============================================================
  findByUserId: async (userId) => {
    const [rows] = await pool.execute(
      `SELECT 
        ci.id,
        ci.user_id,
        ci.product_id,
        ci.quantity,
        ci.created_at,
        p.name AS product_name,
        p.brand AS product_brand,
        p.price AS product_price,
        p.stock AS product_stock,
        p.ram AS product_ram,
        p.storage AS product_storage,
        p.image_url AS product_image_url
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ?
      ORDER BY ci.created_at DESC`,
      [userId]
    );
    return rows;
  },

  // ============================================================
  // Cek apakah produk sudah ada di keranjang user
  // ============================================================
  findByUserAndProduct: async (userId, productId) => {
    const [rows] = await pool.execute(
      'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    );
    return rows[0] || null;
  },

  // ============================================================
  // Tambah item baru ke keranjang
  // ============================================================
  create: async ({ userId, productId, quantity }) => {
    const [result] = await pool.execute(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
      [userId, productId, quantity]
    );
    return result.insertId;
  },

  // ============================================================
  // Update quantity item di keranjang
  // ============================================================
  updateQuantity: async (id, quantity) => {
    const [result] = await pool.execute(
      'UPDATE cart_items SET quantity = ? WHERE id = ?',
      [quantity, id]
    );
    return result.affectedRows > 0;
  },

  // ============================================================
  // Hapus 1 item dari keranjang
  // ============================================================
  delete: async (id, userId) => {
    const [result] = await pool.execute(
      'DELETE FROM cart_items WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  },

  // ============================================================
  // Kosongkan seluruh keranjang user (setelah checkout)
  // ============================================================
  clearByUserId: async (userId) => {
    const [result] = await pool.execute(
      'DELETE FROM cart_items WHERE user_id = ?',
      [userId]
    );
    return result.affectedRows;
  },

  // ============================================================
  // Hitung total harga keranjang user
  // ============================================================
  getCartTotal: async (userId) => {
    const [rows] = await pool.execute(
      `SELECT SUM(ci.quantity * p.price) AS total
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = ?`,
      [userId]
    );
    return rows[0].total || 0;
  },
};

module.exports = cartModel;