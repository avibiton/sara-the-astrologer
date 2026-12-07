import { NextRequest, NextResponse } from 'next/server';
import { enrollments } from '@/lib/zman-db';

function isAuthenticated(req: NextRequest): boolean {
  const cookie = req.cookies.get('admin_session');
  return cookie?.value === 'authenticated';
}

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req)) return new NextResponse('Unauthorized', { status: 401 });

  const id = req.nextUrl.searchParams.get('id');
  if (!id) return new NextResponse('Missing id', { status: 400 });

  const enrollment = await enrollments.get(id);
  if (!enrollment?.paymentScreenshotData) return new NextResponse('Not found', { status: 404 });

  const buffer = Buffer.from(enrollment.paymentScreenshotData, 'base64');
  const mime = enrollment.paymentScreenshotMime ?? 'image/jpeg';

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': mime,
      'Content-Length': String(buffer.length),
      'Cache-Control': 'private, no-store',
    },
  });
}
