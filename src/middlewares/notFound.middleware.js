function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    data: null,
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  });
}

module.exports = notFoundHandler;
