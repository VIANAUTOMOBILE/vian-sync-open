import { Link, useParams } from "react-router-dom";
import { useExpediente } from "@/api/hooks";
import { Acciones } from "@/components/Acciones";
import { EstadoBadge } from "@/components/EstadoBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { euros, fecha, ROLES } from "@/lib/estados";

const Dato = ({ label, value }: { label: string; value: string | null }) => (
  <div>
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd className="break-words">{value || "—"}</dd>
  </div>
);

export default function Expediente() {
  const { id } = useParams();
  const { data: e, error } = useExpediente(id);
  if (error) return <p role="alert" className="text-destructive">{error.message}</p>;
  if (!e) return <p className="text-muted-foreground">Cargando…</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{e.numero}</h1>
        <EstadoBadge estado={e.estado} />
        {e.editable && (
          <Button asChild variant="outline" size="sm" className="ml-auto">
            <Link to={`/expedientes/${e.id}/editar`}>Editar</Link>
          </Button>
        )}
      </div>

      {e.estado === "por_corregir" && (
        <p className="rounded-md bg-red-100 p-3 text-red-800">Motivo de la devolución: {e.motivo_devolucion}</p>
      )}

      {e.acciones.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-lg">Siguiente paso</CardTitle></CardHeader>
          <CardContent><Acciones expedienteId={e.id} acciones={e.acciones} /></CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-lg">Datos</CardTitle></CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            <Dato label="Cliente" value={e.nombre_cliente} />
            <Dato label="DNI/NIF" value={e.documento_cliente} />
            <Dato label="Teléfono" value={e.telefono_cliente} />
            <Dato label="Email" value={e.email_cliente} />
            <Dato label="Vehículo" value={`${e.marca} ${e.modelo}`} />
            <Dato label="Bastidor" value={e.bastidor} />
            <Dato label="Precio" value={euros(e.precio)} />
            <Dato label="Factura" value={e.numero_factura} />
            <Dato label="Matrícula" value={e.matricula} />
            <Dato label="Comercial" value={e.vendedor} />
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Historial</CardTitle></CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {e.movimientos.map((m) => (
              <li key={m.id}>
                <span className="font-medium">{m.descripcion}</span>{" "}
                <span className="text-muted-foreground">
                  · {m.autor} ({ROLES[m.rol]}) · {fecha(m.fecha)}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
