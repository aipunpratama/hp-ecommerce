const Joi = require('joi');

// Validasi checkout
const checkoutSchema = Joi.object({
  shipping_address: Joi.string().trim().min(10).max(500).required().messages({
    'string.min': 'Alamat pengiriman minimal 10 karakter.',
    'string.max': 'Alamat pengiriman maksimal 500 karakter.',
    'any.required': 'Alamat pengiriman wajib diisi.',
  }),
});

// Validasi update status order (Admin)
const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid('pending', 'processing', 'shipped', 'delivered', 'cancelled')
    .required()
    .messages({
      'any.only': 'Status harus: pending, processing, shipped, delivered, atau cancelled.',
      'any.required': 'Status wajib diisi.',
    }),
  tracking_number: Joi.string().trim().max(100).allow('', null).messages({
    'string.max': 'Nomor resi maksimal 100 karakter.',
  }),
});

module.exports = { checkoutSchema, updateOrderStatusSchema };