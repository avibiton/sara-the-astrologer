import { NextRequest, NextResponse } from 'next/server';
import { enrollments } from '@/lib/zman-db';
import { bucket } from '@/lib/firebase';
import { sendPaymentScreenshotNotification } from '@/lib/zman-email';

// GET — look up enrollment for the renewal page (returns safe subset only)
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const enrollment = await enrollments.get(id);
  if (!enrollment || enrollment.status === 'cancelled') {
    return NextResponse.json({ error: 'Subscription not found' }, { status: 404 });
  }

  return NextResponse.json({
    id: enrollment.id,
    name: enrollment.name,
    package: enrollment.package,
    finalPrice: enrollment.finalPrice,
    renewalDate: enrollment.renewalDate,
    status: enrollment.status,
  });
}

// POST — submit renewal payment screenshot
export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const id = formData.get('id') as string;
  const file = formData.get('screenshot') as File | null;

  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  if (!file) return NextResponse.json({ error: 'Missing screenshot' }, { status: 400 });

  const enrollment = await enrollments.get(id);
  if (!enrollment) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const ext = file.name.split('.').pop() ?? 'jpg';
  const fileName = `renewals/${id}_${Date.now()}.${ext}`;

  try {
    const storageFile = bucket.file(fileName);
    await storageFile.save(buffer, { contentType: file.type, metadata: { cacheControl: 'private, max-age=0' } });
    const [signedUrl] = await storageFile.getSignedUrl({ action: 'read', expires: '01-01-2030' });
    await enrollments.update(id, {
      status: 'pending_confirmation',
      paymentScreenshotPath: signedUrl,
    });
    sendPaymentScreenshotNotification({ ...enrollment, status: 'pending_confirmation' }).catch(console.error);
    return NextResponse.json({ success: true });
  } catch {
    // Fallback: store inline if Storage unavailable
    const base64 = buffer.toString('base64');
    await enrollments.update(id, {
      status: 'pending_confirmation',
      paymentScreenshotData: base64,
      paymentScreenshotMime: file.type,
    });
    sendPaymentScreenshotNotification({ ...enrollment, status: 'pending_confirmation' }).catch(console.error);
    return NextResponse.json({ success: true });
  }
}
