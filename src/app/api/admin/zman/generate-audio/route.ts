import { NextRequest, NextResponse } from 'next/server';
import { forecasts } from '@/lib/zman-db';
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

  const audioBuffer = await textToSpeech(forecast.draftText);
  const audioData = audioBuffer.toString('base64');

  await forecasts.update(id, { audioData });

  return NextResponse.json({ success: true, audioSize: audioBuffer.length });
}
