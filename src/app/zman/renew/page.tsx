import type { Metadata } from 'next';
import { Suspense } from 'react';
import ZmanRenewForm from '@/components/zman/ZmanRenewForm';

export const metadata: Metadata = {
  title: 'Renew Your ZMAN Subscription',
  robots: { index: false, follow: false },
};

export default function RenewPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#090A1A] flex items-center justify-center">
        <p className="text-[#6B5A80] tracking-[0.2em] text-xs uppercase">Loading…</p>
      </div>
    }>
      <ZmanRenewForm />
    </Suspense>
  );
}
