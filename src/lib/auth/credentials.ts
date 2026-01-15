// Simple auth credentials management
// In a production app, you'd want to hash passwords and use secure storage

const AUTH_KEY = "dashboard_auth";
const SESSION_KEY = "dashboard_session";

export interface AuthCredentials {
  username: string;
  password: string;
}

export interface AuthSession {
  username: string;
  expiresAt: number;
}

// Session duration: 24 hours
const SESSION_DURATION = 24 * 60 * 60 * 1000;

export function hasCredentialsSet(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(AUTH_KEY) !== null;
}

export function setupCredentials(username: string, password: string): void {
  if (typeof window === "undefined") return;
  const credentials: AuthCredentials = { username, password };
  localStorage.setItem(AUTH_KEY, JSON.stringify(credentials));
}

export function validateCredentials(username: string, password: string): boolean {
  if (typeof window === "undefined") return false;

  const stored = localStorage.getItem(AUTH_KEY);
  if (!stored) return false;

  try {
    const credentials: AuthCredentials = JSON.parse(stored);
    return credentials.username === username && credentials.password === password;
  } catch {
    return false;
  }
}

export function createSession(username: string): void {
  if (typeof window === "undefined") return;

  const session: AuthSession = {
    username,
    expiresAt: Date.now() + SESSION_DURATION,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function getSession(): AuthSession | null {
  if (typeof window === "undefined") return null;

  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) return null;

  try {
    const session: AuthSession = JSON.parse(stored);
    if (session.expiresAt > Date.now()) {
      return session;
    }
    // Session expired, clear it
    clearSession();
    return null;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
}

export function clearAllAuth(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(SESSION_KEY);
}
