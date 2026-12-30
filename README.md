# SYNC Open

Aplicación sencilla para llevar el expediente de venta de un vehículo desde el comercial hasta la matriculación. Es también un reto abierto: **mejórala dirigiendo agentes de IA**.

En VIAN Automobile buscamos gente para I+D. Nos interesa menos el código que escribes a mano que cómo diriges agentes: cómo planteas el problema, qué contexto les das, cómo repartes el trabajo y cómo compruebas el resultado. Las propuestas que más nos gusten pueden acabar en una entrevista.

## Participa

1. Pulsa **Use this template → Create a new repository** y elige **Private**. Tendrás tu propia copia.
2. Ábrela con tu agente (Claude Code, Codex, Cursor, Copilot u otro) y elige tú qué mejorar. No hay lista de tareas: detectar qué merece la pena es parte del reto. Valoramos ideas de **diseño web, lógica de negocio y backend**.
3. Trabaja con agentes y cuenta el proceso en una bitácora.
4. Para entregar, invita a `VIANAUTOMOBILE` a tu copia: **Settings → Collaborators → Add people**.

La entrega es privada: solo la vemos tú y nosotros. No hagas un fork, porque sería público.

Qué valoramos y cómo es la bitácora: [docs/RETO.md](docs/RETO.md). Si no conoces el sector, empieza por [docs/SECTOR.md](docs/SECTOR.md).

El repositorio trae un agente y una skill solo como ejemplo. Nos interesa saber cuáles añades tú: [cuéntalo en la bitácora](docs/RETO.md#agentes-y-skills).

## Arranque

Necesitas Node 22.22.2, 24.15 o 26 (o una versión posterior de cada una).

```bash
npm install
npm run seed   # crea datos de demostración inventados
npm run dev    # web en http://localhost:8080, API en http://localhost:3000
```

Todos los usuarios usan la contraseña `demo1234`:

| Usuario | Rol | Qué hace |
|---|---|---|
| `comercial@example.com` | Comercial | Crea expedientes y los envía |
| `jefe@example.com` | Jefatura de ventas | Aprueba o devuelve |
| `administracion@example.com` | Administración | Registra la factura |
| `gestoria@example.com` | Gestoría | Matricula |
| `admin@example.com` | Administrador | Ve todo y puede hacer cualquier paso |

## Para agentes

Empieza por [AGENTS.md](AGENTS.md). Una sola orden lo comprueba todo: `npm run check`.

## Aviso

Es una demostración hecha para este reto, con un flujo simplificado y datos inventados. No es la aplicación que usa VIAN Automobile. No subas datos personales reales. Más en [SECURITY.md](SECURITY.md).

Licencia [MIT](LICENSE).
