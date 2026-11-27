const express = require('express');
const router = express.Router();
const { listarRoles } = require('../controller/usuario.controller');
const { verificarToken, autorizarRoles } = require('../middleware/auth.middleware');

// La app lo usa para llenar el selector de rol al crear o editar usuarios
router.get('/', verificarToken, autorizarRoles('Administrador'), listarRoles);

module.exports = router;
