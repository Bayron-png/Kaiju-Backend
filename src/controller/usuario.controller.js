const usuarioService = require('../service/usuario.service');
const { handleError } = require('./handle-error');

const listarUsuarios = async (req, res) => {
  try {
    return res.json(await usuarioService.listarUsuarios());
  } catch (error) {
    return handleError(error, res, 'listar usuarios');
  }
};

const obtenerUsuarioPorId = async (req, res) => {
  try {
    return res.json(await usuarioService.obtenerUsuarioPorId(req.params.id));
  } catch (error) {
    return handleError(error, res, 'obtener usuario');
  }
};

const crearUsuario = async (req, res) => {
  try {
    const usuario = await usuarioService.crearUsuario(req.body);
    return res.status(201).json({ mensaje: 'Usuario creado correctamente', usuario });
  } catch (error) {
    return handleError(error, res, 'crear usuario');
  }
};

const actualizarUsuario = async (req, res) => {
  try {
    const usuario = await usuarioService.actualizarUsuario(req.params.id, req.body);
    return res.json({ mensaje: 'Usuario actualizado', usuario });
  } catch (error) {
    return handleError(error, res, 'actualizar usuario');
  }
};

const eliminarUsuario = async (req, res) => {
  try {
    const usuario = await usuarioService.eliminarUsuario(req.params.id, req.usuario.id);
    return res.json({ mensaje: 'Usuario eliminado correctamente', usuario });
  } catch (error) {
    return handleError(error, res, 'eliminar usuario');
  }
};

const listarRoles = async (req, res) => {
  try {
    return res.json(await usuarioService.listarRoles());
  } catch (error) {
    return handleError(error, res, 'listar roles');
  }
};

module.exports = {
  listarUsuarios,
  obtenerUsuarioPorId,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  listarRoles,
};
