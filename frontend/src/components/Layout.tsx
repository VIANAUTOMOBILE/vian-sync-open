import { FileText, FilePlus, LayoutDashboard, LogOut, Users } from "lucide-react";
import { Navigate, NavLink, Outlet } from "react-router-dom";
import { useSalir, useSesion } from "@/api/hooks";
import { Button } from "@/components/ui/button";
import { ROLES } from "@/lib/estados";
import type { Rol } from "@/types";

const MENU: { to: string; label: string; icon: typeof FileText; roles?: Rol[] }[] = [
  { to: "/", label: "Inicio", icon: LayoutDashboard },
  { to: "/expedientes", label: "Expedientes", icon: FileText },
  { to: "/expedientes/nuevo", label: "Nuevo expediente", icon: FilePlus, roles: ["vendedor"] },
  { to: "/usuarios", label: "Usuarios", icon: Users, roles: ["admin"] },
];

/** Marco de las pantallas con sesión: menú según el rol y salida. */
export function Layout() {
  const { data: usuario, error } = useSesion();
  const salir = useSalir();

  if (error && !usuario) return <p role="alert" className="p-6 text-destructive">{error.message}</p>;
  if (usuario === undefined) return <p className="p-6 text-muted-foreground">Cargando…</p>;
  if (!usuario) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen md:flex">
      <aside className="flex flex-col gap-4 bg-sidebar p-4 text-sidebar-foreground md:min-h-screen md:w-60">
        <p className="text-lg font-semibold">SYNC Open</p>
        <nav className="flex flex-wrap gap-1 md:flex-col">
          {MENU.filter((m) => !m.roles || m.roles.includes(usuario.rol)).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent ${isActive ? "bg-sidebar-accent font-medium" : ""}`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center justify-between gap-2 md:mt-auto">
          <div className="text-sm">
            <p className="font-medium">{usuario.nombre}</p>
            <p>{ROLES[usuario.rol]}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Cerrar sesión"
            disabled={salir.isPending}
            onClick={() => salir.mutate()}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
        {salir.error && <p role="alert" className="text-sm">{salir.error.message}</p>}
      </aside>
      <main className="mx-auto w-full max-w-5xl p-4 md:p-8">
        <Outlet key={usuario.id} />
      </main>
    </div>
  );
}
