export type QRStatus = 'UNASSIGNED' | 'ASSIGNED' | 'DELETED';

export type DestinationType =
  | 'Google Review'
  | 'Instagram'
  | 'Website'
  | 'Custom URL';

export interface QRRecord {
  qrId: string;
  ownerUid: string;
  redirectUrl: string;
  status: QRStatus;
  destinationType: DestinationType | '';
  destinationUrl: string;
  label?: string;
  createdAt: number; // epoch ms
  updatedAt: number; // epoch ms
}

export interface PublicQRRecord {
  qrId: string;
  ownerUid: string;
  status: QRStatus;
  destinationType: DestinationType | '';
  destinationUrl: string;
  updatedAt: number;
}

export type SyncState = 'synced' | 'syncing' | 'offline' | 'error';
