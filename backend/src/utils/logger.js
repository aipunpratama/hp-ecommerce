// ============================================================
// Logger — Pencatat aktivitas server
// Seperti CCTV untuk kode kita, merekam semua yang terjadi
// ============================================================
const { createLogger, format, transports } = require('winston');

const logger = createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.errors({ stack: true }),
    format.printf(({ timestamp, level, message, stack }) => {
      if (stack) {
        return `[${timestamp}] ${level.toUpperCase()}: ${message}\n${stack}`;
      }
      return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    })
  ),
  transports: [
    // Tampilkan di terminal
    new transports.Console({
      format: format.combine(format.colorize(), format.simple()),
    }),
    // Simpan error ke file
    new transports.File({ filename: 'logs/error.log', level: 'error' }),
    // Simpan semua log ke file
    new transports.File({ filename: 'logs/combined.log' }),
  ],
});

module.exports = logger;