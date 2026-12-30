/** Campos que rellena quien vende. */
const CAMPOS = {
  nombre_cliente: { etiqueta: 'Nombre del cliente', obligatorio: true, max: 120 },
  documento_cliente: { etiqueta: 'DNI/NIF', obligatorio: true, max: 20 },
  telefono_cliente: { etiqueta: 'Teléfono', patron: /^\+?[\d ]{6,20}$/ },
  email_cliente: { etiqueta: 'Email', max: 120, patron: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  marca: { etiqueta: 'Marca', obligatorio: true, max: 60 },
  modelo: { etiqueta: 'Modelo', obligatorio: true, max: 60 },
  bastidor: {
    etiqueta: 'Bastidor',
    codigo: true,
    patron: /^[A-HJ-NPR-Z0-9]{17}$/,
    ayuda: 'Son 17 letras y números, sin I, O ni Q.',
  },
  precio: {
    etiqueta: 'Precio',
    obligatorio: true,
    patron: /^\d{1,7}(\.\d{1,2})?$/,
    ayuda: 'Debe ser mayor que cero, con dos decimales como mucho.',
  },
};

/** Limpia y valida un valor suelto. Devuelve { valor } (null si está vacío) o { error }. */
function validarCampo({ etiqueta, obligatorio, max = 60, codigo, patron, ayuda = '' }, entrada) {
  const noValido = { error: `${etiqueta}: revisa el formato. ${ayuda}`.trim() };
  if (entrada != null && typeof entrada !== 'string' && typeof entrada !== 'number') return noValido;

  let valor = String(entrada ?? '').trim();
  if (codigo) valor = valor.toUpperCase().replace(/\s+/g, '');
  if (!valor) return obligatorio ? { error: `${etiqueta}: dato obligatorio.` } : { valor: null };
  if (valor.length > max) return { error: `${etiqueta}: ${max} caracteres como máximo.` };
  if (patron && !patron.test(valor)) return noValido;
  return { valor };
}

/** Limpia y valida el formulario. Devuelve { datos } o { error }. */
function validarExpediente(body) {
  const datos = {};
  for (const [nombre, reglas] of Object.entries(CAMPOS)) {
    const { valor, error } = validarCampo(reglas, body[nombre]);
    if (error) return { error };
    datos[nombre] = valor;
  }
  datos.precio = Number(datos.precio);
  if (datos.precio <= 0) return { error: `Precio: revisa el formato. ${CAMPOS.precio.ayuda}` };
  return { datos };
}

module.exports = { CAMPOS: Object.keys(CAMPOS), validarCampo, validarExpediente };
