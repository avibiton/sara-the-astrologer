import { ElevenLabsClient } from 'elevenlabs';

// Split text into chunks at paragraph boundaries, max ~800 chars each
function splitIntoChunks(text: string, maxChars = 800): string[] {
  const paragraphs = text.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    if (!para.trim()) continue;
    if (current && (current + '\n\n' + para).length > maxChars) {
      chunks.push(current.trim());
      current = para;
    } else {
      current = current ? current + '\n\n' + para : para;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

async function convertChunk(client: ElevenLabsClient, voiceId: string, text: string): Promise<Buffer> {
  const stream = await client.textToSpeech.convert(voiceId, {
    text,
    model_id: 'eleven_multilingual_v2',
    voice_settings: { stability: 0.4, similarity_boost: 0.75 },
  });
  const parts: Buffer[] = [];
  for await (const chunk of stream) {
    parts.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(parts);
}

export async function textToSpeech(text: string): Promise<Buffer> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) throw new Error('ELEVENLABS_API_KEY is not set');
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!voiceId) throw new Error('ELEVENLABS_VOICE_ID is not set');
  const client = new ElevenLabsClient({ apiKey });

  const chunks = splitIntoChunks(text);
  const buffers = await Promise.all(chunks.map((chunk) => convertChunk(client, voiceId, chunk)));
  return Buffer.concat(buffers);
}
