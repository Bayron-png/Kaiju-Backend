![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-85EA2D?style=flat&logo=swagger&logoColor=black)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat&logo=jsonwebtokens&logoColor=white)

# Kaiju - Backend
**Repositorio Frontend:** [Kaiju - Frontend](https://github.com/Bayron-png/App-Kaiju)

## Integrantes

| Nombre completo                 | Correo                 |
| ------------------------------- | ---------------------- |
| Luis Antonio Álvarez Requejo    | luis.alvarez@duocuc.cl |
| Mario Ignacio Andrade Salinas   | mar.andrades@duocuc.cl |
| Bayron Alexander Urrutia Flores | bay.urrutia@duocuc.cl  |

## **Contexto**
El caso de la tienda Kaiju solicita desarrollar una aplicación móvil Android. El objetivo principal  es automatizar y optimizar el registro, la trazabilidad y la gestión del inventario y ventas, reemplazando el control manual actual por uno actualizado en tiempo real.

## **Funcionalidades implementadas**
La aplicación móvil **Kaiju** permite consultar y administrar el catálogo de productos de la tienda, incorporando funcionalidades de control de inventario y alertas de stock:

### Gestión de Productos
- XXXXXXXXXXXXXX
- XXXXXXXXXXXXXX
- XXXXXXXXXXXXXX
- XXXXXXXXXXXXXX

### Gestión de Usuarios
- XXXXXXXXXXXXXX
- XXXXXXXXXXXXXX
- XXXXXXXXXXXXXX
- XXXXXXXXXXXXXX

## Endpoints

|URL del EndPoint                               | Descripción del Endpoint|
|-----------------------------------------------|-------------------------|
|`https://ejemplo.com/api/v2/`                  |Ejemplo                  |
|`https://ejemplo.com/api/v2/`                  |Ejemplo                  |

## Instalación y ejecución local

### Requisitos
[Node.js](https://nodejs.org/)
En Windows y macOS se puede descargar el instalador desde la página oficial. En Ubuntu/Debian se puede instalar con:
  ```bash
  sudo apt update
  sudo apt install nodejs npm
  node --version
  npm --version
  ```
  
[PostgreSQL](https://www.postgresql.org/download/) instalado y con el servicio iniciado. Se puede administrar la base de datos desde `psql` o desde pgAdmin. En Ubuntu/Debian se puede instalar e inicializar con:
  ```
    sudo apt update
    sudo apt install postgresql postgresql-contrib
    sudo systemctl start postgresql
    sudo systemctl enable postgresql
    psql --version
  ```

### Pasos

1. Clonar el repositorio y entra a la carpeta:

   ```bash
   git clone https://github.com/Bayron-png/Kaiju-Backend
   cd Kaiju-Backend
   ```

2. Crear un usuario y una base de datos en PostgreSQL. Desde una terminal, con `psql` disponible:

En la consola de PostgreSQL, ejecutar (reemplazar la contraseña por una propia) y luego salir con `\q`:

   ```sql
   CREATE USER kaiju_user WITH PASSWORD 'elegir_una_clave_local';
   CREATE DATABASE kaiju OWNER kaiju_user;
   ```

   También se puede crear el usuario y la base de datos desde pgAdmin. Si PostgreSQL está en otro puerto o servidor, usar esos datos en los pasos siguientes.

3. Desde la carpeta del proyecto, crea las tablas y roles ejecutando el script. Asegúrate de ejecutarlo en la misma base de datos configurada en `DB_NAME`:

   ```bash
   psql -h localhost -p 5432 -U kaiju_user -d kaiju -f src/database/SCRIPTCREACIONTABLAS.SQL
   ```

   Ingresar la contraseña que se definió para `sonidovivo_user`. Como alternativa, abrir `src/database/SCRIPTCREACIONTABLAS.SQL` en el Query Tool de pgAdmin, conectado a la base `sonidovivo`, y ejecutar el script.

4. Crear un archivo `.env` en la raíz del proyecto con la configuración del equipo:

   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=kaiju_user
   DB_PASSWORD=contraseña_del_usuario_creado
   DB_NAME=kaiju
   JWT_SECRET=reemplaza_por_un_secreto_aleatorio_largo
   JWT_EXPIRES_IN=2h
   FRONTEND_URL=http://localhost:5173
   # Opcional: fijar la IPv4 pública si la detección automática no coincide
   # PUBLIC_IPV4=
   ```
**Generar JWT_SECRET**
```env
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

   `DB_PASSWORD` debe coincidir con la contraseña creada para el usuario de PostgreSQL. No compartir el archivo `.env`.

5. Iniciar el backend:

   ```bash
   npm start
   ```

   El servidor queda disponible en `http://localhost:3000` y la ip pública cambia constantemente.

### Usuario administrador de pruebas

Al ejecutar `src/database/SCRIPTDEEJEMPLO.SQL` se crea el siguiente usuario:

```text
Correo: admin@kaiju.local
Contraseña: Admin123!
```

El usuario puede iniciar sesión con `POST /api/v1/auth/login`:

```json
{
  "correo": "admin@kaiju.local",
  "password": "Admin123!"
}
```

La respuesta incluye un token JWT. Para acceder a las rutas protegidas de usuarios, enviarlo en el encabezado:

```text
Authorization: Bearer <token>
```

Estas credenciales son exclusivas para desarrollo y pruebas locales y se recomienda cambiarlas al final del script en ```src/database/SCRIPTDEEJMPLO.SQL```.

   El servidor queda disponible en `http://localhost:3000`. En la consola debe aparecer el mensaje de conexión exitosa a PostgreSQL. Si la conexión falla, comprobar que el servicio de PostgreSQL esté iniciado y que los valores de `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME` sean correctos.

### **Carpetas del equipo:**
- [Drive Caso Kaiju](https://drive.google.com/drive/folders/12vOZTJMERUu-XkpzzRBcUCfUwOX1UqIa?usp=drive_link)
- [Tablero Trello](https://trello.com/b/rKnWL8ft/caso-kaiju-desarrollo-apps-moviles)
- [Diagrama de flujo](https://viewer.diagrams.net/?tags=%7B%7D&lightbox=1&highlight=0000ff&edit=_blank&layers=1&nav=1&title=Diagrama%20de%20flujo%20-%20app%20Kaiju.drawio&dark=0#Uhttps%3A%2F%2Fdrive.google.com%2Fuc%3Fid%3D1uI4tBsdldcoiiz9aATtBcTlo7mZs2bQp%26export%3Ddownload)
