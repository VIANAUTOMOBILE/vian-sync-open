import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { api, sinSesion } from "./client";
import type { ExpedienteDetalle, ExpedienteResumen, Usuario, UsuarioListado } from "@/types";

/** Guarda quién ha entrado. Si es otra persona, olvida antes todo lo que vio la anterior. */
function cambiarSesion(cache: QueryClient, usuario: Usuario | null) {
  if (cache.getQueryData<Usuario | null>(["sesion"])?.id !== usuario?.id) {
    cache.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== "sesion" });
  }
  cache.setQueryData(["sesion"], usuario);
}

/** Usuario actual, o null si no hay sesión. Se repasa al volver a la pestaña: puede haber cambiado en otra. */
export function useSesion() {
  const cache = useQueryClient();
  return useQuery({
    queryKey: ["sesion"],
    queryFn: async () => {
      const usuario = await api<Usuario>("/sesion").catch((error) => {
        if (sinSesion(error)) return null;
        throw error;
      });
      cambiarSesion(cache, usuario);
      return usuario;
    },
  });
}

export function useEntrar() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (datos: { email: string; clave: string }) => api<Usuario>("/sesion", "POST", datos),
    onSuccess: (usuario) => cambiarSesion(cache, usuario),
  });
}

export function useSalir() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: () => api("/sesion", "DELETE"),
    onSuccess: () => cambiarSesion(cache, null), // Layout lleva a la pantalla de entrada
  });
}

export const useExpedientes = () =>
  useQuery({ queryKey: ["expedientes"], queryFn: () => api<ExpedienteResumen[]>("/expedientes") });

export const useExpediente = (id?: string) =>
  useQuery({
    queryKey: ["expedientes", id],
    queryFn: () => api<ExpedienteDetalle>(`/expedientes/${id}`),
    enabled: !!id,
  });

export const useUsuarios = () =>
  useQuery({ queryKey: ["usuarios"], queryFn: () => api<UsuarioListado[]>("/usuarios") });

type Formulario = Record<string, string>;

/** Crea el expediente, o lo actualiza si recibe id. */
export function useGuardarExpediente(id?: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (datos: Formulario) =>
      api<{ id: string }>(id ? `/expedientes/${id}` : "/expedientes", id ? "PUT" : "POST", datos),
    onSuccess: () => cache.invalidateQueries({ queryKey: ["expedientes"] }),
  });
}

export function useAccion(id: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: ({ accion, datos }: { accion: string; datos: Formulario }) =>
      api(`/expedientes/${id}/acciones/${accion}`, "POST", datos),
    // Se olvidan en vez de recargarse: quien ejecuta la acción puede dejar de ver el expediente.
    onSuccess: () => cache.removeQueries({ queryKey: ["expedientes"] }),
    // Si falla, quizá otra persona se ha adelantado: se piden las acciones que quedan.
    onError: () => cache.invalidateQueries({ queryKey: ["expedientes"] }),
  });
}
