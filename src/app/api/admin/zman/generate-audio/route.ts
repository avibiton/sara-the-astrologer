import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { forecasts } from '@/lib/zman-db';
import { bucket } from '@/lib/firebase';
import { textToSpeech } from '@/lib/zman-elevenlabs';

function isAuthenticated(req: NextRequest): boolean {
  return req.cookies.get('admin_session')?.value === 'authenticated';
}

async function generateVoiceOverview(forecastText: string): Promise<string> {
  const client = new Anthropic();
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 600,
    messages: [{
      role: 'user',
      content: `You are Sara, a warm and insightful astrologer. Based on this monthly forecast, write a spoken overview of no more than 300 words (approximately 2 minutes when read aloud).

Write it in first person as Sara speaking directly to the client. Make it warm, personal, and conversational — as if you're speaking to them. Highlight the most important themes and guidance. Do NOT start with "Hello" or generic openers. Begin directly with the most resonant astrological insight.

Forecast:
${forecastText}

Spoken overview (300 words max):`,
    }],
  });
  const block = response.content[0];
  if (block.type !== 'text') throw new Error('Unexpected response type from Claude');
  return block.text.trim();
}

export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing forecast id' }, { status: 400 });

  const forecast = await forecasts.get(id);
  if (!forecast) return NextResponse.json({ error: 'Forecast not found' }, { status: 404 });

  try {
    const voiceScript = await generateVoiceOverview(forecast.draftText);
    const audioBuffer = await textToSpeech(voiceScript);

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
