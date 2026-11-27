const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const usuarioRepository = require('../repository/usuario.repository');
const AppError = require('./app-error');

const login = async ({ correo, password } = {}) => {
  if (typeof correo !== 'string' || !correo.trim() || typeof password !== 'string' || !password) {
    throw new AppError('Debe ingresar correo y contraseña', 400);
  }

  const usuario = await usuarioRepository.buscarParaLogin(correo.trim());
  // Mismo mensaje si el correo no existe o la clave está mal (no revela cuál falló)
  if (!usuario || !(await bcrypt.compare(password, usuario.password_hash))) {
    throw new AppError('Credenciales inválidas', 401);
  }

  const token = jwt.sign(
    { id: usuario.id, correo: usuario.correo, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
  );

  return {
    token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol_id: usuario.rol_id,
      rol: usuario.rol,
    },
  };
};

module.exports = { login };
