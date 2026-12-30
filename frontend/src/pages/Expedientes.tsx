import { useState } from "react";
import { useExpedientes } from "@/api/hooks";
import { TablaExpedientes } from "@/components/TablaExpedientes";
import { Input } from "@/components/ui/input";
import { ESTADOS } from "@/lib/estados";
import type { Estado } from "@/types";

export default function Expedientes() {
  const { data: expedientes, error } = useExpedientes();
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState("");

  const visibles = expedientes?.filter(
    (e) =>
      (!estado || e.estado === estado) &&
      `${e.numero} ${e.nombre_cliente} ${e.marca} ${e.modelo}`.toLowerCase().includes(texto.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Expedientes</h1>
      <div className="flex flex-wrap gap-3">
        <Input
          className="max-w-xs"
          placeholder="Número, cliente o vehículo"
          aria-label="Buscar"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <select
          aria-label="Estado"
          className="h-10 rounded-md border bg-background px-3 text-sm"
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
        >
          <option value="">Todos los estados</option>
          {(Object.keys(ESTADOS) as Estado[]).map((id) => (
            <option key={id} value={id}>{ESTADOS[id].label}</option>
          ))}
        </select>
      </div>
      {error && <p role="alert" className="text-destructive">{error.message}</p>}
      {visibles && !error && <TablaExpedientes expedientes={visibles} />}
      {!visibles && !error && <p className="text-muted-foreground">Cargando…</p>}
    </div>
  );
}
