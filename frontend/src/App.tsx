import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ApiError, sinSesion } from "@/api/client";
import { Layout } from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Expediente from "@/pages/Expediente";
import Expedientes from "@/pages/Expedientes";
import FormularioExpediente from "@/pages/FormularioExpediente";
import Login from "@/pages/Login";
import Usuarios from "@/pages/Usuarios";

/** Si la sesión caduca a mitad de trabajo, Layout lleva a la pantalla de entrada. */
const alFallar = (error: Error) => {
  if (sinSesion(error)) queryClient.setQueryData(["sesion"], null);
};

const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: alFallar }),
  mutationCache: new MutationCache({ onError: alFallar }),
  defaultOptions: {
    // Un 403 o un 404 no se arreglan repitiendo la petición.
    queries: {
      retry: (veces, error) => veces < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/expedientes" element={<Expedientes />} />
            <Route path="/expedientes/nuevo" element={<FormularioExpediente key="nuevo" />} />
            <Route path="/expedientes/:id" element={<Expediente />} />
            <Route path="/expedientes/:id/editar" element={<FormularioExpediente />} />
            <Route path="/usuarios" element={<Usuarios />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
