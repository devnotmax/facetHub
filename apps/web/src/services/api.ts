export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly fieldErrors?: Record<string, string>;

  constructor(
    code: string,
    message: string,
    status: number,
    fieldErrors?: Record<string, string>
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const API_BASE = '/api';

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });

  if (!response.ok) {
    let code = 'HTTP_ERROR';
    let message = `Error ${response.status} al comunicarse con el servidor.`;
    let fieldErrors: Record<string, string> | undefined;

    try {
      const payload = (await response.json()) as {
        error?: { code?: string; message?: string; fieldErrors?: Record<string, string> };
      };
      if (payload?.error?.message) {
        code = payload.error.code ?? code;
        message = payload.error.message;
        fieldErrors = payload.error.fieldErrors;
      }
    } catch {
      // Respuesta no JSON
    }

    throw new ApiError(code, message, response.status, fieldErrors);
  }

  return (await response.json()) as T;
}
