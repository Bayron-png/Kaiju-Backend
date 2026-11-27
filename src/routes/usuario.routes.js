const express = require('express');
const router = express.Router();

const {
  listarUsuarios,
  obtenerUsuarioPorId,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
} = require('../controller/usuario.controller');
const { verificarToken, autorizarRoles } = require('../middleware/auth.middleware');

// Todo el CRUD de usuarios es solo para el Administrador
router.use(verificarToken, autorizarRoles('Administrador'));

router.get('/', listarUsuarios);
router.post('/', crearUsuario);
router.get('/:id', obtenerUsuarioPorId);
router.put('/:id', actualizarUsuario);
router.delete('/:id', eliminarUsuario);

module.exports = router;
