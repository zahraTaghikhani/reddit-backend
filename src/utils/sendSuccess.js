function sendSuccess(res, statusCode, data = {}) {
  return res.status(statusCode).json({
    success: true,
    data,
    error: null,
  });
}

module.exports = sendSuccess;
