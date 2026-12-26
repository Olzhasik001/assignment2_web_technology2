const sendError = require('../utils/sendError');

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// validator(body, options) comes from a model and returns a list of problems
const validate = (validator, options) => (req, res, next) => {
  if (!isObject(req.body)) {
    return sendError(res, 400, 'Request body must be a JSON object');
  }
  const details = validator(req.body, options);
  if (details.length > 0) return sendError(res, 400, 'Validation failed', { details });
  next();
};

module.exports = validate;
