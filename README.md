# Tienda en Línea con Panel de Administración

Proyecto Final de Programación Web — Full Stack (API REST con Node.js, Express, MongoDB, Mongoose, JWT y frontend en HTML/CSS/JavaScript).

## Integrantes y división del trabajo

| Persona | Área principal | Responsabilidades |
| --- | --- | --- |
| **Persona 1** (`Lizmary Maleno Vicente`) | Autenticación, usuarios y estructura base | Estructura MVC, `app.js`, modelo `Usuario`, registro/login con `bcryptjs` y JWT, middlewares (`verificarToken`, `verificarRol`), pantallas de login/registro, estilos base, navegación por rol, seed de usuarios y README. |
| **Persona 2** (`·····`) | Productos, catálogo y panel admin de productos | Modelo `Producto`, CRUD con subida de fotos (`multer`), búsqueda/filtro, catálogo, detalle de producto, admin de productos y seed de productos. |
| **Persona 3** (`Florianni eckeila Moreno Castillo `) | Carrito, pedidos y panel admin de pedidos | Modelo `Pedido`, cálculo de total en servidor, descuento de stock, historial de cliente, gestión de estados de pedidos, seed de pedidos, informe PDF y video. |

## Requisitos previos

- **Node.js** (v18 o superior) y **npm**
- **MongoDB** instalado localmente o una base de datos en **MongoDB Atlas**

## Variables de entorno

En la carpeta `backend/` crea un archivo `.env` tomando como plantilla `.env.example`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/tienda_online
PORT=3000
JWT_SECRET=tu_clave_secreta_segura
```

> **Importante:** nunca subas el archivo `.env` al repositorio.

## Instalación y ejecución local

1. **Instalar dependencias del backend:**
   ```bash
   cd backend
   npm install
   ```

2. **Configurar variables de entorno:**
   Copia `backend/.env.example` a `backend/.env` y completa los valores de `MONGODB_URI`, `PORT` y `JWT_SECRET`.

3. **Cargar los datos de prueba (seed):**
   ```bash
   npm run seed
   ```

4. **Iniciar el servidor en modo desarrollo:**
   ```bash
   npm run dev
   ```
   El servidor quedará escuchando en `http://localhost:3000` (o el puerto configurado en `PORT`).

5. **Abrir el frontend:**
   Abre `frontend/index.html` con **Live Server** (VS Code) o cualquier servidor estático local.

## Credenciales de prueba

Generadas automáticamente por `npm run seed`:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| **Admin** | `admin@tienda.com` | `admin123` |
| **Cliente** | `cliente@tienda.com` | `cliente123` |

## Endpoints de autenticación (Persona 1)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `POST` | `/auth/registro` | Público | Registra un usuario con rol `cliente` y devuelve el token JWT. |
| `POST` | `/auth/login` | Público | Inicia sesión con email y contraseña y devuelve el token JWT. |
| `GET` | `/auth/perfil` | Protegido (`verificarToken`) | Devuelve los datos del usuario autenticado. |

*(Persona 2 y Persona 3 documentarán aquí las rutas de `/productos` y `/pedidos` al integrarlas).*

## Estructura del proyecto

```text
proyecto-final/
├── README.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── app.js
│   ├── package.json
│   ├── seed.js
│   ├── controllers/
│   │   └── authController.js
│   ├── middlewares/
│   │   ├── verificarRol.js
│   │   └── verificarToken.js
│   ├── models/
│   │   └── Usuario.js
│   ├── routes/
│   │   └── authRoutes.js
│   └── uploads/
└── frontend/
    ├── index.html
    ├── login.html
    ├── registro.html
    ├── css/
    │   └── styles.css
    └── js/
        ├── api.js
        └── auth.js
```
