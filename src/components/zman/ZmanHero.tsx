'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import StarField from '@/components/ui/StarField';

export default function ZmanHero() {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden bg-[#090A1A]">
      <StarField count={120} className="z-0" />
      <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 rounded-full bg-[#321D3E]/30 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/3 w-80 h-80 rounded-full bg-[#CBAA68]/5 blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-24">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span
            className="block text-6xl md:text-8xl font-light text-[#CBAA68] mb-2"
            style={{ fontFamily: 'var(--font-cormorant), serif' }}
            aria-hidden="true"
          >
            זמן
          </span>
          <p className="text-[#CBAA68] tracking-[0.4em] uppercase text-xs mb-8">ZMAN · Monthly Cosmic Forecast</p>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="text-4xl sm:text-5xl md:text-6xl font-light leading-tight text-[#F6F0E7] mb-6"
          style={{ fontFamily: 'var(--font-cormorant), serif' }}
        >
          A Personalized Monthly Forecast<br />
          <span className="italic text-[#CBAA68]">Written for Your Chart Alone</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-[#B8A8C7] text-lg max-w-2xl mx-auto leading-relaxed mb-10"
        >
          Each month, Sara prepares a hand-crafted astrological forecast uniquely tailored to your natal chart — rooted in Jewish wisdom, Kabbalistic insight, and depth psychology.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            href="/zman/enroll"
            className="inline-block px-10 py-4 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-[11px] tracking-[0.25em] uppercase font-semibold hover:from-[#E2C88C] hover:to-[#CBAA68] transition-all shadow-[0_0_30px_rgba(203,170,104,0.25)]"
          >
            Enroll Now
          </Link>
          <a
            href="#pricing"
            className="inline-block px-10 py-4 border border-[#CBAA68]/40 text-[#CBAA68] text-[11px] tracking-[0.25em] uppercase hover:bg-[#CBAA68]/10 transition-all"
          >
            See Plans
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-6"
        >
          {['From $36/month', 'PDF or WhatsApp delivery', 'Cancel anytime'].map((b) => (
            <span key={b} className="flex items-center gap-2 text-[#4A3D5C] text-[11px] tracking-[0.15em] uppercase">
              <span className="w-1 h-1 rounded-full bg-[#CBAA68]/50" aria-hidden="true" />
              {b}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
