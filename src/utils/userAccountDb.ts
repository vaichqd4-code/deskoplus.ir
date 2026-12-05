import { PersistedUserRecord, SavedDocument, TrackingRegistryRecord, UserAccount } from '../types/sanadino';
import { normalizeDigits } from './numberToPersianWords';

export const DESKO_USERS_DB_KEY = 'deskoplus_users_db';
export const DESKO_ACTIVE_PHONE_KEY = 'deskoplus_active_phone';
const DAY_MS = 24 * 60 * 60 * 1000;

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

function resolveStorage(storage?: StorageLike): StorageLike | null {
  if (storage) return storage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function getCurrentMonthKey(nowMs = Date.now()): string {
  const d = new Date(nowMs);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function normalizeIranianPhone(raw: string): string {
  let digits = normalizeDigits(raw || '').replace(/[\s\-().+]/g, '').replace(/\D/g, '');
  if (digits.startsWith('0098')) {
    digits = '0' + digits.slice(4);
  } else if (digits.startsWith('98') && digits.length === 12) {
    digits = '0' + digits.slice(2);
  } else if (digits.length === 10 && digits.startsWith('9')) {
    digits = '0' + digits;
  }
  return digits;
}

export function isValidIranianPhone(raw: string): boolean {
  const norm = normalizeIranianPhone(raw);
  return /^09\d{9}$/.test(norm);
}

export function readUsersDb(storage?: StorageLike): Record<string, PersistedUserRecord> {
  const store = resolveStorage(storage);
  if (!store) return {};
  try {
    const raw = store.getItem(DESKO_USERS_DB_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, PersistedUserRecord>) : {};
  } catch {
    return {};
  }
}

export function writeUsersDb(db: Record<string, PersistedUserRecord>, storage?: StorageLike): void {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    store.setItem(DESKO_USERS_DB_KEY, JSON.stringify(db));
  } catch {
    // ignore storage quota limits
  }
}

export function seedInitialUsersDbIfEmpty(storage?: StorageLike, nowMs = Date.now()): void {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    if (store.getItem(DESKO_USERS_DB_KEY) !== null) return;
    const monthKey = getCurrentMonthKey(nowMs);
    const seedDb: Record<string, PersistedUserRecord> = {
      '09123456780': {
        phone: '09123456780',
        fullName: 'دفتر حقوقی دادآفرین',
        createdAt: new Date(nowMs - 45 * DAY_MS).toISOString(),
        lastLoginAt: new Date(nowMs - 2 * DAY_MS).toISOString(),
        plan: 'ultra',
        planDurationMonths: 3,
        planStartedAt: new Date(nowMs - 18 * DAY_MS).toISOString(),
        planExpiresAt: new Date(nowMs + 72 * DAY_MS).toISOString(),
        monthlyResumeCount: 2,
        monthlyResumeMonth: monthKey,
        unlockedResumeIds: [],
        unlockedToolExports: [],
        freeToolExportsUsed: 0,
        unlockedDocIds: [],
        archiveDocuments: [],
        trackingCodes: [],
      },
      '09354442211': {
        phone: '09354442211',
        fullName: 'استودیو طراحی ویستا',
        createdAt: new Date(nowMs - 25 * DAY_MS).toISOString(),
        lastLoginAt: new Date(nowMs - 1 * DAY_MS).toISOString(),
        plan: 'pro',
        planDurationMonths: 3,
        planStartedAt: new Date(nowMs - 11 * DAY_MS).toISOString(),
        planExpiresAt: new Date(nowMs + 79 * DAY_MS).toISOString(),
        monthlyResumeCount: 1,
        monthlyResumeMonth: monthKey,
        unlockedResumeIds: [],
        unlockedToolExports: [],
        freeToolExportsUsed: 0,
        unlockedDocIds: [],
        archiveDocuments: [],
        trackingCodes: [],
      },
    };
    writeUsersDb(seedDb, store);
  } catch {
    // ignore
  }
}

export function enforceRecordExpiration(
  record: PersistedUserRecord,
  nowMs = Date.now()
): { record: PersistedUserRecord; expiredFrom?: 'pro' | 'ultra'; changed: boolean } {
  if (record.plan === 'free') {
    return { record, changed: false };
  }
  if (record.planExpiresAt) {
    const expiresMs = Date.parse(record.planExpiresAt);
    if (!Number.isNaN(expiresMs) && expiresMs <= nowMs) {
      return {
        record: {
          ...record,
          plan: 'free',
        },
        expiredFrom: record.plan,
        changed: true,
      };
    }
  }
  return { record, changed: false };
}

