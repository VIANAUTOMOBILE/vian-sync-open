/**
 * Flujo de un expediente. ÚNICA fuente de verdad: quién puede hacer qué con él,
 * desde qué estado y con qué dato obligatorio. Para añadir un paso, añade una entrada
 * aquí, el estado en schema.sql y su etiqueta en frontend/src/lib/estados.ts.
 */
const ACCIONES = {
  enviar: {
    label: 'Enviar a revisión',
    desde: ['borrador', 'por_corregir'],
    hasta: 'en_revision',
    rol: 'vendedor',
  },
  aprobar: {
    label: 'Aprobar',
    desde: ['en_revision'],
    hasta: 'en_facturacion',
    rol: 'responsable',
  },
  devolver: {
    label: 'Devolver',
    desde: ['en_revision'],
    hasta: 'por_corregir',
    rol: 'responsable',
    campo: { nombre: 'motivo_devolucion', etiqueta: 'Motivo de la devolución', max: 500 },
  },
  facturar: {
    label: 'Registrar factura',
    desde: ['en_facturacion'],
    hasta: 'en_matriculacion',
    rol: 'facturacion',
    campo: { nombre: 'numero_factura', etiqueta: 'Número de factura', max: 40 },
  },
  matricular: {
    label: 'Matricular',
    desde: ['en_matriculacion'],
    hasta: 'completado',
    rol: 'gestoria',
    campo: {
      nombre: 'matricula',
      etiqueta: 'Matrícula',
      codigo: true,
      patron: /^\d{4}[BCDFGHJKLMNPRSTVWXYZ]{3}$/,
      ayuda: 'Cuatro números y tres letras, sin vocales, Ñ ni Q.',
    },
  },
};

const ESTADOS_EDITABLES = ['borrador', 'por_corregir'];

const puede = (usuario, rol) => usuario.rol === rol || usuario.rol === 'admin';

/** Acciones que este usuario puede ejecutar ahora sobre este expediente. */
function accionesDisponibles(expediente, usuario) {
  return Object.entries(ACCIONES)
    .filter(([, a]) => a.desde.includes(expediente.estado) && puede(usuario, a.rol))
    .map(([id, { label, campo }]) => ({
      id,
      label,
      campo: campo && { nombre: campo.nombre, etiqueta: campo.etiqueta, ayuda: campo.ayuda },
    }));
}

function esEditable(expediente, usuario) {
  return ESTADOS_EDITABLES.includes(expediente.estado) && puede(usuario, 'vendedor');
}

/** Condición SQL con los expedientes que ve cada rol. */
function filtroVisibilidad(usuario) {
  switch (usuario.rol) {
    case 'admin':
      return { where: '1 = 1', params: [] };
    case 'vendedor':
      return { where: 'e.vendedor_id = ?', params: [usuario.id] };
    case 'responsable':
      return { where: "e.responsable_id = ? AND e.estado != 'borrador'", params: [usuario.id] };
    case 'facturacion':
      return { where: "e.estado IN ('en_facturacion', 'en_matriculacion', 'completado')", params: [] };
    case 'gestoria':
      return { where: "e.estado IN ('en_matriculacion', 'completado')", params: [] };
    default:
      return { where: '1 = 0', params: [] };
  }
}

module.exports = { ACCIONES, accionesDisponibles, esEditable, filtroVisibilidad };
