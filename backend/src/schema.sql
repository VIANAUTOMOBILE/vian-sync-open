CREATE TABLE IF NOT EXISTS usuarios (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  clave_hash TEXT NOT NULL,
  nombre TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('admin', 'vendedor', 'responsable', 'facturacion', 'gestoria')),
  responsable_id TEXT REFERENCES usuarios(id),
  CHECK (rol != 'vendedor' OR responsable_id IS NOT NULL)
);

-- Solo se guarda la huella del token: con una copia de la base de datos no se puede entrar.
CREATE TABLE IF NOT EXISTS sesiones (
  token_hash TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  caduca_ms INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS expedientes (
  id TEXT PRIMARY KEY,
  numero TEXT UNIQUE NOT NULL,
  estado TEXT NOT NULL DEFAULT 'borrador'
    CHECK (estado IN ('borrador', 'en_revision', 'por_corregir', 'en_facturacion', 'en_matriculacion', 'completado')),
  nombre_cliente TEXT NOT NULL,
  documento_cliente TEXT NOT NULL,
  telefono_cliente TEXT,
  email_cliente TEXT,
  marca TEXT NOT NULL,
  modelo TEXT NOT NULL,
  bastidor TEXT,
  precio REAL NOT NULL CHECK (precio > 0),
  numero_factura TEXT,
  matricula TEXT,
  motivo_devolucion TEXT,
  vendedor_id TEXT NOT NULL REFERENCES usuarios(id),
  responsable_id TEXT NOT NULL REFERENCES usuarios(id),
  creado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  actualizado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS movimientos (
  id INTEGER PRIMARY KEY,
  expediente_id TEXT NOT NULL REFERENCES expedientes(id) ON DELETE CASCADE,
  descripcion TEXT NOT NULL,
  autor TEXT NOT NULL,
  rol TEXT NOT NULL,
  estado_anterior TEXT,
  estado_nuevo TEXT,
  fecha TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS expedientes_por_estado ON expedientes(estado);
CREATE INDEX IF NOT EXISTS expedientes_por_vendedor ON expedientes(vendedor_id);
CREATE INDEX IF NOT EXISTS movimientos_por_expediente ON movimientos(expediente_id);
