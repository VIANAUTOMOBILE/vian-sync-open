# Guía para agentes

Aplicación de expedientes de venta de vehículos. React + TypeScript en `frontend/`, Express + SQLite en `backend/`. El código y la interfaz usan términos en español; mantenlos.

## Órdenes

```bash
npm install
npm run seed     # borra y recrea los datos de demostración
npm run dev      # web :8080, API :3000
npm run check    # documentación, lint, tipos, tests y build. Debe pasar antes de terminar
npm test -w backend     # solo backend
npm test -w frontend    # solo frontend
```

Los tests del backend usan una base de datos en memoria: no necesitan `seed` ni servidor.

## Dónde está cada cosa

| Si vas a tocar… | Empieza en |
|---|---|
| Estados, permisos, visibilidad por rol | `backend/src/workflow.js` |
| Validación de datos | `backend/src/validacion.js` |
| Entrar, salir y cookie de sesión | `backend/src/middleware/sesion.js` |
| Tablas | `backend/src/schema.sql` |
| Rutas de la API | `backend/src/routes/` |
| Usuarios y datos de demostración | `backend/src/seed.js` |
| Llamadas a la API desde la web | `frontend/src/api/hooks.ts` |
| Tipos compartidos por la web | `frontend/src/types.ts` |
| Etiquetas y colores de estados y roles | `frontend/src/lib/estados.ts` |
| Pantallas | `frontend/src/pages/` |
| Botones del siguiente paso | `frontend/src/components/Acciones.tsx` |
| Tests | `backend/test/api.test.js`, `frontend/src/App.test.tsx`, `frontend/src/components/Acciones.test.tsx` |

Cómo encajan las piezas: `docs/ARQUITECTURA.md`. Flujo y roles: `docs/DOMINIO.md`. Contexto del sector, para proponer mejoras: `docs/SECTOR.md`.

## Reglas

1. **El backend decide.** Qué puede hacer cada rol con un expediente, y desde qué estado, vive solo en `backend/src/workflow.js`. La web pinta las `acciones` y el `editable` que recibe; no repitas esas reglas en React. Las rutas enteras se cierran con `conRol`, y el menú de `frontend/src/components/Layout.tsx` solo oculta enlaces.
2. **Todo cambio de estado** pasa por `POST /api/v1/expedientes/:id/acciones/:accion` y queda en `movimientos`.
3. **Consultas SQL siempre con parámetros.** Nunca concatenes valores del usuario.
4. **Un expediente que el usuario no puede ver responde 404**, no 403.
5. **Cada comportamiento nuevo lleva su test**, incluido el caso en que otro rol lo intenta.
6. **La página nunca toca el token de sesión.** Ni `localStorage` ni cabeceras propias: va en la cookie que pone el servidor.
7. **Las respuestas llevan solo los datos personales que se usan.** Un campo nuevo no va a la lista si no se ve en ella.
8. **Nada de datos reales ni secretos.** Usa `example.com` y nombres claramente inventados.
9. **Cambios pequeños.** Una idea por pull request; sin dependencias nuevas si no hacen falta.
10. Si mueves o renombras ficheros, actualiza este mapa. `npm run check:docs` avisa de las rutas rotas en esta guía, el `README.md` y `docs/`.

## Recetas

**Añadir un paso al flujo:** acción en `backend/src/workflow.js` → estado, y columna si la acción pide un dato, en `backend/src/schema.sql` → visibilidad en `filtroVisibilidad` → tipo en `frontend/src/types.ts` → etiqueta en `frontend/src/lib/estados.ts` → tests. El botón aparece solo.

**Añadir un campo:** columna en `backend/src/schema.sql` → reglas en `CAMPOS` de `backend/src/validacion.js` → `frontend/src/types.ts` → `CAMPOS` en `frontend/src/pages/FormularioExpediente.tsx` → ficha en `frontend/src/pages/Expediente.tsx`.

Si cambias el esquema, para `npm run dev`, borra `backend/data/` y repite `npm run seed`: no hay migraciones.

## Antes de dar el trabajo por terminado

1. `npm run check` pasa.
2. Si cambia una pantalla, la has abierto en el navegador con el rol afectado.
3. Existe tu bitácora en `bitacora/`, a partir de `bitacora/PLANTILLA.md`, y cuenta lo que pasó de verdad, incluidos los errores.
4. La bitácora recoge los agentes y skills añadidos para este trabajo, con su origen. Los de `.claude/` que trae el repositorio son solo ejemplos.
