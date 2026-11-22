# Fichín

Red social para gamers de la vieja escuela: publicaciones con imagen, me gusta y comentarios, con un panel de administración de usuarios y estadísticas.

Trabajo Práctico 2 de Programación IV (UTN) — Ezequiel Bainer.

- **App:** https://ezequiel-bainer-tp2-prog4-2026-c2.onrender.com
- **API:** https://ezequiel-bainer-tp2-prog4-2026-c2-back.onrender.com

> Los servicios gratuitos de Render se suspenden por inactividad: la primera petición puede tardar alrededor de un minuto.

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Front (`/front`) | Angular 22 (componentes standalone, signals, formularios reactivos), Chart.js, Service Worker (PWA) |
| Back (`/back`) | NestJS 12, Mongoose 9, class-validator, jsonwebtoken, bcryptjs, Cloudinary |
| Base de datos | MongoDB (Atlas en producción) |
| Deploy | Render: Static Site (front) y Web Service (back) |

Son dos proyectos independientes, cada uno con su `package.json` y su deploy.

## Funcionalidades

- **Registro e inicio de sesión** con correo o nombre de usuario, validaciones en el front y en el back, contraseña hasheada y foto de perfil opcional.
- **Sesión con JWT** de 15 minutos: pantalla de carga que valida el token al iniciar, aviso 5 minutos antes del vencimiento para extender la sesión y redirección al login ante un 401.
- **Publicaciones** con título, mensaje e imagen opcional: orden por fecha o por me gusta, paginación, me gusta (uno por usuario) y baja lógica.
- **Detalle de publicación** con comentarios paginados ("Cargar más"), comentar y editar los propios (quedan marcados como editados).
- **Mi perfil:** datos, foto, edición de nombre, apellido y descripción, y las últimas 3 publicaciones con sus comentarios.
- **Administración** (perfil administrador):
  - Baja de cualquier publicación.
  - Usuarios: listado, alta eligiendo el perfil, deshabilitar y rehabilitar. Un usuario deshabilitado no puede iniciar sesión.
  - Estadísticas en un lapso elegible: publicaciones por usuario (barras), comentarios por día (línea) y publicaciones más comentadas (torta).
- **PWA** instalable, con manifest e íconos propios.
- **Pipes propios:** `fechaCorta`, `inicial`, `tiempoRelativo`.
- **Directivas propias:** `appChispas`, `appAutoCrecer`, `appEnfocar`.

## Cómo correrlo en local

Requisitos: Node.js y una base MongoDB (local o Atlas).

### Back

```bash
cd back
npm install
# Crear back/.env a partir de back/.env.example y completar los valores
npm run start:dev
```

Variables de entorno (`back/.env`):

| Variable | Para qué |
|---|---|
| `PORT` | Puerto del servidor (por defecto 3000) |
| `MONGO_URI` | Cadena de conexión a MongoDB |
| `JWT_SECRETO` | Clave para firmar y verificar los tokens |
| `FRONT_URL` | Origen permitido por CORS (la URL del front) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Subida de imágenes |

### Front

```bash
cd front
npm install
ng serve -o
```

En desarrollo el front apunta a `http://localhost:3000` (`src/environments/environment.development.ts`). El build de producción (`ng build`) usa la API de Render y genera el service worker; la PWA no funciona con `ng serve`.

### Primer administrador

El registro siempre crea usuarios con perfil `usuario`. Para tener el primer administrador, registrar un usuario y cambiar su campo `perfil` a `"administrador"` directamente en la base. Después hay que volver a iniciar sesión, porque el perfil viaja dentro del token. A partir de ahí, los demás administradores se crean desde el panel.

## API

Todas las rutas responden JSON. Salvo registro y login, requieren el header `Authorization: Bearer <token>`.

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/auth/registro` | Alta de usuario (multipart, con `imagenPerfil` opcional) | Público |
| POST | `/auth/login` | Inicio de sesión con correo o usuario | Público |
| POST | `/auth/autorizar` | Valida el token y devuelve el usuario | Con sesión |
| POST | `/auth/refrescar` | Devuelve un token nuevo de 15 minutos | Con sesión |
| GET | `/publicaciones` | Listado (`orden`, `autor`, `offset`, `limit`) | Con sesión |
| GET | `/publicaciones/:id` | Una publicación | Con sesión |
| POST | `/publicaciones` | Crear (multipart, con `imagen` opcional) | Con sesión |
| DELETE | `/publicaciones/:id` | Baja lógica | Autor o administrador |
| POST | `/publicaciones/:id/likes` | Dar me gusta | Con sesión |
| DELETE | `/publicaciones/:id/likes` | Quitar me gusta | Con sesión |
| GET | `/comentarios` | Comentarios de una publicación (`publicacion`, `offset`, `limit`) | Con sesión |
| POST | `/comentarios` | Comentar | Con sesión |
| PUT | `/comentarios/:id` | Editar un comentario | Autor |
| PATCH | `/usuarios/mi-perfil` | Editar el propio perfil | Con sesión |
| GET | `/usuarios` | Listado de usuarios | Administrador |
| POST | `/usuarios` | Alta con perfil elegido | Administrador |
| DELETE | `/usuarios/:id` | Deshabilitar (baja lógica) | Administrador |
| POST | `/usuarios/:id/rehabilitar` | Rehabilitar | Administrador |
| GET | `/estadisticas/publicaciones-por-usuario` | Conteo por usuario (`desde`, `hasta`) | Administrador |
| GET | `/estadisticas/comentarios` | Comentarios por día (`desde`, `hasta`) | Administrador |
| GET | `/estadisticas/comentarios-por-publicacion` | Publicaciones más comentadas (`desde`, `hasta`) | Administrador |

Códigos de respuesta: `201` al crear, `200` en el resto de los casos correctos, `400` datos inválidos, `401` token ausente, inválido o vencido, `403` sin permisos, `404` recurso inexistente.
