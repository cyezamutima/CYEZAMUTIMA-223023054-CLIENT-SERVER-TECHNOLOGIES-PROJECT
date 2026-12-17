import type { ApiEnvelope, FieldError } from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api/v1';
const TOKEN_KEY = 'mavuno.token';

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly errors?: FieldError[],
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);

export const setToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);

export const clearToken = (): void => localStorage.removeItem(TOKEN_KEY);

const buildHeaders = (options: RequestInit): Headers => {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return headers;
};

type ApiPayload = ApiEnvelope<unknown> & {
  message?: string;
  errors?: FieldError[];
};

const handleFailure = async (response: Response, payload: ApiPayload | null): Promise<never> => {
  if (response.status === 401 && !response.url.includes('/auth/login')) {
    clearToken();
    window.dispatchEvent(new Event('mavuno:unauthorized'));
  }
  throw new ApiRequestError(
    payload?.message ?? 'Something went wrong. Please try again.',
    response.status,
    payload && Array.isArray(payload.errors) ? payload.errors : undefined,
  );
};

const parsePayload = async (response: Response): Promise<ApiPayload | null> => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as ApiPayload;
  } catch {
    return null;
  }
};

export const apiRequest = async <T>(path: string, options: RequestInit = {}): Promise<ApiEnvelope<T>> => {
  const response = await fetch(`${API_URL}${path}`, { ...options, headers: buildHeaders(options) });
  const payload = await parsePayload(response);
  if (!response.ok) return handleFailure(response, payload);
  if (!payload) throw new ApiRequestError('The server returned an empty response.', response.status);
  return payload as ApiEnvelope<T>;
};

export const apiGet = <T>(path: string): Promise<T> => apiRequest<T>(path).then((result) => result.data);

export const apiPost = <T>(path: string, body: unknown): Promise<T> =>
  apiRequest<T>(path, { method: 'POST', body: JSON.stringify(body) }).then((result) => result.data);

export const apiPut = <T>(path: string, body: unknown): Promise<T> =>
  apiRequest<T>(path, { method: 'PUT', body: JSON.stringify(body) }).then((result) => result.data);

export const apiPatch = <T>(path: string, body?: unknown): Promise<T> =>
  apiRequest<T>(path, {
    method: 'PATCH',
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  }).then((result) => result.data);

/** Deletes intentionally send no body and accept HTTP 204. */
export const apiDelete = async (path: string): Promise<void> => {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'DELETE',
    headers: buildHeaders({}),
  });
  if (!response.ok) {
    const payload = await parsePayload(response);
    return handleFailure(response, payload);
  }
};
