import React from 'react';
import { Cloud, LogOut, Moon, RefreshCw, Sun, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useQRs } from '../contexts/QRContext';
import { useTheme } from '../contexts/ThemeContext';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { syncState, lastSyncedAt, syncNow, qrs } = useQRs();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 pb-24 md:pb-10 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
        Backup &amp; Settings
      </h1>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 dark:bg-blue-950/50 p-3 text-blue-600 dark:text-blue-400">
            <User className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {user?.displayName || 'Vision Web Tech User'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Cloud className="h-5 w-5 text-blue-600" />
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Cloud Backup &amp; Sync
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Status: <span className="capitalize font-medium">{syncState}</span> • {qrs.length}{' '}
                QR codes
                {lastSyncedAt && ` • Last synced ${new Date(lastSyncedAt).toLocaleTimeString()}`}
              </div>
            </div>
          </div>
          <button
            onClick={() => syncNow()}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncState === 'syncing' ? 'animate-spin' : ''}`} />
            Sync Now
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {theme === 'dark' ? (
            <Moon className="h-5 w-5 text-blue-400" />
          ) : (
            <Sun className="h-5 w-5 text-amber-500" />
          )}
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Appearance</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Current theme: {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </div>
          </div>
        </div>
        <button
          onClick={toggleTheme}
          className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          Switch to {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>

      <button
        onClick={() => logout()}
        className="w-full flex items-center justify-center gap-2 rounded-2xl border border-red-200 dark:border-red-900/60 bg-white dark:bg-slate-900 py-3 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
      >
        <LogOut className="h-4 w-4" />
        Logout
      </button>
    </div>
  );
};
