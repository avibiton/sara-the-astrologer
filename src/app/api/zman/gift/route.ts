import { NextRequest, NextResponse } from 'next/server';
import { gifts, promoCodes } from '@/lib/zman-db';
import { sendGiftNotification, sendGiftConfirmation } from '@/lib/zman-email';
import { ZMAN_PACKAGES } from '@/data/zman';
import type { ZmanPackage } from '@/types/zman';

function generateGiftCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return 'ZMAN-' + Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { purchaserName, purchaserEmail, recipientName, recipientEmail, package: pkg, giftMessage, promoCode } = body;

    if (!purchaserName || !purchaserEmail || !recipientName || !recipientEmail || !pkg) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const pkgConfig = ZMAN_PACKAGES.find((p) => p.id === pkg);
    if (!pkgConfig) return NextResponse.json({ error: 'Invalid package' }, { status: 400 });

    let discountPercent = 0;
    if (promoCode) {
      const promo = await promoCodes.validate(promoCode, pkg);
      if (promo) {
        discountPercent = promo.discountPercent;
        await promoCodes.incrementUsage(promoCode);
      }
    }

    const finalPrice = Math.round(pkgConfig.price * (1 - discountPercent / 100));
    const giftCode = generateGiftCode();

    const gift = await gifts.create({
      purchaserName,
      purchaserEmail,
      recipientName,
      recipientEmail,
      package: pkg as ZmanPackage,
      giftMessage: giftMessage || undefined,
      basePrice: pkgConfig.price,
      finalPrice,
      promoCode: promoCode || undefined,
      discountPercent: discountPercent || undefined,
      status: 'pending_payment',
      giftCode,
    });

    sendGiftNotification(gift).catch(console.error);
    sendGiftConfirmation(gift).catch(console.error);

    return NextResponse.json({ success: true, giftId: gift.id, giftCode, finalPrice });
  } catch (err) {
    console.error('ZMAN gift error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
