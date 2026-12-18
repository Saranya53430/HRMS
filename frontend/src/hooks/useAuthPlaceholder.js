import { useState, useCallback } from 'react';

const STORAGE_KEY = 'hrms_placeholder_user';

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

/**
 * Placeholder authentication hook for the starter template.
 * NOTE: Replace this with real token/session-based authentication when the auth
 * module and database integration are implemented.
 */
export function useAuthPlaceholder() {
  const [user, setUser] = useState(() => readStoredUser());

  const login = useCallback((identifier) => {
    const nextUser = {
      ...DEFAULT_USER,
      email: identifier?.trim() || DEFAULT_USER.email,
      name: identifier?.includes('@')
        ? identifier.split('@')[0]
        : identifier?.trim() || DEFAULT_USER.name,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage errors in restricted environments
    }
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors in restricted environments
    }
    setUser(null);
  }, []);

  return {
    user,
    isAuthenticated: Boolean(user),
    login,
    logout,
  };
}
