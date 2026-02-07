const orderModel = require('../models/orderModel');
const cartModel = require('../models/cartModel');
const productModel = require('../models/productModel');
const userModel = require('../models/userModel');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const logger = require('../utils/logger');

const orderController = {
  // POST /api/orders/checkout
  checkout: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { shipping_address } = req.body;

      const cartItems = await cartModel.findByUserId(userId);
      if (cartItems.length === 0) {
        return sendError(res, 400, 'Keranjang kosong. Tidak bisa checkout.');
      }

      const order = await orderModel.createOrder({
        userId,
        shippingAddress: shipping_address,
        cartItems,
      });

      logger.info(`Order created: #${order.id} by User ${userId}, Total: ${order.totalAmount}`);

      return sendSuccess(res, 201, 'Checkout berhasil! Pesanan kamu sedang diproses.', {
        order: {
          id: order.id,
          total_amount: order.totalAmount,
          status: order.status,
          item_count: order.itemCount,
        },
      });
    } catch (error) {
      if (error.statusCode) {
        return sendError(res, error.statusCode, error.message);
      }
      next(error);
    }
  },

  // GET /api/orders
  getMyOrders: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const orders = await orderModel.findByUserId(userId);
      return sendSuccess(res, 200, 'Daftar pesanan berhasil diambil.', { orders });
    } catch (error) {
      next(error);
    }
  },

  // GET /api/orders/admin/all
  getAllOrders: async (req, res, next) => {
    try {
      const { page = 1, limit = 10, status = null } = req.query;
      const result = await orderModel.findAll({
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        status: status || null,
      });
      return sendSuccess(res, 200, 'Daftar pesanan berhasil diambil.', result);
    } catch (error) {
      next(error);
    }
  },

  // GET /api/orders/admin/stats — Dashboard statistics
  getStats: async (req, res, next) => {
    try {
      const totalOrders = await orderModel.countAll();
      const totalCustomers = await userModel.countCustomers();
      const ordersByStatus = await orderModel.countByStatus();

      // Ambil total produk
      const productResult = await productModel.findAll({
        page: 1, limit: 1, search: null, brand: null,
        min_price: null, max_price: null, sort_by: 'created_at', sort_order: 'desc',
      });

      return sendSuccess(res, 200, 'Statistik berhasil diambil.', {
        totalProducts: productResult.pagination.total,
        totalOrders,
        totalCustomers,
        ordersByStatus,
      });
    } catch (error) {
      next(error);
    }
  },

  // GET /api/orders/:id
  getOrderDetail: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      const order = await orderModel.findById(id);
      if (!order) {
        return sendError(res, 404, 'Pesanan tidak ditemukan.');
      }

      if (userRole !== 'admin' && order.user_id !== userId) {
        return sendError(res, 403, 'Anda tidak memiliki akses ke pesanan ini.');
      }

      return sendSuccess(res, 200, 'Detail pesanan berhasil diambil.', { order });
    } catch (error) {
      next(error);
    }
  },

  // PATCH /api/orders/:id/status — Admin update status
  updateOrderStatus: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status, tracking_number } = req.body;

      const order = await orderModel.findById(id);
      if (!order) {
        return sendError(res, 404, 'Pesanan tidak ditemukan.');
      }

      const validTransitions = {
        pending: ['processing', 'cancelled'],
        processing: ['shipped', 'cancelled'],
        shipped: ['delivered'],
        delivered: [],
        cancelled: [],
      };

      if (!validTransitions[order.status]?.includes(status)) {
        return sendError(res, 400, `Tidak bisa ubah status dari "${order.status}" ke "${status}".`);
      }

      if (status === 'shipped' && !tracking_number) {
        return sendError(res, 400, 'Nomor resi wajib diisi saat mengubah status ke "shipped".');
      }

      await orderModel.updateStatus(id, status, tracking_number || null);
      logger.info(`Order #${id} status updated: ${order.status} → ${status} by Admin ${req.user.id}`);

      const updatedOrder = await orderModel.findById(id);
      return sendSuccess(res, 200, 'Status pesanan berhasil diupdate.', { order: updatedOrder });
    } catch (error) {
      next(error);
    }
  },

  // DELETE /api/orders/:id/hide — Customer soft delete
  hideOrderCustomer: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const hidden = await orderModel.hideByCustomer(id, userId);
      if (!hidden) {
        return sendError(res, 400, 'Pesanan tidak bisa dihapus. Hanya pesanan selesai atau dibatalkan yang bisa dihapus.');
      }

      logger.info(`Order #${id} hidden by Customer ${userId}`);
      return sendSuccess(res, 200, 'Pesanan berhasil dihapus dari daftar.');
    } catch (error) {
      next(error);
    }
  },

  // DELETE /api/orders/:id/hide-admin — Admin soft delete
  hideOrderAdmin: async (req, res, next) => {
    try {
      const { id } = req.params;

      const hidden = await orderModel.hideByAdmin(id);
      if (!hidden) {
        return sendError(res, 400, 'Pesanan tidak bisa dihapus. Hanya pesanan selesai atau dibatalkan yang bisa dihapus.');
      }

      logger.info(`Order #${id} hidden by Admin ${req.user.id}`);
      return sendSuccess(res, 200, 'Pesanan berhasil dihapus dari daftar.');
    } catch (error) {
      next(error);
    }
  },
};

module.exports = orderController;