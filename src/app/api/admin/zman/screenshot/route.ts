import { NextRequest, NextResponse } from 'next/server';
import { enrollments } from '@/lib/zman-db';
import fs from 'fs';

function isAuthenticated(req: NextRequest): boolean {
  const cookie = req.cookies.get('admin_session');
  return cookie?.value === 'authenticated';
}

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req)) return new NextResponse('Unauthorized', { status: 401 });

  const id = req.nextUrl.searchParams.get('id');
  if (!id) return new NextResponse('Missing id', { status: 400 });

  const enrollment = await enrollments.get(id);
  if (!enrollment) return new NextResponse('Not found', { status: 404 });

  // Prefer base64 stored in Firestore
  if (enrollment.paymentScreenshotData) {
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

  // Fall back to file path (local dev / legacy uploads)
  if (enrollment.paymentScreenshotPath && fs.existsSync(enrollment.paymentScreenshotPath)) {
    const buffer = fs.readFileSync(enrollment.paymentScreenshotPath);
    const ext = enrollment.paymentScreenshotPath.split('.').pop()?.toLowerCase();
    const mime = ext === 'pdf' ? 'application/pdf' : ext === 'png' ? 'image/png' : 'image/jpeg';
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': mime,
        'Content-Length': String(buffer.length),
        'Cache-Control': 'private, no-store',
      },
    });
  }

  return new NextResponse('Screenshot not available', { status: 404 });
}
