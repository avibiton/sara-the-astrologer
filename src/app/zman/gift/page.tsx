import type { Metadata } from 'next';
import ZmanGiftForm from '@/components/zman/ZmanGiftForm';

export const metadata: Metadata = {
  title: 'Gift a ZMAN Subscription',
  description: 'Gift a personalized monthly astrology forecast subscription to someone you love.',
  robots: { index: false, follow: false },
};

export default function ZmanGiftPage() {
  return (
    <div className="min-h-screen bg-[#090A1A] py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-[#CBAA68] tracking-[0.4em] uppercase text-xs mb-3">ZMAN | זמן</p>
          <h1
            className="text-4xl font-light text-[#F6F0E7]"
            style={{ fontFamily: 'var(--font-cormorant), serif' }}
          >
            Gift a ZMAN Subscription
          </h1>
          <p className="text-[#B8A8C7] mt-3">Give the gift of monthly cosmic clarity — a digital gift certificate sent to their inbox.</p>
        </div>
        <ZmanGiftForm />
      </div>
    </div>
  );
}
