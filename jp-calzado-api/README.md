# JP CALZADO · API (back-end)

API REST hecha con **Node.js**, **Express** y **MySQL** (`mysql2`) para el inventario de zapatos de JP CALZADO. Tiene CRUD de zapatos, registro e inicio de sesión con contraseñas cifradas (**bcrypt**) y autenticación con **JWT**. Cuando los datos llegan mal, responde con **un mensaje de error por cada campo**.

## Requisitos

- Node.js 20.6 o superior (usa `--env-file`)
- MySQL 8 o superior

## Cómo ejecutarlo

1. **Instalar las dependencias**

   ```bash
   npm install
   ```

2. **Crear la base de datos y las tablas.** Ejecuta `tienda.sql` en MySQL (Workbench, phpMyAdmin o la terminal):

   ```bash
   mysql -u root -p < tienda.sql
   ```

3. **Crear el archivo `.env`.** Copia `.env.example`, renómbralo a `.env` y llena los valores:

   ```dotenv
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=tu_contraseña_de_mysql
   DB_NAME=tienda
   JWT_SECRET=una_clave_larga_y_secreta
   ```

4. **Arrancar el servidor**

   ```bash
   npm run dev     # con reinicio automático al guardar
   npm start       # normal
   ```

   Debe aparecer: `Servidor listo en http://localhost:3000`

> Si cambias el `.env`, detén el servidor (`Ctrl + C`) y vuelve a arrancarlo.

## Endpoints

### Autenticación

| Método | Ruta        | Descripción                         | Respuestas    |
| ------ | ----------- | ----------------------------------- | ------------- |
| POST   | `/registro` | Crea un usuario                     | 201, 400      |
| POST   | `/login`    | Inicia sesión y devuelve un `token` | 200, 400, 401 |

### Zapatos

| Método | Ruta           | Token      | Descripción              | Respuestas         |
| ------ | -------------- | ---------- | ------------------------ | ------------------ |
| GET    | `/zapatos`     | No         | Lista los zapatos        | 200                |
| GET    | `/zapatos/:id` | No         | Devuelve un zapato       | 200, 404           |
| POST   | `/zapatos`     | Sí         | Crea un zapato           | 201, 400, 401      |
| PUT    | `/zapatos/:id` | Sí         | Reemplaza un zapato      | 200, 400, 401, 404 |
| PATCH  | `/zapatos/:id` | Sí         | Cambia campos sueltos    | 200, 400, 401, 404 |
| DELETE | `/zapatos/:id` | Sí (admin) | Borra un zapato          | 204, 401, 403, 404 |

Para las rutas protegidas se envía el token en el encabezado:

```
Authorization: Bearer <token>
```

El token se obtiene con `POST /login` y dura 1 hora. Si falta o no es válido, la API responde **401**. El `DELETE` solo lo puede usar un usuario con rol `admin` (si no, responde 403).

### Campos de un zapato

| Campo       | Tipo   | Regla                                                        |
| ----------- | ------ | ------------------------------------------------------------ |
| `codigo`    | texto  | Obligatorio, formato `JP-001`, único                         |
| `nombre`    | texto  | Obligatorio, mínimo 3 caracteres                             |
| `marca`     | texto  | Obligatorio: Adidas, Converse, New Balance, Nike, Puma, Vans |
| `categoria` | texto  | Obligatorio: Deportivos, Casuales                            |
| `talla`     | entero | Obligatorio, entre 35 y 42                                   |
| `precio`    | número | Obligatorio, mayor que 0                                     |
| `cantidad`  | entero | Obligatorio, 0 o más                                         |
| `estado`    | texto  | Obligatorio: Activo, Inactivo                                |
| `nuevo`     | lista  | Opcional, opciones `"1"` a `"5"`, ej: `["1","3"]`            |
| `imagen`    | texto  | Obligatorio, imagen JPG, PNG o WEBP en base64 (`data:image/...`) |

