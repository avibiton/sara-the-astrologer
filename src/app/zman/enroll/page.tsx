import type { Metadata } from 'next';
import { Suspense } from 'react';
import ZmanEnrollForm from '@/components/zman/ZmanEnrollForm';

export const metadata: Metadata = {
  title: 'Enroll in ZMAN | Monthly Forecast Subscription',
  description: 'Enroll in ZMAN, Sara\'s personalized monthly astrological forecast subscription.',
  robots: { index: false, follow: false },
};

export default function ZmanEnrollPage() {
  return (
    <div className="min-h-screen bg-[#090A1A] py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-[#CBAA68] tracking-[0.4em] uppercase text-xs mb-3">ZMAN | זמן</p>
          <h1
            className="text-4xl font-light text-[#F6F0E7]"
            style={{ fontFamily: 'var(--font-cormorant), serif' }}
          >
            Enroll in ZMAN
          </h1>
          <p className="text-[#B8A8C7] mt-3">Complete your enrollment below. Payment is via Zelle — simple and direct.</p>
        </div>
        <Suspense fallback={<div className="text-[#4A3D5C] text-center py-8">Loading…</div>}>
          <ZmanEnrollForm />
        </Suspense>
      </div>
    </div>
  );
}
