// one error format for the whole API; extra adds details or requestId
function sendError(res, status, message, extra = {}) {
  res.status(status).json({ error: { status, message, ...extra } });
}

module.exports = sendError;
