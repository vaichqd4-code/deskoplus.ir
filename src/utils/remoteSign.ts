import { RemoteSignPayload } from '../types/sanadino';

const REMOTE_SIGS_STORAGE_KEY = 'deskoplus_remote_sigs_v1';

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const normalized = b64.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeRemoteSignPayload(payload: RemoteSignPayload): string {
  try {
    // Keep URL lean by omitting massive logos while preserving core summary & party1 signature
    const compact: RemoteSignPayload = {
      ...payload,
      summaryClauses: payload.summaryClauses.slice(0, 6).map((c) => c.slice(0, 260)),
    };
    return toBase64Url(JSON.stringify(compact));
  } catch {
    return '';
  }
}

export function decodeRemoteSignPayload(encoded: string): RemoteSignPayload | null {
  try {
    if (!encoded) return null;
    const parsed = JSON.parse(fromBase64Url(encoded)) as RemoteSignPayload;
    if (!parsed || typeof parsed.trackingCode !== 'string' || typeof parsed.title !== 'string') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function encodeSignatureReturnToken(
  trackingCode: string,
  party2Sig: string,
  party2Mobile?: string
): string {
  try {
    return toBase64Url(JSON.stringify({ trackingCode, party2Sig, party2Mobile }));
  } catch {
    return '';
  }
}

export function decodeSignatureReturnToken(
  token: string
): { trackingCode: string; party2Sig: string; party2Mobile?: string } | null {
  try {
    if (!token) return null;
    const parsed = JSON.parse(fromBase64Url(token)) as {
      trackingCode?: string;
      party2Sig?: string;
      party2Mobile?: string;
    };
    if (!parsed?.trackingCode || !parsed?.party2Sig) return null;
    return {
      trackingCode: parsed.trackingCode,
      party2Sig: parsed.party2Sig,
      ...(parsed.party2Mobile ? { party2Mobile: parsed.party2Mobile } : {}),
    };
  } catch {
    return null;
  }
}

export function saveLocalRemoteSignature(
  trackingCode: string,
  party2Sig: string,
  party2Mobile?: string
): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(REMOTE_SIGS_STORAGE_KEY);
    const map: Record<string, { party2Sig: string; party2Mobile?: string; signedAt: string }> = raw
      ? JSON.parse(raw)
      : {};
    map[trackingCode] = {
      party2Sig,
      party2Mobile: party2Mobile || map[trackingCode]?.party2Mobile,
      signedAt: new Date().toISOString(),
    };
    localStorage.setItem(REMOTE_SIGS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function readLocalRemoteSignature(trackingCode: string): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(REMOTE_SIGS_STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, { party2Sig?: string }>;
    return map[trackingCode]?.party2Sig ?? null;
  } catch {
    return null;
  }
}

export function readLocalRemoteSignaturePayload(
  trackingCode: string
): { party2Sig: string; party2Mobile?: string } | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(REMOTE_SIGS_STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<
      string,
      { party2Sig?: string; party2Mobile?: string }
    >;
    const item = map[trackingCode];
    if (!item?.party2Sig) return null;
    return { party2Sig: item.party2Sig, party2Mobile: item.party2Mobile };
  } catch {
    return null;
  }
}
