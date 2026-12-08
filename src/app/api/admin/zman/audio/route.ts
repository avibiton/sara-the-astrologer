import { NextRequest, NextResponse } from 'next/server';
import { forecasts } from '@/lib/zman-db';

function isAuthenticated(req: NextRequest): boolean {
  return req.cookies.get('admin_session')?.value === 'authenticated';
}

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req)) return new NextResponse('Unauthorized', { status: 401 });

  const id = req.nextUrl.searchParams.get('id');
  if (!id) return new NextResponse('Missing id', { status: 400 });

  const forecast = await forecasts.get(id);
  if (!forecast?.audioData) return new NextResponse('Audio not found', { status: 404 });

  const buffer = Buffer.from(forecast.audioData, 'base64');
  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Length': String(buffer.length),
      'Content-Disposition': `attachment; filename="forecast-${forecast.clientName.replace(/\s+/g, '-')}-${forecast.month}.mp3"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
