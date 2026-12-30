export type Rol = "admin" | "vendedor" | "responsable" | "facturacion" | "gestoria";

export type Estado =
  | "borrador"
  | "en_revision"
  | "por_corregir"
  | "en_facturacion"
  | "en_matriculacion"
  | "completado";

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
}

export interface UsuarioListado extends Usuario {
  responsable: string | null;
}

/** Acción que el backend ofrece al usuario actual (backend/src/workflow.js). */
export interface Accion {
  id: string;
  label: string;
  campo?: { nombre: string; etiqueta: string; ayuda?: string };
}

/** Lo que llega en la lista: sin documento ni datos de contacto. */
export interface ExpedienteResumen {
  id: string;
  numero: string;
  estado: Estado;
  nombre_cliente: string;
  marca: string;
  modelo: string;
  precio: number;
  acciones: Accion[];
}

export interface Expediente extends ExpedienteResumen {
  documento_cliente: string;
  telefono_cliente: string | null;
  email_cliente: string | null;
  bastidor: string | null;
  numero_factura: string | null;
  matricula: string | null;
  motivo_devolucion: string | null;
  vendedor: string;
  creado_en: string;
  actualizado_en: string;
  editable: boolean;
}

export interface Movimiento {
  id: number;
  descripcion: string;
  autor: string;
  rol: Rol;
  fecha: string;
}

export interface ExpedienteDetalle extends Expediente {
  movimientos: Movimiento[];
}
