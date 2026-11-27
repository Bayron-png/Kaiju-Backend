const err = (descripcion, ejemplo) => ({
  description: descripcion,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: { error: ejemplo } } },
});

const protegidas = {
  401: err('Sin token, token inválido o vencido', 'Token inválido o expirado'),
  403: err('El rol no tiene permiso (solo Administrador)', 'No tiene permisos para esta operación'),
  500: err('Error interno del servidor', 'Error interno del servidor'),
};

const seguridad = [{ bearerAuth: [] }];
const parametroId = {
  name: 'id', in: 'path', required: true, description: 'Id numérico del usuario',
  schema: { type: 'integer', minimum: 1, example: 2 },
};
const conUsuario = (mensaje) => ({
  description: mensaje,
  content: {
    'application/json': {
      schema: {
        type: 'object',
        properties: { mensaje: { type: 'string', example: mensaje }, usuario: { $ref: '#/components/schemas/Usuario' } },
      },
    },
  },
});
const json = (ref) => ({ required: true, content: { 'application/json': { schema: { $ref: ref } } } });

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'API Kaiju',
    version: '1.0.0',
    description:
      'Backend de usuarios de la app Kaiju.\n\n'
      + '**Probar rutas protegidas:** ejecute `POST /auth/login`, copie el `token`, pulse **Authorize** '
      + 'y péguelo (solo el token, sin la palabra Bearer). `/usuarios` y `/roles` exigen el rol **Administrador**.',
  },
  servers: [{ url: '/api/v1', description: 'Servidor actual' }],
  tags: [
    { name: 'Autenticación', description: 'Inicio de sesión (ruta pública)' },
    { name: 'Usuarios', description: 'CRUD de usuarios (solo Administrador)' },
    { name: 'Roles', description: 'Roles disponibles (solo Administrador)' },
  ],
  paths: {
    '/auth/login': {
      post: {
        tags: ['Autenticación'],
        summary: 'Iniciar sesión',
        description: 'Devuelve un JWT (vigencia por defecto: 2 horas) y los datos del usuario, incluido su rol.',
        requestBody: json('#/components/schemas/LoginRequest'),
        responses: {
          200: { description: 'Inicio de sesión exitoso', content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRespuesta' } } } },
          400: err('Faltan correo o contraseña', 'Debe ingresar correo y contraseña'),
          401: err('Credenciales incorrectas', 'Credenciales inválidas'),
          500: protegidas[500],
        },
      },
    },
    '/usuarios': {
      get: {
        tags: ['Usuarios'], summary: 'Listar usuarios', security: seguridad,
        responses: {
          200: { description: 'Lista de usuarios', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Usuario' } } } } },
          ...protegidas,
        },
      },
      post: {
        tags: ['Usuarios'], summary: 'Crear usuario', security: seguridad,
        description: 'Crea un usuario con el rol indicado (ver `GET /roles`).',
        requestBody: json('#/components/schemas/CrearUsuarioRequest'),
        responses: {
          201: conUsuario('Usuario creado correctamente'),
          400: err('Datos inválidos', 'El correo no es válido'),
          409: err('Correo duplicado', 'El correo ya está registrado'),
          ...protegidas,
        },
      },
    },
    '/usuarios/{id}': {
      get: {
        tags: ['Usuarios'], summary: 'Obtener usuario por id', security: seguridad, parameters: [parametroId],
        responses: {
          200: { description: 'Usuario encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } } },
          400: err('Id inválido', 'El ID debe ser un entero positivo'),
          404: err('No existe', 'Usuario no encontrado'),
          ...protegidas,
        },
      },
      put: {
        tags: ['Usuarios'], summary: 'Actualizar usuario', security: seguridad, parameters: [parametroId],
        description: 'Envíe solo los campos a cambiar: nombre, correo, rol_id y/o password.',
        requestBody: json('#/components/schemas/ActualizarUsuarioRequest'),
        responses: {
          200: conUsuario('Usuario actualizado'),
          400: err('Datos inválidos', 'El rol no existe'),
          404: err('No existe', 'Usuario no encontrado'),
          409: err('Correo duplicado', 'El correo ya está registrado'),
          ...protegidas,
        },
      },
      delete: {
        tags: ['Usuarios'], summary: 'Eliminar usuario', security: seguridad, parameters: [parametroId],
        description: 'Elimina el usuario de la base de datos. No se puede eliminar la propia cuenta.',
        responses: {
          200: conUsuario('Usuario eliminado correctamente'),
          400: err('Id inválido o intento de eliminar la propia cuenta', 'No puedes eliminar tu propia cuenta'),
          404: err('No existe', 'Usuario no encontrado'),
          ...protegidas,
        },
      },
    },
    '/roles': {
      get: {
        tags: ['Roles'], summary: 'Listar roles', security: seguridad,
        responses: {
          200: { description: 'Roles', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Rol' } } } } },
          ...protegidas,
        },
      },
    },
  },
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: { type: 'object', properties: { error: { type: 'string' } } },
      Rol: { type: 'object', properties: { id: { type: 'integer', example: 3 }, nombre: { type: 'string', example: 'Vendedor' } } },
      LoginRequest: {
        type: 'object', required: ['correo', 'password'],
        properties: {
          correo: { type: 'string', format: 'email', example: 'admin@kaiju.local' },
          password: { type: 'string', format: 'password', example: 'Admin123!' },
        },
      },
      Usuario: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 2 },
          nombre: { type: 'string', example: 'Vendedor' },
          correo: { type: 'string', example: 'vendedor@kaiju.local' },
          rol_id: { type: 'integer', example: 3 },
          rol: { type: 'string', example: 'Vendedor' },
          creado_en: { type: 'string', format: 'date-time' },
        },
      },
      LoginRespuesta: {
        type: 'object',
        properties: {
          mensaje: { type: 'string', example: 'Inicio de sesión exitoso' },
          token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          usuario: {
            type: 'object',
            properties: {
              id: { type: 'integer', example: 1 },
              nombre: { type: 'string', example: 'Administrador' },
              correo: { type: 'string', example: 'admin@kaiju.local' },
              rol_id: { type: 'integer', example: 1 },
              rol: { type: 'string', example: 'Administrador' },
            },
          },
        },
      },
      CrearUsuarioRequest: {
        type: 'object', required: ['nombre', 'correo', 'password', 'rol_id'], additionalProperties: false,
        properties: {
          nombre: { type: 'string', maxLength: 100, example: 'Juan Pérez' },
          correo: { type: 'string', format: 'email', maxLength: 150, example: 'juan@kaiju.local' },
          password: { type: 'string', format: 'password', minLength: 8, example: 'Clave1234' },
          rol_id: { type: 'integer', minimum: 1, example: 3, description: 'Id de un rol (GET /roles)' },
        },
      },
      ActualizarUsuarioRequest: {
        type: 'object', minProperties: 1, additionalProperties: false,
        properties: {
          nombre: { type: 'string', example: 'Juan P. Soto' },
          correo: { type: 'string', format: 'email', example: 'juan.soto@kaiju.local' },
          rol_id: { type: 'integer', minimum: 1, example: 2 },
          password: { type: 'string', format: 'password', minLength: 8, example: 'NuevaClave123' },
        },
      },
    },
  },
};
