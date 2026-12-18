import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Cloud,
  CloudOff,
  LayoutDashboard,
  LogOut,
  Moon,
  QrCode,
  RefreshCw,
  ScanLine,
  Settings,
  Sun
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useQRs } from '../contexts/QRContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { syncState, syncNow } = useQRs();
  const location = useLocation();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/scan', label: 'Scan QR', icon: ScanLine },
    { to: '/qrs', label: 'My QR Codes', icon: QrCode },
    { to: '/settings', label: 'Settings', icon: Settings }
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-blue-400 dark:bg-blue-600 dark:text-white shadow-sm">
              <QrCode className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="text-[10px] font-bold tracking-widest text-blue-600 dark:text-blue-400 uppercase">
                Vision Web Tech
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                QR MANAGER
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => syncNow()}
              title={`Cloud Sync: ${syncState}`}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {syncState === 'offline' ? (
                <CloudOff className="h-3.5 w-3.5 text-amber-500" />
              ) : syncState === 'syncing' ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-blue-500" />
              ) : syncState === 'error' ? (
                <CloudOff className="h-3.5 w-3.5 text-red-500" />
              ) : (
                <Cloud className="h-3.5 w-3.5 text-emerald-500" />
              )}
              <span className="hidden sm:inline capitalize">{syncState}</span>
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {user && (
              <button
                onClick={() => logout()}
                title="Logout"
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 dark:text-slate-300 dark:hover:bg-red-950/40 dark:hover:text-red-400"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-around py-1.5">
        {navItems.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium ${
                active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
};
