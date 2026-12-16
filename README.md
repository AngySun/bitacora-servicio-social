# Bitácora de Servicio Social

Aplicación web full stack para registrar, revisar y contabilizar las horas de servicio social de los alumnos del Instituto Tecnológico de La Laguna.

Cada alumno registra sus actividades (institución, municipio, categoría, fecha, horas y evidencia) y ve sus horas acumuladas. Un administrador revisa cada actividad y la **aprueba** o la **rechaza con un motivo**, para que el alumno sepa qué corregir.

![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-D63AFF)
![OCI](https://img.shields.io/badge/Deploy-Oracle%20Cloud-F80000?logo=oracle&logoColor=white)

**Demo en vivo:** http://157.137.187.225

Proyecto final de **Desarrollo Web FullStack I**, tema 15 del catálogo: Bitácora de servicio social.

---

## Contenido

1. [Capturas](#capturas)
2. [Funcionalidades](#funcionalidades)
3. [Arquitectura](#arquitectura)
4. [Tecnologías](#tecnologías)
5. [Estructura del repositorio](#estructura-del-repositorio)
6. [Modelo de datos](#modelo-de-datos)
7. [Instalación local](#instalación-local)
8. [Usuarios de prueba](#usuarios-de-prueba)
9. [Roles y permisos](#roles-y-permisos)
10. [API REST](#api-rest)
11. [Frontend](#frontend)
12. [Despliegue en Oracle Cloud](#despliegue-en-oracle-cloud)
13. [Equipo](#equipo)

---

## Capturas

| Inicio | Listado con filtros y horas acumuladas |
|---|---|
| ![Inicio](docs/capturas/inicio.png) | ![Listado](docs/capturas/listado.png) |

| Revisión del administrador | Registro con validación |
|---|---|
| ![Detalle](docs/capturas/detalle-admin.png) | ![Registrar](docs/capturas/registrar.png) |

---

## Funcionalidades

**Alumno (rol `usuario`)**
- Crear cuenta e iniciar sesión.
- Registrar actividades con validación de campos en el formulario y en el servidor.
- Ver el listado con filtros por institución, municipio, categoría y estatus, más un buscador por texto.
- Ver el total de horas acumuladas según los filtros aplicados.
- Editar sus propias actividades. Si una actividad fue rechazada y la corrige, vuelve a quedar **Pendiente**.
- Ver el motivo cuando una actividad no fue aprobada.

**Administrador (rol `admin`)**
- Todo lo anterior, sobre las actividades de cualquier alumno.
- Aprobar, rechazar con motivo o regresar a pendiente cada actividad.
- Eliminar actividades.

**Generales**
- Autenticación con JWT y contraseñas cifradas con bcrypt.
- Estados de carga, error y vacío en todas las vistas.
- Página 404 propia y manejo centralizado de errores en la API.
- La sesión se cierra sola cuando el token expira.

---

## Arquitectura

```
Navegador ──► http://IP_PUBLICA (puerto 80)
                 │
               Nginx
                 ├── /api/*  ──► PM2 ──► Express (puerto 4000) ──► MongoDB (27017)
                 └── /*      ──► archivos estáticos de React (dist/)
```

El frontend y la API se sirven desde el mismo origen, así que en producción no hace falta configurar CORS. En desarrollo, el proxy de Vite cumple el mismo papel que Nginx.

---

## Tecnologías

| Capa | Herramientas |
|---|---|
| Backend | Node.js, Express 5 (ES Modules), Mongoose, jsonwebtoken, bcryptjs, morgan, cors, dotenv |
| Base de datos | MongoDB |
| Frontend | React, Vite, React Router, Context API, Fetch API, CSS propio con variables |
| Infraestructura | Oracle Cloud (Ubuntu 22.04), Nginx, PM2 |
| Pruebas de API | Postman |

---

## Estructura del repositorio

```
bitacora-servicio-social/
├── backend/
│   ├── src/
│   │   ├── config/          # conexión a MongoDB y catálogos (enums)
│   │   ├── controllers/     # lógica de cada ruta
│   │   ├── middleware/      # autenticación, roles, 404 y errores
│   │   ├── models/          # esquemas de Mongoose: Usuario y Actividad
│   │   ├── routes/          # definición de endpoints
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Layout, RutaPrivada, ContadorAnimado
│   │   ├── context/         # AuthContext (sesión)
│   │   ├── pages/           # una vista por archivo
│   │   ├── services/api.js  # todas las llamadas a la API
│   │   └── catalogos.js     # opciones de los filtros y formularios
│   ├── .env.example
│   └── package.json
├── docs/capturas/
└── README.md
```

---

## Modelo de datos

**Actividad**

| Campo | Tipo | Notas |
|---|---|---|
| `titulo` | String | Obligatorio |
| `institucion` | String | Ver valores permitidos abajo |
| `municipio` | String | Ver valores permitidos abajo |
| `categoria` | String | Ver valores permitidos abajo |
| `fecha` | Date | Obligatorio |
| `horas` | Number | Mayor a 0 |
| `descripcion` | String | Opcional |
| `evidenciaUrl` | String | Enlace opcional a la evidencia |
| `estatus` | String | `Pendiente` (por defecto), `Validada` o `Rechazada` |
| `motivoRechazo` | String | Solo lo escribe el admin al rechazar |
| `usuario` | ObjectId | Referencia al alumno que la registró |

**Usuario**

| Campo | Tipo | Notas |
|---|---|---|
| `nombre` | String | Obligatorio |
| `email` | String | Único |
| `password` | String | Guardada como hash de bcrypt; nunca se devuelve |
| `rol` | String | `usuario` o `admin` |

**Valores permitidos**

- **Institución:** ITL, DIF Torreón, Cruz Roja Gómez Palacio, Protección Civil Lerdo, Otra
- **Municipio:** Torreón, Gómez Palacio, Lerdo, Matamoros, Francisco I. Madero, San Pedro
- **Categoría:** Docencia, Apoyo administrativo, Soporte técnico, Comunitario, Salud, Otro
- **Estatus:** Pendiente, Validada, Rechazada

---

## Instalación local

**Requisitos:** Node.js 20 o superior, MongoDB corriendo en `localhost:27017` y Git.

```bash
git clone https://github.com/AngySun/bitacora-servicio-social.git
cd bitacora-servicio-social
```

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed      # crea usuarios de prueba y actividades de ejemplo (borra lo que haya)
npm run dev       # API en http://localhost:4000
```

Variables de entorno (`backend/.env`):

| Variable | Ejemplo | Descripción |
|---|---|---|
| `PORT` | `4000` | Puerto de la API |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/bitacora_servicio_social` | Conexión a MongoDB |
| `JWT_SECRET` | `una_cadena_larga_y_aleatoria` | Firma de los tokens |
| `JWT_EXPIRES_IN` | `8h` | Duración de la sesión |
| `CORS_ORIGIN` | `http://localhost:5173` | Origen permitido en desarrollo |

### Frontend

En otra terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev       # http://localhost:5173
```

Variables de entorno (`frontend/.env`):

| Variable | Valor | Descripción |
|---|---|---|
| `VITE_API_URL` | `/api` | Ruta base de la API. Vite la redirige al puerto 4000 (ver `vite.config.js`) |

Para comprobar que todo funciona: `curl http://localhost:4000/api/health` debe responder `{"status":"ok","db":"conectada"}`.

---

## Usuarios de prueba

Creados por `npm run seed`:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@itlalaguna.mx` | `admin123` |
| Alumno | `ana@itlalaguna.mx` | `usuario123` |

Toda cuenta creada desde la página de registro recibe el rol `usuario`. El rol `admin` solo se asigna desde el seed.

---

## Roles y permisos

| Acción | Alumno | Admin |
|---|:---:|:---:|
| Ver, filtrar y buscar actividades | Sí | Sí |
| Registrar actividad | Sí | Sí |
| Editar actividad | Solo las propias | Todas |
| Aprobar, rechazar o regresar a pendiente | No | Sí |
| Eliminar actividad | No | Sí |

Las reglas se validan en el backend. El frontend además oculta los botones que el usuario no puede usar.

---

## API REST

URL base: `http://localhost:4000/api` en local, `http://157.137.187.225/api` en producción.

Las rutas de `/actividades` requieren el encabezado:

```
Authorization: Bearer <token>
```

### Endpoints

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/health` | Público | Estado de la API y de la base de datos |
| `POST` | `/auth/register` | Público | Crear cuenta |
| `POST` | `/auth/login` | Público | Iniciar sesión, devuelve el token |
| `GET` | `/actividades` | Autenticado | Listar con filtros |
| `GET` | `/actividades/:id` | Autenticado | Obtener una actividad |
| `POST` | `/actividades` | Autenticado | Registrar actividad |
| `PUT` | `/actividades/:id` | Dueño o admin | Editar. Solo el admin puede cambiar `estatus` y `motivoRechazo` |
| `DELETE` | `/actividades/:id` | Admin | Eliminar |

### Filtros

`GET /actividades` acepta estos parámetros, combinables entre sí:

| Parámetro | Ejemplo |
|---|---|
| `institucion` | `/actividades?institucion=ITL` |
| `municipio` | `/actividades?municipio=Lerdo` |
| `categoria` | `/actividades?categoria=Docencia` |
| `estatus` | `/actividades?estatus=Rechazada` |

```
GET /api/actividades?municipio=Torreón&estatus=Validada
```

### Ejemplos

**Login**

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "ana@itlalaguna.mx", "password": "usuario123" }
```

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "usuario": { "_id": "...", "nombre": "Ana", "email": "ana@itlalaguna.mx", "rol": "usuario" }
}
```

**Listar actividades**

```json
{
  "total": 2,
  "horasTotales": 5.5,
  "data": [
    {
      "_id": "...",
      "titulo": "Taller de computación para adultos mayores",
      "institucion": "DIF Torreón",
      "municipio": "Torreón",
      "categoria": "Docencia",
      "fecha": "2026-12-10T00:00:00.000Z",
      "horas": 3,
      "estatus": "Validada",
      "motivoRechazo": "",
      "usuario": { "_id": "...", "nombre": "Ana", "email": "ana@itlalaguna.mx" }
    }
  ]
}
```

**Rechazar una actividad (admin)**

```http
PUT /api/actividades/:id
Authorization: Bearer <token de admin>
Content-Type: application/json

{ "estatus": "Rechazada", "motivoRechazo": "Falta evidencia" }
```

### Códigos de respuesta

| Código | Cuándo |
|---|---|
| `200` / `201` | Operación correcta |
| `400` | Datos inválidos. Responde `{ "error": "...", "detalles": { "campo": "mensaje" } }` |
| `401` | Sin token, token inválido o expirado |
| `403` | Sin permiso para la acción (por ejemplo, eliminar sin ser admin) |
| `404` | La actividad o la ruta no existen |
| `500` | Error interno del servidor |

La colección de Postman con todos los ejemplos está en [`postman/`](postman/).

---

## Frontend

| Ruta | Vista | Acceso |
|---|---|---|
| `/` | Inicio | Público |
| `/login` | Iniciar sesión | Público |
| `/registro` | Crear cuenta | Público |
| `/actividades` | Listado con filtros, buscador y horas acumuladas | Con sesión |
| `/actividades/nueva` | Registrar actividad | Con sesión |
| `/actividades/:id` | Detalle; el admin ve el panel de revisión | Con sesión |
| `/actividades/:id/editar` | Editar actividad | Dueño o admin |
| `*` | Página 404 | Público |

Decisiones de diseño:
- Todas las llamadas a la API viven en `src/services/api.js`, que agrega el token y centraliza el manejo de errores.
- La sesión se guarda en `localStorage` y se comparte con `AuthContext`. Si la API responde 401, la sesión se cierra y se redirige al login.
- Los filtros se guardan en la URL (`?municipio=Lerdo`), así que se pueden recargar o compartir.
- La interfaz usa CSS escrito a mano con variables, sin frameworks de estilos.

---

## Despliegue en Oracle Cloud

La aplicación corre en una instancia **Ubuntu 22.04** de OCI con MongoDB, Nginx y PM2.

### 1. Red

Abrir el puerto **80** en dos lugares:

- **OCI:** VCN, Security List, regla de entrada TCP con origen `0.0.0.0/0` y puerto destino `80`.
- **Ubuntu:** la regla debe quedar antes del `REJECT` de `iptables`.

```bash
sudo iptables -L INPUT -n --line-numbers          # ubicar la línea del REJECT
sudo iptables -I INPUT <línea_del_REJECT> -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo netfilter-persistent save
```

### 2. Backend con PM2

```bash
cd ~/bitacora-servicio-social/backend
npm install --omit=dev
nano .env                                   # variables de producción
pm2 start src/server.js --name bitacora-api
pm2 save
pm2 startup                                 # ejecutar el comando sudo que imprime
```

### 3. Frontend

```bash
cd ~/bitacora-servicio-social/frontend
npm install
npm run build
sudo mkdir -p /var/www/bitacora
sudo rm -rf /var/www/bitacora/dist
sudo cp -r dist /var/www/bitacora/
```

### 4. Nginx

`/etc/nginx/sites-available/bitacora`:

```nginx
server {
    listen 80;
    server_name _;

    root /var/www/bitacora/dist;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo ln -sf /etc/nginx/sites-available/bitacora /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

`try_files ... /index.html` permite recargar cualquier ruta de React Router sin obtener un 404 de Nginx.

### Actualizar la aplicación

```bash
cd ~/bitacora-servicio-social && git pull
pm2 restart bitacora-api
cd frontend && npm run build
sudo rm -rf /var/www/bitacora/dist && sudo cp -r dist /var/www/bitacora/
```

### Verificación

```bash
pm2 status                          # bitacora-api en estado online
curl http://localhost/api/health    # {"status":"ok","db":"conectada"}
```

---

## Equipo

| Integrante | Responsabilidades |
|---|---|
| **Angel Torres** | Backend: modelos, rutas, controladores, validaciones, filtros, autenticación JWT, roles y seed. Instancia en OCI, PM2, Nginx y repositorio. |
| **Cardiel** | Frontend: diseño de la interfaz, páginas, consumo de la API, estados de carga/error/vacío, panel de revisión del administrador y buscador. |
| **Nombre del tercer integrante** | Responsabilidades |

---

Instituto Tecnológico de La Laguna · Desarrollo Web FullStack I · 2026
