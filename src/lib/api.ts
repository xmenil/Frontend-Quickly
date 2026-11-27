import { Capacitor } from '@capacitor/core';

let csrfToken: string | null = null;
let sessionToken: string | null = null;

export const DEPLOYED_BACKEND_URL = 'https://quickly-backend-2b8e.onrender.com';

export function isNativeMobile(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (Capacitor.isNativePlatform()) return true;
  } catch {
    // ignore
  }
  return Boolean(
    window.location.protocol === 'capacitor:' ||
    (window.location.protocol === 'https:' && window.location.hostname === 'localhost' && !window.location.port)
  );
}

/** JSON and media share the same configured API; local prototype overrides are ignored. */
export function getApiBaseUrl(): string {
  const base = import.meta.env.VITE_API_BASE_URL?.trim();
  if (base) return base.replace(/\/+$/, '');
  const server = import.meta.env.VITE_API_URL?.trim();
  if (server) return server.replace(/\/+$/, '') + '/api/v1';

  if (typeof window !== 'undefined') {
    const custom = window.localStorage?.getItem('quickly_server_url')?.trim();
    if (custom) return custom.replace(/\/+$/, '').replace(/\/api\/v1\/?$/, '') + '/api/v1';

    if (isNativeMobile()) {
      return `${DEPLOYED_BACKEND_URL}/api/v1`;
    }
  }

  return '/api/v1';
}

export function setCustomServerUrl(url: string | null): void {
  if (typeof window !== 'undefined') {
    if (url && url.trim()) {
      window.localStorage?.setItem('quickly_server_url', url.trim());
    } else {
      window.localStorage?.removeItem('quickly_server_url');
    }
  }
}

export function resolveApiUrl(path: string): string {
  const resource = path.replace(/^\/?api\/v1(?=\/|$)/, '').replace(/^\/+/, '');
  return getApiBaseUrl() + '/' + resource;
}

export const getCsrfToken = () => csrfToken;
export const setCsrfToken = (value: string | null) => { csrfToken = value; };

export const getSessionToken = () => {
  if (sessionToken) return sessionToken;
  if (typeof window !== 'undefined') {
    try {
      const saved = window.sessionStorage?.getItem('quickly_active_session') || window.localStorage?.getItem('quickly_active_session');
      if (saved && /^[a-f0-9]{64}$/.test(saved)) {
        sessionToken = saved;
        return saved;
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }
  return null;
};

export const setSessionToken = (value: string | null) => {
  sessionToken = value;
  if (typeof window !== 'undefined') {
    try {
      if (value) {
        window.sessionStorage?.setItem('quickly_active_session', value);
        window.localStorage?.setItem('quickly_active_session', value);
      } else {
        window.sessionStorage?.removeItem('quickly_active_session');
        window.localStorage?.removeItem('quickly_active_session');
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }
};
