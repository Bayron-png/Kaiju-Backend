![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-85EA2D?style=flat&logo=swagger&logoColor=black)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat&logo=jsonwebtokens&logoColor=white)

# Kaiju - Backend
- **Repositorio Frontend:** [Kaiju - Frontend](https://github.com/Bayron-png/App-Kaiju)
- **Documentación - Drive** [Documentación Técnica](https://drive.google.com/drive/u/1/folders/1SBgqw4FWNAprm5aMHPZnBIjEqLdFEtUN)
- **Video Presentación EFT** [Video EFT](https://drive.google.com/file/d/1o_zyEUG3KDfKqXhBjax0dZds4-PTpvVb/view?usp=drive_link)

## Integrantes

| Nombre completo                 | Correo                 |
| ------------------------------- | ---------------------- |
| Luis Antonio Álvarez Requejo    | luis.alvarez@duocuc.cl |
| Mario Ignacio Andrade Salinas   | mar.andrades@duocuc.cl |
| Bayron Alexander Urrutia Flores | bay.urrutia@duocuc.cl  |

## **Contexto**
El caso de la tienda Kaiju solicita desarrollar una aplicación móvil Android. El objetivo principal  es automatizar y optimizar el registro, la trazabilidad y la gestión del inventario y ventas, reemplazando el control manual actual por uno actualizado en tiempo real.

## **Funcionalidades implementadas**
Backend REST de usuarios de la app **Kaiju**, con PostgreSQL, autenticación JWT y documentación Swagger.

### Gestión de usuarios (solo Administrador)
- Crear usuarios con un rol (Administrador, Encargado de inventario o Vendedor).
- Listar usuarios y consultar uno por su id.
- Actualizar nombre, correo, rol y/o contraseña.
- Eliminar usuarios (no se puede eliminar la propia cuenta).
- Contraseñas guardadas con hash (bcrypt) y correo único.

### Autenticación
- Inicio de sesión con correo y contraseña. Devuelve un token JWT y los datos del usuario, incluido su rol.
- Un usuario inexistente o con clave incorrecta recibe `401`.

## Endpoints

Base: `http://<IP_DEL_SERVIDOR>:3000/api/v1` (en local: `http://localhost:3000/api/v1`). Documentación interactiva en `/api-docs`.

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|--------|
| POST   | `/auth/login`     | Inicia sesión. Body: `{"correo","password"}`. Devuelve `token` y `usuario` | Público |
| GET    | `/usuarios`       | Lista todos los usuarios | Administrador |
| POST   | `/usuarios`       | Crea un usuario. Body: `{"nombre","correo","password","rol_id"}` | Administrador |
| GET    | `/usuarios/{id}`  | Obtiene un usuario | Administrador |
| PUT    | `/usuarios/{id}`  | Actualiza `nombre`, `correo`, `rol_id` y/o `password` | Administrador |
| DELETE | `/usuarios/{id}`  | Elimina un usuario | Administrador |
| GET    | `/roles`          | Lista los roles (para el selector de la app) | Administrador |
| GET    | `/health`         | Comprueba que el servidor responde | Público |

Las rutas protegidas exigen el encabezado `Authorization: Bearer <token>`.

## Instalación y ejecución local

### Requisitos
[Node.js](https://nodejs.org/) 20 o superior y [PostgreSQL](https://www.postgresql.org/download/) con el servicio iniciado (se administra con `psql` o pgAdmin). En Ubuntu/Debian:
```bash
sudo apt update
sudo apt install nodejs npm postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Pasos

1. Clonar el repositorio e instalar las dependencias:

   ```bash
   git clone https://github.com/Bayron-png/Kaiju-Backend
   cd Kaiju-Backend
   npm install
   ```

2. Crear el usuario y la base de datos en PostgreSQL (con `psql`, o desde pgAdmin). Reemplazar la contraseña por una propia:

   ```sql
   CREATE USER kaiju_user WITH PASSWORD 'elegir_una_clave_local';
   CREATE DATABASE kaiju OWNER kaiju_user;
   ```

3. Crear las tablas y los roles:

   ```bash
   psql -h localhost -p 5432 -U kaiju_user -d kaiju -f src/database/CreacionTablas-Kaiju.sql
   ```

   Pide la contraseña de `kaiju_user`. Como alternativa, abrir el archivo en el Query Tool de pgAdmin, conectado a la base `kaiju`, y ejecutarlo.

4. Crear un archivo `.env` en la raíz del proyecto:

   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=kaiju_user
   DB_PASSWORD=contraseña_del_usuario_creado
   DB_NAME=kaiju
   JWT_SECRET=reemplaza_por_un_secreto_aleatorio_largo
   JWT_EXPIRES_IN=2h
   # Opcional: IPv4 pública para mostrar la URL de la documentación en consola
   # PUBLIC_IPV4=
   ```

   Para generar `JWT_SECRET`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

   No compartir ni subir el archivo `.env`.

5. Crear los usuarios de prueba:

   ```bash
   npm run seed
   ```

6. Iniciar el backend:

   ```bash
   npm start
   ```

   En consola debe aparecer la conexión exitosa a PostgreSQL. El servidor queda en `http://localhost:3000` y la documentación en `http://localhost:3000/api-docs`. Si la conexión falla, revisar que PostgreSQL esté iniciado y que `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME` sean correctos.

### Usuarios de prueba

| Perfil | Correo | Contraseña |
|--------|--------|------------|
| Administrador | `admin@kaiju.local` | `Admin123!` |
| Encargado de inventario | `encargado@kaiju.local` | `Stock123!` |
| Vendedor | `vendedor@kaiju.local` | `Ventas123!` |

Son solo para desarrollo y pruebas. Se pueden cambiar en `src/database/seed.js`.

### Probar con curl

```bash
# 1. Iniciar sesión (copiar el token de la respuesta)
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo":"admin@kaiju.local","password":"Admin123!"}'

# 2. Listar usuarios
curl http://localhost:3000/api/v1/usuarios -H "Authorization: Bearer <token>"

# 3. Crear un Vendedor (rol_id 3)
curl -X POST http://localhost:3000/api/v1/usuarios \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"nombre":"Vendedor Prueba","correo":"prueba@kaiju.local","password":"Clave1234","rol_id":3}'
```

### Conectar la app Android

- Emulador de Android Studio: `http://10.0.2.2:3000/api/v1/`
- Celular físico en la misma red: `http://<IP_local_del_PC>:3000/api/v1/`
- Servidor en AWS: `http://<IP_pública_de_la_instancia>:3000/api/v1/` (abrir el puerto 3000 en el grupo de seguridad)

## Carpetas del equipo:
- [Drive Caso Kaiju](https://drive.google.com/drive/folders/12vOZTJMERUu-XkpzzRBcUCfUwOX1UqIa?usp=drive_link)
- [Tablero Trello](https://trello.com/b/rKnWL8ft/caso-kaiju-desarrollo-apps-moviles)
- [Diagrama de flujo](https://viewer.diagrams.net/?tags=%7B%7D&lightbox=1&highlight=0000ff&edit=_blank&layers=1&nav=1&title=Diagrama%20de%20flujo%20-%20app%20Kaiju.drawio&dark=0#Uhttps%3A%2F%2Fdrive.google.com%2Fuc%3Fid%3D1uI4tBsdldcoiiz9aATtBcTlo7mZs2bQp%26export%3Ddownload)
