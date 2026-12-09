import { NextRequest, NextResponse } from 'next/server';
import { enrollments, skill, forecasts } from '@/lib/zman-db';
import { generateForecast } from '@/lib/zman-claude';

function isAuthenticated(req: NextRequest): boolean {
  return req.cookies.get('admin_session')?.value === 'authenticated';
}

export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { transits, month } = await req.json();
  if (!transits || !month) return NextResponse.json({ error: 'Missing transits or month' }, { status: 400 });

  const blueprintRaw = await skill.get();
  const blueprint = blueprintRaw ?? {
    framework: 'Western tropical astrology with Kabbalistic influences. Interprets natal chart in context of monthly transits.',
    voice: 'Warm, personal, and grounded. Speaks directly to the client with empathy and clarity.',
    structure: 'Open with the month\'s overarching theme, then highlight 2-3 key transit influences for this client, close with an empowering message.',
    difficultTransits: 'Acknowledge the challenge honestly, then reframe it as an opportunity for growth. Never catastrophize.',
    phrasesToUse: 'The stars illuminate, cosmic support, your chart invites, this month opens a door, pay attention to',
    phrasesToAvoid: 'You will, guaranteed, definitely, catastrophe, disaster, beware',
    depthMonthly: 'Focus on the most impactful transit. Keep it concise and actionable — 300-400 words.',
    depthQuarterly: 'Cover 3 key themes across the month. Include practical guidance — 500-600 words.',
    depthAnnual: 'Full portrait of the month with natal chart analysis. Deep and personal — 700-900 words.',
    updatedAt: new Date().toISOString(),
  };

  const activeEnrollments = (await enrollments.all()).filter((e) => e.status === 'active');
  if (activeEnrollments.length === 0) return NextResponse.json({ error: 'No active subscribers' }, { status: 400 });

  // Check for existing drafts this month to avoid duplicates
  const existing = await forecasts.byMonth(month);
  const existingIds = new Set(existing.map((f) => f.enrollmentId));

  const results: { name: string; id: string; error?: string }[] = [];

  for (const enrollment of activeEnrollments) {
    if (existingIds.has(enrollment.id)) {
      results.push({ name: enrollment.name, id: enrollment.id, error: 'Already generated' });
      continue;
    }
    try {
      const draftText = await generateForecast(enrollment, transits, blueprint);
      const forecast = await forecasts.create({
        enrollmentId: enrollment.id,
        clientName: enrollment.name,
        clientEmail: enrollment.email,
        clientPackage: enrollment.package,
        birthDate: enrollment.birthDate,
        birthTime: enrollment.birthTime,
        birthLocation: enrollment.birthLocation,
        month,
        transits,
        draftText,
        status: 'draft',
        deliveryFormat: enrollment.deliveryFormat,
        whatsappNumber: enrollment.whatsappNumber,
      });
      results.push({ name: enrollment.name, id: forecast.id });
    } catch (err) {
      console.error(`Forecast error for ${enrollment.name}:`, err);
      results.push({ name: enrollment.name, id: enrollment.id, error: String(err) });
    }
  }

  return NextResponse.json({ success: true, results });
}
