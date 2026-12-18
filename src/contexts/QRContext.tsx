import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  createDynamicQR,
  deleteQRRecord,
  fetchUserQRsFromCloud,
  getCachedQRs,
  updateQRDestination
} from '../services/qrService';
import type { DestinationType, QRRecord, SyncState } from '../types/qr';

interface QRContextValue {
  qrs: QRRecord[];
  syncState: SyncState;
  lastSyncedAt: number | null;
  loading: boolean;
  syncNow: () => Promise<void>;
  generateQR: (label?: string) => Promise<QRRecord>;
  saveDestination: (qrId: string, type: DestinationType | '', url: string) => Promise<QRRecord>;
  deleteQR: (qrId: string) => Promise<void>;
}

const QRContext = createContext<QRContextValue | undefined>(undefined);

export const QRProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [qrs, setQrs] = useState<QRRecord[]>([]);
  const [syncState, setSyncState] = useState<SyncState>(navigator.onLine ? 'synced' : 'offline');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const syncNow = useCallback(async () => {
    if (!user) return;
    if (!navigator.onLine) {
      setSyncState('offline');
      return;
    }
    setSyncState('syncing');
    try {
      const cloudQRs = await fetchUserQRsFromCloud(user.uid);
      setQrs(cloudQRs);
      setSyncState('synced');
      setLastSyncedAt(Date.now());
    } catch {
      setSyncState('error');
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setQrs([]);
      setLastSyncedAt(null);
      return;
    }

    // Load local cache immediately for instant offline-first UX
    const cached = getCachedQRs(user.uid);
    if (cached.length > 0) {
      setQrs(cached);
    }

    setLoading(true);
    syncNow().finally(() => setLoading(false));
  }, [user, syncNow]);

  useEffect(() => {
    const handleOnline = () => {
      syncNow();
    };
    const handleOffline = () => {
      setSyncState('offline');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncNow]);

  const generateQR = async (label?: string): Promise<QRRecord> => {
    if (!user) throw new Error('You must be signed in to generate a QR code.');
    setSyncState('syncing');
    try {
      const created = await createDynamicQR(user.uid, label);
      setQrs((prev) => [created, ...prev]);
      setSyncState(navigator.onLine ? 'synced' : 'offline');
      if (navigator.onLine) setLastSyncedAt(Date.now());
      return created;
    } catch (err) {
      setSyncState(navigator.onLine ? 'error' : 'offline');
      throw err;
    }
  };

  const saveDestination = async (
    qrId: string,
    type: DestinationType | '',
    url: string
  ): Promise<QRRecord> => {
    if (!user) throw new Error('You must be signed in to update a QR code.');
    setSyncState('syncing');
    try {
      const updated = await updateQRDestination(user.uid, qrId, type, url);
      setQrs((prev) => prev.map((item) => (item.qrId === qrId ? updated : item)));
      setSyncState(navigator.onLine ? 'synced' : 'offline');
      if (navigator.onLine) setLastSyncedAt(Date.now());
      return updated;
    } catch (err) {
      setSyncState(navigator.onLine ? 'error' : 'offline');
      throw err;
    }
  };

  const deleteQR = async (qrId: string): Promise<void> => {
    if (!user) throw new Error('You must be signed in to delete a QR code.');
    setSyncState('syncing');
    try {
      await deleteQRRecord(user.uid, qrId);
      setQrs((prev) => prev.filter((item) => item.qrId !== qrId));
      setSyncState(navigator.onLine ? 'synced' : 'offline');
      if (navigator.onLine) setLastSyncedAt(Date.now());
    } catch (err) {
      setSyncState(navigator.onLine ? 'error' : 'offline');
      throw err;
    }
  };

  return (
    <QRContext.Provider
      value={{
        qrs,
        syncState,
        lastSyncedAt,
        loading,
        syncNow,
        generateQR,
        saveDestination,
        deleteQR
      }}
    >
      {children}
    </QRContext.Provider>
  );
};

export function useQRs(): QRContextValue {
  const ctx = useContext(QRContext);
  if (!ctx) throw new Error('useQRs must be used within QRProvider');
  return ctx;
}
