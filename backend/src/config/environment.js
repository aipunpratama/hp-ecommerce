// ============================================================
// Environment Validator — Cek apakah .env sudah lengkap
// ============================================================
const logger = require('../utils/logger');

const requiredEnvVars = [
  'DB_HOST',
  'DB_USER',
  'DB_NAME',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'FRONTEND_URL',
];

const validateEnvironment = () => {
  const missingVars = requiredEnvVars.filter(
    (envVar) => !process.env[envVar]
  );

  if (missingVars.length > 0) {
    logger.error(`❌ Missing environment variables: ${missingVars.join(', ')}`);
    logger.error('💡 Buka file .env dan isi variable yang kurang.');
    process.exit(1);
  }

  logger.info('✅ Environment variables validated');
};

module.exports = { validateEnvironment };