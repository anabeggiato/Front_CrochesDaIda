import { store } from '@/app/store/store';
import { expireSession } from '@/features/auth/model/authSlice';
import { getSession, removeSession } from '@/features/auth/lib/sessionStorage';
import { apiBaseUrl } from '@/api/runtimeConfig';

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  authenticated = true,
): Promise<T> {
  if (!import.meta.env.DEV && !apiBaseUrl) {
    throw new HttpError(
      0,
      'A URL da API não está configurada. Defina VITE_API_BASE_URL no ambiente de produção e gere um novo deploy.',
    );
  }

  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  headers.set('Accept', 'application/json');

  const authState = store.getState().auth;
  const session = authenticated && authState.isAuthenticated ? getSession() : null;
  if (authenticated && authState.isAuthenticated && !session) {
    removeSession();
    store.dispatch(expireSession());
    throw new HttpError(401, 'Sessão expirada. Entre novamente.');
  }
  if (session) headers.set('Authorization', `${session.tokenType} ${session.accessToken}`);

  let response: Response;
  try {
    response = await fetch(new URL(path, apiBaseUrl || window.location.origin), {
      ...init,
      headers,
    });
  } catch {
    throw new HttpError(0, 'Não foi possível conectar à API.');
  }

  if (authenticated && response.status === 401 && session) {
    removeSession();
    store.dispatch(expireSession());
  }
  if (!response.ok) {
    let code: string | undefined;
    let message =
      response.status >= 500
        ? 'Ocorreu um erro interno. Tente novamente.'
        : `A API respondeu com status ${response.status}.`;
    if (response.status < 500) {
      try {
        const payload: unknown = await response.json();
        if (typeof payload === 'string') message = payload;
        else if (
          payload &&
          typeof payload === 'object' &&
          'message' in payload
        ) {
          if (typeof payload.message === 'string') message = payload.message;
          if ('code' in payload && typeof payload.code === 'string') code = payload.code;
        }
        else if (
          payload &&
          typeof payload === 'object' &&
          'title' in payload &&
          typeof payload.title === 'string'
        ) {
          message = payload.title;
          if ('code' in payload && typeof payload.code === 'string') code = payload.code;
        }
      } catch {
        // Preserve the status-based message when the response has no JSON body.
      }
    }
    throw new HttpError(response.status, message, code);
  }
  if (response.status === 204) return undefined as T;
  try {
    return (await response.json()) as T;
  } catch {
    throw new HttpError(
      response.status,
      'A resposta da API não contém JSON válido. Confira se VITE_API_BASE_URL aponta para o backend.',
    );
  }
}
