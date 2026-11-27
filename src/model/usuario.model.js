const CAMPOS_RESPUESTA = ['id', 'nombre', 'correo', 'rol_id', 'rol', 'creado_en'];

// Devuelve solo los campos públicos (nunca password_hash)
const desdeFila = (fila) => Object.fromEntries(
  CAMPOS_RESPUESTA
    .filter((campo) => Object.hasOwn(fila, campo))
    .map((campo) => [campo, fila[campo]])
);

module.exports = { desdeFila };
