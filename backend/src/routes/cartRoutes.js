const express = require('express');
const router = express.Router();

const cartController = require('../controllers/cartController');
const authMiddleware = require('../middlewares/authMiddleware');
const customerOnlyMiddleware = require('../middlewares/customerOnlyMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { addToCartSchema, updateCartSchema } = require('../validations/cartValidation');

// Semua route cart butuh login + harus customer
router.use(authMiddleware);
router.use(customerOnlyMiddleware);

router.get('/', cartController.getCart);
router.post('/', validateRequest(addToCartSchema), cartController.addToCart);
router.put('/:id', validateRequest(updateCartSchema), cartController.updateCartItem);
router.delete('/clear', cartController.clearCart);
router.delete('/:id', cartController.removeCartItem);

module.exports = router;