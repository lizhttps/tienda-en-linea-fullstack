# Tienda en Línea con Panel de Administración

Proyecto Final de Programación Web — Full Stack (API REST con arquitectura MVC en Node.js, Express, MongoDB, Mongoose, JWT y frontend en HTML, CSS y JavaScript).

## Integrantes y división del trabajo

| Persona | Área principal | Responsabilidades |
| --- | --- | --- |
| **Persona 1** (`Lizmary Maleno Vicente`) | Autenticación, usuarios y estructura base | Estructura MVC, `app.js`, modelo `Usuario`, registro/login con `bcryptjs` y JWT, middlewares (`verificarToken`, `verificarRol`), pantallas de login/registro, cliente HTTP (`api.js`), navegación por rol (`auth.js`), estilos base (`styles.css`), seed de usuarios y README. |
| **Persona 2** (`Josué Miguel Cordero Vidal`) | Productos, catálogo y panel admin de productos | Modelo `Producto`, CRUD completo con subida de fotos (`multer` en `uploads/`), búsqueda por nombre y filtro por categoría, pantallas de catálogo (`index.html`, `catalogo.js`) y detalle (`producto.html`, `detalle-producto.js`), gestión de productos en `admin.html` (`admin-productos.js`) y seed de productos. |
| **Persona 3** (`Florianni Eckeila Moreno Castillo`) | Carrito, pedidos y panel admin de pedidos | Modelo `Pedido`, cálculo de total en servidor, descuento atómico de stock con rollback, historial de cliente (`mis-pedidos.html`, `mis-pedidos.js`), carrito con `localStorage` (`carrito.html`, `carrito.js`), gestión de estados de pedidos en admin (`admin-pedidos.js`), `pedidos.css`, limpieza de pedidos en `seed.js` e informe PDF. |

## Requisitos previos

- **Node.js** (v18 o superior) y **npm**
- **MongoDB** instalado localmente o un clúster en **MongoDB Atlas**

## Variables de entorno

Crea un archivo `backend/.env` tomando como base `backend/.env.example`:

```env
MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/tienda?retryWrites=true&w=majority
PORT=3000
JWT_SECRET=tu_clave_secreta_jwt
```

- `MONGODB_URI`: cadena de conexión a MongoDB (local o Atlas).
- `PORT`: puerto donde corre la API (por defecto `3000`).
- `JWT_SECRET`: clave secreta usada para firmar y verificar los tokens JWT.

## Instalación y ejecución local

1. **Instalar dependencias del backend:**
   ```bash
   cd backend
   npm install
   ```

2. **Configurar variables de entorno:**
   Copia `backend/.env.example` a `backend/.env` y completa `MONGODB_URI`, `PORT` y `JWT_SECRET`.

3. **Cargar los datos de prueba (seed):**
   ```bash
   npm run seed
   ```
   Esto limpia las colecciones anteriores y crea un usuario administrador, un usuario cliente y 6 productos de prueba con sus imágenes en `backend/uploads/`.

4. **Iniciar el servidor en modo desarrollo:**
   ```bash
   npm run dev
   ```
   (O `npm start` para producción). El servidor quedará escuchando en `http://localhost:3000` (o el puerto configurado en `PORT`).

5. **Abrir el frontend:**
   Abre `frontend/index.html` con **Live Server** (VS Code) o cualquier servidor estático local (por ejemplo `npx serve frontend`).

## Credenciales de prueba

Generadas automáticamente por `npm run seed`:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| **Admin** | `admin@tienda.com` | `admin123` |
| **Cliente** | `cliente@tienda.com` | `cliente123` |

## Endpoints de la API

### Autenticación (`/auth`)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `POST` | `/auth/registro` | Público | Registra un usuario con rol `cliente` y devuelve el token JWT. |
| `POST` | `/auth/login` | Público | Inicia sesión con email y contraseña y devuelve el token JWT. |
| `GET` | `/auth/perfil` | Protegido (`verificarToken`) | Devuelve los datos del usuario autenticado. |

### Productos (`/productos`)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `GET` | `/productos` | Público | Lista productos; acepta los query params `buscar` (nombre) y `categoria`. |
| `GET` | `/productos/:id` | Público | Obtiene el detalle de un producto por su ID. |
| `POST` | `/productos` | Admin (`verificarToken`, `verificarRol('admin')`) | Crea un producto nuevo con imagen (`multipart/form-data`, campo `imagen`). |
| `PUT` | `/productos/:id` | Admin (`verificarToken`, `verificarRol('admin')`) | Actualiza los datos y/o la imagen de un producto. |
| `DELETE` | `/productos/:id` | Admin (`verificarToken`, `verificarRol('admin')`) | Elimina un producto y su imagen asociada en `uploads/`. |

### Pedidos (`/pedidos`)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `POST` | `/pedidos` | Cliente (`verificarToken`, `verificarRol('cliente')`) | Crea un pedido, recalcula el total desde la BD y descuenta el stock. |
| `GET` | `/pedidos/mis-pedidos` | Cliente (`verificarToken`, `verificarRol('cliente')`) | Devuelve el historial de pedidos del cliente autenticado. |
| `GET` | `/pedidos` | Admin (`verificarToken`, `verificarRol('admin')`) | Lista todos los pedidos con los datos del cliente. |
| `PUT` | `/pedidos/:id/estado` | Admin (`verificarToken`, `verificarRol('admin')`) | Cambia el estado de un pedido (`pendiente`, `procesando`, `enviado`, `entregado`, `cancelado`). |

## Estructura del proyecto

```text
tienda-en-linea-fullstack/
├── README.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── app.js
│   ├── nodemon.json
│   ├── package.json
│   ├── seed.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── pedidoController.js
│   │   └── productoController.js
│   ├── middlewares/
│   │   ├── verificarRol.js
│   │   └── verificarToken.js
│   ├── models/
│   │   ├── Pedido.js
│   │   ├── Producto.js
│   │   └── Usuario.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── pedidoRoutes.js
│   │   └── productoRoutes.js
│   └── uploads/
│       ├── audifonos.jpg
│       ├── laptop.jpg
│       ├── monitor.jpg
│       ├── mouse.jpg
│       ├── teclado.jpg
│       └── webcam.jpg
└── frontend/
    ├── index.html
    ├── producto.html
    ├── carrito.html
    ├── mis-pedidos.html
    ├── admin.html
    ├── login.html
    ├── registro.html
    ├── css/
    │   ├── styles.css
    │   └── pedidos.css
    └── js/
        ├── api.js
        ├── auth.js
        ├── catalogo.js
        ├── detalle-producto.js
        ├── carrito.js
        ├── mis-pedidos.js
        ├── admin-productos.js
        └── admin-pedidos.js
```
