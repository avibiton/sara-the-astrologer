import { NextRequest, NextResponse } from 'next/server';
import { forecasts } from '@/lib/zman-db';
import { bucket } from '@/lib/firebase';
import { textToSpeech } from '@/lib/zman-elevenlabs';

function isAuthenticated(req: NextRequest): boolean {
  return req.cookies.get('admin_session')?.value === 'authenticated';
}

export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing forecast id' }, { status: 400 });

  const forecast = await forecasts.get(id);
  if (!forecast) return NextResponse.json({ error: 'Forecast not found' }, { status: 404 });

  try {
    const audioBuffer = await textToSpeech(forecast.draftText);

    // Upload to Firebase Storage
    const fileName = `forecasts/${id}.mp3`;
    const file = bucket.file(fileName);
    await file.save(audioBuffer, { contentType: 'audio/mpeg', metadata: { cacheControl: 'private, max-age=0' } });
    const [signedUrl] = await file.getSignedUrl({ action: 'read', expires: '01-01-2030' });

    await forecasts.update(id, { audioData: signedUrl });
    return NextResponse.json({ success: true, audioSize: audioBuffer.length });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Audio generation error:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
