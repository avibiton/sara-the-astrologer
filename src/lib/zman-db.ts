import fs from 'fs';
import path from 'path';
import type { ZmanEnrollment, ZmanGift, ZmanPromoCode } from '@/types/zman';

// Data is stored in zman-data/ at project root (gitignored — private client data)
// For Vercel production: replace with Vercel KV, Supabase, or Neon Postgres
const DATA_DIR = path.join(process.cwd(), 'zman-data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readFile<T>(name: string): T[] {
  ensureDirs();
  const file = path.join(DATA_DIR, `${name}.json`);
  if (!fs.existsSync(file)) return [];
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    return [];
  }
}

function writeFile<T>(name: string, data: T[]): void {
  ensureDirs();
  fs.writeFileSync(path.join(DATA_DIR, `${name}.json`), JSON.stringify(data, null, 2));
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Enrollments
export const enrollments = {
  all(): ZmanEnrollment[] {
    return readFile<ZmanEnrollment>('enrollments').sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },
  get(id: string): ZmanEnrollment | undefined {
    return readFile<ZmanEnrollment>('enrollments').find((e) => e.id === id);
  },
  create(data: Omit<ZmanEnrollment, 'id' | 'createdAt'>): ZmanEnrollment {
    const list = readFile<ZmanEnrollment>('enrollments');
    const record: ZmanEnrollment = { id: generateId(), createdAt: new Date().toISOString(), ...data };
    list.push(record);
    writeFile('enrollments', list);
    return record;
  },
  update(id: string, patch: Partial<ZmanEnrollment>): ZmanEnrollment | null {
    const list = readFile<ZmanEnrollment>('enrollments');
    const idx = list.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch };
    writeFile('enrollments', list);
    return list[idx];
  },
};

// Gifts
export const gifts = {
  all(): ZmanGift[] {
    return readFile<ZmanGift>('gifts').sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },
  get(id: string): ZmanGift | undefined {
    return readFile<ZmanGift>('gifts').find((g) => g.id === id);
  },
  byGiftCode(code: string): ZmanGift | undefined {
    return readFile<ZmanGift>('gifts').find((g) => g.giftCode === code);
  },
  create(data: Omit<ZmanGift, 'id' | 'createdAt'>): ZmanGift {
    const list = readFile<ZmanGift>('gifts');
    const record: ZmanGift = { id: generateId(), createdAt: new Date().toISOString(), ...data };
    list.push(record);
    writeFile('gifts', list);
    return record;
  },
  update(id: string, patch: Partial<ZmanGift>): ZmanGift | null {
    const list = readFile<ZmanGift>('gifts');
    const idx = list.findIndex((g) => g.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch };
    writeFile('gifts', list);
    return list[idx];
  },
};

// Promo codes — seeded from ZMAN_PROMO_CODES and ZMAN_EXISTING_CLIENT_CODE env vars
export const promoCodes = {
  all(): ZmanPromoCode[] {
    const filePromos = readFile<ZmanPromoCode>('promo_codes');
    const envPromos = [...parseEnvPromoCodes(), ...parseExistingClientCode()];
    const map = new Map<string, ZmanPromoCode>();
    for (const p of filePromos) map.set(p.code.toUpperCase(), p);
    for (const p of envPromos) map.set(p.code.toUpperCase(), { ...(map.get(p.code.toUpperCase()) ?? {}), ...p });
    return Array.from(map.values());
  },
  validate(code: string, pkg?: string): ZmanPromoCode | null {
    const all = promoCodes.all();
    const promo = all.find((p) => p.code.toUpperCase() === code.toUpperCase());
    if (!promo || !promo.active) return null;
    if (promo.expiresAt && new Date(promo.expiresAt) < new Date()) return null;
    if (promo.maxUses !== undefined && promo.usedCount >= promo.maxUses) return null;
    if (pkg && promo.validPackages !== 'all' && !promo.validPackages.includes(pkg as 'monthly' | 'quarterly' | 'annual')) return null;
    return promo;
  },
  incrementUsage(code: string): void {
    const list = readFile<ZmanPromoCode>('promo_codes');
    const idx = list.findIndex((p) => p.code.toUpperCase() === code.toUpperCase());
    if (idx !== -1) {
      list[idx].usedCount = (list[idx].usedCount ?? 0) + 1;
      writeFile('promo_codes', list);
    }
  },
  create(data: Omit<ZmanPromoCode, 'usedCount'>): ZmanPromoCode {
    const list = readFile<ZmanPromoCode>('promo_codes');
    const record: ZmanPromoCode = { usedCount: 0, ...data };
    list.push(record);
    writeFile('promo_codes', list);
    return record;
  },
};

// Parse ZMAN_PROMO_CODES env var — format: "CODE1:20:all,CODE2:10:monthly"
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

// Parse ZMAN_EXISTING_CLIENT_CODE env var — format: "CODENAME:monthly=79,quarterly=210"
// Creates a code with per-package fixed prices (not percentage-based)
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

// File upload helper
export async function saveUploadedFile(buffer: Buffer, filename: string): Promise<string> {
  ensureDirs();
  const safe = filename.replace(/[^a-z0-9.\-_]/gi, '_');
  const dest = path.join(UPLOADS_DIR, `${Date.now()}_${safe}`);
  fs.writeFileSync(dest, buffer);
  return dest;
}
