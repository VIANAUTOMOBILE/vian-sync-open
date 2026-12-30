import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAccion } from "@/api/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Accion } from "@/types";

/**
 * Pinta los pasos que el backend ofrece al usuario. No decide permisos ni
 * estados: una acción nueva en backend/src/workflow.js aparece aquí sola.
 */
export function Acciones({ expedienteId, acciones }: { expedienteId: string; acciones: Accion[] }) {
  const [valores, setValores] = useState<Record<string, string>>({});
  const { mutate, isPending, error } = useAccion(expedienteId);
  const navigate = useNavigate();

  const ejecutar = (e: FormEvent, accion: Accion) => {
    e.preventDefault();
    const datos = accion.campo ? { [accion.campo.nombre]: valores[accion.campo.nombre] ?? "" } : {};
    mutate({ accion: accion.id, datos }, { onSuccess: () => navigate("/expedientes") });
  };

  return (
    <div className="space-y-4">
      {acciones.map((accion) => (
        <form key={accion.id} onSubmit={(e) => ejecutar(e, accion)} className="flex flex-wrap items-end gap-3">
          {accion.campo && (
            <div className="grow space-y-1">
              <Label htmlFor={accion.id}>{accion.campo.etiqueta}</Label>
              <Input
                id={accion.id}
                required
                placeholder={accion.campo.ayuda}
                value={valores[accion.campo.nombre] ?? ""}
                onChange={(e) => setValores({ ...valores, [accion.campo!.nombre]: e.target.value })}
              />
            </div>
          )}
          <Button type="submit" disabled={isPending}>
            {accion.label}
          </Button>
        </form>
      ))}
      {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
    </div>
  );
}
