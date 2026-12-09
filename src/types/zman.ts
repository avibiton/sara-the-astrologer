export type ZmanPackage = 'monthly' | 'quarterly' | 'annual';
export type ZmanStatus = 'pending_payment' | 'pending_confirmation' | 'active' | 'paused' | 'cancelled';
export type GiftStatus = 'pending_payment' | 'pending_confirmation' | 'sent' | 'redeemed';

export interface ZmanEnrollment {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  package: ZmanPackage;
  promoCode?: string;
  discountPercent?: number;
  basePrice: number;
  finalPrice: number;
  deliveryFormat: 'pdf' | 'whatsapp';
  whatsappNumber?: string;
  status: ZmanStatus;
  paymentScreenshotPath?: string;
  paymentScreenshotData?: string;
  paymentScreenshotMime?: string;
  paymentConfirmedAt?: string;
  activeSince?: string;
  renewalDate?: string;
  notes?: string;
}

export interface ZmanGift {
  id: string;
  createdAt: string;
  purchaserName: string;
  purchaserEmail: string;
  recipientName: string;
  recipientEmail: string;
  package: ZmanPackage;
  giftMessage?: string;
  basePrice: number;
  finalPrice: number;
  promoCode?: string;
  discountPercent?: number;
  status: GiftStatus;
  giftCode: string;
  paymentScreenshotPath?: string;
  redeemedBy?: string;
  redeemedAt?: string;
}

export interface ZmanPromoCode {
  code: string;
  discountPercent: number;
  fixedPrices?: Partial<Record<ZmanPackage, number>>;
  validPackages: ZmanPackage[] | 'all';
  maxUses?: number;
  usedCount: number;
  expiresAt?: string;
  active: boolean;
  description?: string;
}

export interface ZmanSkill {
  framework: string;
  voice: string;
  structure: string;
  difficultTransits: string;
  phrasesToUse: string;
  phrasesToAvoid: string;
  depthMonthly: string;
  depthQuarterly: string;
  depthAnnual: string;
  updatedAt: string;
}

export type ForecastStatus = 'draft' | 'approved' | 'sent';

export interface ZmanForecast {
  id: string;
  enrollmentId: string;
  clientName: string;
  clientEmail: string;
  clientPackage: ZmanPackage;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  month: string;
  transits: string;
  draftText: string;
  status: ForecastStatus;
  createdAt: string;
  approvedAt?: string;
  sentAt?: string;
  audioData?: string;
  audioDuration?: number;
  deliveryFormat?: 'pdf' | 'whatsapp';
  whatsappNumber?: string;
}

export interface ZmanPackageConfig {
  id: ZmanPackage;
  name: string;
  hebrewName: string;
  durationMonths: number;
  price: number;
  description: string;
  highlights: string[];
  badge?: string;
}
