import { NextRequest, NextResponse } from 'next/server';
import { enrollments, saveUploadedFile } from '@/lib/zman-db';
import { sendPaymentScreenshotNotification } from '@/lib/zman-email';

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const enrollmentId = form.get('enrollmentId') as string;
    const file = form.get('screenshot') as File | null;

    if (!enrollmentId) return NextResponse.json({ error: 'Missing enrollmentId' }, { status: 400 });

    const enrollment = await enrollments.get(enrollmentId);
    if (!enrollment) return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 });

    let screenshotPath: string | undefined;
    if (file && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      screenshotPath = await saveUploadedFile(buffer, file.name);
    }

    await enrollments.update(enrollmentId, {
      status: 'pending_confirmation',
      paymentScreenshotPath: screenshotPath,
    });

    const updated = await enrollments.get(enrollmentId);
    if (updated) sendPaymentScreenshotNotification(updated).catch(console.error);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Payment notify error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
