import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, ArrowRight } from 'lucide-react';
import { Button, Input, ErrorMessage } from '../../components/common';
import { cn } from '../../utils/formatters';
import { ROLES, ROLE_META, ROLE_OPTIONS } from '../../utils/roles';

const ROLE_BUTTON_STYLES = {
  [ROLES.ADMIN]: {
    active: 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600',
    inactive: 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
  },
  [ROLES.HR]: {
    active: 'border-emerald-600 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600',
    inactive: 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
  },
  [ROLES.MANAGER]: {
    active: 'border-amber-500 bg-amber-50 text-amber-700 ring-1 ring-amber-500',
    inactive: 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
  },
};

/**
 * Placeholder Login Page for the HRMS starter template.
 * NOTE: Authentication is intentionally mocked via useAuthPlaceholder.
 * Replace handleSubmit with a real REST API login request once auth is implemented.
 */
export function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('coordinator@hrms.local');
  const [password, setPassword] = useState('demo1234');
  const [selectedRole, setSelectedRole] = useState(ROLES.HR);
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!identifier.trim() || !password.trim()) {
      setError('Please enter both your email/username and password.');
      return;
    }

    onLogin(identifier, selectedRole);
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        {/* HRMS Branding */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Building2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            HRMS Portal
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Human Resource Management System — Starter Workspace
          </p>
        </div>

        {/* Login Card */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-slate-900">Sign in to your account</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Placeholder login flow for team development and UI preview.
            </p>
          </div>

          {error && (
            <div className="mb-4">
              <ErrorMessage title="Missing Credentials" message={error} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email or Username"
              name="identifier"
              type="text"
              icon={Mail}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@company.com"
              autoComplete="username"
            />

            <Input
              label="Password"
              name="password"
              type="password"
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
            />

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Demo Role</span>
                <span className="text-[11px] text-slate-400">Preview workspace as</span>
              </div>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Select demo role">
                {ROLE_OPTIONS.map((roleKey) => {
                  const isActive = selectedRole === roleKey;
                  const styles = ROLE_BUTTON_STYLES[roleKey];
                  return (
                    <button
                      key={roleKey}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setSelectedRole(roleKey)}
                      className={cn(
                        'rounded-lg border px-3 py-2 text-xs font-semibold transition-colors',
                        isActive ? styles.active : styles.inactive
                      )}
                    >
                      {ROLE_META[roleKey].label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                {ROLE_META[selectedRole].description}
              </p>
            </div>

            <Button type="submit" className="w-full" size="lg">
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>

          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-700">Demo Access Note</p>
            <p className="mt-0.5">
              Any non-empty credentials will enter the starter dashboard. Real authentication will be integrated in a dedicated feature branch.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
