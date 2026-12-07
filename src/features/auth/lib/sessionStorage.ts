export type AuthSession = {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
};

const storageKey = 'croches-da-ida.auth-session';
let activeSession: AuthSession | null = null;

export function isSessionValid(
  session: AuthSession | null,
  now = Date.now(),
): session is AuthSession {
  return Boolean(session?.accessToken && Date.parse(session.expiresAt) > now);
}

export function readSession(): AuthSession | null {
  try {
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    return isSessionValid(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function getSession(): AuthSession | null {
  if (isSessionValid(activeSession)) return activeSession;
  activeSession = readSession();
  return activeSession;
}

export function writeSession(session: AuthSession): void {
  activeSession = session;
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(session));
  } catch {
    // Keep the in-memory Redux session usable when browser storage is unavailable.
  }
}

export function removeSession(): void {
  activeSession = null;
  try {
    window.sessionStorage.removeItem(storageKey);
  } catch {
    // Redux state is cleared independently of browser storage.
  }
}
