const express = require('express');
const router = express.Router();

const orderController = require('../controllers/orderController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const customerOnlyMiddleware = require('../middlewares/customerOnlyMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { checkoutSchema, updateOrderStatusSchema } = require('../validations/orderValidation');

router.use(authMiddleware);

// Customer only routes
router.post('/checkout', customerOnlyMiddleware, validateRequest(checkoutSchema), orderController.checkout);
router.get('/', customerOnlyMiddleware, orderController.getMyOrders);

// Admin routes (HARUS di atas /:id agar tidak bentrok)
router.get('/admin/all', roleMiddleware('admin'), orderController.getAllOrders);
router.get('/admin/stats', roleMiddleware('admin'), orderController.getStats);

// Detail order (customer + admin)
router.get('/:id', orderController.getOrderDetail);

// Update status (admin)
router.patch('/:id/status', roleMiddleware('admin'), validateRequest(updateOrderStatusSchema), orderController.updateOrderStatus);

// Soft delete
router.delete('/:id/hide', customerOnlyMiddleware, orderController.hideOrderCustomer);
router.delete('/:id/hide-admin', roleMiddleware('admin'), orderController.hideOrderAdmin);

module.exports = router;