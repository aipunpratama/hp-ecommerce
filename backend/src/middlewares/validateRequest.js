// ============================================================
// Validation Middleware — Cek input user pakai aturan Joi
//
// Contoh pakai:
//   router.post('/register', validateRequest(registerSchema), controller);
//   → Cek input dulu, baru masuk controller
// ============================================================
const { sendError } = require('../utils/responseHelper');

const validateRequest = (schema, source = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorDetails = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/"/g, ''),
      }));

      return sendError(res, 400, 'Validasi gagal.', errorDetails);
    }

    req[source] = value;
    next();
  };
};

module.exports = validateRequest;