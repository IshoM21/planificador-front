import axios, { AxiosError } from "axios";

type ApiErr = {
  message?: string;     // tu backend usa message/detail
  detail?: string;
  errors?: Record<string, string>; // si algún día mandas validaciones por campo
};

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const ax = err as AxiosError<ApiErr>;

    // Red / CORS / sin respuesta
    if (!ax.response) return "No se pudo conectar con el servidor. Revisa tu internet o el backend.";

    const status = ax.response.status;
    const data = ax.response.data;

    // Mensajes del backend
    const msg = data?.message || data?.detail;
    if (msg) return msg;

    // Fallback por status
    if (status === 400) return "Solicitud inválida. Revisa los datos.";
    if (status === 401) return "Tu sesión expiró. Vuelve a iniciar sesión.";
    if (status === 403) return "No tienes permisos para esta acción.";
    if (status === 404) return "No se encontró el recurso.";
    if (status >= 500) return "Error interno del servidor. Intenta más tarde.";

    return `Error ${status}`;
  }

  if (err instanceof Error) return err.message;
  return "Ocurrió un error inesperado.";
}
