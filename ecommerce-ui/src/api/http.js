  /**
   * @param {string} message
   * @param {{ status?: number, errors?: any }} options
   */
const TIMEOUT_MS = 5000;
const UPLOAD_TIMEOUT_MS = 180000;
export const AUTH_TOKEN_KEY = 'authToken';
export const AUTH_EXPIRED_EVENT = 'auth:expired';
export const API_BASE_URL = import.meta.env.VITE_GATEWAY_URL ?? 'http://localhost:8080';

export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {{ status?: number, errors?: any }} options
   */
  constructor(message, { status = 0, errors = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

/**
 * @param {string} baseUrl
 * @param {string} path
 * @param {{ method?: string, body?: any, timeoutMs?: number }} options
 */

export async function request(
  baseUrl,
  path,
  { method = 'GET', body, timeoutMs } = {},
) {
  const controller = new AbortController();
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const timer = setTimeout(
    () => controller.abort(),
    timeoutMs ?? (isFormData ? UPLOAD_TIMEOUT_MS : TIMEOUT_MS),
  );
  const token = window.localStorage.getItem(AUTH_TOKEN_KEY);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
      signal: controller.signal,
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      if (response.status === 401 && token) {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
      }

      throw new ApiError(
        payload?.message ?? `Permintaan gagal (${response.status})`,
        {
          status: response.status,
          errors: payload?.errors ?? null,
        },
      );
    }

    return payload;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    if (error.name === 'AbortError') {
      throw new ApiError('Server terlalu lama menjawab');
    }

    throw new ApiError('Tidak dapat terhubung ke server');
  } finally {
    clearTimeout(timer);
  }
}
