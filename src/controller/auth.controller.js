const authService = require('../service/auth.service');
const { handleError } = require('./handle-error');

const login = async (req, res) => {
  try {
    const resultado = await authService.login(req.body);
    return res.json({ mensaje: 'Inicio de sesión exitoso', ...resultado });
  } catch (error) {
    return handleError(error, res, 'login');
  }
};

module.exports = { login };
