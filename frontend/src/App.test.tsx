import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";

const USUARIO = { id: "v1", nombre: "Comercial Demo", email: "comercial@example.com", rol: "vendedor" };

/** Servidor simulado: `rutas` da [código, cuerpo] por método y ruta. */
const servidor = (rutas: Record<string, () => [number, unknown]>) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, { method }: RequestInit) => {
      const [status, body] = rutas[`${method} ${url}`]();
      return { ok: status < 400, status, json: async () => body };
    })
  );

/** Cada test carga la aplicación de cero: la caché de datos vive en el módulo. */
const abrir = async (ruta: string) => {
  vi.resetModules();
  window.history.pushState({}, "", ruta);
  const { default: App } = await import("./App");
  render(<App />);
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("sin sesión pide entrar, y al entrar muestra el inicio", async () => {
  let dentro = false;
  servidor({
    "GET /api/v1/sesion": () => (dentro ? [200, USUARIO] : [401, { error: "Inicia sesión" }]),
    "POST /api/v1/sesion": () => {
      dentro = true;
      return [201, USUARIO];
    },
    "GET /api/v1/expedientes": () => [200, []],
  });
  await abrir("/");
  await userEvent.type(await screen.findByLabelText("Email"), USUARIO.email);
  await userEvent.type(screen.getByLabelText("Contraseña"), "demo1234");
  await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

  expect(await screen.findByRole("heading", { name: "Inicio" })).toBeTruthy();
  expect(localStorage.length).toBe(0);
});

test("si la sesión caduca vuelve a la pantalla de entrada", async () => {
  servidor({
    "GET /api/v1/sesion": () => [200, USUARIO],
    "GET /api/v1/expedientes": () => [401, { error: "Inicia sesión" }],
  });
  await abrir("/expedientes");
  expect(await screen.findByRole("button", { name: "Entrar" })).toBeTruthy();
});

test("cerrar sesión vuelve a la pantalla de entrada", async () => {
  servidor({
    "GET /api/v1/sesion": () => [200, USUARIO],
    "GET /api/v1/expedientes": () => [200, []],
    "DELETE /api/v1/sesion": () => [204, undefined],
  });
  await abrir("/");
  await userEvent.click(await screen.findByRole("button", { name: "Cerrar sesión" }));
  expect(await screen.findByRole("button", { name: "Entrar" })).toBeTruthy();
});

test("si otra persona entra desde otra pestaña, no queda nada de la anterior", async () => {
  const expediente = { id: "x1", numero: "SO-2026-0001", estado: "borrador", nombre_cliente: "Cliente Privado",
    marca: "Marca", modelo: "Modelo", precio: 1, acciones: [] };
  let otra = false;
  servidor({
    "GET /api/v1/sesion": () => [200, otra ? { ...USUARIO, id: "v2", nombre: "Otra Persona" } : USUARIO],
    "GET /api/v1/expedientes": () => [200, otra ? [] : [expediente]],
  });
  await abrir("/expedientes");
  await screen.findByText("Cliente Privado");

  otra = true;
  fireEvent(window, new Event("visibilitychange"));
  await screen.findByText("Otra Persona");
  await waitFor(() => expect(screen.queryByText("Cliente Privado")).toBeNull());
});