export function createDefaultPersistedRecord(
  phone: string,
  nowMs = Date.now(),
  fullName?: string
): PersistedUserRecord {
  const nowIso = new Date(nowMs).toISOString();
  return {
    phone,
    fullName: fullName || 'کاربر گرامی دسکو پلاس',
    createdAt: nowIso,
    lastLoginAt: nowIso,
    plan: 'free',
    planDurationMonths: null,
    planStartedAt: null,
    planExpiresAt: null,
    monthlyResumeCount: 0,
    monthlyResumeMonth: getCurrentMonthKey(nowMs),
    unlockedResumeIds: [],
    unlockedToolExports: [],
    freeToolExportsUsed: 0,
    unlockedDocIds: [],
    archiveDocuments: [],
    trackingCodes: [],
  };
}

export function loginWithPhone(
  phoneRaw: string,
  options?: { storage?: StorageLike; nowMs?: number; fullName?: string }
): { record: PersistedUserRecord; expiredFrom?: 'pro' | 'ultra' } {
  const store = resolveStorage(options?.storage);
  const nowMs = options?.nowMs ?? Date.now();
  const phone = normalizeIranianPhone(phoneRaw);
  if (!isValidIranianPhone(phone)) {
    throw new Error('INVALID_IRANIAN_PHONE');
  }

  seedInitialUsersDbIfEmpty(store ?? undefined, nowMs);
  const db = readUsersDb(store ?? undefined);
  const existing = db[phone];
  const nowIso = new Date(nowMs).toISOString();

  const candidate: PersistedUserRecord = existing
    ? {
        ...createDefaultPersistedRecord(phone, nowMs, options?.fullName),
        ...existing,
        phone,
        fullName: existing.fullName || options?.fullName || 'کاربر گرامی دسکو پلاس',
        lastLoginAt: nowIso,
      }
    : createDefaultPersistedRecord(phone, nowMs, options?.fullName);

  const { record, expiredFrom } = enforceRecordExpiration(candidate, nowMs);
  db[phone] = record;
  writeUsersDb(db, store ?? undefined);

  if (store) {
    try {
      store.setItem(DESKO_ACTIVE_PHONE_KEY, phone);
    } catch {
      // ignore
    }
  }

  return { record, expiredFrom };
}

export function logoutActiveUser(storage?: StorageLike): void {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    // CRITICAL: Only remove active session pointer. Never delete or reset deskoplus_users_db!
    store.removeItem(DESKO_ACTIVE_PHONE_KEY);
  } catch {
    // ignore
  }
}

export function getActivePhone(storage?: StorageLike): string | null {
  const store = resolveStorage(storage);
  if (!store) return null;
  try {
    const raw = store.getItem(DESKO_ACTIVE_PHONE_KEY);
    if (!raw) return null;
    const norm = normalizeIranianPhone(raw);
    return isValidIranianPhone(norm) ? norm : null;
  } catch {
    return null;
  }
}

export function getActiveUserFromDb(
  storage?: StorageLike,
  nowMs = Date.now()
): { record: PersistedUserRecord | null; expiredFrom?: 'pro' | 'ultra' } {
  const store = resolveStorage(storage);
  const phone = getActivePhone(store ?? undefined);
  if (!phone) return { record: null };

  const db = readUsersDb(store ?? undefined);
  const existing = db[phone];
  if (!existing) return { record: null };

  const { record, expiredFrom, changed } = enforceRecordExpiration(existing, nowMs);
  if (changed) {
    db[phone] = record;
    writeUsersDb(db, store ?? undefined);
  }
  return { record, expiredFrom };
}

export function listAllUsersFromDb(
  storage?: StorageLike,
  nowMs = Date.now()
): PersistedUserRecord[] {
  const store = resolveStorage(storage);
  seedInitialUsersDbIfEmpty(store ?? undefined, nowMs);
  const db = readUsersDb(store ?? undefined);
  let mutated = false;
  const list: PersistedUserRecord[] = [];

  for (const [key, raw] of Object.entries(db)) {
    const { record, changed } = enforceRecordExpiration(raw, nowMs);
    if (changed) {
      db[key] = record;
      mutated = true;
    }
    list.push(record);
  }
  if (mutated) {
    writeUsersDb(db, store ?? undefined);
  }
  return list.sort((a, b) => Date.parse(b.lastLoginAt || b.createdAt) - Date.parse(a.lastLoginAt || a.createdAt));
}

