import { NextRequest, NextResponse } from 'next/server';
import { skill } from '@/lib/zman-db';

function isAuthenticated(req: NextRequest): boolean {
  return req.cookies.get('admin_session')?.value === 'authenticated';
}

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const data = await skill.get();
  return NextResponse.json({ skill: data });
}

export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const saved = await skill.save(body);
  return NextResponse.json({ success: true, skill: saved });
}
