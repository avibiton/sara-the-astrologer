import { NextRequest, NextResponse } from 'next/server';
import { forecasts } from '@/lib/zman-db';
import { sendMonthlyForecast } from '@/lib/zman-email';

function isAuthenticated(req: NextRequest): boolean {
  return req.cookies.get('admin_session')?.value === 'authenticated';
}

export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, editedText } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing forecast id' }, { status: 400 });

  const forecast = await forecasts.get(id);
  if (!forecast) return NextResponse.json({ error: 'Forecast not found' }, { status: 404 });
  if (forecast.status === 'sent') return NextResponse.json({ error: 'Already sent' }, { status: 400 });

  const textToSend = editedText?.trim() || forecast.draftText;

  // Save any edits and mark approved before sending
  await forecasts.update(id, { draftText: textToSend, status: 'approved', approvedAt: new Date().toISOString() });

  // Attach audio buffer if available
  const audioBuffer = forecast.audioData ? Buffer.from(forecast.audioData, 'base64') : undefined;

  await sendMonthlyForecast(forecast.clientName, forecast.clientEmail, forecast.month, textToSend, audioBuffer);
  await forecasts.updateStatus(id, 'sent');

  return NextResponse.json({ success: true });
}

// Update draft text without sending
export async function PATCH(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id, draftText } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  const updated = await forecasts.update(id, { draftText });
  return NextResponse.json({ success: true, forecast: updated });
}
