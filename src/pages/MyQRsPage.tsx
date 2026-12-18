import React, { useMemo, useState } from 'react';
import { Edit3, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { useQRs } from '../contexts/QRContext';
import { QRPreviewModal } from '../components/QRPreviewModal';
import { DestinationModal } from '../components/DestinationModal';
import type { QRRecord } from '../types/qr';

type FilterType = 'ALL' | 'ASSIGNED' | 'UNASSIGNED';

export const MyQRsPage: React.FC = () => {
  const { qrs, generateQR, saveDestination, deleteQR } = useQRs();
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [search, setSearch] = useState('');
  const [previewQR, setPreviewQR] = useState<QRRecord | null>(null);
  const [editingQR, setEditingQR] = useState<QRRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return qrs.filter((qr) => {
      if (filter !== 'ALL' && qr.status !== filter) return false;
      if (!term) return true;
      const dateStr = new Date(qr.createdAt).toLocaleDateString().toLowerCase();
      return (
        qr.qrId.toLowerCase().includes(term) ||
        qr.destinationUrl.toLowerCase().includes(term) ||
        dateStr.includes(term)
      );
    });
  }, [qrs, filter, search]);

  const handleCreate = async () => {
    const created = await generateQR();
    setPreviewQR(created);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My QR Codes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage all your permanent dynamic QR codes ({qrs.length} total)
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Generate New QR
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by QR ID, destination URL, or date..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
          {(['ALL', 'ASSIGNED', 'UNASSIGNED'] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === f
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center text-sm text-slate-500 dark:text-slate-400">
          No matching QR codes found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((qr) => (
            <div
              key={qr.qrId}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {qr.qrId}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      qr.status === 'ASSIGNED'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {qr.status}
                  </span>
                </div>

                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 truncate">
                  {qr.destinationUrl || 'No destination assigned yet'}
                </p>

                <div className="mt-3 text-[11px] text-slate-400 space-y-0.5">
                  <div>Created: {new Date(qr.createdAt).toLocaleString()}</div>
                  <div>Updated: {new Date(qr.updatedAt).toLocaleString()}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                <button
                  onClick={() => setPreviewQR(qr)}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View / Print
                </button>
                <button
                  onClick={() => setEditingQR(qr)}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  {qr.status === 'ASSIGNED' ? 'Edit' : 'Assign'}
                </button>
                <button
                  onClick={() => setConfirmDeleteId(qr.qrId)}
                  aria-label="Delete QR"
                  className="rounded-xl border border-red-200 dark:border-red-900/60 p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Delete {confirmDeleteId}?
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              This will permanently deactivate the QR code redirect. Deleted QR IDs are never reused.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await deleteQR(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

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
