import { useState, useCallback, useEffect } from 'react';
import { normalizeRole } from '../utils/roles';

const STORAGE_KEY = 'hrms_placeholder_user';
const AUTH_CHANGE_EVENT = 'hrms_auth_change';

const DEFAULT_USER = {
  name: 'HR Coordinator',
  email: 'coordinator@hrms.local',
  role: 'HR Administrator',
};

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function notifyAuthChange() {
  try {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  } catch {
    // Ignore event errors in restricted environments
  }
}

/**
 * Placeholder authentication hook for the starter template.
 * NOTE: Replace this with real token/session-based authentication when the auth
 * module and database integration are implemented.
 */
export function useAuthPlaceholder() {
  const [user, setUser] = useState(() => readStoredUser());

  useEffect(() => {
    const syncUser = () => setUser(readStoredUser());
    window.addEventListener(AUTH_CHANGE_EVENT, syncUser);
    window.addEventListener('storage', syncUser);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, []);

  const login = useCallback((identifier, role) => {
    const nextUser = {
      ...DEFAULT_USER,
      email: identifier?.trim() || DEFAULT_USER.email,
      name: identifier?.includes('@')
        ? identifier.split('@')[0]
        : identifier?.trim() || DEFAULT_USER.name,
      role: role ? normalizeRole(role) : DEFAULT_USER.role,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage errors in restricted environments
    }
    setUser(nextUser);
    notifyAuthChange();
    return nextUser;
  }, []);

  const setRole = useCallback((nextRole) => {
    const current = readStoredUser() || DEFAULT_USER;
    const nextUser = {
      ...current,
      role: normalizeRole(nextRole),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage errors in restricted environments
    }
    setUser(nextUser);
    notifyAuthChange();
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors in restricted environments
    }
    setUser(null);
    notifyAuthChange();
  }, []);

  return {
    user,
    isAuthenticated: Boolean(user),
    login,
    setRole,
    logout,
  };
}
