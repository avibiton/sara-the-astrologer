'use client';
import { useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ZMAN_PACKAGES } from '@/data/zman';
import type { ZmanPackage } from '@/types/zman';

const ZELLE_EMAIL = 'sara.the.astrologer@gmail.com';
const ZELLE_NAME = 'Sara Wigle';

export default function ZmanGiftForm() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [form, setForm] = useState({
    purchaserName: '',
    purchaserEmail: '',
    recipientName: '',
    recipientEmail: '',
    package: '' as ZmanPackage | '',
    giftMessage: '',
    promoCode: '',
  });
  const [giftCode, setGiftCode] = useState('');
  const [finalPrice, setFinalPrice] = useState<number | null>(null);
  const [giftId, setGiftId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const selectedPkg = ZMAN_PACKAGES.find((p) => p.id === form.package);

  function update(key: keyof typeof form, val: string) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  function canProceedStep1() {
    return !!(form.purchaserName && form.purchaserEmail && form.recipientName && form.recipientEmail && form.package);
  }

  async function handleSubmit() {
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/zman/gift', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setGiftCode(data.giftCode);
        setFinalPrice(data.finalPrice);
        setGiftId(data.giftId);
        setStep(3);
      } else {
        setError(data.error || 'Something went wrong');
      }
    } catch {
      setError('Network error');
    }
    setSubmitting(false);
  }

  async function handlePaymentNotify() {
    setSubmitting(true);
    setError('');
    const file = fileRef.current?.files?.[0];
    const fd = new FormData();
    fd.append('enrollmentId', giftId);
    if (file) fd.append('screenshot', file);
    try {
      const res = await fetch('/api/zman/payment-notify', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) setStep(4);
      else setError(data.error || 'Upload failed');
    } catch {
      setError('Network error');
    }
    setSubmitting(false);
  }

  return (
    <div>
      {/* Step 1: Gift details */}
      {step === 1 && (
        <div className="space-y-5">
          <h2 className="text-2xl font-light text-[#F6F0E7] mb-6" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
            Gift Details
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Your Name *">
              <input type="text" value={form.purchaserName} onChange={(e) => update('purchaserName', e.target.value)}
                className={INPUT} placeholder="Your name" />
            </Field>
            <Field label="Your Email *">
              <input type="email" value={form.purchaserEmail} onChange={(e) => update('purchaserEmail', e.target.value)}
                className={INPUT} placeholder="your@email.com" />
            </Field>
            <Field label="Recipient Name *">
              <input type="text" value={form.recipientName} onChange={(e) => update('recipientName', e.target.value)}
                className={INPUT} placeholder="Their name" />
            </Field>
            <Field label="Recipient Email *">
              <input type="email" value={form.recipientEmail} onChange={(e) => update('recipientEmail', e.target.value)}
                className={INPUT} placeholder="their@email.com" />
            </Field>
          </div>
          <Field label="Package *">
            <div className="space-y-3">
              {ZMAN_PACKAGES.map((pkg) => (
                <button key={pkg.id} type="button" onClick={() => update('package', pkg.id)}
                  className={`w-full text-left p-4 border transition-all flex justify-between items-center ${
                    form.package === pkg.id ? 'border-[#CBAA68] bg-[#CBAA68]/5' : 'border-[#CBAA68]/15 bg-[#0A0918] hover:border-[#CBAA68]/30'
                  }`}>
                  <div>
                    {pkg.badge && <span className="text-[9px] tracking-[0.2em] uppercase text-[#CBAA68] mr-2">{pkg.badge} ·</span>}
                    <span className="text-[#F6F0E7] text-sm">{pkg.name}</span>
                  </div>
                  <span className="text-[#CBAA68]" style={{ fontFamily: 'var(--font-cormorant), serif' }}>${pkg.price}</span>
                </button>
              ))}
            </div>
          </Field>
          <Field label="Personal Message (optional)">
            <textarea value={form.giftMessage} onChange={(e) => update('giftMessage', e.target.value)}
              rows={3} className={INPUT} placeholder="A note to include in the gift certificate…" />
          </Field>
          <button type="button" onClick={() => setStep(2)} disabled={!canProceedStep1()}
            className="w-full py-4 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-[11px] tracking-[0.25em] uppercase font-semibold hover:from-[#E2C88C] hover:to-[#CBAA68] disabled:opacity-50 disabled:cursor-not-allowed transition-all">
            Continue to Review →
          </button>
        </div>
      )}

      {/* Step 2: Review & Submit */}
      {step === 2 && (
        <div>
          <h2 className="text-2xl font-light text-[#F6F0E7] mb-6" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
            Review Your Gift
          </h2>
          <div className="border border-[#CBAA68]/15 p-6 bg-[#0A0918] mb-6 space-y-3 text-sm">
            <Row label="From" value={`${form.purchaserName} (${form.purchaserEmail})`} />
            <Row label="To" value={`${form.recipientName} (${form.recipientEmail})`} />
            <Row label="Package" value={selectedPkg?.name ?? ''} />
            <Row label="Total" value={`$${selectedPkg?.price}`} gold />
            {form.giftMessage && (
              <div className="pt-3 border-t border-[#CBAA68]/10">
                <p className="text-[#6B5A80] text-xs uppercase tracking-widest mb-1">Message</p>
                <p className="text-[#B8A8C7] italic">{form.giftMessage}</p>
              </div>
            )}
          </div>
          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
          <div className="flex gap-4">
            <button type="button" onClick={() => setStep(1)} className="flex-1 py-3 border border-[#CBAA68]/20 text-[#6B5A80] text-xs tracking-[0.2em] uppercase hover:border-[#CBAA68]/40 hover:text-[#CBAA68] transition-all">
              ← Edit
            </button>
            <button type="button" onClick={handleSubmit} disabled={submitting}
              className="flex-1 py-3 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-xs tracking-[0.2em] uppercase font-semibold disabled:opacity-50 transition-all">
              {submitting ? 'Processing…' : 'Confirm Gift →'}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Payment */}
      {step === 3 && (
        <div>
          <h2 className="text-2xl font-light text-[#F6F0E7] mb-2" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
            Complete Payment
          </h2>
          <p className="text-[#B8A8C7] text-sm mb-6">
            Send <strong className="text-[#CBAA68]">${finalPrice}</strong> via Zelle to Sara, then upload your payment screenshot.
          </p>
          <div className="border border-[#CBAA68]/15 p-6 bg-[#0A0918] mb-6">
            <p className="text-[#CBAA68] text-xs tracking-[0.2em] uppercase mb-4">Zelle Payment Details</p>
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="relative w-40 h-40 shrink-0 border border-[#CBAA68]/20">
                <Image src="/images/zelle-payment.jpg" alt="Zelle QR code" fill className="object-contain" sizes="160px" />
              </div>
              <table className="text-sm">
                <tbody>
                  <tr><td className="text-[#6B5A80] pr-4 py-1">Name</td><td className="text-[#F6F0E7]">{ZELLE_NAME}</td></tr>
                  <tr><td className="text-[#6B5A80] pr-4 py-1">Email</td><td className="text-[#F6F0E7]">{ZELLE_EMAIL}</td></tr>
                  <tr><td className="text-[#6B5A80] pr-4 py-1">Amount</td><td className="text-[#CBAA68] font-semibold">${finalPrice}</td></tr>
                  <tr><td className="text-[#6B5A80] pr-4 py-1">Memo</td><td className="text-[#F6F0E7]">ZMAN Gift</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <Field label="Payment Screenshot *">
            <input ref={fileRef} type="file" accept="image/*,.pdf"
              className="w-full text-[#B8A8C7] text-sm file:mr-4 file:py-2 file:px-4 file:border file:border-[#CBAA68]/40 file:text-[#CBAA68] file:text-xs file:tracking-[0.15em] file:uppercase file:bg-transparent file:cursor-pointer hover:file:bg-[#CBAA68]/10" />
          </Field>
          {error && <p className="text-red-400 text-sm mt-3 mb-2">{error}</p>}
          <button type="button" onClick={handlePaymentNotify} disabled={submitting}
            className="w-full mt-6 py-4 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-[11px] tracking-[0.25em] uppercase font-semibold disabled:opacity-50 transition-all">
            {submitting ? 'Submitting…' : 'Submit Payment Screenshot'}
          </button>
        </div>
      )}

      {/* Step 4: Done */}
      {step === 4 && (
        <div className="text-center py-8">
          <div className="text-5xl mb-6" aria-hidden="true">✦</div>
          <h2 className="text-3xl font-light text-[#F6F0E7] mb-4" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
            Gift Submitted
          </h2>
          <p className="text-[#B8A8C7] leading-relaxed mb-2 max-w-md mx-auto">
            Once Sara confirms your payment, a gift certificate will be sent to <strong className="text-[#F6F0E7]">{form.recipientEmail}</strong>.
          </p>
          <p className="text-[#B8A8C7] text-sm mb-8">
            A confirmation has been sent to <strong className="text-[#F6F0E7]">{form.purchaserEmail}</strong>.
          </p>
          <Link href="/zman" className="inline-block px-8 py-3 border border-[#CBAA68]/40 text-[#CBAA68] text-[11px] tracking-[0.25em] uppercase hover:bg-[#CBAA68]/10 transition-all">
            Back to ZMAN
          </Link>
        </div>
      )}
    </div>
  );
}

const INPUT = 'w-full bg-[#0A0918] border border-[#CBAA68]/20 text-[#F6F0E7] px-4 py-3 text-sm focus:outline-none focus:border-[#CBAA68]/60 placeholder:text-[#4A3D5C]';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[#CBAA68] text-xs tracking-[0.2em] uppercase mb-2">{label}</label>
      {children}
    </div>
  );
}

function Row({ label, value, gold }: { label: string; value: string; gold?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-[#6B5A80]">{label}</span>
      <span className={gold ? 'text-[#CBAA68] text-lg' : 'text-[#F6F0E7]'}
        style={gold ? { fontFamily: 'var(--font-cormorant), serif' } : undefined}>{value}</span>
    </div>
  );
}
