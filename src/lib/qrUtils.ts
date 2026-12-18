import QRCode from 'qrcode';
import { APP_BASE_URL } from './firebase';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Unambiguous uppercase alphanumeric

/**
 * Generates a cryptographically random, unpredictable QR ID in format VWT-XXXXXXXX.
 */
export function generateUniqueQrId(length = 8): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < length; i++) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return `VWT-${code}`;
}

export function buildRedirectUrl(qrId: string): string {
  return `${APP_BASE_URL}/r/${encodeURIComponent(qrId)}`;
}

export function isValidQrId(qrId: string): boolean {
  return /^VWT-[A-Z0-9]{6,12}$/.test(qrId.trim().toUpperCase());
}

/**
 * Extracts a VWT QR ID from either a full redirect URL or a raw QR ID string.
 * Returns null if the input does not belong to Vision Web Tech QR Manager.
 */
export function extractQrId(input: string): string | null {
  const trimmed = input.trim();
  if (isValidQrId(trimmed)) {
    return trimmed.toUpperCase();
  }
  try {
    const url = new URL(trimmed);
    const match = url.pathname.match(/\/r\/(VWT-[A-Z0-9]{6,12})/i);
    if (match && match[1]) {
      return match[1].toUpperCase();
    }
  } catch {
    // Not a URL
  }
  return null;
}

export function validateDestinationUrl(url: string): { valid: boolean; normalized: string; error?: string } {
  const trimmed = url.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Destination URL is required.' };
  }
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, normalized: '', error: 'Only http:// and https:// URLs are supported.' };
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { valid: false, normalized: '', error: 'Please enter a valid domain name.' };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, normalized: '', error: 'Invalid URL format.' };
  }
}

export async function generateQrPngDataUrl(text: string, size = 512): Promise<string> {
  return QRCode.toDataURL(text, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#0f172a',
      light: '#ffffff'
    }
  });
}

export async function generateQrSvgString(text: string): Promise<string> {
  return QRCode.toString(text, {
    type: 'svg',
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#0f172a',
      light: '#ffffff'
    }
  });
}
