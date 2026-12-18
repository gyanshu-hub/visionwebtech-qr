import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AlertTriangle, Clock, ExternalLink, QrCode } from 'lucide-react';
import { isValidQrId } from '../lib/qrUtils';
import { resolvePublicQR } from '../services/qrService';

type RedirectState = 'loading' | 'redirecting' | 'unassigned' | 'invalid';

export const PublicRedirectPage: React.FC = () => {
  const { qrId = '' } = useParams<{ qrId: string }>();
  const [state, setState] = useState<RedirectState>('loading');
  const [destination, setDestination] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function resolve() {
      if (!isValidQrId(qrId)) {
        setState('invalid');
        return;
      }
      try {
        const record = await resolvePublicQR(qrId);
        if (cancelled) return;
        if (!record || record.status === 'DELETED') {
          setState('invalid');
          return;
        }
        if (record.status === 'ASSIGNED' && record.destinationUrl) {
          setDestination(record.destinationUrl);
          setState('redirecting');
          window.location.replace(record.destinationUrl);
          return;
        }
        setState('unassigned');
      } catch {
        if (!cancelled) setState('invalid');
      }
    }

    resolve();
    return () => {
      cancelled = true;
    };
  }, [qrId]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400">
          {state === 'unassigned' ? (
            <Clock className="h-7 w-7" />
          ) : state === 'invalid' ? (
            <AlertTriangle className="h-7 w-7 text-amber-400" />
          ) : (
            <QrCode className="h-7 w-7 animate-pulse" />
          )}
        </div>

        {state === 'loading' && (
          <>
            <h1 className="text-xl font-bold">Resolving QR Code...</h1>
            <p className="mt-2 text-sm text-slate-400">
              Please wait while we fetch the latest destination.
            </p>
          </>
        )}

        {state === 'redirecting' && (
          <>
            <h1 className="text-xl font-bold">Redirecting...</h1>
            <p className="mt-2 text-sm text-slate-400 break-all">{destination}</p>
            <a
              href={destination}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Continue <ExternalLink className="h-4 w-4" />
            </a>
          </>
        )}

        {state === 'unassigned' && (
          <>
            <h1 className="text-xl font-bold">This QR Code is not activated yet</h1>
            <p className="mt-2 text-sm text-slate-400">
              The owner of <span className="font-mono text-slate-200">{qrId.toUpperCase()}</span>{' '}
              has not assigned a destination link yet.
            </p>
          </>
        )}

        {state === 'invalid' && (
          <>
            <h1 className="text-xl font-bold">Invalid or Deleted QR Code</h1>
            <p className="mt-2 text-sm text-slate-400">
              This QR code does not exist or has been deactivated by its owner.
            </p>
          </>
        )}

        <div className="mt-8 border-t border-slate-800 pt-4 text-[11px] uppercase tracking-widest text-slate-500">
          Powered by Vision Web Tech – QR Manager
        </div>
      </div>
    </div>
  );
};
