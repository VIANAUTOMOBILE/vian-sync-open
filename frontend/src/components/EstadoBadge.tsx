import { Badge } from "@/components/ui/badge";
import { ESTADOS } from "@/lib/estados";
import type { Estado } from "@/types";

export const EstadoBadge = ({ estado }: { estado: Estado }) => (
  <Badge variant="outline" className={`whitespace-nowrap border-transparent ${ESTADOS[estado].className}`}>
    {ESTADOS[estado].label}
  </Badge>
);
