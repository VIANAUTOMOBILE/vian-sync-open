import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useExpediente, useGuardarExpediente } from "@/api/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Expediente } from "@/types";

type Campo = Exclude<keyof Expediente, "acciones" | "editable">;

/** Las reglas de validación viven en backend/src/validacion.js. */
const CAMPOS: { name: Campo; label: string; type?: string; required?: boolean }[] = [
  { name: "nombre_cliente", label: "Nombre del cliente", required: true },
  { name: "documento_cliente", label: "DNI/NIF", required: true },
  { name: "telefono_cliente", label: "Teléfono", type: "tel" },
  { name: "email_cliente", label: "Email", type: "email" },
  { name: "marca", label: "Marca", required: true },
  { name: "modelo", label: "Modelo", required: true },
  { name: "bastidor", label: "Bastidor (17 caracteres)" },
  { name: "precio", label: "Precio (€)", type: "number", required: true },
];

export default function FormularioExpediente() {
  const { id } = useParams();
  const { data: expediente, error: errorCarga, isFetchedAfterMount } = useExpediente(id);
  const guardar = useGuardarExpediente(id);
  const navigate = useNavigate();

  if (errorCarga && !expediente) return <p role="alert" className="text-destructive">{errorCarga.message}</p>;
  // Se espera a los datos recién pedidos; después, una recarga no pisa lo que se esté escribiendo.
  if (id && !(expediente && isFetchedAfterMount)) return <p className="text-muted-foreground">Cargando…</p>;
  if (expediente && !expediente.editable) {
    return <p role="alert" className="text-destructive">Este expediente ya no se puede editar.</p>;
  }

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    guardar.mutate(datos, { onSuccess: (guardado) => navigate(`/expedientes/${guardado.id}`) });
  };

  return (
    <form key={expediente?.id} onSubmit={enviar} className="space-y-6">
      <h1 className="text-2xl font-semibold">{expediente ? `Editar ${expediente.numero}` : "Nuevo expediente"}</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {CAMPOS.map(({ name, label, type = "text", required }) => (
          <div key={name} className="space-y-1">
            <Label htmlFor={name}>{label}{required && " *"}</Label>
            <Input
              id={name}
              name={name}
              type={type}
              required={required}
              step={type === "number" ? "0.01" : undefined}
              min={type === "number" ? "0.01" : undefined}
              defaultValue={expediente?.[name] ?? ""}
            />
          </div>
        ))}
      </div>
      {guardar.error && <p role="alert" className="text-sm text-destructive">{guardar.error.message}</p>}
      <Button type="submit" disabled={guardar.isPending}>Guardar</Button>
    </form>
  );
}
