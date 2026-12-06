const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/+$/, '');
const DEFAULT_TIMEOUT_MS = 15000;

export class ApiError extends Error {
  constructor(message, { status = 0, data = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export function isAuthError(error) {
  return error instanceof ApiError && (error.status === 401 || error.status === 403);
}

export async function apiRequest(endpoint, { method = 'GET', body, token, signal, timeout = DEFAULT_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener('abort', () => controller.abort(), { once: true });
    }
  }

  const headers = { Accept: 'application/json' };

  if (body !== undefined && body !== null) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body: body !== undefined && body !== null ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      if (signal?.aborted) {
        throw new ApiError('Permintaan dibatalkan.');
      }

      throw new ApiError('Server tidak merespons. Silakan coba lagi.');
    }

    throw new ApiError(`Gagal terhubung ke server (${API_URL}). Pastikan backend sedang berjalan.`);
  } finally {
    clearTimeout(timeoutId);
  }

  let data = null;
  const text = await response.text().catch(() => '');

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(data?.message || `Terjadi kesalahan pada server (${response.status}).`, {
      status: response.status,
      data,
    });
  }

  return data ?? {};
}
