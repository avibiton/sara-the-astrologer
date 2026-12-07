import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { enrollments } from '@/lib/zman-db';
import { sendActivationEmail } from '@/lib/zman-email';

function isAuthenticated(req: NextRequest): boolean {
  const cookie = req.cookies.get('admin_session');
  return cookie?.value === 'authenticated';
}

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ enrollments: enrollments.all() });
}

export async function PATCH(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, status, notes, renewalDate } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const updated = enrollments.update(id, {
    ...(status ? { status } : {}),
    ...(notes !== undefined ? { notes } : {}),
    ...(renewalDate ? { renewalDate } : {}),
    ...(status === 'active' ? {
      paymentConfirmedAt: new Date().toISOString(),
      activeSince: new Date().toISOString(),
    } : {}),
  });

  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Send activation email when status changes to active
  if (status === 'active') {
    sendActivationEmail(updated).catch(console.error);
  }

  return NextResponse.json({ success: true, enrollment: updated });
}
