import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { forecasts } from '@/lib/zman-db';
import ZmanForecastsPanel from '@/components/zman/ZmanForecastsPanel';

export const metadata: Metadata = {
  title: 'ZMAN Forecasts',
  robots: { index: false, follow: false },
};

export default async function ForecastsPage() {
  const cookieStore = await cookies();
  if (cookieStore.get('admin_session')?.value !== 'authenticated') {
    redirect('/admin/zman/login');
  }
  const allForecasts = await forecasts.all();
  return <ZmanForecastsPanel forecasts={allForecasts} />;
}
