const errorHandler = (err, req, res, next) => {
  console.error('[Error]', err.message, err.stack);

  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'El registro ya existe' });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Registro no encontrado' });
  }

  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';

  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
