const pool = require('../config/db');

const SELECT_USUARIO = `
  SELECT u.id, u.nombre, u.correo, u.rol_id, r.nombre AS rol, u.creado_en
  FROM usuarios u
  INNER JOIN roles r ON u.rol_id = r.id`;

const listarUsuarios = async () => {
  const result = await pool.query(`${SELECT_USUARIO} ORDER BY u.id ASC`);
  return result.rows;
};

const obtenerUsuarioPorId = async (id) => {
  const result = await pool.query(`${SELECT_USUARIO} WHERE u.id = $1`, [id]);
  return result.rows[0] || null;
};

// Incluye password_hash: solo para el login
const buscarParaLogin = async (correo) => {
  const result = await pool.query(
    `SELECT u.id, u.nombre, u.correo, u.password_hash, u.rol_id, r.nombre AS rol
     FROM usuarios u
     INNER JOIN roles r ON u.rol_id = r.id
     WHERE LOWER(u.correo) = LOWER($1)`,
    [correo]
  );
  return result.rows[0] || null;
};

const crearUsuario = async ({ nombre, correo, passwordHash, rolId }) => {
  const result = await pool.query(
    `INSERT INTO usuarios (nombre, correo, password_hash, rol_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [nombre, correo, passwordHash, rolId]
  );
  return obtenerUsuarioPorId(result.rows[0].id);
};

// Solo cambia los campos enviados (los demás quedan igual)
const actualizarUsuario = async (id, { nombre, correo, rol_id, passwordHash }) => {
  const result = await pool.query(
    `UPDATE usuarios
     SET nombre = COALESCE($1, nombre),
         correo = COALESCE($2, correo),
         rol_id = COALESCE($3, rol_id),
         password_hash = COALESCE($4, password_hash)
     WHERE id = $5
     RETURNING id`,
    [nombre ?? null, correo ?? null, rol_id ?? null, passwordHash ?? null, id]
  );
  if (result.rowCount === 0) return null;
  return obtenerUsuarioPorId(id);
};

const eliminarUsuario = async (id) => {
  const usuario = await obtenerUsuarioPorId(id);
  if (!usuario) return null;
  await pool.query('DELETE FROM usuarios WHERE id = $1', [id]);
  return usuario;
};

const existeRol = async (id) => {
  const result = await pool.query('SELECT 1 FROM roles WHERE id = $1', [id]);
  return result.rowCount > 0;
};

const listarRoles = async () => {
  const result = await pool.query('SELECT id, nombre FROM roles ORDER BY id ASC');
  return result.rows;
};

const buscarPorId = async (id) => {
  const result = await pool.query(
    `SELECT u.id, u.nombre, u.correo, r.nombre AS rol
     FROM usuarios u
     INNER JOIN roles r ON u.rol_id = r.id
     WHERE u.id = $1`,
    [id]
  );
  return result.rows[0] || null;
};

module.exports = {
  listarUsuarios,
  obtenerUsuarioPorId,
  buscarParaLogin,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  existeRol,
  listarRoles,
  buscarPorId,
};
