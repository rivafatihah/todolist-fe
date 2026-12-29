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

function getStoredToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

function normalizeDate(value) {
  return value ? String(value).slice(0, 10) : null;
}

function normalizeTime(value) {
  if (!value) return null;
  const str = String(value).trim();
  return str.length >= 5 ? str.slice(0, 8) : str;
}

export function normalizeDateTime(value) {
  if (!value) return null;
  const str = String(value).trim();
  if (!str) return null;

  const match = str.match(
    /^(\d{4}-\d{2}-\d{2})[T\s](\d{2}:\d{2})(?::(\d{2}))?/
  );
  if (match) {
    return `${match[1]} ${match[2]}:${match[3] || '00'}`;
  }

  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return str;

  const pad = (n) => String(n).padStart(2, '0');
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())} ${pad(parsed.getHours())}:${pad(parsed.getMinutes())}:${pad(parsed.getSeconds())}`;
}

export async function apiRequest(
  endpoint,
  { method = 'GET', body, token, signal, timeout = DEFAULT_TIMEOUT_MS } = {}
) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener('abort', () => controller.abort(), { once: true });
    }
  }

  const authToken = token !== undefined ? token : getStoredToken();
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers = { Accept: 'application/json' };

  if (body !== undefined && body !== null && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body:
        body === undefined || body === null
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      if (signal?.aborted) {
        throw new ApiError('Permintaan dibatalkan.');
      }

      throw new ApiError('Server tidak merespons. Silakan coba lagi.');
    }

    throw new ApiError(
      `Gagal terhubung ke server (${API_URL}). Pastikan backend sedang berjalan.`
    );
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
    throw new ApiError(
      data?.message || `Terjadi kesalahan pada server (${response.status}).`,
      {
        status: response.status,
        data,
      }
    );
  }

  return data ?? {};
}

export async function getTodos() {
  const res = await apiRequest('/api/todos', { method: 'GET' });
  return Array.isArray(res?.data) ? res.data : [];
}

export async function createTodo({
  judul,
  deskripsi = null,
  tanggal = null,
  status = 'belum_dikerjakan',
  tanggal_mulai = null,
  tanggal_selesai = null,
  jam_mulai = null,
  jam_selesai = null,
  plan_start_at = null,
  plan_end_at = null,
  actual_start_at = null,
  actual_end_at = null,
  materi = [],
  foto = null,
}) {
  const normalizedMateri = Array.isArray(materi)
    ? materi.map((item, idx) => ({
        judul_materi: String(item.judul_materi || '').trim(),
        urutan: item.urutan ?? idx + 1,
        status: item.status || 'belum_dikerjakan',
        plan_start_at: normalizeDateTime(item.plan_start_at),
        plan_end_at: normalizeDateTime(item.plan_end_at),
        actual_start_at: normalizeDateTime(item.actual_start_at),
        actual_end_at: normalizeDateTime(item.actual_end_at),
      }))
    : [];

  const normalizedPayload = {
    judul,
    deskripsi: deskripsi ? String(deskripsi).trim() : null,
    tanggal: normalizeDate(tanggal),
    status: status || 'belum_dikerjakan',
    tanggal_mulai: normalizeDate(tanggal_mulai),
    tanggal_selesai: normalizeDate(tanggal_selesai),
    jam_mulai: normalizeTime(jam_mulai),
    jam_selesai: normalizeTime(jam_selesai),
    plan_start_at: normalizeDateTime(plan_start_at),
    plan_end_at: normalizeDateTime(plan_end_at),
    actual_start_at: normalizeDateTime(actual_start_at),
    actual_end_at: normalizeDateTime(actual_end_at),
    ...(normalizedMateri.length > 0 ? { materi: normalizedMateri } : {}),
  };

  let requestBody = normalizedPayload;

  if (foto instanceof File || foto instanceof Blob) {
    const formData = new FormData();
    Object.entries(normalizedPayload).forEach(([key, val]) => {
      if (val !== null && val !== undefined) {
        formData.append(key, typeof val === 'object' ? JSON.stringify(val) : String(val));
      }
    });
    formData.append('foto', foto);
    requestBody = formData;
  }

  const res = await apiRequest('/api/todos', {
    method: 'POST',
    body: requestBody,
  });
  return res?.data ?? res;
}

export async function updateTodo(id, payload) {
  const body = { ...payload };

  if (body.tanggal !== undefined) body.tanggal = normalizeDate(body.tanggal);
  if (body.tanggal_mulai !== undefined) body.tanggal_mulai = normalizeDate(body.tanggal_mulai);
  if (body.tanggal_selesai !== undefined) body.tanggal_selesai = normalizeDate(body.tanggal_selesai);
  if (body.jam_mulai !== undefined) body.jam_mulai = normalizeTime(body.jam_mulai);
  if (body.jam_selesai !== undefined) body.jam_selesai = normalizeTime(body.jam_selesai);
  if (body.plan_start_at !== undefined) body.plan_start_at = normalizeDateTime(body.plan_start_at);
  if (body.plan_end_at !== undefined) body.plan_end_at = normalizeDateTime(body.plan_end_at);
  if (body.actual_start_at !== undefined) body.actual_start_at = normalizeDateTime(body.actual_start_at);
  if (body.actual_end_at !== undefined) body.actual_end_at = normalizeDateTime(body.actual_end_at);

  const res = await apiRequest(`/api/todos/${id}`, {
    method: 'PUT',
    body,
  });
  return res?.data ?? res;
}

export async function deleteTodo(id) {
  return apiRequest(`/api/todos/${id}`, { method: 'DELETE' });
}

export async function createMateri(todoId, payload) {
  const body = {
    judul_materi: String(payload.judul_materi || '').trim(),
    urutan: payload.urutan ?? 1,
    status: payload.status || 'belum_dikerjakan',
    plan_start_at: normalizeDateTime(payload.plan_start_at),
    plan_end_at: normalizeDateTime(payload.plan_end_at),
    actual_start_at: normalizeDateTime(payload.actual_start_at),
    actual_end_at: normalizeDateTime(payload.actual_end_at),
  };

  const res = await apiRequest(`/api/todos/${todoId}/materi`, {
    method: 'POST',
    body,
  });
  return res?.data ?? res;
}

export async function mulaiMateri(todoId, materiId, actualStartAt = null) {
  const res = await apiRequest(`/api/todos/${todoId}/materi/${materiId}/mulai`, {
    method: 'PATCH',
    body: actualStartAt ? { actual_start_at: normalizeDateTime(actualStartAt) } : {},
  });
  return res?.data ?? res;
}

export async function selesaiMateri(todoId, materiId, actualEndAt = null) {
  const res = await apiRequest(`/api/todos/${todoId}/materi/${materiId}/selesai`, {
    method: 'PATCH',
    body: actualEndAt ? { actual_end_at: normalizeDateTime(actualEndAt) } : {},
  });
  return res?.data ?? res;
}

export async function deleteMateri(todoId, materiId) {
  return apiRequest(`/api/todos/${todoId}/materi/${materiId}`, {
    method: 'DELETE',
  });
}