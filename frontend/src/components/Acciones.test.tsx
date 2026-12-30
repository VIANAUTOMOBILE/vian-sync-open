import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { Acciones } from "./Acciones";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const pintar = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Acciones
          expedienteId="x1"
          acciones={[
            { id: "aprobar", label: "Aprobar" },
            { id: "devolver", label: "Devolver", campo: { nombre: "motivo_devolucion", etiqueta: "Motivo" } },
          ]}
        />
      </MemoryRouter>
    </QueryClientProvider>
  );

const servidor = (ok: boolean, body: object) => {
  const fetchMock = vi.fn().mockResolvedValue({ ok, status: ok ? 200 : 409, json: async () => body });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

test("envía la acción con su campo", async () => {
  const fetchMock = servidor(true, {});
  pintar();
  await userEvent.type(screen.getByLabelText("Motivo"), "Falta un dato");
  await userEvent.click(screen.getByRole("button", { name: "Devolver" }));

  const [url, opciones] = fetchMock.mock.calls[0];
  expect(url).toBe("/api/v1/expedientes/x1/acciones/devolver");
  expect(JSON.parse(opciones.body)).toEqual({ motivo_devolucion: "Falta un dato" });
});

test("muestra el error del servidor", async () => {
  servidor(false, { error: "Esa acción no está disponible ahora" });
  pintar();
  await userEvent.click(screen.getByRole("button", { name: "Aprobar" }));
  expect((await screen.findByRole("alert")).textContent).toBe("Esa acción no está disponible ahora");
});
