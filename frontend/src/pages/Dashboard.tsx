import { useExpedientes } from "@/api/hooks";
import { TablaExpedientes } from "@/components/TablaExpedientes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ESTADOS } from "@/lib/estados";
import type { Estado } from "@/types";

export default function Dashboard() {
  const { data: expedientes, error } = useExpedientes();
  if (error) return <p role="alert" className="text-destructive">{error.message}</p>;
  if (!expedientes) return <p className="text-muted-foreground">Cargando…</p>;

  const pendientes = expedientes.filter((e) => e.acciones.length > 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Inicio</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {(Object.keys(ESTADOS) as Estado[]).map((estado) => (
          <Card key={estado}>
            <CardHeader className="p-4 pb-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">{ESTADOS[estado].label}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-2xl font-semibold">
              {expedientes.filter((e) => e.estado === estado).length}
            </CardContent>
          </Card>
        ))}
      </div>
      <section>
        <h2 className="mb-2 text-lg font-semibold">Pendiente de ti ({pendientes.length})</h2>
        <TablaExpedientes expedientes={pendientes} />
      </section>
    </div>
  );
}
