# Dominio

Un **expediente** es la carpeta de una venta: cliente, vehículo y los pasos hasta que el coche queda matriculado. Es un flujo simplificado para este reto.

```mermaid
stateDiagram-v2
    [*] --> borrador
    borrador --> en_revision: enviar (comercial)
    en_revision --> en_facturacion: aprobar (jefatura)
    en_revision --> por_corregir: devolver (jefatura)
    por_corregir --> en_revision: enviar (comercial)
    en_facturacion --> en_matriculacion: facturar (administración)
    en_matriculacion --> completado: matricular (gestoría)
    completado --> [*]
```

| Rol en el código | En pantalla | Ve | Hace |
|---|---|---|---|
| `vendedor` | Comercial | Los suyos | Crea, edita y envía |
| `responsable` | Jefatura de ventas | Los de su equipo, salvo borradores | Aprueba, o devuelve con motivo |
| `facturacion` | Administración | Desde `en_facturacion` | Registra el número de factura |
| `gestoria` | Gestoría | Desde `en_matriculacion` | Anota la matrícula |
| `admin` | Administrador | Todos | Cualquier paso, salvo crear |

**Bastidor**: identificador del vehículo, 17 letras y números, sin I, O ni Q. **Matrícula**: cuatro números y tres letras, sin vocales, Ñ ni Q.

Para entender el negocio más allá de esta aplicación: `docs/SECTOR.md`.
