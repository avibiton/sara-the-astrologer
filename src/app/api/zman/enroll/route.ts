import { NextRequest, NextResponse } from 'next/server';
import { enrollments, promoCodes } from '@/lib/zman-db';
import { sendEnrollmentNotification, sendEnrollmentConfirmation } from '@/lib/zman-email';
import { ZMAN_PACKAGES } from '@/data/zman';
import type { ZmanPackage } from '@/types/zman';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, birthDate, birthTime, birthLocation, package: pkg, deliveryFormat, whatsappNumber, promoCode, giftCode } = body;

    if (!name || !email || !birthDate || !birthLocation || !pkg || !deliveryFormat) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const pkgConfig = ZMAN_PACKAGES.find((p) => p.id === pkg);
    if (!pkgConfig) return NextResponse.json({ error: 'Invalid package' }, { status: 400 });

    let discountPercent = 0;
    let finalPrice = pkgConfig.price;

    if (promoCode) {
      const promo = promoCodes.validate(promoCode, pkg);
      if (promo) {
        discountPercent = promo.discountPercent;
        // Use fixed price if set for this package, else apply percentage
        const fixedPrice = promo.fixedPrices?.[pkg as 'monthly' | 'quarterly' | 'annual'];
        finalPrice = fixedPrice !== undefined ? fixedPrice : Math.round(pkgConfig.price * (1 - discountPercent / 100));
        promoCodes.incrementUsage(promoCode);
      }
    }

    // Gift codes give 100% discount
    if (giftCode) finalPrice = 0;

    const enrollment = enrollments.create({
      name,
      email,
      birthDate,
      birthTime: birthTime || 'Unknown',
      birthLocation,
      package: pkg as ZmanPackage,
      promoCode: promoCode || undefined,
      discountPercent: discountPercent || undefined,
      basePrice: pkgConfig.price,
      finalPrice,
      deliveryFormat,
      whatsappNumber: deliveryFormat === 'whatsapp' ? whatsappNumber : undefined,
      status: finalPrice === 0 ? 'pending_confirmation' : 'pending_payment',
    });

    // Fire emails — don't block on failure
    sendEnrollmentNotification(enrollment).catch(console.error);
    sendEnrollmentConfirmation(enrollment).catch(console.error);

    return NextResponse.json({ success: true, enrollmentId: enrollment.id, finalPrice });
  } catch (err) {
    console.error('ZMAN enroll error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
