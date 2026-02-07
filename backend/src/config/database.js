// ============================================================
// Database Connection — Menghubungkan Node.js ke MySQL XAMPP
// ============================================================
const mysql = require('mysql2/promise');
const logger = require('../utils/logger');

const pool = mysql.createPool({
  host: process.env.DB_HOST,         // localhost
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER,         // root
  password: process.env.DB_PASSWORD, // kosong (XAMPP default)
  database: process.env.DB_NAME,     // hp_ecommerce
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test koneksi saat server pertama kali jalan
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    logger.info('✅ Database connected successfully');
    connection.release();
  } catch (error) {
    logger.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = { pool, testConnection };