const sendError = require('../utils/sendError');

const methodNotAllowed = (allow) => (req, res) => {
  res.set('Allow', allow);
  sendError(res, 405, 'Method not allowed');
};

module.exports = methodNotAllowed;
