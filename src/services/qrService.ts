import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { buildRedirectUrl, generateUniqueQrId } from '../lib/qrUtils';
import type { DestinationType, PublicQRRecord, QRRecord } from '../types/qr';

const LOCAL_CACHE_PREFIX = 'vwt_qr_cache_v1_';

export function getCachedQRs(uid: string): QRRecord[] {
  try {
    const raw = localStorage.getItem(`${LOCAL_CACHE_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QRRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setCachedQRs(uid: string, qrs: QRRecord[]): void {
  try {
    localStorage.setItem(`${LOCAL_CACHE_PREFIX}${uid}`, JSON.stringify(qrs));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Fetches all QR records for the authenticated user from Firestore,
 * updates local cache, and returns sorted records (newest first).
 */
export async function fetchUserQRsFromCloud(uid: string): Promise<QRRecord[]> {
  const qrsRef = collection(db, 'users', uid, 'qrs');
  const q = query(qrsRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  const records: QRRecord[] = [];
  snapshot.forEach((docSnap) => {
    const data = docSnap.data() as QRRecord;
    if (data.status !== 'DELETED') {
      records.push(data);
    }
  });
  setCachedQRs(uid, records);
  return records;
}

/**
 * Creates a new permanent Dynamic QR code without requiring a destination URL.
 * Writes atomically to both users/{uid}/qrs/{qrId} and public_qrs/{qrId}.
 */
export async function createDynamicQR(uid: string, label?: string): Promise<QRRecord> {
  const qrId = generateUniqueQrId();
  const redirectUrl = buildRedirectUrl(qrId);
  const now = Date.now();

  const privateRecord: QRRecord = {
    qrId,
    ownerUid: uid,
    redirectUrl,
    status: 'UNASSIGNED',
    destinationType: '',
    destinationUrl: '',
    label: label?.trim() || '',
    createdAt: now,
    updatedAt: now
  };

  const publicRecord: PublicQRRecord = {
    qrId,
    ownerUid: uid,
    status: 'UNASSIGNED',
    destinationType: '',
    destinationUrl: '',
    updatedAt: now
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'users', uid, 'qrs', qrId), privateRecord);
  batch.set(doc(db, 'public_qrs', qrId), publicRecord);
  await batch.commit();

  const cached = getCachedQRs(uid);
  setCachedQRs(uid, [privateRecord, ...cached.filter((item) => item.qrId !== qrId)]);
  return privateRecord;
}

/**
 * Assigns or updates the destination of an existing QR code.
 */
export async function updateQRDestination(
  uid: string,
  qrId: string,
  destinationType: DestinationType | '',
  destinationUrl: string
): Promise<QRRecord> {
  const now = Date.now();
  const status = destinationUrl ? 'ASSIGNED' : 'UNASSIGNED';

  const privateRef = doc(db, 'users', uid, 'qrs', qrId);
  const publicRef = doc(db, 'public_qrs', qrId);

  const existingSnap = await getDoc(privateRef);
  if (!existingSnap.exists()) {
    throw new Error('QR code not found or you do not have permission to edit it.');
  }
  const existing = existingSnap.data() as QRRecord;

  const updatedRecord: QRRecord = {
    ...existing,
    status,
    destinationType: destinationUrl ? destinationType : '',
    destinationUrl,
    updatedAt: now
  };

  const publicUpdate: PublicQRRecord = {
    qrId,
    ownerUid: uid,
    status,
    destinationType: destinationUrl ? destinationType : '',
    destinationUrl,
    updatedAt: now
  };

  const batch = writeBatch(db);
  batch.update(privateRef, {
    status,
    destinationType: updatedRecord.destinationType,
    destinationUrl,
    updatedAt: now
  });
  batch.set(publicRef, publicUpdate);
  await batch.commit();

  const cached = getCachedQRs(uid);
  setCachedQRs(
    uid,
    cached.map((item) => (item.qrId === qrId ? updatedRecord : item))
  );
  return updatedRecord;
}

/**
 * Soft-deletes a QR code so its ID is never reused and its public redirect
 * immediately becomes invalid.
 */
export async function deleteQRRecord(uid: string, qrId: string): Promise<void> {
  const now = Date.now();
  const batch = writeBatch(db);
  batch.update(doc(db, 'users', uid, 'qrs', qrId), {
    status: 'DELETED',
    destinationUrl: '',
    destinationType: '',
    updatedAt: now
  });
  batch.delete(doc(db, 'public_qrs', qrId));
  await batch.commit();

  const cached = getCachedQRs(uid);
  setCachedQRs(
    uid,
    cached.filter((item) => item.qrId !== qrId)
  );
}

/**
 * Publicly resolves a QR ID for the /r/{qrId} redirect endpoint.
 */
export async function resolvePublicQR(qrId: string): Promise<PublicQRRecord | null> {
  const normalized = qrId.trim().toUpperCase();
  const snap = await getDoc(doc(db, 'public_qrs', normalized));
  if (!snap.exists()) {
    return null;
  }
  return snap.data() as PublicQRRecord;
}
