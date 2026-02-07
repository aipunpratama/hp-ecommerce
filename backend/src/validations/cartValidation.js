const Joi = require('joi');

// Validasi tambah ke keranjang
const addToCartSchema = Joi.object({
  product_id: Joi.number().integer().positive().required().messages({
    'number.base': 'Product ID harus berupa angka.',
    'any.required': 'Product ID wajib diisi.',
  }),
  quantity: Joi.number().integer().min(1).max(99).default(1).messages({
    'number.min': 'Quantity minimal 1.',
    'number.max': 'Quantity maksimal 99.',
  }),
});

// Validasi update quantity
const updateCartSchema = Joi.object({
  quantity: Joi.number().integer().min(1).max(99).required().messages({
    'number.min': 'Quantity minimal 1.',
    'number.max': 'Quantity maksimal 99.',
    'any.required': 'Quantity wajib diisi.',
  }),
});

module.exports = { addToCartSchema, updateCartSchema };