import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import ZmanAdminDashboard from '@/components/zman/ZmanAdminDashboard';
import { enrollments, gifts } from '@/lib/zman-db';

export const metadata: Metadata = {
  title: 'ZMAN Admin Dashboard',
  robots: { index: false, follow: false },
};

export default async function AdminZmanPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session');

  if (session?.value !== 'authenticated') {
    redirect('/admin/zman/login');
  }

  const allEnrollments = await enrollments.all();
  const allGifts = await gifts.all();

  return <ZmanAdminDashboard enrollments={allEnrollments} gifts={allGifts} />;
}
