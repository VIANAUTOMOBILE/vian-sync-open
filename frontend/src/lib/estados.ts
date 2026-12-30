import type { Estado, Rol } from "@/types";

/** Etiqueta y color de cada estado, en el orden del flujo. */
export const ESTADOS: Record<Estado, { label: string; className: string }> = {
  borrador: { label: "Borrador", className: "bg-slate-100 text-slate-700" },
  en_revision: { label: "En revisión", className: "bg-amber-100 text-amber-800" },
  por_corregir: { label: "Por corregir", className: "bg-red-100 text-red-800" },
  en_facturacion: { label: "En facturación", className: "bg-blue-100 text-blue-800" },
  en_matriculacion: { label: "En matriculación", className: "bg-violet-100 text-violet-800" },
  completado: { label: "Completado", className: "bg-green-100 text-green-800" },
};

export const ROLES: Record<Rol, string> = {
  admin: "Administrador",
  vendedor: "Comercial",
  responsable: "Jefatura de ventas",
  facturacion: "Administración",
  gestoria: "Gestoría",
};

export const euros = (n: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);

export const fecha = (iso: string) =>
  new Date(iso).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" });
