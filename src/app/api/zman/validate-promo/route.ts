import { NextRequest, NextResponse } from 'next/server';
import { promoCodes } from '@/lib/zman-db';

export async function POST(req: NextRequest) {
  try {
    const { code, package: pkg } = await req.json();
    if (!code) return NextResponse.json({ valid: false, error: 'No code provided' });

    const promo = await promoCodes.validate(code, pkg);
    if (!promo) return NextResponse.json({ valid: false, error: 'Invalid or expired code' });

    const fixedPrice = pkg && promo.fixedPrices ? promo.fixedPrices[pkg as 'monthly' | 'quarterly' | 'annual'] : undefined;
    return NextResponse.json({ valid: true, discountPercent: promo.discountPercent, fixedPrice });
  } catch {
    return NextResponse.json({ valid: false, error: 'Server error' }, { status: 500 });
  }
}
