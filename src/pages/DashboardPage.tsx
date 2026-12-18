import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  CloudUpload,
  Plus,
  QrCode,
  ScanLine,
  Settings,
  Sparkles
} from 'lucide-react';
import { useQRs } from '../contexts/QRContext';
import { QRPreviewModal } from '../components/QRPreviewModal';
import { DestinationModal } from '../components/DestinationModal';
import type { QRRecord } from '../types/qr';

export const DashboardPage: React.FC = () => {
  const { qrs, generateQR, saveDestination, syncNow, syncState } = useQRs();
  const [creating, setCreating] = useState(false);
  const [previewQR, setPreviewQR] = useState<QRRecord | null>(null);
  const [editingQR, setEditingQR] = useState<QRRecord | null>(null);
  const [error, setError] = useState('');

  const assignedCount = qrs.filter((q) => q.status === 'ASSIGNED').length;
  const unassignedCount = qrs.filter((q) => q.status === 'UNASSIGNED').length;
  const recentlyCreated = [...qrs].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const recentlyUpdated = [...qrs].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5);

  const handleGenerate = async () => {
    setCreating(true);
    setError('');
    try {
      const created = await generateQR();
      setPreviewQR(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate QR code.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-10 space-y-8">
      {/* Hero / Primary Actions */}
      <div className="rounded-2xl bg-navy-900 dark:bg-slate-900 border border-navy-800 dark:border-slate-800 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-300">
              <Sparkles className="h-3.5 w-3.5" />
              Dynamic QR Engine
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight">
              VISION WEB TECH – QR MANAGER
            </h1>
            <p className="mt-1.5 text-sm text-slate-300 max-w-xl">
              Generate permanent QR codes without a destination URL. Print them now, scan later,
              and update their destination anytime without reprinting.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleGenerate}
              disabled={creating}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-blue-500 disabled:opacity-60 transition-colors"
            >
              <Plus className="h-5 w-5" />
              {creating ? 'Generating...' : 'Generate New QR'}
            </button>
            <Link
              to="/scan"
              className="flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <ScanLine className="h-5 w-5" />
              Scan QR
            </Link>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-red-500/20 border border-red-400/40 px-4 py-2.5 text-xs text-red-200">
            {error}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total QR Codes</span>
            <QrCode className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{qrs.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Active / Assigned</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{assignedCount}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Unassigned</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{unassignedCount}</p>
        </div>

        <button
          onClick={() => syncNow()}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left hover:border-blue-500 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Cloud Backup</span>
            <CloudUpload className="h-4 w-4 text-blue-500" />
          </div>
          <p className="mt-2 text-lg font-bold capitalize text-slate-900 dark:text-white">
            {syncState}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Click to sync now</p>
        </button>
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/qrs"
          className="flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-blue-500 transition-colors"
        >
          <div className="rounded-xl bg-blue-50 dark:bg-blue-950/50 p-3 text-blue-600 dark:text-blue-400">
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">My QR Codes</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              View, download, print &amp; manage
            </div>
          </div>
        </Link>

        <Link
          to="/scan"
          className="flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-blue-500 transition-colors"
        >
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 p-3 text-emerald-600 dark:text-emerald-400">
            <ScanLine className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Scan &amp; Assign</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Scan printed QR with camera
            </div>
          </div>
        </Link>

        <Link
          to="/settings"
          className="flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-blue-500 transition-colors"
        >
          <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3 text-slate-700 dark:text-slate-300">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Backup &amp; Settings
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Cloud sync &amp; account preferences
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
            Recently Created
          </h2>
          {recentlyCreated.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No QR codes yet. Click &ldquo;Generate New QR&rdquo; to create your first one.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentlyCreated.map((qr) => (
                <button
                  key={qr.qrId}
                  onClick={() => setPreviewQR(qr)}
                  className="w-full flex items-center justify-between rounded-xl border border-slate-100 dark:border-slate-800 px-3.5 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{qr.qrId}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[220px]">
                      {qr.destinationUrl || 'Unassigned'}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      qr.status === 'ASSIGNED'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {qr.status}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
            Recently Updated
          </h2>
          {recentlyUpdated.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No updates yet.</p>
          ) : (
            <div className="space-y-2.5">
              {recentlyUpdated.map((qr) => (
                <button
                  key={qr.qrId}
                  onClick={() => setEditingQR(qr)}
                  className="w-full flex items-center justify-between rounded-xl border border-slate-100 dark:border-slate-800 px-3.5 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{qr.qrId}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[220px]">
                      {qr.destinationUrl || 'Click to assign destination'}
                    </div>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(qr.updatedAt).toLocaleDateString()}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <QRPreviewModal
        qr={previewQR}
        onClose={() => setPreviewQR(null)}
        onEditDestination={(qr) => {
          setPreviewQR(null);
          setEditingQR(qr);
        }}
      />

      <DestinationModal
        qr={editingQR}
        onClose={() => setEditingQR(null)}
        onSave={async (qrId, type, url) => {
          await saveDestination(qrId, type, url);
        }}
      />
    </div>
  );
};
