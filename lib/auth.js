const TOKEN_KEY = 'secure_notes_token';
const USER_KEY = 'secure_notes_user';
const AUTH_EVENT = 'secure-notes-auth-change';

export function getToken() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getUserRaw() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(USER_KEY);
}

export function getUser() {
  const raw = getUserRaw();
  return raw ? JSON.parse(raw) : null;
}

export function setToken(token) {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function setUser(user) {
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function logout() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(AUTH_EVENT));
}

// Notifies subscribers of auth changes from this tab (the AUTH_EVENT) and
// from other tabs (the native `storage` event, which never fires same-tab).
export function subscribeAuth(callback) {
  window.addEventListener('storage', callback);
  window.addEventListener(AUTH_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(AUTH_EVENT, callback);
  };
}
