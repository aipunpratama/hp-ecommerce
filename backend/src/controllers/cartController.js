const cartModel = require('../models/cartModel');
const productModel = require('../models/productModel');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const logger = require('../utils/logger');

const cartController = {
  // ============================================================
  // GET /api/cart — Lihat isi keranjang
  // ============================================================
  getCart: async (req, res, next) => {
    try {
      const userId = req.user.id;

      const items = await cartModel.findByUserId(userId);
      const total = await cartModel.getCartTotal(userId);

      return sendSuccess(res, 200, 'Keranjang berhasil diambil.', {
        items,
        total: parseFloat(total),
        item_count: items.length,
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================
  // POST /api/cart — Tambah produk ke keranjang
  // Kalau produk sudah ada di cart → tambah quantity-nya
  // ============================================================
  addToCart: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { product_id, quantity } = req.body;

      // 1. Cek produk ada atau tidak
      const product = await productModel.findById(product_id);
      if (!product) {
        return sendError(res, 404, 'Produk tidak ditemukan.');
      }

      // 2. Cek stok cukup
      if (product.stock <= 0) {
        return sendError(res, 400, 'Stok produk habis.');
      }

      // 3. Cek apakah produk sudah ada di keranjang user
      const existingItem = await cartModel.findByUserAndProduct(userId, product_id);

      if (existingItem) {
        // Produk sudah ada → tambah quantity
        const newQuantity = existingItem.quantity + quantity;

        // Cek stok cukup untuk quantity baru
        if (newQuantity > product.stock) {
          return sendError(res, 400,
            `Stok tidak cukup. Stok tersedia: ${product.stock}, di keranjang: ${existingItem.quantity}.`
          );
        }

        await cartModel.updateQuantity(existingItem.id, newQuantity);
        logger.info(`Cart updated: User ${userId}, Product ${product_id}, Qty ${newQuantity}`);
      } else {
        // Produk belum ada → tambah baru
        if (quantity > product.stock) {
          return sendError(res, 400, `Stok tidak cukup. Stok tersedia: ${product.stock}.`);
        }

        await cartModel.create({ userId, productId: product_id, quantity });
        logger.info(`Cart added: User ${userId}, Product ${product_id}, Qty ${quantity}`);
      }

      // 4. Ambil data cart terbaru
      const items = await cartModel.findByUserId(userId);
      const total = await cartModel.getCartTotal(userId);

      return sendSuccess(res, 200, 'Produk berhasil ditambahkan ke keranjang.', {
        items,
        total: parseFloat(total),
        item_count: items.length,
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================
  // PUT /api/cart/:id — Update quantity item di keranjang
  // ============================================================
  updateCartItem: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const { quantity } = req.body;

      // 1. Cek item ada di keranjang user
      const cartItems = await cartModel.findByUserId(userId);
      const cartItem = cartItems.find((item) => item.id === parseInt(id, 10));

      if (!cartItem) {
        return sendError(res, 404, 'Item tidak ditemukan di keranjang.');
      }

      // 2. Cek stok cukup
      if (quantity > cartItem.product_stock) {
        return sendError(res, 400, `Stok tidak cukup. Stok tersedia: ${cartItem.product_stock}.`);
      }

      // 3. Update quantity
      await cartModel.updateQuantity(id, quantity);

      // 4. Ambil data cart terbaru
      const items = await cartModel.findByUserId(userId);
      const total = await cartModel.getCartTotal(userId);

      logger.info(`Cart item updated: User ${userId}, Item ${id}, Qty ${quantity}`);

      return sendSuccess(res, 200, 'Keranjang berhasil diupdate.', {
        items,
        total: parseFloat(total),
        item_count: items.length,
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================
  // DELETE /api/cart/:id — Hapus 1 item dari keranjang
  // ============================================================
  removeCartItem: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const deleted = await cartModel.delete(id, userId);
      if (!deleted) {
        return sendError(res, 404, 'Item tidak ditemukan di keranjang.');
      }

      // Ambil data cart terbaru
      const items = await cartModel.findByUserId(userId);
      const total = await cartModel.getCartTotal(userId);

      logger.info(`Cart item removed: User ${userId}, Item ${id}`);

      return sendSuccess(res, 200, 'Item berhasil dihapus dari keranjang.', {
        items,
        total: parseFloat(total),
        item_count: items.length,
      });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================
  // DELETE /api/cart — Kosongkan seluruh keranjang
  // ============================================================
  clearCart: async (req, res, next) => {
    try {
      const userId = req.user.id;

      await cartModel.clearByUserId(userId);

      logger.info(`Cart cleared: User ${userId}`);

      return sendSuccess(res, 200, 'Keranjang berhasil dikosongkan.', {
        items: [],
        total: 0,
        item_count: 0,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = cartController;