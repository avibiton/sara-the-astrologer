import { NextRequest, NextResponse } from 'next/server';
import { enrollments } from '@/lib/zman-db';
import { sendActivationEmail } from '@/lib/zman-email';
import { ZMAN_PACKAGES } from '@/data/zman';

function computeRenewalDate(pkg: string, fromDate: Date): string {
  const months = ZMAN_PACKAGES.find((p) => p.id === pkg)?.durationMonths ?? 1;
  const d = new Date(fromDate);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

export async function DELETE(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  const ok = await enrollments.delete(id);
  if (!ok) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}

function isAuthenticated(req: NextRequest): boolean {
  const cookie = req.cookies.get('admin_session');
  return cookie?.value === 'authenticated';
}

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ enrollments: await enrollments.all() });
}

export async function PATCH(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, status, notes, renewalDate, name, email, package: pkg, deliveryFormat, whatsappNumber } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const updated = await enrollments.update(id, {
    ...(name ? { name } : {}),
    ...(email ? { email } : {}),
    ...(pkg ? { package: pkg } : {}),
    ...(status ? { status } : {}),
    ...(notes !== undefined ? { notes } : {}),
    ...(renewalDate ? { renewalDate } : {}),
    ...(deliveryFormat ? { deliveryFormat } : {}),
    ...(whatsappNumber !== undefined ? { whatsappNumber } : {}),
    ...(status === 'active' ? {
      paymentConfirmedAt: new Date().toISOString(),
      activeSince: new Date().toISOString(),
      renewalDate: renewalDate || computeRenewalDate(pkg || 'monthly', new Date()),
    } : {}),
  });

  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (status === 'active') {
    sendActivationEmail(updated).catch(console.error);
  }

  return NextResponse.json({ success: true, enrollment: updated });
}
