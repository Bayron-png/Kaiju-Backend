const bcrypt = require('bcryptjs');
const usuarioRepository = require('../repository/usuario.repository');
const usuarioModel = require('../model/usuario.model');
const AppError = require('./app-error');

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MINIMO = 8;
const PASSWORD_MAXIMO_BYTES = 72; // límite de bcrypt

const validarId = (id) => {
  if (!/^[1-9]\d*$/.test(String(id)) || !Number.isSafeInteger(Number(id))) {
    throw new AppError('El ID debe ser un entero positivo', 400);
  }
};

const validarNombre = (nombre) => {
  if (typeof nombre !== 'string' || !nombre.trim() || nombre.trim().length > 100) {
    throw new AppError('El nombre no es válido (obligatorio, máximo 100 caracteres)', 400);
  }
  return nombre.trim();
};

const validarCorreo = (correo) => {
  if (typeof correo !== 'string' || correo.trim().length > 150 || !CORREO_VALIDO.test(correo.trim())) {
    throw new AppError('El correo no es válido', 400);
  }
  return correo.trim().toLowerCase();
};

const validarPassword = (password) => {
  if (
    typeof password !== 'string'
    || [...password].length < PASSWORD_MINIMO
    || Buffer.byteLength(password, 'utf8') > PASSWORD_MAXIMO_BYTES
  ) {
    throw new AppError(
      `La contraseña debe tener al menos ${PASSWORD_MINIMO} caracteres y no superar ${PASSWORD_MAXIMO_BYTES} bytes`,
      400
    );
  }
  return password;
};

const validarRol = async (rolId) => {
  if (!Number.isSafeInteger(rolId) || rolId <= 0) {
    throw new AppError('El rol debe ser un ID válido', 400);
  }
  if (!(await usuarioRepository.existeRol(rolId))) {
    throw new AppError('El rol no existe', 400);
  }
  return rolId;
};

const validarObjeto = (datos, permitidos) => {
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
    throw new AppError('Debe enviar un objeto de usuario', 400);
  }
  if (Object.keys(datos).some((campo) => !permitidos.includes(campo))) {
    throw new AppError(`Campos inválidos. Permitidos: ${permitidos.join(', ')}`, 400);
  }
};

const traducirErrorBD = (error) => {
  if (error.code === '23505') return new AppError('El correo ya está registrado', 409);
  if (error.code === '23503') return new AppError('El rol no existe', 400);
  return error;
};

const listarUsuarios = async () => {
  const usuarios = await usuarioRepository.listarUsuarios();
  return usuarios.map(usuarioModel.desdeFila);
};

const obtenerUsuarioPorId = async (id) => {
  validarId(id);
  const usuario = await usuarioRepository.obtenerUsuarioPorId(id);
  if (!usuario) throw new AppError('Usuario no encontrado', 404);
  return usuarioModel.desdeFila(usuario);
};

const crearUsuario = async (datos) => {
  validarObjeto(datos, ['nombre', 'correo', 'password', 'rol_id']);

  const nombre = validarNombre(datos.nombre);
  const correo = validarCorreo(datos.correo);
  const password = validarPassword(datos.password);
  const rolId = await validarRol(datos.rol_id);

  try {
    const usuario = await usuarioRepository.crearUsuario({
      nombre,
      correo,
      passwordHash: await bcrypt.hash(password, 10),
      rolId,
    });
    return usuarioModel.desdeFila(usuario);
  } catch (error) {
    throw traducirErrorBD(error);
  }
};

const actualizarUsuario = async (id, cambios) => {
  validarId(id);
  validarObjeto(cambios, ['nombre', 'correo', 'rol_id', 'password']);
  if (Object.keys(cambios).length === 0) {
    throw new AppError('Debe enviar al menos un campo para actualizar', 400);
  }

  const datos = {};
  if ('nombre' in cambios) datos.nombre = validarNombre(cambios.nombre);
  if ('correo' in cambios) datos.correo = validarCorreo(cambios.correo);
  if ('rol_id' in cambios) datos.rol_id = await validarRol(cambios.rol_id);
  if ('password' in cambios) {
    datos.passwordHash = await bcrypt.hash(validarPassword(cambios.password), 10);
  }

  try {
    const usuario = await usuarioRepository.actualizarUsuario(id, datos);
    if (!usuario) throw new AppError('Usuario no encontrado', 404);
    return usuarioModel.desdeFila(usuario);
  } catch (error) {
    throw traducirErrorBD(error);
  }
};

// idSolicitante = id del administrador que hace la petición
const eliminarUsuario = async (id, idSolicitante) => {
  validarId(id);
  if (Number(id) === idSolicitante) {
    throw new AppError('No puedes eliminar tu propia cuenta', 400);
  }
  const usuario = await usuarioRepository.eliminarUsuario(id);
  if (!usuario) throw new AppError('Usuario no encontrado', 404);
  return usuarioModel.desdeFila(usuario);
};

const listarRoles = () => usuarioRepository.listarRoles();

module.exports = {
  listarUsuarios,
  obtenerUsuarioPorId,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  listarRoles,
};
