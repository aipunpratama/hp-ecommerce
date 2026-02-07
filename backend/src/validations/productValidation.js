const Joi = require('joi');

// Validasi untuk tambah produk baru
const createProductSchema = Joi.object({
  name: Joi.string().trim().min(3).max(200).required().messages({
    'string.min': 'Nama produk minimal 3 karakter.',
    'string.max': 'Nama produk maksimal 200 karakter.',
    'any.required': 'Nama produk wajib diisi.',
  }),
  brand: Joi.string().trim().min(2).max(100).required().messages({
    'string.min': 'Brand minimal 2 karakter.',
    'any.required': 'Brand wajib diisi.',
  }),
  description: Joi.string().trim().max(2000).allow('', null).messages({
    'string.max': 'Deskripsi maksimal 2000 karakter.',
  }),
  price: Joi.number().min(0).required().messages({
    'number.min': 'Harga tidak boleh negatif.',
    'any.required': 'Harga wajib diisi.',
  }),
  stock: Joi.number().integer().min(0).required().messages({
    'number.min': 'Stok tidak boleh negatif.',
    'any.required': 'Stok wajib diisi.',
  }),
  ram: Joi.string().trim().max(20).required().messages({
    'any.required': 'RAM wajib diisi.',
  }),
  storage: Joi.string().trim().max(20).required().messages({
    'any.required': 'Storage wajib diisi.',
  }),
});

// Validasi untuk update produk (semua field opsional)
const updateProductSchema = Joi.object({
  name: Joi.string().trim().min(3).max(200).messages({
    'string.min': 'Nama produk minimal 3 karakter.',
  }),
  brand: Joi.string().trim().min(2).max(100),
  description: Joi.string().trim().max(2000).allow('', null),
  price: Joi.number().min(0).messages({
    'number.min': 'Harga tidak boleh negatif.',
  }),
  stock: Joi.number().integer().min(0).messages({
    'number.min': 'Stok tidak boleh negatif.',
  }),
  ram: Joi.string().trim().max(20),
  storage: Joi.string().trim().max(20),
}).min(1).messages({
  'object.min': 'Minimal 1 field harus diisi untuk update.',
});

// Validasi query parameter untuk filter/search
const productQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  search: Joi.string().trim().max(100).allow('', null),
  brand: Joi.string().trim().max(100).allow('', null),
  min_price: Joi.number().min(0).allow(null),
  max_price: Joi.number().min(0).allow(null),
  sort_by: Joi.string().valid('name', 'price', 'created_at').default('created_at'),
  sort_order: Joi.string().valid('asc', 'desc').default('desc'),
});

module.exports = { createProductSchema, updateProductSchema, productQuerySchema };