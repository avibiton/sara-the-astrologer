import { NextRequest, NextResponse } from 'next/server';
import { enrollments } from '@/lib/zman-db';
import { sendRenewalReminder } from '@/lib/zman-email';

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
    if (enrollment.status !== 'active' || !enrollment.renewalDate) continue;
    const renewal = new Date(enrollment.renewalDate);
    renewal.setHours(0, 0, 0, 0);
    const daysUntil = Math.round((renewal.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntil === 3 || daysUntil === 2 || daysUntil === 1) {
      await sendRenewalReminder(enrollment, daysUntil);
      sent.push(`${enrollment.name} (${daysUntil}d)`);
    }
  }

  return NextResponse.json({ success: true, sent });
}
