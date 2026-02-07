// ============================================================
// Auth Validation — Aturan untuk Register & Login
// ============================================================
const Joi = require('joi');

// Aturan Register
const registerSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).required().messages({
    'string.min': 'Nama minimal 3 karakter.',
    'string.max': 'Nama maksimal 100 karakter.',
    'any.required': 'Nama wajib diisi.',
  }),
  email: Joi.string().trim().email().max(150).required().messages({
    'string.email': 'Format email tidak valid.',
    'any.required': 'Email wajib diisi.',
  }),
  password: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
    .required()
    .messages({
      'string.min': 'Password minimal 8 karakter.',
      'string.pattern.base':
        'Password harus ada huruf besar, kecil, angka, dan simbol (@$!%*?&).',
      'any.required': 'Password wajib diisi.',
    }),
});

// Aturan Login
const loginSchema = Joi.object({
  email: Joi.string().trim().email().required().messages({
    'string.email': 'Format email tidak valid.',
    'any.required': 'Email wajib diisi.',
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password wajib diisi.',
  }),
});

module.exports = { registerSchema, loginSchema };