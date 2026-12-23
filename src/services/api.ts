const TOKEN_STORAGE_KEY = 'herspace_auth_token';
const SESSION_STORAGE_KEY = 'herspace_guest_session_key';

function readStoredToken(): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(TOKEN_STORAGE_KEY) : null;
  } catch {
    return null;
  }
}

function readOrCreateGuestSessionKey(): string {
  try {
    if (typeof window !== 'undefined') {
      const existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (existing) return existing;
      const created = `gs_${Math.random().toString(36).slice(2, 12)}_${Date.now().toString(36)}`;
      window.localStorage.setItem(SESSION_STORAGE_KEY, created);
      return created;
    }
  } catch {
    // Fallback below
  }
  return `gs_${Math.random().toString(36).slice(2, 12)}_${Date.now().toString(36)}`;
}

let inMemoryToken: string | null = readStoredToken();
const guestSessionKey = readOrCreateGuestSessionKey();

export function setAuthToken(token: string | null) {
  inMemoryToken = token;
  try {
    if (typeof window !== 'undefined') {
      if (token) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    }
  } catch {
    // Ignore restricted storage errors
  }
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

export function getGuestSessionKey(): string {
  return guestSessionKey;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Session-Key': guestSessionKey,
    ...(options.headers as Record<string, string> | undefined),
  };

  if (inMemoryToken) {
    headers['Authorization'] = `Bearer ${inMemoryToken}`;
  }

  const rawApiBase = (
    (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL || '/api'
  )
    .trim()
    .replace(/\/+$/, '');
  const apiBase =
    /^https?:\/\//i.test(rawApiBase) && !/\/api$/i.test(rawApiBase)
      ? `${rawApiBase}/api`
      : rawApiBase;
  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data?.error || 'Something went wrong. Please try again.', response.status);
  }
  return data as T;
}

export function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}
