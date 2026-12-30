export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const sinSesion = (error: unknown) => error instanceof ApiError && error.status === 401;

/**
 * Única puerta de salida hacia el backend. La sesión viaja en una cookie HttpOnly
 * que pone el servidor: aquí no se lee ni se guarda ningún token.
 */
export async function api<T>(ruta: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/v1${ruta}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("No se ha podido conectar con el servidor", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || "No se ha podido conectar con el servidor", res.status);
  return data as T;
}
