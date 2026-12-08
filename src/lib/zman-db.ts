import { db } from '@/lib/firebase';
import type { ZmanEnrollment, ZmanGift, ZmanPromoCode, ZmanSkill, ZmanForecast, ForecastStatus } from '@/types/zman';
import { FieldValue } from 'firebase-admin/firestore';

// Firestore rejects undefined values — strip them before writing
function clean<T extends object>(obj: T): T {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as T;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Enrollments
export const enrollments = {
  async all(): Promise<ZmanEnrollment[]> {
    const snap = await db.collection('enrollments').orderBy('createdAt', 'desc').get();
    return snap.docs.map((d) => d.data() as ZmanEnrollment);
  },
  async get(id: string): Promise<ZmanEnrollment | undefined> {
    const doc = await db.collection('enrollments').doc(id).get();
    return doc.exists ? (doc.data() as ZmanEnrollment) : undefined;
  },
  async create(data: Omit<ZmanEnrollment, 'id' | 'createdAt'>): Promise<ZmanEnrollment> {
    const record: ZmanEnrollment = { id: generateId(), createdAt: new Date().toISOString(), ...data };
    await db.collection('enrollments').doc(record.id).set(clean(record));
    return record;
  },
  async update(id: string, patch: Partial<ZmanEnrollment>): Promise<ZmanEnrollment | null> {
    const ref = db.collection('enrollments').doc(id);
    const doc = await ref.get();
    if (!doc.exists) return null;
    await ref.update(clean(patch) as Record<string, unknown>);
    const updated = await ref.get();
    return updated.data() as ZmanEnrollment;
  },
  async delete(id: string): Promise<boolean> {
    const ref = db.collection('enrollments').doc(id);
    const doc = await ref.get();
    if (!doc.exists) return false;
    await ref.delete();
    return true;
  },
};

// Gifts
export const gifts = {
  async all(): Promise<ZmanGift[]> {
    const snap = await db.collection('gifts').orderBy('createdAt', 'desc').get();
    return snap.docs.map((d) => d.data() as ZmanGift);
  },
  async get(id: string): Promise<ZmanGift | undefined> {
    const doc = await db.collection('gifts').doc(id).get();
    return doc.exists ? (doc.data() as ZmanGift) : undefined;
  },
  async byGiftCode(code: string): Promise<ZmanGift | undefined> {
    const snap = await db.collection('gifts').where('giftCode', '==', code).limit(1).get();
    return snap.empty ? undefined : (snap.docs[0].data() as ZmanGift);
  },
  async create(data: Omit<ZmanGift, 'id' | 'createdAt'>): Promise<ZmanGift> {
    const record: ZmanGift = { id: generateId(), createdAt: new Date().toISOString(), ...data };
    await db.collection('gifts').doc(record.id).set(clean(record));
    return record;
  },
  async update(id: string, patch: Partial<ZmanGift>): Promise<ZmanGift | null> {
    const ref = db.collection('gifts').doc(id);
    const doc = await ref.get();
    if (!doc.exists) return null;
    await ref.update(patch as Record<string, unknown>);
    const updated = await ref.get();
    return updated.data() as ZmanGift;
  },
};

// Promo codes
export const promoCodes = {
  async all(): Promise<ZmanPromoCode[]> {
    const snap = await db.collection('promo_codes').get();
    const filePromos = snap.docs.map((d) => d.data() as ZmanPromoCode);
    const envPromos = [...parseEnvPromoCodes(), ...parseExistingClientCode()];
    const map = new Map<string, ZmanPromoCode>();
    for (const p of filePromos) map.set(p.code.toUpperCase(), p);
    for (const p of envPromos) map.set(p.code.toUpperCase(), { ...(map.get(p.code.toUpperCase()) ?? {}), ...p });
    return Array.from(map.values());
  },
  async validate(code: string, pkg?: string): Promise<ZmanPromoCode | null> {
    const all = await promoCodes.all();
    const promo = all.find((p) => p.code.toUpperCase() === code.toUpperCase());
    if (!promo || !promo.active) return null;
    if (promo.expiresAt && new Date(promo.expiresAt) < new Date()) return null;
    if (promo.maxUses !== undefined && promo.usedCount >= promo.maxUses) return null;
    if (pkg && promo.validPackages !== 'all' && !promo.validPackages.includes(pkg as 'monthly' | 'quarterly' | 'annual')) return null;
    return promo;
  },
  async incrementUsage(code: string): Promise<void> {
    const snap = await db.collection('promo_codes').where('code', '==', code.toUpperCase()).limit(1).get();
    if (!snap.empty) {
      await snap.docs[0].ref.update({ usedCount: FieldValue.increment(1) });
    }
  },
  async create(data: Omit<ZmanPromoCode, 'usedCount'>): Promise<ZmanPromoCode> {
    const record: ZmanPromoCode = { usedCount: 0, ...data };
    await db.collection('promo_codes').doc(record.code.toUpperCase()).set(record);
    return record;
  },
};

function parseEnvPromoCodes(): ZmanPromoCode[] {
  const raw = process.env.ZMAN_PROMO_CODES;
  if (!raw) return [];
  return raw.split(',').map((entry) => {
    const [code, discount, packages] = entry.trim().split(':');
    return {
      code: code.toUpperCase(),
      discountPercent: parseInt(discount, 10),
      validPackages: packages === 'all' ? ('all' as const) : (packages.split('|') as ('monthly' | 'quarterly' | 'annual')[]),
      usedCount: 0,
      active: true,
    };
  }).filter((p) => p.code && !isNaN(p.discountPercent));
}

function parseExistingClientCode(): ZmanPromoCode[] {
  const raw = process.env.ZMAN_EXISTING_CLIENT_CODE;
  if (!raw) return [];
  const [code, pricesPart] = raw.trim().split(':');
  if (!code || !pricesPart) return [];
  const fixedPrices: Partial<Record<'monthly' | 'quarterly' | 'annual', number>> = {};
  for (const entry of pricesPart.split(',')) {
    const [pkg, price] = entry.split('=');
    if (pkg && price) fixedPrices[pkg as 'monthly' | 'quarterly' | 'annual'] = parseInt(price, 10);
  }
  return [{
    code: code.toUpperCase(),
    discountPercent: 0,
    fixedPrices,
    validPackages: Object.keys(fixedPrices) as ('monthly' | 'quarterly' | 'annual')[],
    usedCount: 0,
    active: true,
    description: 'Existing client discount',
  }];
}

// Sara's Skill Blueprint (single document)
export const skill = {
  async get(): Promise<ZmanSkill | null> {
    const doc = await db.collection('zman_skill').doc('sara').get();
    return doc.exists ? (doc.data() as ZmanSkill) : null;
  },
  async save(data: Omit<ZmanSkill, 'updatedAt'>): Promise<ZmanSkill> {
    const record: ZmanSkill = { ...data, updatedAt: new Date().toISOString() };
    await db.collection('zman_skill').doc('sara').set(record);
    return record;
  },
};

// Forecasts
export const forecasts = {
  async all(): Promise<ZmanForecast[]> {
    const snap = await db.collection('zman_forecasts').orderBy('createdAt', 'desc').get();
    return snap.docs.map((d) => d.data() as ZmanForecast);
  },
  async byMonth(month: string): Promise<ZmanForecast[]> {
    const snap = await db.collection('zman_forecasts').where('month', '==', month).get();
    return snap.docs.map((d) => d.data() as ZmanForecast);
  },
  async get(id: string): Promise<ZmanForecast | undefined> {
    const doc = await db.collection('zman_forecasts').doc(id).get();
    return doc.exists ? (doc.data() as ZmanForecast) : undefined;
  },
  async create(data: Omit<ZmanForecast, 'id' | 'createdAt'>): Promise<ZmanForecast> {
    const record: ZmanForecast = { id: generateId(), createdAt: new Date().toISOString(), ...data };
    await db.collection('zman_forecasts').doc(record.id).set(clean(record));
    return record;
  },
  async update(id: string, patch: Partial<ZmanForecast>): Promise<ZmanForecast | null> {
    const ref = db.collection('zman_forecasts').doc(id);
    const doc = await ref.get();
    if (!doc.exists) return null;
    await ref.update(clean(patch) as Record<string, unknown>);
    const updated = await ref.get();
    return updated.data() as ZmanForecast;
  },
  async updateStatus(id: string, status: ForecastStatus): Promise<void> {
    const patch: Partial<ZmanForecast> = { status };
    if (status === 'approved') patch.approvedAt = new Date().toISOString();
    if (status === 'sent') patch.sentAt = new Date().toISOString();
    await db.collection('zman_forecasts').doc(id).update(patch);
  },
};

// File upload — store metadata in Firestore, file saved locally (or use Firebase Storage in prod)
export async function saveUploadedFile(buffer: Buffer, filename: string): Promise<string> {
  const fs = await import('fs');
  const path = await import('path');
  const uploadDir = '/tmp/zman-uploads';
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
  const safe = filename.replace(/[^a-z0-9.\-_]/gi, '_');
  const dest = path.join(uploadDir, `${Date.now()}_${safe}`);
  fs.writeFileSync(dest, buffer);
  return dest;
}
