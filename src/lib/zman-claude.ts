import Anthropic from '@anthropic-ai/sdk';
import type { ZmanSkill, ZmanEnrollment } from '@/types/zman';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function buildSystemPrompt(s: ZmanSkill): string {
  return `You are Sara, a professional astrologer who specializes in Kabbalistic and Hebrew astrological wisdom. You are writing a personalized monthly forecast for one of your ZMAN subscribers.

ASTROLOGICAL FRAMEWORK:
${s.framework}

VOICE & TONE:
${s.voice}

REPORT STRUCTURE:
${s.structure}

HOW TO HANDLE DIFFICULT TRANSITS:
${s.difficultTransits}

PHRASES YOU USE:
${s.phrasesToUse}

LANGUAGE TO AVOID:
${s.phrasesToAvoid}

Write in first person as Sara, addressing the client directly. The forecast should feel personal, warm, and grounded in their specific natal chart. Never use generic horoscope language.`;
}

function buildUserPrompt(enrollment: ZmanEnrollment, transits: string, depthGuide: string): string {
  return `Write a personalized monthly forecast for this client.

CLIENT DETAILS:
- Name: ${enrollment.name}
- Birth Date: ${enrollment.birthDate}
- Birth Time: ${enrollment.birthTime}
- Birth Location: ${enrollment.birthLocation}
- Subscription: ${enrollment.package} package

DEPTH GUIDANCE FOR THIS PACKAGE:
${depthGuide}

THIS MONTH'S KEY TRANSITS:
${transits}

Write the full forecast now. Address ${enrollment.name} by name. Make it specific to their natal chart and the transits listed.`;
}

export async function generateForecast(
  enrollment: ZmanEnrollment,
  transits: string,
  skill: ZmanSkill
): Promise<string> {
  const depthGuide =
    enrollment.package === 'annual' ? skill.depthAnnual :
    enrollment.package === 'quarterly' ? skill.depthQuarterly :
    skill.depthMonthly;

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1500,
    system: buildSystemPrompt(skill),
    messages: [{ role: 'user', content: buildUserPrompt(enrollment, transits, depthGuide) }],
  });

  const block = message.content[0];
  if (block.type !== 'text') throw new Error('Unexpected response type from Claude');
  return block.text;
}
