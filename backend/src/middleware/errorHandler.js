const errorHandler = (err, _req, res, _next) => {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, error: messages.join('; ') });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res
      .status(409)
      .json({ success: false, error: `Duplicate value for ${field}` });
  }

  if (err.name === 'CastError') {
    return res
      .status(400)
      .json({ success: false, error: `Invalid value for field: ${err.path}` });
  }

  const statusCode = err.statusCode || 500;
  const message    = err.message || 'Internal Server Error';

  if (process.env.NODE_ENV !== 'production') {
    console.error('[ERROR]', err.stack);
  }

  return res.status(statusCode).json({ success: false, error: message });
};

module.exports = errorHandler;
