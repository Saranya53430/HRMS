export const ROLES = {
  ADMIN: 'admin',
  HR: 'hr',
  MANAGER: 'manager',
};

export const ROLE_META = {
  [ROLES.ADMIN]: {
    label: 'Admin',
    badge: 'Admin Oversight',
    tone: 'indigo',
    description: 'Full access across all modules and settings',
  },
  [ROLES.HR]: {
    label: 'HR',
    badge: 'HR Workspace',
    tone: 'emerald',
    description: 'HR operations, hiring, attendance, and payroll',
  },
  [ROLES.MANAGER]: {
    label: 'Manager',
    badge: 'Manager Team View',
    tone: 'amber',
    description: 'Team approvals, attendance, reviews, and interviews',
  },
};

export const ROLE_OPTIONS = [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER];

/**
 * Normalize role strings into canonical RBAC keys.
 * Maps existing 'HR Administrator' to 'hr', 'admin'/'Admin' to 'admin',
 * and 'manager'/'Manager' to 'manager'.
 */
export function normalizeRole(roleString) {
  const value = String(roleString || '').trim().toLowerCase();

  if (value === ROLES.ADMIN) return ROLES.ADMIN;
  if (value === ROLES.MANAGER) return ROLES.MANAGER;
  if (value === ROLES.HR || value === 'hr administrator') return ROLES.HR;

  return ROLES.HR;
}

/**
 * Allowed SIDEBAR_NAV_ITEMS paths per normalized role.
 */
export const ROLE_NAV_PATHS = {
  [ROLES.ADMIN]: [
    '/dashboard',
    '/employees',
    '/attendance',
    '/leaves',
    '/payroll',
    '/recruitment',
    '/performance',
    '/settings',
  ],
  [ROLES.HR]: [
    '/dashboard',
    '/employees',
    '/attendance',
    '/leaves',
    '/payroll',
    '/recruitment',
    '/performance',
    '/settings',
  ],
  [ROLES.MANAGER]: [
    '/dashboard',
    '/employees',
    '/attendance',
    '/leaves',
    '/recruitment',
    '/performance',
  ],
};
