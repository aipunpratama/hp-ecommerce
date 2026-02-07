// ============================================================
// Server Entry Point — File utama yang dijalankan Node.js
// ============================================================
require('dotenv').config();

const app = require('./src/app');
const { testConnection } = require('./src/config/database');
const { validateEnvironment } = require('./src/config/environment');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // 1. Cek .env lengkap
    validateEnvironment();

    // 2. Test koneksi ke MySQL
    await testConnection();

    // 3. Jalankan server
    app.listen(PORT, () => {
      logger.info(`🚀 Server running on http://localhost:${PORT}`);
      logger.info(`📖 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();