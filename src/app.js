const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');

const swaggerSpec = require('./config/swagger');
const authRoutes = require('./routes/auth.routes');
const usuarioRoutes = require('./routes/usuario.routes');
const rolRoutes = require('./routes/rol.routes');

const app = express();
app.use(cors());
app.use(express.json());

// Documentación interactiva (Swagger UI)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'API Kaiju',
}));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

// Comprobar que el servidor responde
app.get('/api/v1/health', (req, res) => res.json({ estado: 'ok' }));

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/usuarios', usuarioRoutes);
app.use('/api/v1/roles', rolRoutes);

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Errores no controlados (por ejemplo, un JSON mal formado en el body)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Error interno del servidor' });
});

module.exports = app;
