import React, { useEffect, useState } from 'react';
import { Globe, Instagram, Link2, Star, Trash2, X } from 'lucide-react';
import { validateDestinationUrl } from '../lib/qrUtils';
import type { DestinationType, QRRecord } from '../types/qr';

interface DestinationModalProps {
  qr: QRRecord | null;
  onClose: () => void;
  onSave: (qrId: string, type: DestinationType | '', url: string) => Promise<void>;
}

const DESTINATION_OPTIONS: { type: DestinationType; icon: React.ElementType; placeholder: string }[] = [
  { type: 'Google Review', icon: Star, placeholder: 'https://g.page/r/your-business/review' },
  { type: 'Instagram', icon: Instagram, placeholder: 'https://instagram.com/yourhandle' },
  { type: 'Website', icon: Globe, placeholder: 'https://yourwebsite.com' },
  { type: 'Custom URL', icon: Link2, placeholder: 'https://example.com/custom-link' }
];

export const DestinationModal: React.FC<DestinationModalProps> = ({ qr, onClose, onSave }) => {
  const [selectedType, setSelectedType] = useState<DestinationType>('Google Review');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (qr) {
      setSelectedType(qr.destinationType || 'Google Review');
      setUrl(qr.destinationUrl || '');
      setError('');
    }
  }, [qr]);

  if (!qr) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateDestinationUrl(url);
    if (!validation.valid) {
      setError(validation.error || 'Invalid URL');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(qr.qrId, selectedType, validation.normalized);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save destination.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveDestination = async () => {
    setSaving(true);
    setError('');
    try {
      await onSave(qr.qrId, '', '');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove destination.');
    } finally {
      setSaving(false);
    }
  };

  const currentPlaceholder =
    DESTINATION_OPTIONS.find((o) => o.type === selectedType)?.placeholder || 'https://example.com';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {qr.status === 'ASSIGNED' ? 'Edit Destination' : 'Assign a Destination'}
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{qr.qrId}</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Destination Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DESTINATION_OPTIONS.map(({ type, icon: Icon }) => {
                const active = selectedType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedType(type)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Destination URL
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={currentPlaceholder}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {qr.status === 'ASSIGNED' ? (
              <button
                type="button"
                disabled={saving}
                onClick={handleRemoveDestination}
                className="flex items-center gap-1.5 rounded-xl border border-red-200 dark:border-red-900/60 px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove Destination
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Destination'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
