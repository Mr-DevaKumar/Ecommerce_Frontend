import { API_URL, MOCKS } from './env';
import { auth } from './auth';
import { mockRequest } from './mockApi';

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

async function request(method, path, body) {
  if (MOCKS) return mockRequest(method, path, body);

  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = await auth.getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0);
  }

  const json = await res.json().catch(() => ({}));
  // signed in but the session is no longer valid: AuthContext signs out so guards redirect to login
  if (res.status === 401 && token) window.dispatchEvent(new Event('auth:expired'));
  if (!res.ok) throw new ApiError(json.message || `Request failed (${res.status})`, res.status);
  return json.data !== undefined ? json.data : json;
}

export const api = {
  get: (p) => request('GET', p),
  post: (p, b) => request('POST', p, b ?? {}),
  patch: (p, b) => request('PATCH', p, b ?? {}),
  del: (p) => request('DELETE', p),
};