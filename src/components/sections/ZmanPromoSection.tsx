'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function ZmanPromoSection() {
  return (
    <section className="py-24 bg-[#090A1A] relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#CBAA68]/3 blur-[120px]" />
      </div>
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="border border-[#CBAA68]/15 p-10 md:p-16 text-center bg-[#0A0918]"
        >
          <span
            className="block text-5xl font-light text-[#CBAA68] mb-2"
            style={{ fontFamily: 'var(--font-cormorant), serif' }}
            aria-hidden="true"
          >
            זמן
          </span>
          <p className="text-[#CBAA68] tracking-[0.4em] uppercase text-xs mb-6">Introducing ZMAN</p>
          <h2
            className="text-3xl md:text-4xl font-light text-[#F6F0E7] mb-6 leading-tight"
            style={{ fontFamily: 'var(--font-cormorant), serif' }}
          >
            Your Monthly Personalized<br />
            <span className="italic text-[#CBAA68]">Cosmic Forecast</span>
          </h2>
          <p className="text-[#B8A8C7] leading-relaxed max-w-xl mx-auto mb-8">
            Subscribe to ZMAN and receive a hand-crafted monthly forecast tailored to your natal chart — rooted in Jewish wisdom, Kabbalistic insight, and depth psychology. From $36/month.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/zman"
              className="inline-block px-10 py-4 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-[11px] tracking-[0.25em] uppercase font-semibold hover:from-[#E2C88C] hover:to-[#CBAA68] transition-all"
            >
              Learn More
            </Link>
            <Link
              href="/zman/enroll"
              className="inline-block px-10 py-4 border border-[#CBAA68]/40 text-[#CBAA68] text-[11px] tracking-[0.25em] uppercase hover:bg-[#CBAA68]/10 transition-all"
            >
              Subscribe Now
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
            {['Monthly · Quarterly · Annual', 'PDF or WhatsApp', 'Cancel anytime'].map((b) => (
              <span key={b} className="flex items-center gap-2 text-[#4A3D5C] text-[11px] tracking-[0.15em] uppercase">
                <span className="w-1 h-1 rounded-full bg-[#CBAA68]/30" aria-hidden="true" />
                {b}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
