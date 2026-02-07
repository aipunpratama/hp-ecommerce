// ============================================================
// Upload Middleware — Handle upload gambar produk
// Menggunakan Multer
// ============================================================
const multer = require('multer');
const path = require('path');

// Konfigurasi penyimpanan file
const storage = multer.diskStorage({
  // Tentukan folder tujuan
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  // Tentukan nama file (timestamp + random + ekstensi asli)
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// Filter: hanya izinkan file gambar
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Hanya file gambar yang diizinkan (jpg, jpeg, png, webp).'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // Maksimal 2MB
  },
});

module.exports = upload;