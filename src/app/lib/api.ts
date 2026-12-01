const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const AUTH_TOKEN_KEY = 'diu_auth_token';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }
}

function redirectOnUnauthorized() {
  if (typeof window === 'undefined') return;

  const path = window.location.pathname;
  if (path.startsWith('/login') || path.startsWith('/admin/login') || path.startsWith('/register')) {
    return;
  }

  const target = path.startsWith('/admin') ? '/admin/login' : '/login';
  const next = `${target}?expired=1`;
  if (window.location.pathname + window.location.search !== next) {
    window.location.assign(next);
  }
}

function buildHeaders(auth = false): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (auth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  return headers;
}

async function handleResponse<T>(response: Response, auth = false): Promise<T> {
  if (!response.ok) {
    if (auth && response.status === 401) {
      setAuthToken(null);
      redirectOnUnauthorized();
    }

    let message = response.statusText;

    try {
      const data = await response.json();
      message = data.message || message;
    } catch {
      // Ignore JSON parse errors for empty bodies.
    }

    throw new ApiError(message, response.status);
  }

  return response.json() as Promise<T>;
}

export async function apiGet<T>(path: string, auth = false): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: buildHeaders(auth),
  });

  return handleResponse<T>(response, auth);
}

export async function apiPost<T>(path: string, body?: unknown, auth = false): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: buildHeaders(auth),
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  return handleResponse<T>(response, auth);
}

export async function apiPut<T>(path: string, body?: unknown, auth = false): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'PUT',
    headers: buildHeaders(auth),
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  return handleResponse<T>(response, auth);
}

export async function apiPatch<T>(path: string, body?: unknown, auth = false): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'PATCH',
    headers: buildHeaders(auth),
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  return handleResponse<T>(response, auth);
}

export async function apiDelete<T>(path: string, auth = false): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'DELETE',
    headers: buildHeaders(auth),
  });

  return handleResponse<T>(response, auth);
}
