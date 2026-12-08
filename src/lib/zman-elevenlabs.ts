import { ElevenLabsClient } from 'elevenlabs';

export async function textToSpeech(text: string): Promise<Buffer> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) throw new Error('ELEVENLABS_API_KEY is not set');
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!voiceId) throw new Error('ELEVENLABS_VOICE_ID is not set');
  const client = new ElevenLabsClient({ apiKey });

  const stream = await client.textToSpeech.convert(voiceId, {
    text,
    model_id: 'eleven_multilingual_v2',
    voice_settings: {
      stability: 0.5,
      similarity_boost: 0.75,
    },
  });

  const chunks: Buffer[] = [];
  try {
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
  } catch (streamErr: unknown) {
    const e = streamErr as { statusCode?: number; body?: unknown; message?: string };
    const detail = e.body ? JSON.stringify(e.body) : e.message;
    throw new Error(`ElevenLabs stream error (${e.statusCode ?? '?'}): ${detail}`);
  }
  return Buffer.concat(chunks);
}
