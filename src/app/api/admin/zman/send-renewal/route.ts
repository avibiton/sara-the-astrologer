import { NextRequest, NextResponse } from 'next/server';
import { enrollments } from '@/lib/zman-db';
import { sendRenewalReminder } from '@/lib/zman-email';
import { ZMAN_PACKAGES } from '@/data/zman';

function getExpiryDate(enrollment: { renewalDate?: string; activeSince?: string; createdAt: string; package: string }): string | null {
  if (enrollment.renewalDate) return enrollment.renewalDate;
  const base = enrollment.activeSince ?? enrollment.createdAt;
  const months = ZMAN_PACKAGES.find((p) => p.id === enrollment.package)?.durationMonths ?? 1;
  const d = new Date(base);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

function isAuthenticated(req: NextRequest): boolean {
  return req.cookies.get('admin_session')?.value === 'authenticated';
}

export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const enrollment = await enrollments.get(id);
  if (!enrollment) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  await sendRenewalReminder(enrollment);
  return NextResponse.json({ success: true });
}

// Called by a daily cron to auto-send 3/2/1 day reminders
export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret');
  if (secret !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const all = await enrollments.all();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sent: string[] = [];
  for (const enrollment of all) {
    if (enrollment.status !== 'active') continue;
    const expiry = getExpiryDate(enrollment);
    if (!expiry) continue;
    // Auto-persist computed renewalDate if missing
    if (!enrollment.renewalDate) {
      await enrollments.update(enrollment.id, { renewalDate: expiry });
    }
    const renewal = new Date(expiry);
    renewal.setHours(0, 0, 0, 0);
    const daysUntil = Math.round((renewal.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntil === 3 || daysUntil === 2 || daysUntil === 1) {
      await sendRenewalReminder(enrollment, daysUntil);
      sent.push(`${enrollment.name} (${daysUntil}d)`);
    }
  }

  return NextResponse.json({ success: true, sent });
}
