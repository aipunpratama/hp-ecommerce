const productModel = require('../models/productModel');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const logger = require('../utils/logger');
const fs = require('fs');
const path = require('path');

const productController = {
  // ============================================================
  // GET /api/products — Ambil semua produk (Public)
  // Support: search, filter brand, filter harga, pagination, sorting
  // ============================================================
  getAllProducts: async (req, res, next) => {
    try {
      const {
        page = 1,
        limit = 10,
        search = null,
        brand = null,
        min_price = null,
        max_price = null,
        sort_by = 'created_at',
        sort_order = 'desc',
      } = req.query;

      const result = await productModel.findAll({
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        search,
        brand,
        min_price: min_price ? parseFloat(min_price) : null,
        max_price: max_price ? parseFloat(max_price) : null,
        sort_by,
        sort_order,
      });

      return sendSuccess(res, 200, 'Produk berhasil diambil.', result);
    } catch (error) {
      next(error);
    }
  },

  // ============================================================
  // GET /api/products/brands — Ambil daftar brand unik (Public)
  // ============================================================
  getAllBrands: async (req, res, next) => {
    try {
      const brands = await productModel.getAllBrands();
      return sendSuccess(res, 200, 'Daftar brand berhasil diambil.', { brands });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================
  // GET /api/products/:id — Ambil detail 1 produk (Public)
  // ============================================================
  getProductById: async (req, res, next) => {
    try {
      const { id } = req.params;
      const product = await productModel.findById(id);

      if (!product) {
        return sendError(res, 404, 'Produk tidak ditemukan.');
      }

      return sendSuccess(res, 200, 'Detail produk berhasil diambil.', { product });
    } catch (error) {
      next(error);
    }
  },

  // ============================================================
  // POST /api/products — Tambah produk baru (Admin only)
  // ============================================================
  createProduct: async (req, res, next) => {
    try {
      const { name, brand, description, price, stock, ram, storage } = req.body;

      // Kalau ada file yang diupload, simpan path-nya
      const image_url = req.file ? `/uploads/${req.file.filename}` : null;

      const newProduct = await productModel.create({
        name, brand, description, price, stock, ram, storage, image_url,
      });

      logger.info(`Product created: ${name} (ID: ${newProduct.id}) by Admin ID: ${req.user.id}`);

      return sendSuccess(res, 201, 'Produk berhasil ditambahkan.', { product: newProduct });
    } catch (error) {
      // Kalau error, hapus file yang sudah terupload
      if (req.file) {
        const filePath = path.join(__dirname, '../../uploads', req.file.filename);
        fs.unlink(filePath, () => {});
      }
      next(error);
    }
  },

  // ============================================================
  // PUT /api/products/:id — Update produk (Admin only)
  // ============================================================
  updateProduct: async (req, res, next) => {
    try {
      const { id } = req.params;

      // Cek produk ada atau tidak
      const existingProduct = await productModel.findById(id);
      if (!existingProduct) {
        // Hapus file baru yang terupload kalau produk tidak ada
        if (req.file) {
          const filePath = path.join(__dirname, '../../uploads', req.file.filename);
          fs.unlink(filePath, () => {});
        }
        return sendError(res, 404, 'Produk tidak ditemukan.');
      }

      // Siapkan data yang mau diupdate
      const updateData = { ...req.body };

      // Kalau ada file baru, update image_url dan hapus file lama
      if (req.file) {
        updateData.image_url = `/uploads/${req.file.filename}`;

        // Hapus gambar lama kalau ada
        if (existingProduct.image_url) {
          const oldFilePath = path.join(__dirname, '../..', existingProduct.image_url);
          fs.unlink(oldFilePath, () => {}); // Tidak perlu handle error
        }
      }

      const updated = await productModel.update(id, updateData);
      if (!updated) {
        return sendError(res, 400, 'Tidak ada data yang diupdate.');
      }

      // Ambil data terbaru
      const updatedProduct = await productModel.findById(id);

      logger.info(`Product updated: ID ${id} by Admin ID: ${req.user.id}`);

      return sendSuccess(res, 200, 'Produk berhasil diupdate.', { product: updatedProduct });
    } catch (error) {
      if (req.file) {
        const filePath = path.join(__dirname, '../../uploads', req.file.filename);
        fs.unlink(filePath, () => {});
      }
      next(error);
    }
  },

  // ============================================================
  // DELETE /api/products/:id — Hapus produk (Admin only)
  // ============================================================
  deleteProduct: async (req, res, next) => {
    try {
      const { id } = req.params;

      const existingProduct = await productModel.findById(id);
      if (!existingProduct) {
        return sendError(res, 404, 'Produk tidak ditemukan.');
      }

      // Coba hapus dari database
      try {
        const deleted = await productModel.delete(id);
        if (!deleted) {
          return sendError(res, 400, 'Gagal menghapus produk.');
        }
      } catch (error) {
        // Kalau produk pernah dibeli (ada di order_items), tidak bisa dihapus
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
          return sendError(res, 409,
            'Produk tidak bisa dihapus karena sudah pernah dibeli. Ubah stok menjadi 0 sebagai gantinya.'
          );
        }
        throw error;
      }

      // Hapus file gambar kalau ada
      if (existingProduct.image_url) {
        const filePath = path.join(__dirname, '../..', existingProduct.image_url);
        fs.unlink(filePath, () => {});
      }

      logger.info(`Product deleted: ID ${id} by Admin ID: ${req.user.id}`);

      return sendSuccess(res, 200, 'Produk berhasil dihapus.');
    } catch (error) {
      next(error);
    }
  },
};

module.exports = productController;