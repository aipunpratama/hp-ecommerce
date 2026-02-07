const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const upload = require('../middlewares/uploadMiddleware');
const {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
} = require('../validations/productValidation');

// === PUBLIC ROUTES (siapa saja bisa akses) ===
router.get('/', validateRequest(productQuerySchema, 'query'), productController.getAllProducts);
router.get('/brands', productController.getAllBrands);
router.get('/:id', productController.getProductById);

// === ADMIN ONLY ROUTES ===
// upload.single('image') → terima 1 file dengan field name 'image'
// Validasi body dilakukan SETELAH multer parse form-data
router.post('/',
  authMiddleware,
  roleMiddleware('admin'),
  upload.single('image'),
  validateRequest(createProductSchema),
  productController.createProduct
);

router.put('/:id',
  authMiddleware,
  roleMiddleware('admin'),
  upload.single('image'),
  validateRequest(updateProductSchema),
  productController.updateProduct
);

router.delete('/:id',
  authMiddleware,
  roleMiddleware('admin'),
  productController.deleteProduct
);

module.exports = router;