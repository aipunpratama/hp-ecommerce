const { pool } = require('../config/database');

const productModel = {
  // ============================================================
  // Ambil semua produk dengan filter, search, dan pagination
  // ============================================================
  findAll: async ({ page, limit, search, brand, min_price, max_price, sort_by, sort_order }) => {
    let query = 'SELECT * FROM products WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM products WHERE 1=1';
    const params = [];
    const countParams = [];

    // Filter: search by nama produk
    if (search) {
      query += ' AND name LIKE ?';
      countQuery += ' AND name LIKE ?';
      params.push(`%${search}%`);
      countParams.push(`%${search}%`);
    }

    // Filter: brand
    if (brand) {
      query += ' AND brand = ?';
      countQuery += ' AND brand = ?';
      params.push(brand);
      countParams.push(brand);
    }

    // Filter: harga minimum
    if (min_price !== null && min_price !== undefined) {
      query += ' AND price >= ?';
      countQuery += ' AND price >= ?';
      params.push(min_price);
      countParams.push(min_price);
    }

    // Filter: harga maksimum
    if (max_price !== null && max_price !== undefined) {
      query += ' AND price <= ?';
      countQuery += ' AND price <= ?';
      params.push(max_price);
      countParams.push(max_price);
    }

    // Sorting (aman karena sudah divalidasi Joi)
    const allowedSortColumns = ['name', 'price', 'created_at'];
    const sortColumn = allowedSortColumns.includes(sort_by) ? sort_by : 'created_at';
    const sortDirection = sort_order === 'asc' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${sortColumn} ${sortDirection}`;

    // Pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    // Jalankan kedua query
    const [rows] = await pool.execute(query, params);
    const [countRows] = await pool.execute(countQuery, countParams);

    const total = countRows[0].total;
    const totalPages = Math.ceil(total / limit);

    return {
      products: rows,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  },

  // ============================================================
  // Ambil 1 produk berdasarkan ID
  // ============================================================
  findById: async (id) => {
    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [id]);
    return rows[0] || null;
  },

  // ============================================================
  // Tambah produk baru (Admin)
  // ============================================================
  create: async ({ name, brand, description, price, stock, ram, storage, image_url }) => {
    const [result] = await pool.execute(
      `INSERT INTO products (name, brand, description, price, stock, ram, storage, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, brand, description || null, price, stock, ram, storage, image_url || null]
    );
    return { id: result.insertId, name, brand, description, price, stock, ram, storage, image_url };
  },

  // ============================================================
  // Update produk (Admin)
  // ============================================================
  update: async (id, fields) => {
    const allowedFields = ['name', 'brand', 'description', 'price', 'stock', 'ram', 'storage', 'image_url'];
    const updates = [];
    const params = [];

    // Bangun query SET secara dinamis berdasarkan field yang dikirim
    for (const [key, value] of Object.entries(fields)) {
      if (allowedFields.includes(key)) {
        updates.push(`${key} = ?`);
        params.push(value);
      }
    }

    if (updates.length === 0) return null;

    params.push(id);
    const query = `UPDATE products SET ${updates.join(', ')} WHERE id = ?`;
    const [result] = await pool.execute(query, params);

    return result.affectedRows > 0;
  },

  // ============================================================
  // Hapus produk (Admin)
  // ============================================================
  delete: async (id) => {
    const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  // ============================================================
  // Ambil daftar brand unik (untuk filter dropdown di frontend)
  // ============================================================
  getAllBrands: async () => {
    const [rows] = await pool.execute(
      'SELECT DISTINCT brand FROM products ORDER BY brand ASC'
    );
    return rows.map((row) => row.brand);
  },
};

module.exports = productModel;