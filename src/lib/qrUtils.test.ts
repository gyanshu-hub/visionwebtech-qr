import { describe, expect, it } from 'vitest';
import {
  buildRedirectUrl,
  extractQrId,
  generateUniqueQrId,
  isValidQrId,
  validateDestinationUrl
} from './qrUtils';

describe('qrUtils', () => {
  it('generates 20+ unique, valid QR IDs', () => {
    const ids = new Set<string>();
    for (let i = 0; i < 25; i++) {
      const id = generateUniqueQrId();
      expect(isValidQrId(id)).toBe(true);
      ids.add(id);
    }
    expect(ids.size).toBe(25);
  });

  it('extracts QR ID from redirect URL and raw ID', () => {
    const id = 'VWT-7F92A1B3';
    const url = buildRedirectUrl(id);
    expect(extractQrId(url)).toBe(id);
    expect(extractQrId(id)).toBe(id);
    expect(extractQrId('https://random-site.com/123')).toBeNull();
  });

  it('validates and normalizes destination URLs', () => {
    expect(validateDestinationUrl('https://g.page/r/example/review').valid).toBe(true);
    expect(validateDestinationUrl('instagram.com/visionwebtech').normalized).toBe(
      'https://instagram.com/visionwebtech'
    );
    expect(validateDestinationUrl('').valid).toBe(false);
    expect(validateDestinationUrl('ftp://example.com').valid).toBe(false);
  });
});
