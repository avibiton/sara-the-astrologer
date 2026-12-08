'use client';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ZMAN_PACKAGES } from '@/data/zman';
import type { ZmanPackage } from '@/types/zman';

type Step = 1 | 2 | 3 | 4 | 5;

interface FormData {
  package: ZmanPackage | '';
  name: string;
  email: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  deliveryFormat: 'pdf' | 'whatsapp' | '';
  whatsappNumber: string;
  promoCode: string;
  giftCode: string;
}

const ZELLE_EMAIL = 'sara.the.astrologer@gmail.com';
const ZELLE_NAME = 'Sara Wigle';

export default function ZmanEnrollForm() {
  const params = useSearchParams();
  const fileRef = useRef<HTMLInputElement>(null);
  const [hasScreenshot, setHasScreenshot] = useState(false);

  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormData>({
    package: (params.get('package') as ZmanPackage) || '',
    name: '',
    email: '',
    birthDate: '',
    birthTime: '',
    birthLocation: '',
    deliveryFormat: '',
    whatsappNumber: '',
    promoCode: params.get('promo') || '',
    giftCode: params.get('gift') || '',
  });
  const [promoStatus, setPromoStatus] = useState<{ valid: boolean; discount: number; fixedPrice?: number; msg: string } | null>(null);
  const [enrollmentId, setEnrollmentId] = useState<string | null>(null);
  const [finalPrice, setFinalPrice] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [uploadDone, setUploadDone] = useState(false);

  const selectedPkg = ZMAN_PACKAGES.find((p) => p.id === form.package);

  function update(key: keyof FormData, val: string) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  async function validatePromo() {
    if (!form.promoCode) return;
    const res = await fetch('/api/zman/validate-promo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: form.promoCode, package: form.package }),
    });
    const data = await res.json();
    if (data.valid) {
      const msg = data.fixedPrice !== undefined
        ? `Special price applied: $${data.fixedPrice}`
        : `${data.discountPercent}% discount applied`;
      setPromoStatus({ valid: true, discount: data.discountPercent, fixedPrice: data.fixedPrice, msg });
    } else {
      setPromoStatus({ valid: false, discount: 0, msg: 'Invalid or expired code' });
    }
  }

  function computePrice(): number {
    if (!selectedPkg) return 0;
    if (form.giftCode) return 0;
    if (promoStatus?.valid && promoStatus.fixedPrice !== undefined) return promoStatus.fixedPrice;
    const disc = promoStatus?.valid ? promoStatus.discount : 0;
    return Math.round(selectedPkg.price * (1 - disc / 100));
  }

  async function handleEnroll() {
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/zman/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          promoCode: promoStatus?.valid ? form.promoCode : '',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setEnrollmentId(data.enrollmentId);
        setFinalPrice(data.finalPrice);
        setStep(4);
      } else {
        setError(data.error || 'Something went wrong. Please try again.');
      }
    } catch {
      setError('Network error. Please try again.');
    }
    setSubmitting(false);
  }

  async function handlePaymentUpload() {
    setSubmitting(true);
    setError('');
    const file = fileRef.current?.files?.[0];
    const fd = new FormData();
    fd.append('enrollmentId', enrollmentId!);
    if (file) fd.append('screenshot', file);

    try {
      const res = await fetch('/api/zman/payment-notify', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        setUploadDone(true);
        setStep(5);
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch {
      setError('Network error');
    }
    setSubmitting(false);
  }

  function canProceed(): boolean {
    if (step === 1) return !!form.package;
    if (step === 2) {
      return !!(form.name && form.email && form.birthDate && form.birthLocation && form.deliveryFormat &&
        (form.deliveryFormat !== 'whatsapp' || form.whatsappNumber));
    }
    return true;
  }

  const stepLabels = ['Package', 'Your Info', 'Promo Code', 'Payment', 'Done'];

  return (
    <div>
      {/* Progress */}
      <div className="flex items-center justify-between mb-10 relative">
        <div className="absolute top-4 left-0 right-0 h-px bg-[#CBAA68]/10" aria-hidden="true" />
        {stepLabels.map((label, i) => {
          const s = (i + 1) as Step;
          const active = step === s;
          const done = step > s;
          return (
            <div key={label} className="relative flex flex-col items-center gap-2 z-10">
              <div
                className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs transition-all ${
                  done
                    ? 'bg-[#CBAA68] border-[#CBAA68] text-[#090A1A]'
                    : active
                    ? 'border-[#CBAA68] text-[#CBAA68] bg-[#090A1A]'
                    : 'border-[#CBAA68]/20 text-[#4A3D5C] bg-[#090A1A]'
                }`}
              >
                {done ? '✓' : s}
              </div>
              <span className={`text-[9px] tracking-[0.15em] uppercase ${active ? 'text-[#CBAA68]' : 'text-[#4A3D5C]'}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Step 1: Package */}
      {step === 1 && (
        <div>
          <h2 className="text-2xl font-light text-[#F6F0E7] mb-6" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
            Choose Your Plan
          </h2>
          <div className="space-y-4">
            {ZMAN_PACKAGES.map((pkg) => (
              <button
                key={pkg.id}
                type="button"
                onClick={() => update('package', pkg.id)}
                className={`w-full text-left p-5 border transition-all ${
                  form.package === pkg.id
                    ? 'border-[#CBAA68] bg-[#CBAA68]/5'
                    : 'border-[#CBAA68]/15 bg-[#0A0918] hover:border-[#CBAA68]/30'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    {pkg.badge && (
                      <span className="inline-block px-2 py-0.5 bg-[#CBAA68]/15 text-[#CBAA68] text-[9px] tracking-[0.2em] uppercase mb-2">
                        {pkg.badge}
                      </span>
                    )}
                    <p className="text-[#F6F0E7] font-light" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
                      {pkg.name} <span className="text-[#6B5A80] text-sm">({pkg.hebrewName})</span>
                    </p>
                    <p className="text-[#B8A8C7] text-sm mt-1">{pkg.description}</p>
                  </div>
                  <div className="text-right ml-4 shrink-0">
                    <span className="text-2xl text-[#CBAA68]" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
                      ${pkg.price}
                    </span>
                    <p className="text-[#6B5A80] text-xs">{pkg.durationMonths === 1 ? '/mo' : `/${pkg.durationMonths}mo`}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Personal Info */}
      {step === 2 && (
        <div>
          <h2 className="text-2xl font-light text-[#F6F0E7] mb-6" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
            Your Information
          </h2>
          <p className="text-[#B8A8C7] text-sm mb-6">
            Sara uses your birth details to personalize every monthly forecast. Please provide as accurately as possible.
          </p>
          <div className="space-y-4">
            <Field label="Full Name *">
              <input
                type="text"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                className="w-full bg-[#0A0918] border border-[#CBAA68]/20 text-[#F6F0E7] px-4 py-3 text-sm focus:outline-none focus:border-[#CBAA68]/60 placeholder:text-[#4A3D5C]"
                placeholder="Your full name"
              />
            </Field>
            <Field label="Email Address *">
              <input
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                className="w-full bg-[#0A0918] border border-[#CBAA68]/20 text-[#F6F0E7] px-4 py-3 text-sm focus:outline-none focus:border-[#CBAA68]/60 placeholder:text-[#4A3D5C]"
                placeholder="your@email.com"
              />
            </Field>
            <Field label="Birth Date *">
              <input
                type="date"
                value={form.birthDate}
                onChange={(e) => update('birthDate', e.target.value)}
                className="w-full bg-[#0A0918] border border-[#CBAA68]/20 text-[#F6F0E7] px-4 py-3 text-sm focus:outline-none focus:border-[#CBAA68]/60"
              />
            </Field>
            <Field label="Birth Time (as exact as possible)">
              <input
                type="time"
                value={form.birthTime}
                onChange={(e) => update('birthTime', e.target.value)}
                className="w-full bg-[#0A0918] border border-[#CBAA68]/20 text-[#F6F0E7] px-4 py-3 text-sm focus:outline-none focus:border-[#CBAA68]/60"
              />
              <p className="text-[#4A3D5C] text-xs mt-1">Leave blank if unknown</p>
            </Field>
            <Field label="Birth Location (City, Country) *">
              <input
                type="text"
                value={form.birthLocation}
                onChange={(e) => update('birthLocation', e.target.value)}
                className="w-full bg-[#0A0918] border border-[#CBAA68]/20 text-[#F6F0E7] px-4 py-3 text-sm focus:outline-none focus:border-[#CBAA68]/60 placeholder:text-[#4A3D5C]"
                placeholder="e.g. New York, USA"
              />
            </Field>
            <Field label="Preferred Delivery Format *">
              <div className="flex gap-4">
                {['pdf', 'whatsapp'].map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => update('deliveryFormat', fmt)}
                    className={`flex-1 py-3 border text-sm uppercase tracking-[0.15em] transition-all ${
                      form.deliveryFormat === fmt
                        ? 'border-[#CBAA68] text-[#CBAA68] bg-[#CBAA68]/5'
                        : 'border-[#CBAA68]/20 text-[#6B5A80] hover:border-[#CBAA68]/40'
                    }`}
                  >
                    {fmt === 'pdf' ? '📄 PDF (Email)' : '💬 WhatsApp'}
                  </button>
                ))}
              </div>
            </Field>
            {form.deliveryFormat === 'whatsapp' && (
              <Field label="WhatsApp Number *">
                <input
                  type="tel"
                  value={form.whatsappNumber}
                  onChange={(e) => update('whatsappNumber', e.target.value)}
                  className="w-full bg-[#0A0918] border border-[#CBAA68]/20 text-[#F6F0E7] px-4 py-3 text-sm focus:outline-none focus:border-[#CBAA68]/60 placeholder:text-[#4A3D5C]"
                  placeholder="+1 (212) 555-0123"
                />
              </Field>
            )}
          </div>
        </div>
      )}

      {/* Step 3: Promo Code */}
      {step === 3 && (
        <div>
          <h2 className="text-2xl font-light text-[#F6F0E7] mb-6" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
            Promo Code
          </h2>
          <p className="text-[#B8A8C7] text-sm mb-6">Have a promo or gift code? Enter it below. Otherwise, skip to payment.</p>
          <div className="space-y-6">
            <Field label="Promo Code (optional)">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.promoCode}
                  onChange={(e) => { update('promoCode', e.target.value.toUpperCase()); setPromoStatus(null); }}
                  className="flex-1 bg-[#0A0918] border border-[#CBAA68]/20 text-[#F6F0E7] px-4 py-3 text-sm focus:outline-none focus:border-[#CBAA68]/60 uppercase placeholder:text-[#4A3D5C] placeholder:normal-case"
                  placeholder="Enter code"
                />
                <button
                  type="button"
                  onClick={validatePromo}
                  disabled={!form.promoCode}
                  className="px-6 py-3 border border-[#CBAA68]/40 text-[#CBAA68] text-xs tracking-[0.2em] uppercase hover:bg-[#CBAA68]/10 disabled:opacity-40 transition-all"
                >
                  Apply
                </button>
              </div>
              {promoStatus && (
                <p className={`text-sm mt-2 ${promoStatus.valid ? 'text-green-400' : 'text-red-400'}`}>
                  {promoStatus.msg}
                </p>
              )}
            </Field>
            <Field label="Gift Code (optional)">
              <input
                type="text"
                value={form.giftCode}
                onChange={(e) => update('giftCode', e.target.value.toUpperCase())}
                className="w-full bg-[#0A0918] border border-[#CBAA68]/20 text-[#F6F0E7] px-4 py-3 text-sm focus:outline-none focus:border-[#CBAA68]/60 uppercase placeholder:text-[#4A3D5C] placeholder:normal-case"
                placeholder="ZMAN-XXXXXXXX"
              />
              <p className="text-[#4A3D5C] text-xs mt-1">If you received a digital gift certificate, enter the code here</p>
            </Field>

            {/* Order summary */}
            <div className="border border-[#CBAA68]/15 p-5 bg-[#0A0918]">
              <p className="text-[#CBAA68] text-xs tracking-[0.2em] uppercase mb-3">Order Summary</p>
              <div className="flex justify-between text-sm text-[#B8A8C7] mb-2">
                <span>{selectedPkg?.name} subscription</span>
                <span>${selectedPkg?.price}</span>
              </div>
              {promoStatus?.valid && (
                <div className="flex justify-between text-sm text-green-400 mb-2">
                  <span>Promo ({form.promoCode})</span>
                  <span>−{promoStatus.discount}%</span>
                </div>
              )}
              {form.giftCode && (
                <div className="flex justify-between text-sm text-green-400 mb-2">
                  <span>Gift Code</span>
                  <span>−100%</span>
                </div>
              )}
              <div className="border-t border-[#CBAA68]/10 pt-2 mt-2 flex justify-between">
                <span className="text-[#F6F0E7]">Total</span>
                <span className="text-[#CBAA68] text-lg" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
                  ${computePrice()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Payment */}
      {step === 4 && enrollmentId && (
        <div>
          <h2 className="text-2xl font-light text-[#F6F0E7] mb-2" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
            {finalPrice === 0 ? 'Confirm Your Enrollment' : 'Complete Payment via Zelle'}
          </h2>
          {finalPrice !== null && finalPrice > 0 && (
            <>
              <p className="text-[#B8A8C7] text-sm mb-6">
                Send <strong className="text-[#CBAA68]">${finalPrice}</strong> via Zelle to Sara, then upload your payment screenshot below.
              </p>
              <div className="border border-[#CBAA68]/15 p-6 bg-[#0A0918] mb-6">
                <p className="text-[#CBAA68] text-xs tracking-[0.2em] uppercase mb-4">Zelle Payment Details</p>
                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  <div className="flex flex-col items-center gap-2">
                    <div className="relative w-40 h-40 shrink-0 border border-[#CBAA68]/20">
                      <Image
                        src="/images/zelle-payment.jpg"
                        alt="Zelle QR code"
                        fill
                        className="object-contain"
                        sizes="160px"
                      />
                    </div>
                    <a
                      href="https://enroll.zellepay.com/qr-codes?data=ewogICJuYW1lIiA6ICJTQVJBIiwKICAiYWN0aW9uIiA6ICJwYXltZW50IiwKICAidG9rZW4iIDogIjcxODk3NDIyMDIiCn0="
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#CBAA68] text-xs tracking-[0.15em] uppercase border border-[#CBAA68]/30 px-4 py-2 hover:bg-[#CBAA68]/10 transition-all text-center w-full"
                    >
                      Pay with Zelle →
                    </a>
                  </div>
                  <div>
                    <p className="text-[#B8A8C7] text-sm mb-3">Scan the QR code or send manually:</p>
                    <table className="text-sm">
                      <tbody>
                        <tr>
                          <td className="text-[#6B5A80] pr-4 py-1">Zelle Name</td>
                          <td className="text-[#F6F0E7]">{ZELLE_NAME}</td>
                        </tr>
                        <tr>
                          <td className="text-[#6B5A80] pr-4 py-1">Zelle Email</td>
                          <td className="text-[#F6F0E7]">{ZELLE_EMAIL}</td>
                        </tr>
                        <tr>
                          <td className="text-[#6B5A80] pr-4 py-1">Amount</td>
                          <td className="text-[#CBAA68] font-semibold">${finalPrice}</td>
                        </tr>
                        <tr>
                          <td className="text-[#6B5A80] pr-4 py-1">Memo</td>
                          <td className="text-[#F6F0E7]">ZMAN {selectedPkg?.name}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-[#CBAA68] text-xs tracking-[0.2em] uppercase mb-2">
                  Upload Payment Screenshot *
                </label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setHasScreenshot(!!e.target.files?.length)}
                  className="w-full text-[#B8A8C7] text-sm file:mr-4 file:py-2 file:px-4 file:border file:border-[#CBAA68]/40 file:text-[#CBAA68] file:text-xs file:tracking-[0.15em] file:uppercase file:bg-transparent file:cursor-pointer hover:file:bg-[#CBAA68]/10"
                />
              </div>
            </>
          )}
          {finalPrice === 0 && (
            <p className="text-[#B8A8C7] text-sm mb-6">
              Your gift code or promo covers the full amount — no payment needed. Click confirm to complete your enrollment.
            </p>
          )}
          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
          <button
            type="button"
            onClick={handlePaymentUpload}
            disabled={submitting || (finalPrice !== null && finalPrice > 0 && !hasScreenshot)}
            className="w-full py-4 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-[11px] tracking-[0.25em] uppercase font-semibold hover:from-[#E2C88C] hover:to-[#CBAA68] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {submitting ? 'Submitting…' : finalPrice === 0 ? 'Confirm Enrollment' : 'Submit Payment Screenshot'}
          </button>
        </div>
      )}

      {/* Step 5: Confirmation */}
      {step === 5 && (
        <div className="text-center py-8">
          <div className="text-5xl mb-6" aria-hidden="true">✦</div>
          <h2 className="text-3xl font-light text-[#F6F0E7] mb-4" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
            Enrollment Received
          </h2>
          <p className="text-[#B8A8C7] leading-relaxed mb-4 max-w-md mx-auto">
            Thank you, {form.name}. Sara has been notified and will confirm your payment within 24 hours.
          </p>
          <p className="text-[#B8A8C7] text-sm mb-8">
            A confirmation email has been sent to <strong className="text-[#F6F0E7]">{form.email}</strong>.
            Your first forecast will arrive within a few days of confirmation.
          </p>
          <Link
            href="/zman"
            className="inline-block px-8 py-3 border border-[#CBAA68]/40 text-[#CBAA68] text-[11px] tracking-[0.25em] uppercase hover:bg-[#CBAA68]/10 transition-all"
          >
            Back to ZMAN
          </Link>
        </div>
      )}

      {/* Nav buttons */}
      {step < 4 && (
        <div className="flex justify-between mt-10 pt-6 border-t border-[#CBAA68]/10">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as Step)}
              className="px-6 py-3 border border-[#CBAA68]/20 text-[#6B5A80] text-xs tracking-[0.2em] uppercase hover:border-[#CBAA68]/40 hover:text-[#CBAA68] transition-all"
            >
              ← Back
            </button>
          ) : (
            <div />
          )}
          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s + 1) as Step)}
              disabled={!canProceed()}
              className="px-8 py-3 border border-[#CBAA68]/40 text-[#CBAA68] text-xs tracking-[0.2em] uppercase hover:bg-[#CBAA68]/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Continue →
            </button>
          ) : step === 3 ? (
            <button
              type="button"
              onClick={handleEnroll}
              disabled={submitting || !canProceed()}
              className="px-8 py-3 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-xs tracking-[0.2em] uppercase font-semibold hover:from-[#E2C88C] hover:to-[#CBAA68] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {submitting ? 'Processing…' : 'Proceed to Payment →'}
            </button>
          ) : null}
        </div>
      )}

      {error && step < 4 && (
        <p className="text-red-400 text-sm mt-4">{error}</p>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[#CBAA68] text-xs tracking-[0.2em] uppercase mb-2">{label}</label>
      {children}
    </div>
  );
}
