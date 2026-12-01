# JP CALZADO · Front-end

Página web (HTML, CSS y JavaScript) que consume la **API de JP CALZADO** con `fetch`. Permite registrarse, iniciar y cerrar sesión, y hacer el CRUD completo de zapatos con los 6 endpoints. Los datos vienen de la API; `localStorage` solo guarda el token.

## Cómo ejecutarlo

1. **Enciende la API** (repositorio `jp-calzado-api`): `npm run dev`. Debe decir `Servidor listo en http://localhost:3000`.
2. **Revisa `js/config.js`**: la constante `API_URL` debe apuntar a la API (por defecto `http://localhost:3000`).
3. **Abre el front con un servidor** (no con doble clic, porque usa módulos `import/export`): en VS Code, clic derecho en `index.html` → *Open with Live Server*.

## Cómo se usa

- `index.html`: iniciar sesión o crear cuenta. Los errores de la API salen debajo de cada campo.
- `app.html`: el inventario (listar, buscar, filtrar, cambiar estado y eliminar).
- `formulario.html`: registrar y editar un zapato. Los errores que devuelve la API salen debajo de su campo.
- Las cuentas nuevas tienen rol `usuario`: pueden crear y editar, pero **eliminar exige rol `admin`** (la API responde 403 y la página lo avisa). Para volver admin a un usuario:

  ```sql
  UPDATE usuarios SET rol = 'admin' WHERE email = 'tu@correo.com';
  ```
  No hace falta iniciar sesión otra vez: la API consulta el rol en la base de datos en cada petición.

## Endpoints que usa

| Acción en la página | Petición | Token |
| --- | --- | --- |
| Registrarse | `POST /registro` | No |
| Iniciar sesión | `POST /login` | No |
| Ver el inventario | `GET /zapatos` | No |
| Abrir un zapato para editarlo | `GET /zapatos/:id` | No |
| Registrar zapato | `POST /zapatos` | Sí |
| Guardar cambios al editar | `PUT /zapatos/:id` | Sí |
| Clic en la etiqueta de estado | `PATCH /zapatos/:id` | Sí |
| Eliminar | `DELETE /zapatos/:id` | Sí (admin) |

El token se guarda en `localStorage` (es lo único que se guarda ahí) y viaja en el encabezado `Authorization: Bearer <token>`. Si la API responde 401 (token vencido), la página cierra la sesión.

## Estructura

```
proyecto-front/
├── index.html          login y registro
├── app.html            el inventario (CRUD)
├── formulario.html     registrar / editar un zapato
├── css/
├── iconos/
└── js/
    ├── config.js       la URL de la API
    ├── sesion.js       guarda y borra el token
    ├── modelo.js       reglas: filtros, estadísticas y validaciones (ya no guarda datos)
    ├── pages/          DOM y eventos (vistas y controladores de cada página)
    └── services/       aquí van todos los fetch
        ├── http.js              la función que hace el fetch
        ├── auth.service.js      registro y login
        └── zapatos.service.js   los endpoints de zapatos
```
