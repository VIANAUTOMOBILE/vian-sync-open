import { Link } from "react-router-dom";
import { EstadoBadge } from "@/components/EstadoBadge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { euros } from "@/lib/estados";
import type { ExpedienteResumen } from "@/types";

export function TablaExpedientes({ expedientes }: { expedientes: ExpedienteResumen[] }) {
  if (!expedientes.length) return <p className="py-6 text-muted-foreground">No hay expedientes.</p>;
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Número</TableHead>
          <TableHead>Cliente</TableHead>
          <TableHead>Vehículo</TableHead>
          <TableHead className="text-right">Precio</TableHead>
          <TableHead>Estado</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expedientes.map((e) => (
          <TableRow key={e.id}>
            <TableCell className="whitespace-nowrap">
              <Link className="font-medium text-primary hover:underline" to={`/expedientes/${e.id}`}>{e.numero}</Link>
            </TableCell>
            <TableCell>{e.nombre_cliente}</TableCell>
            <TableCell>{e.marca} {e.modelo}</TableCell>
            <TableCell className="whitespace-nowrap text-right">{euros(e.precio)}</TableCell>
            <TableCell><EstadoBadge estado={e.estado} /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