export function updateUserPlanInDb(
  phoneRaw: string,
  plan: 'free' | 'pro' | 'ultra',
  durationMonths: 1 | 3 | null = 3,
  options?: { expireImmediately?: boolean; storage?: StorageLike; nowMs?: number; fullName?: string }
): PersistedUserRecord {
  const store = resolveStorage(options?.storage);
  const nowMs = options?.nowMs ?? Date.now();
  const phone = normalizeIranianPhone(phoneRaw);
  const db = readUsersDb(store ?? undefined);
  const current = db[phone] ?? createDefaultPersistedRecord(phone, nowMs, options?.fullName);

  const nowIso = new Date(nowMs).toISOString();
  const effectiveMonths: 1 | 3 | null = plan === 'free' ? null : durationMonths ?? 3;
  const durationDays = effectiveMonths === 1 ? 30 : effectiveMonths === 3 ? 90 : 0;

  let nextRecord: PersistedUserRecord;
  if (options?.expireImmediately) {
    nextRecord = {
      ...current,
      plan: 'free',
      planExpiresAt: new Date(nowMs - 60_000).toISOString(),
    };
  } else if (plan === 'free') {
    nextRecord = {
      ...current,
      plan: 'free',
      planDurationMonths: null,
      planExpiresAt: nowIso,
    };
  } else {
    nextRecord = {
      ...current,
      plan,
      planDurationMonths: effectiveMonths,
      planStartedAt: nowIso,
      planExpiresAt: new Date(nowMs + durationDays * DAY_MS).toISOString(),
    };
  }

  db[phone] = nextRecord;
  writeUsersDb(db, store ?? undefined);
  return nextRecord;
}

export function resetUserResumeQuotaInDb(
  phoneRaw: string,
  storage?: StorageLike,
  nowMs = Date.now()
): PersistedUserRecord | null {
  const store = resolveStorage(storage);
  const phone = normalizeIranianPhone(phoneRaw);
  const db = readUsersDb(store ?? undefined);
  const existing = db[phone];
  if (!existing) return null;
  const updated: PersistedUserRecord = {
    ...existing,
    monthlyResumeCount: 0,
    monthlyResumeMonth: getCurrentMonthKey(nowMs),
  };
  db[phone] = updated;
  writeUsersDb(db, store ?? undefined);
  return updated;
}

export function saveUserRecordPatchInDb(
  phoneRaw: string,
  patch: Partial<PersistedUserRecord>,
  storage?: StorageLike,
  nowMs = Date.now()
): PersistedUserRecord | null {
  const store = resolveStorage(storage);
  const phone = normalizeIranianPhone(phoneRaw);
  if (!isValidIranianPhone(phone)) return null;
  const db = readUsersDb(store ?? undefined);
  const existing = db[phone] ?? createDefaultPersistedRecord(phone, nowMs);
  const updated: PersistedUserRecord = {
    ...existing,
    ...patch,
    phone,
  };
  db[phone] = updated;
  writeUsersDb(db, store ?? undefined);
  return updated;
}

export function syncUserArchiveDocInDb(
  phoneRaw: string,
  doc: SavedDocument,
  trackingRecord?: TrackingRegistryRecord,
  storage?: StorageLike
): PersistedUserRecord | null {
  const store = resolveStorage(storage);
  const phone = normalizeIranianPhone(phoneRaw);
  if (!isValidIranianPhone(phone)) return null;
  const db = readUsersDb(store ?? undefined);
  const existing = db[phone] ?? createDefaultPersistedRecord(phone);

  // Strip massive inline base64 signatures if exceeding storage safety? Keep complete doc when possible.
  const nextDocs = [
    doc,
    ...(existing.archiveDocuments || []).filter((d) => d.trackingCode !== doc.trackingCode && d.id !== doc.id),
  ].slice(0, 60);

  const nextCodes = trackingRecord
    ? [
        trackingRecord,
        ...(existing.trackingCodes || []).filter(
          (tc) => tc.trackingCode.toUpperCase() !== trackingRecord.trackingCode.toUpperCase()
        ),
      ].slice(0, 120)
    : existing.trackingCodes || [];

  const updated: PersistedUserRecord = {
    ...existing,
    archiveDocuments: nextDocs,
    trackingCodes: nextCodes,
  };
  db[phone] = updated;
  writeUsersDb(db, store ?? undefined);
  return updated;
}

export function toUserAccount(record: PersistedUserRecord): UserAccount {
  return {
    phoneOrEmail: record.phone,
    fullName: record.fullName,
    plan: record.plan,
    planStartedAt: record.planStartedAt ?? undefined,
    planDurationDays:
      record.planDurationMonths === 1 ? 30 : record.planDurationMonths === 3 ? 90 : undefined,
    planExpiresAt: record.planExpiresAt ?? undefined,
    monthlyResumeCount: record.monthlyResumeCount ?? 0,
    monthlyResumeMonth: record.monthlyResumeMonth,
    unlockedResumeIds: record.unlockedResumeIds ?? [],
    unlockedToolExports: record.unlockedToolExports ?? [],
    freeToolExportsUsed: record.freeToolExportsUsed ?? 0,
    unlockedDocIds: record.unlockedDocIds ?? [],
    savedDocs: record.archiveDocuments ?? [],
  };
}
