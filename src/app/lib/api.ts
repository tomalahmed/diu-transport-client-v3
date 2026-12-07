const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const googleSignInUrl = `${API_URL}/auth/google`;
const AUTH_TOKEN_KEY = 'diu_auth_token';
const TAB_ID_KEY = 'diu_tab_id';
const TAB_CHANNEL = 'diu_auth_tabs';

type TabMessage = { type: 'ping' | 'here'; tabId: string };

let tabChannel: BroadcastChannel | null = null;

function currentTabId() {
  let id = sessionStorage.getItem(TAB_ID_KEY);
  if (!id) {
    id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    sessionStorage.setItem(TAB_ID_KEY, id);
  }
  return id;
}

function getTabChannel() {
  if (tabChannel) return tabChannel;
  if (typeof BroadcastChannel === 'undefined') return null;

  try {
    tabChannel = new BroadcastChannel(TAB_CHANNEL);
  } catch {
    return null;
  }

  tabChannel.addEventListener('message', (event: MessageEvent<TabMessage>) => {
    const data = event.data;
    if (data?.type === 'ping' && data.tabId && data.tabId !== currentTabId()) {
      tabChannel?.postMessage({ type: 'here', tabId: currentTabId() } satisfies TabMessage);
    }
  });

  return tabChannel;
}

function otherTabIsOpen() {
  const bus = getTabChannel();
  if (!bus) return Promise.resolve(false);

  const id = currentTabId();
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (found: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      bus.removeEventListener('message', onMessage);
      resolve(found);
    };
    const timer = window.setTimeout(() => finish(false), 400);
    function onMessage(event: MessageEvent<TabMessage>) {
      const data = event.data;
      if (data?.type === 'here' && data.tabId && data.tabId !== id) finish(true);
    }
    bus.addEventListener('message', onMessage);
    bus.postMessage({ type: 'ping', tabId: id } satisfies TabMessage);
  });
}

async function initAuthStorage() {
  if (typeof window === 'undefined') return;

  getTabChannel();
  if (sessionStorage.getItem(AUTH_TOKEN_KEY)) return;

  // Another open tab keeps its own login. This tab starts signed out so a
  // second account can sign in without replacing that token.
  if (await otherTabIsOpen()) return;

  const saved = localStorage.getItem(AUTH_TOKEN_KEY);
  if (saved) sessionStorage.setItem(AUTH_TOKEN_KEY, saved);
}

export const authReady: Promise<void> = initAuthStorage().catch(() => undefined);

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getAuthToken() {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  if (typeof window === 'undefined') return;

  if (token) {
    sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    return;
  }

  const own = sessionStorage.getItem(AUTH_TOKEN_KEY);
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
  if (own && localStorage.getItem(AUTH_TOKEN_KEY) === own) {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }
}

function redirectOnUnauthorized() {
  if (typeof window === 'undefined') return;

  const path = window.location.pathname;
  if (path.startsWith('/login') || path.startsWith('/admin/login') || path.startsWith('/register') || path.startsWith('/auth/google/callback')) {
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
