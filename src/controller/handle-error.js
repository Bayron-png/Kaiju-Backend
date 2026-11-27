// Errores esperados (AppError) -> su código; cualquier otro -> 500
const handleError = (error, res, operacion) => {
  if (error.statusCode) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(`Error en ${operacion}:`, error);
  return res.status(500).json({ error: 'Error interno del servidor' });
};

module.exports = { handleError };
