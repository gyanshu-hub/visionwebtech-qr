import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Edit3, Printer, X } from 'lucide-react';
import { generateQrPngDataUrl, generateQrSvgString } from '../lib/qrUtils';
import type { QRRecord } from '../types/qr';

interface QRPreviewModalProps {
  qr: QRRecord | null;
  onClose: () => void;
  onEditDestination: (qr: QRRecord) => void;
}

export const QRPreviewModal: React.FC<QRPreviewModalProps> = ({
  qr,
  onClose,
  onEditDestination
}) => {
  const [pngUrl, setPngUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!qr) return;
    generateQrPngDataUrl(qr.redirectUrl, 600).then(setPngUrl);
  }, [qr]);

  if (!qr) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(qr.redirectUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPng = async () => {
    const dataUrl = await generateQrPngDataUrl(qr.redirectUrl, 1024);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${qr.qrId}.png`;
    link.click();
  };

  const handleDownloadSvg = async () => {
    const svg = await generateQrSvgString(qr.redirectUrl);
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${qr.qrId}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl">
        <div className="no-print flex items-center justify-between mb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Dynamic QR Code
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

        <div className="flex flex-col items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6">
          {pngUrl ? (
            <img src={pngUrl} alt={qr.qrId} className="h-56 w-56 rounded-lg bg-white p-2 shadow-sm" />
          ) : (
            <div className="h-56 w-56 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          )}
          <div className="mt-3 text-center">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              VISION WEB TECH – QR MANAGER
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 break-all">
              {qr.redirectUrl}
            </p>
          </div>
        </div>

        <div className="no-print mt-4 space-y-3">
          <div className="flex items-center justify-between rounded-xl bg-slate-100 dark:bg-slate-800/70 px-3 py-2">
            <div className="truncate pr-2 text-xs text-slate-600 dark:text-slate-300">
              {qr.status === 'ASSIGNED' ? (
                <span>
                  <strong className="text-emerald-600 dark:text-emerald-400">Assigned:</strong>{' '}
                  {qr.destinationUrl}
                </span>
              ) : (
                <span className="text-amber-600 dark:text-amber-400 font-medium">
                  Unassigned – Ready to print &amp; assign later
                </span>
              )}
            </div>
            <button
              onClick={() => onEditDestination(qr)}
              className="shrink-0 flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Edit3 className="h-3.5 w-3.5" />
              {qr.status === 'ASSIGNED' ? 'Edit' : 'Assign'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleDownloadPng}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              Download PNG
            </button>
            <button
              onClick={handleDownloadSvg}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              Download SVG
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              Print QR
            </button>
            <button
              onClick={handleCopy}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy URL'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