Ejemplo de body para `POST /zapatos`:

```json
{
  "codigo": "JP-001",
  "nombre": "Nike Air Max",
  "marca": "Nike",
  "categoria": "Deportivos",
  "talla": 40,
  "precio": 280000,
  "cantidad": 12,
  "estado": "Activo",
  "nuevo": ["1", "3"],
  "imagen": "data:image/jpeg;base64,/9j/4AAQ..."
}
```

La imagen viaja dentro del JSON, por eso el servidor acepta bodies de hasta 5 MB. El front-end la comprime antes de enviarla.

### Formato de los errores

Con datos inválidos, la API responde **400** con un mensaje por cada campo con problema:

```json
{
  "errores": {
    "codigo": "Usa el formato JP-001.",
    "talla": "Ingresa una talla entera entre 35 y 42."
  }
}
```

Un código de zapato repetido también responde 400, con el mensaje en el campo `codigo`. Lo mismo pasa con un email repetido en el registro (campo `email`).

Los errores que no pertenecen a un campo (token inválido, zapato no encontrado, credenciales incorrectas) usan la forma `{ "error": "mensaje" }`.

## Crear un usuario administrador

Los usuarios se registran con rol `usuario`. Para convertir uno en administrador:

```sql
UPDATE usuarios SET rol = 'admin' WHERE email = 'correo@ejemplo.com';
```

No hace falta iniciar sesión otra vez: la API consulta el rol en la base de datos en cada petición (ver abajo).

## Probar con Postman

En `postman/` está la colección `coleccion-api.json` (25 requests, todos con su body lleno):

1. En Postman, **Import** y selecciona el archivo.
2. Corre la carpeta **Autenticación** del 1 al 8 y luego **Zapatos** del 1 al 17. El nombre de cada request dice el código que debe devolver.
3. Los tokens y el id del zapato se guardan solos en las variables `{{token}}` (admin), `{{tokenUsuario}}` y `{{zapatoId}}`.
4. `baseUrl` apunta a `http://localhost:3000`.

Si ya hay datos de pruebas anteriores, los requests de "email repetido" o "código repetido" pueden comportarse distinto: borra esos registros o cambia el email y el código.

## Reto 1: el rol sale de la base de datos

El token guarda el `id` y el `rol`, pero `verificarToken` (en `src/middlewares/auth.middleware.js`) **no confía en ese rol**: en cada petición busca al usuario en la tabla `usuarios` y usa el rol que tiene ahí. Si le quitan el rol de administrador a alguien, pierde el permiso de inmediato aunque su token siga vigente. Si el usuario fue borrado, responde 401.

## CORS

La API tiene CORS habilitado (paquete `cors`) para que la página del front-end, que corre en otro puerto, pueda hacer peticiones.

## Estructura del proyecto

```
├── package.json
├── .env.example        plantilla de las variables de entorno
├── tienda.sql          crea la base de datos y las tablas
├── postman/
│   └── coleccion-api.json
└── src/
    ├── server.js       monta CORS y los routers
    ├── db.js           conexión a MySQL
    ├── validaciones.js validaciones por campo
    ├── routes/
    │   ├── auth.routes.js
    │   └── zapatos.routes.js
    └── middlewares/
        └── auth.middleware.js
```

## Cuerpos (body) para probar

Cada request con body ya los trae en la colección. Si al importar no los ves, en Postman elige **Body → raw → JSON** y pega el que corresponda.


### Autenticación

**1. registro usuario (201)** — `POST /registro`

```json
{
  "email": "usuario@correo.com",
  "password": "1234"
}
```

**2. registro admin (201)** — `POST /registro`

```json
{
  "email": "admin@correo.com",
  "password": "1234",
  "rol": "admin"
}
```

**3. registro email repetido (400)** — `POST /registro`

```json
{
  "email": "usuario@correo.com",
  "password": "1234"
}
```

