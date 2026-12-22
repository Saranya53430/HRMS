import { Briefcase, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useCandidateAuth } from './auth/CandidateAuthContext';

const publicLinks = [
  { to: '/candidate', label: 'Jobs', end: true },
];

const protectedLinks = [
  { to: '/candidate/dashboard', label: 'Dashboard' },
  { to: '/candidate/profile', label: 'Profile' },
  { to: '/candidate/applications', label: 'Applications' },
  { to: '/candidate/interviews', label: 'Interviews' },
  { to: '/candidate/notifications', label: 'Notifications' },
];

export function CandidatePortalLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { candidate, isAuthenticated, logout } = useCandidateAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/candidate/login', { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium ${
      isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <NavLink to="/candidate" className="flex items-center gap-2 font-semibold">
            <Briefcase className="h-5 w-5 text-indigo-600" />
            Candidate Portal
          </NavLink>
          <button
            type="button"
            className="rounded-md p-2 text-slate-600 hover:bg-slate-100 sm:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <nav className="hidden items-center gap-1 sm:flex">
            {publicLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>{link.label}</NavLink>
            ))}
            {isAuthenticated ? (
              protectedLinks.map((link) => (
                <NavLink key={link.to} to={link.to} className={linkClass}>{link.label}</NavLink>
              ))
            ) : (
              <>
                <NavLink to="/candidate/login" className={linkClass}>Login</NavLink>
                <NavLink to="/candidate/register" className={linkClass}>Register</NavLink>
              </>
            )}
            {isAuthenticated && (
              <button type="button" onClick={handleLogout} className="ml-1 inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            )}
          </nav>
        </div>
        {menuOpen && (
          <nav className="border-t border-slate-200 px-4 py-3 sm:hidden">
            <div className="flex flex-col gap-1">
              {publicLinks.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.end} onClick={() => setMenuOpen(false)} className={linkClass}>{link.label}</NavLink>
              ))}
              {(isAuthenticated ? protectedLinks : [
                { to: '/candidate/login', label: 'Login' },
                { to: '/candidate/register', label: 'Register' },
              ]).map((link) => (
                <NavLink key={link.to} to={link.to} onClick={() => setMenuOpen(false)} className={linkClass}>{link.label}</NavLink>
              ))}
              {isAuthenticated && (
                <button type="button" onClick={handleLogout} className="rounded-md px-3 py-2 text-left text-sm font-medium text-slate-600 hover:bg-slate-100">
                  Logout
                </button>
              )}
            </div>
          </nav>
        )}
      </header>
      {candidate && <div className="sr-only">Signed in as {candidate.fullName}</div>}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
