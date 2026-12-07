import { NextRequest, NextResponse } from 'next/server';
import { gifts } from '@/lib/zman-db';
import { sendGiftCertificate } from '@/lib/zman-email';

function isAuthenticated(req: NextRequest): boolean {
  const cookie = req.cookies.get('admin_session');
  return cookie?.value === 'authenticated';
}

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ gifts: gifts.all() });
}

export async function PATCH(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, status } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const updated = gifts.update(id, { status });
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Send gift certificate when payment confirmed
  if (status === 'sent') {
    sendGiftCertificate(updated).catch(console.error);
  }

  return NextResponse.json({ success: true, gift: updated });
}
