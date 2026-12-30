# Arquitectura

```
Pantalla React → frontend/src/api/hooks.ts → /api/v1 → middleware/sesion.js → routes/ → workflow.js → SQLite
```

## Una acción, de principio a fin

1. `GET /api/v1/expedientes/:id` devuelve el expediente con `acciones` (lo que ese usuario puede hacer ahora) y `editable`.
2. `frontend/src/components/Acciones.tsx` pinta un botón por acción y un campo si la acción pide un dato.
3. `POST /api/v1/expedientes/:id/acciones/:accion` comprueba la acción con `backend/src/workflow.js`.
4. El cambio de estado y su línea de `movimientos` se guardan en la misma transacción.
5. La web olvida los expedientes que tenía en memoria y vuelve a pedirlos.

## API

Todas las rutas cuelgan de `/api/v1`.

| Método y ruta | Quién | Para qué |
|---|---|---|
| `POST /sesion` | Todos | Entrar con `email` y `clave` |
| `GET /sesion` | Con sesión | Usuario actual |
| `DELETE /sesion` | Todos | Salir |
| `GET /expedientes` | Con sesión | Lista filtrada por rol |
| `POST /expedientes` | `vendedor` | Crea un borrador y devuelve su `id` |
| `GET /expedientes/:id` | Quien pueda verlo | Ficha con sus movimientos |
| `PUT /expedientes/:id` | `vendedor`, `admin` | Edita en `borrador` o `por_corregir` |
| `POST /expedientes/:id/acciones/:accion` | Según el flujo | Cambia de estado |
| `GET /usuarios` | `admin` | Lista de usuarios |

Los errores son siempre `{ "error": "mensaje para el usuario" }`. Todo lo que no sea leer debe enviarse como `application/json`.

## Decisiones

- **SQLite en un fichero**: cero infraestructura para empezar.
- **`backend/src/app.js` no escucha en ningún puerto**: los tests crean una aplicación limpia en memoria.
- **La sesión vive en el servidor.** El navegador recibe un token aleatorio en una cookie `HttpOnly` y `SameSite=Strict`; en la base de datos solo se guarda su huella. No hay secretos que configurar, y salir invalida el token.
- **El usuario se lee de la base de datos en cada petición**: un cambio de rol se aplica al momento.
- **La lista lleva solo lo que se ve en ella.** El documento y el contacto del cliente se piden al abrir la ficha.
- **La API escucha solo en `127.0.0.1`**: las contraseñas de demostración son públicas.
