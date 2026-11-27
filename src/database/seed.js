// Crea (o actualiza) los usuarios de prueba. Uso:  npm run seed
require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const USUARIOS = [
  { nombre: 'Administrador', correo: 'admin@kaiju.local', password: 'Admin123!', rol: 'Administrador' },
  { nombre: 'Encargado de Bodega', correo: 'encargado@kaiju.local', password: 'Stock123!', rol: 'Encargado de inventario' },
  { nombre: 'Vendedor', correo: 'vendedor@kaiju.local', password: 'Ventas123!', rol: 'Vendedor' },
];

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

(async () => {
  try {
    for (const u of USUARIOS) {
      const hash = await bcrypt.hash(u.password, 10);
      const r = await pool.query(
        `INSERT INTO usuarios (nombre, correo, password_hash, rol_id)
         SELECT $1, $2, $3, id FROM roles WHERE nombre = $4
         ON CONFLICT (correo) DO UPDATE
           SET nombre = EXCLUDED.nombre,
               password_hash = EXCLUDED.password_hash,
               rol_id = EXCLUDED.rol_id`,
        [u.nombre, u.correo, hash, u.rol]
      );
      if (r.rowCount === 0) throw new Error(`El rol "${u.rol}" no existe. ¿Ejecutaste el script SQL?`);
      console.log(`OK  ${u.correo}  (${u.rol})`);
    }
  } catch (err) {
    console.error('Error en el seed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
