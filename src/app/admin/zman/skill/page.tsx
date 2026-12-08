import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { skill } from '@/lib/zman-db';
import ZmanSkillBuilder from '@/components/zman/ZmanSkillBuilder';

export const metadata: Metadata = {
  title: 'ZMAN Skill Blueprint',
  robots: { index: false, follow: false },
};

export default async function SkillPage() {
  const cookieStore = await cookies();
  if (cookieStore.get('admin_session')?.value !== 'authenticated') {
    redirect('/admin/zman/login');
  }
  const existing = await skill.get();
  return <ZmanSkillBuilder existing={existing} />;
}