**4. registro con errores (400)** — `POST /registro`

```json
{
  "email": "correo-sin-arroba",
  "password": "12"
}
```

**5. login admin (200)** — `POST /login`

```json
{
  "email": "admin@correo.com",
  "password": "1234"
}
```

**6. login usuario (200)** — `POST /login`

```json
{
  "email": "usuario@correo.com",
  "password": "1234"
}
```

**7. login clave incorrecta (401)** — `POST /login`

```json
{
  "email": "admin@correo.com",
  "password": "clave-mala"
}
```

**8. login con errores (400)** — `POST /login`

```json
{
  "email": "",
  "password": ""
}
```


### Zapatos

**4. crear (201)** — `POST /zapatos`

```json
{
  "codigo": "JP-001",
  "nombre": "Nike Air Max",
  "marca": "Nike",
  "categoria": "Deportivos",
  "talla": 40,
  "precio": 280000,
  "cantidad": 12,
  "estado": "Activo",
  "nuevo": [
    "1",
    "3"
  ],
  "imagen": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
}
```

**5. crear con errores (400)** — `POST /zapatos`

```json
{
  "codigo": "001",
  "nombre": "ab",
  "marca": "Reebok",
  "categoria": "Formal",
  "talla": 50,
  "precio": -5,
  "cantidad": -1,
  "estado": "Quizás",
  "nuevo": [
    "9"
  ],
  "imagen": "foto.png"
}
```

**6. crear código repetido (400)** — `POST /zapatos`

```json
{
  "codigo": "JP-001",
  "nombre": "Nike Air Max",
  "marca": "Nike",
  "categoria": "Deportivos",
  "talla": 40,
  "precio": 280000,
  "cantidad": 12,
  "estado": "Activo",
  "nuevo": [
    "1",
    "3"
  ],
  "imagen": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
}
```

**7. crear sin token (401)** — `POST /zapatos`

```json
{
  "codigo": "JP-002",
  "nombre": "Nike Air Max",
  "marca": "Nike",
  "categoria": "Deportivos",
  "talla": 40,
  "precio": 280000,
  "cantidad": 12,
  "estado": "Activo",
  "nuevo": [
    "1",
    "3"
  ],
  "imagen": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
}
```

**8. reemplazar PUT (200)** — `PUT /zapatos/{{zapatoId}}`

```json
{
  "codigo": "JP-001",
  "nombre": "Nike Air Max 90",
  "marca": "Nike",
  "categoria": "Deportivos",
  "talla": 40,
  "precio": 280000,
  "cantidad": 8,
  "estado": "Activo",
  "nuevo": [
    "1",
    "3"
  ],
  "imagen": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
}
```

**9. PUT con errores (400)** — `PUT /zapatos/{{zapatoId}}`

```json
{
  "codigo": "JP-001",
  "nombre": "Nike"
}
```

**10. PUT id inexistente (404)** — `PUT /zapatos/999999`

```json
{
  "codigo": "JP-001",
  "nombre": "Nike Air Max",
  "marca": "Nike",
  "categoria": "Deportivos",
  "talla": 40,
  "precio": 280000,
  "cantidad": 12,
  "estado": "Activo",
  "nuevo": [
    "1",
    "3"
  ],
  "imagen": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
}
```

**11. modificar PATCH cantidad (200)** — `PATCH /zapatos/{{zapatoId}}`

```json
{
  "cantidad": 20
}
```

**12. modificar PATCH estado (200)** — `PATCH /zapatos/{{zapatoId}}`

```json
{
  "estado": "Inactivo"
}
```

**13. PATCH con errores (400)** — `PATCH /zapatos/{{zapatoId}}`

```json
{
  "talla": 99,
  "precio": 0
}
```

**14. PATCH sin campos (400)** — `PATCH /zapatos/{{zapatoId}}`

```json
{
  "foo": "bar"
}
```
