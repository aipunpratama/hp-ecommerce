const { pool } = require('../config/database');

const orderModel = {
  // Buat order baru DENGAN TRANSACTION
  createOrder: async ({ userId, shippingAddress, cartItems }) => {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      let totalAmount = 0;
      const orderItemsData = [];

      for (const item of cartItems) {
        const [productRows] = await connection.execute(
          'SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE',
          [item.product_id]
        );

        const product = productRows[0];
        if (!product) {
          throw { statusCode: 404, message: `Produk dengan ID ${item.product_id} tidak ditemukan.` };
        }

        if (product.stock < item.quantity) {
          throw {
            statusCode: 400,
            message: `Stok "${product.name}" tidak cukup. Tersedia: ${product.stock}, diminta: ${item.quantity}.`,
          };
        }

        await connection.execute(
          'UPDATE products SET stock = stock - ? WHERE id = ?',
          [item.quantity, item.product_id]
        );

        const priceAtPurchase = parseFloat(product.price);
        const subtotal = priceAtPurchase * item.quantity;
        totalAmount += subtotal;

        orderItemsData.push({
          productId: item.product_id,
          quantity: item.quantity,
          priceAtPurchase,
        });
      }

      const [orderResult] = await connection.execute(
        `INSERT INTO orders (user_id, total_amount, status, shipping_address)
         VALUES (?, ?, 'pending', ?)`,
        [userId, totalAmount, shippingAddress]
      );
      const orderId = orderResult.insertId;

      for (const item of orderItemsData) {
        await connection.execute(
          `INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
           VALUES (?, ?, ?, ?)`,
          [orderId, item.productId, item.quantity, item.priceAtPurchase]
        );
      }

      await connection.execute('DELETE FROM cart_items WHERE user_id = ?', [userId]);

      await connection.commit();

      return {
        id: orderId,
        totalAmount,
        status: 'pending',
        itemCount: orderItemsData.length,
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  // Ambil order milik user — EXCLUDE yang sudah di-hide
  findByUserId: async (userId) => {
    const [rows] = await pool.execute(
      `SELECT id, total_amount, status, shipping_address, tracking_number, created_at, updated_at
       FROM orders
       WHERE user_id = ? AND (hidden_by_customer = 0 OR hidden_by_customer IS NULL)
       ORDER BY created_at DESC`,
      [userId]
    );
    return rows;
  },

  // Ambil semua order — untuk Admin — EXCLUDE yang sudah di-hide admin
  findAll: async ({ page = 1, limit = 10, status = null }) => {
    let query = `SELECT o.*, u.name AS user_name, u.email AS user_email
                 FROM orders o
                 JOIN users u ON o.user_id = u.id
                 WHERE (o.hidden_by_admin = 0 OR o.hidden_by_admin IS NULL)`;
    let countQuery = `SELECT COUNT(*) as total FROM orders WHERE (hidden_by_admin = 0 OR hidden_by_admin IS NULL)`;
    const params = [];
    const countParams = [];

    if (status) {
      query += ' AND o.status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
    const offset = (page - 1) * limit;
    params.push(limit, offset);

    const [rows] = await pool.execute(query, params);
    const [countRows] = await pool.execute(countQuery, countParams);

    return {
      orders: rows,
      pagination: {
        page,
        limit,
        total: countRows[0].total,
        totalPages: Math.ceil(countRows[0].total / limit),
      },
    };
  },

  // Detail 1 order
  findById: async (orderId) => {
    const [orderRows] = await pool.execute(
      `SELECT o.*, u.name AS user_name, u.email AS user_email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [orderId]
    );

    if (orderRows.length === 0) return null;

    const [itemRows] = await pool.execute(
      `SELECT oi.*, p.name AS product_name, p.brand AS product_brand,
              p.image_url AS product_image_url
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [orderId]
    );

    return { ...orderRows[0], items: itemRows };
  },

  // Update status
  updateStatus: async (orderId, status, trackingNumber = null) => {
    let query = 'UPDATE orders SET status = ?';
    const params = [status];

    if (trackingNumber !== null) {
      query += ', tracking_number = ?';
      params.push(trackingNumber);
    }

    query += ' WHERE id = ?';
    params.push(orderId);

    const [result] = await pool.execute(query, params);
    return result.affectedRows > 0;
  },

  // Soft delete — Customer menyembunyikan order dari tampilannya
  hideByCustomer: async (orderId, userId) => {
    const [result] = await pool.execute(
      'UPDATE orders SET hidden_by_customer = 1 WHERE id = ? AND user_id = ? AND status IN (?, ?)',
      [orderId, userId, 'delivered', 'cancelled']
    );
    return result.affectedRows > 0;
  },

  // Soft delete — Admin menyembunyikan order
  hideByAdmin: async (orderId) => {
    const [result] = await pool.execute(
      'UPDATE orders SET hidden_by_admin = 1 WHERE id = ? AND status IN (?, ?)',
      [orderId, 'delivered', 'cancelled']
    );
    return result.affectedRows > 0;
  },

  // Hitung total order (untuk dashboard)
  countAll: async () => {
    const [rows] = await pool.execute('SELECT COUNT(*) as total FROM orders');
    return rows[0].total;
  },

  // Hitung order per status (untuk dashboard)
  countByStatus: async () => {
    const [rows] = await pool.execute(
      'SELECT status, COUNT(*) as count FROM orders GROUP BY status'
    );
    return rows;
  },
};

module.exports = orderModel;