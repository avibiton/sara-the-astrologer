import type { Metadata } from 'next';
import Link from 'next/link';
import { ZMAN_PACKAGES, ZMAN_FAQS } from '@/data/zman';
import ZmanHero from '@/components/zman/ZmanHero';
import ZmanPackageCard from '@/components/zman/ZmanPackageCard';

export const metadata: Metadata = {
  title: 'ZMAN | זמן — Monthly Cosmic Forecast',
  description:
    'Subscribe to ZMAN, Sara Wigle\'s personalized monthly astrology forecast. Each month, receive a hand-crafted cosmic forecast tailored to your natal chart — through the lens of Jewish wisdom and depth psychology.',
  robots: { index: true, follow: true },
  openGraph: {
    title: 'ZMAN | זמן — Monthly Cosmic Forecast by Sara the Astrologer',
    description:
      'A personalized monthly forecast subscription rooted in Jewish astrological wisdom, Kabbalistic insight, and depth psychology.',
  },
};

export default function ZmanPage() {
  return (
    <>
      <ZmanHero />

      {/* What is ZMAN */}
      <section className="py-24 bg-[#090A1A]" id="about">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[#CBAA68] tracking-[0.25em] uppercase text-xs mb-4">What is ZMAN?</p>
          <h2
            className="text-3xl md:text-5xl font-light text-[#F6F0E7] mb-8 leading-tight"
            style={{ fontFamily: 'var(--font-cormorant), serif' }}
          >
            Time is the Canvas.<br />
            <span className="italic text-[#CBAA68]">Your Chart is the Brush.</span>
          </h2>
          <p className="text-[#B8A8C7] leading-relaxed text-lg mb-6">
            ZMAN (זמן — Hebrew for <em>time</em>) is a personalized monthly forecast subscription. Each month, Sara prepares a hand-crafted written forecast uniquely tailored to your natal chart — drawing on Jewish astrological wisdom, Kabbalistic insight, and depth psychology.
          </p>
          <p className="text-[#B8A8C7] leading-relaxed text-lg">
            Unlike generic horoscopes, every ZMAN forecast speaks to your chart specifically: your transits, your timing windows, your soul themes for the month ahead.
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-gradient-to-b from-[#090A1A] to-[#0D0B1E]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-[#CBAA68] tracking-[0.25em] uppercase text-xs mb-4">What You Receive</p>
            <h2
              className="text-3xl md:text-4xl font-light text-[#F6F0E7]"
              style={{ fontFamily: 'var(--font-cormorant), serif' }}
            >
              Your Monthly Forecast Includes
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                symbol: '☽',
                title: 'Natal Chart Analysis',
                desc: 'Every forecast is rooted in your unique natal chart — not a generic sun sign overview.',
              },
              {
                symbol: '✦',
                title: 'Monthly Transits',
                desc: 'The planetary movements of the month, interpreted through your personal placements.',
              },
              {
                symbol: '◈',
                title: 'Key Dates & Windows',
                desc: 'Specific dates when the sky aligns with your chart for action, reflection, or connection.',
              },
              {
                symbol: '🕎',
                title: 'Jewish Astrological Wisdom',
                desc: 'Forecasts grounded in Torah values, Rosh Chodesh rhythms, and Kabbalistic perspective.',
              },
              {
                symbol: '⟡',
                title: 'Soul Themes',
                desc: 'The deeper spiritual and psychological thread running through your month.',
              },
              {
                symbol: '📄',
                title: 'PDF or WhatsApp Delivery',
                desc: 'Choose the format that works for you — email PDF or directly via WhatsApp.',
              },
            ].map((b) => (
              <div
                key={b.title}
                className="p-6 border border-[#CBAA68]/10 bg-[#0D0B1E] hover:border-[#CBAA68]/30 transition-colors"
              >
                <span className="text-2xl block mb-3" aria-hidden="true">{b.symbol}</span>
                <h3
                  className="text-[#E2C88C] text-lg font-light mb-2"
                  style={{ fontFamily: 'var(--font-cormorant), serif' }}
                >
                  {b.title}
                </h3>
                <p className="text-[#B8A8C7] text-sm leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 bg-[#0D0B1E]" id="pricing">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-[#CBAA68] tracking-[0.25em] uppercase text-xs mb-4">Choose Your Plan</p>
            <h2
              className="text-3xl md:text-4xl font-light text-[#F6F0E7]"
              style={{ fontFamily: 'var(--font-cormorant), serif' }}
            >
              Subscription Plans
            </h2>
            <p className="text-[#B8A8C7] mt-4">All plans include full personalized monthly forecasts. Cancel anytime.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {ZMAN_PACKAGES.map((pkg) => (
              <ZmanPackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </div>
      </section>

      {/* Gift Section */}
      <section className="py-24 bg-gradient-to-b from-[#0D0B1E] to-[#090A1A]" id="gift">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border border-[#CBAA68]/15 p-10 md:p-16 text-center bg-[#0A0918]">
            <span className="text-3xl block mb-4" aria-hidden="true">✦</span>
            <p className="text-[#CBAA68] tracking-[0.25em] uppercase text-xs mb-4">Give the Gift of Cosmic Clarity</p>
            <h2
              className="text-3xl md:text-4xl font-light text-[#F6F0E7] mb-6"
              style={{ fontFamily: 'var(--font-cormorant), serif' }}
            >
              Gift a ZMAN Subscription
            </h2>
            <p className="text-[#B8A8C7] leading-relaxed mb-8 max-w-xl mx-auto">
              Know someone who would love a monthly personalized forecast? Gift them a ZMAN subscription. A beautiful digital gift certificate is sent directly to their inbox.
            </p>
            <Link
              href="/zman/gift"
              className="inline-block px-10 py-4 border border-[#CBAA68]/40 text-[#CBAA68] text-[11px] tracking-[0.25em] uppercase hover:bg-[#CBAA68]/10 transition-all"
            >
              Purchase a Gift
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 bg-[#090A1A]" id="faq">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-[#CBAA68] tracking-[0.25em] uppercase text-xs mb-4">Questions</p>
            <h2
              className="text-3xl md:text-4xl font-light text-[#F6F0E7]"
              style={{ fontFamily: 'var(--font-cormorant), serif' }}
            >
              Frequently Asked
            </h2>
          </div>
          <div className="space-y-6">
            {ZMAN_FAQS.map((faq) => (
              <div key={faq.q} className="border-b border-[#CBAA68]/10 pb-6">
                <h3
                  className="text-[#E2C88C] text-lg font-light mb-2"
                  style={{ fontFamily: 'var(--font-cormorant), serif' }}
                >
                  {faq.q}
                </h3>
                <p className="text-[#B8A8C7] text-sm leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-gradient-to-b from-[#090A1A] to-[#181126] text-center">
        <div className="max-w-2xl mx-auto px-4">
          <p className="text-[#CBAA68] tracking-[0.25em] uppercase text-xs mb-4">Begin Your Journey</p>
          <h2
            className="text-4xl md:text-5xl font-light text-[#F6F0E7] mb-6"
            style={{ fontFamily: 'var(--font-cormorant), serif' }}
          >
            Ready to Subscribe?
          </h2>
          <p className="text-[#B8A8C7] mb-10 leading-relaxed">
            Choose your plan and receive your first personalized forecast within days.
          </p>
          <Link
            href="/zman/enroll"
            className="inline-block px-12 py-4 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-[11px] tracking-[0.25em] uppercase font-semibold hover:from-[#E2C88C] hover:to-[#CBAA68] transition-all shadow-[0_0_30px_rgba(203,170,104,0.2)]"
          >
            Enroll Now
          </Link>
        </div>
      </section>
    </>
  );
}
