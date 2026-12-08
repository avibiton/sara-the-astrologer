'use client';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { ZMAN_PACKAGES } from '@/data/zman';

const ZELLE_EMAIL = 'sara.the.astrologer@gmail.com';
const ZELLE_NAME = 'Sara Wigle';

interface SubscriptionInfo {
  id: string;
  name: string;
  package: string;
  finalPrice: number;
  renewalDate?: string;
  status: string;
}

function packageName(id: string) {
  return ZMAN_PACKAGES.find((p) => p.id === id)?.name ?? id;
}

function fmt(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function daysUntil(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function ZmanRenewForm() {
  const params = useSearchParams();
  const fileRef = useRef<HTMLInputElement>(null);
  const [info, setInfo] = useState<SubscriptionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'info' | 'upload' | 'done'>('info');
  const [hasFile, setHasFile] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const id = params.get('id');

  useEffect(() => {
    if (!id) { setError('No subscription ID provided.'); setLoading(false); return; }
    fetch(`/api/zman/renew?id=${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setInfo(data);
        setLoading(false);
      })
      .catch(() => { setError('Could not load subscription.'); setLoading(false); });
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fileRef.current?.files?.[0] || !id) return;
    setSubmitting(true);
    const form = new FormData();
    form.append('id', id);
    form.append('screenshot', fileRef.current.files[0]);
    const res = await fetch('/api/zman/renew', { method: 'POST', body: form });
    const data = await res.json();
    if (data.success) setStep('done');
    else setError(data.error ?? 'Something went wrong. Please try again.');
    setSubmitting(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090A1A] flex items-center justify-center">
        <p className="text-[#6B5A80] tracking-[0.2em] text-xs uppercase">Loading…</p>
      </div>
    );
  }

  if (error || !info) {
    return (
      <div className="min-h-screen bg-[#090A1A] flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <p className="text-[#CBAA68] tracking-[0.3em] text-xs uppercase mb-4">ZMAN | זמן</p>
          <p className="text-[#F6F0E7] text-lg font-light mb-2">Subscription not found</p>
          <p className="text-[#6B5A80] text-sm">{error || 'This renewal link is invalid or has expired.'}</p>
        </div>
      </div>
    );
  }

  const days = info.renewalDate ? daysUntil(info.renewalDate) : null;
  const isExpired = days !== null && days <= 0;

  if (step === 'done') {
    return (
      <div className="min-h-screen bg-[#090A1A] flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <p className="text-[#CBAA68] tracking-[0.3em] text-xs uppercase mb-6">ZMAN | זמן</p>
          <div className="border border-[#CBAA68]/20 p-8 mb-6">
            <p className="text-[#CBAA68] text-2xl mb-4">✦</p>
            <h1 className="text-[#F6F0E7] text-2xl font-light mb-3" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
              Renewal Received
            </h1>
            <p className="text-[#B8A8C7] text-sm leading-relaxed">
              Thank you, {info.name}. Sara will review your payment and confirm your renewal shortly. You&apos;ll receive a confirmation email once it&apos;s active.
            </p>
          </div>
          <p className="text-[#4A3D5C] text-xs">Questions? Reply to your renewal reminder email.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090A1A] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <p className="text-[#CBAA68] tracking-[0.3em] text-xs uppercase mb-2">ZMAN | זמן</p>
          <h1 className="text-[#F6F0E7] text-3xl font-light" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
            Renew Your Subscription
          </h1>
        </div>

        {/* Subscription details */}
        <div className="border border-[#CBAA68]/15 bg-[#0A0918] p-6 mb-6">
          <p className="text-[#6B5A80] text-xs tracking-[0.2em] uppercase mb-4">Your Subscription</p>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-[#6B5A80] text-sm">Name</span>
              <span className="text-[#F6F0E7] text-sm">{info.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B5A80] text-sm">Plan</span>
              <span className="text-[#F6F0E7] text-sm">{packageName(info.package)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B5A80] text-sm">Renewal amount</span>
              <span className="text-[#CBAA68] text-sm font-semibold">${info.finalPrice}</span>
            </div>
            {info.renewalDate && (
              <div className="flex justify-between">
                <span className="text-[#6B5A80] text-sm">Expires</span>
                <span className={`text-sm ${isExpired ? 'text-red-400' : days !== null && days <= 2 ? 'text-orange-400' : 'text-[#F6F0E7]'}`}>
                  {fmt(info.renewalDate)}{days !== null && !isExpired && ` (${days}d)`}{isExpired && ' — expired'}
                </span>
              </div>
            )}
          </div>
        </div>

        {step === 'info' && (
          <>
            {/* Payment instructions */}
            <div className="border border-[#CBAA68]/15 bg-[#0A0918] p-6 mb-6">
              <p className="text-[#6B5A80] text-xs tracking-[0.2em] uppercase mb-4">Payment Instructions</p>
              <p className="text-[#B8A8C7] text-sm leading-relaxed mb-4">
                Send <strong className="text-[#CBAA68]">${info.finalPrice}</strong> via Zelle to:
              </p>
              <div className="bg-[#090A1A] border border-[#CBAA68]/10 p-4 mb-4">
                <p className="text-[#F6F0E7] text-sm font-mono">{ZELLE_EMAIL}</p>
                <p className="text-[#6B5A80] text-xs mt-1">{ZELLE_NAME}</p>
              </div>
              <div className="flex justify-center my-4">
                <div className="relative w-40 h-40">
                  <Image src="/images/zelle-qr.png" alt="Zelle QR Code" fill className="object-contain" />
                </div>
              </div>
              <p className="text-[#6B5A80] text-xs text-center">
                Scan QR code or send manually — include your name in the memo
              </p>
            </div>
            <button
              onClick={() => setStep('upload')}
              className="w-full py-4 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-xs tracking-[0.25em] uppercase font-semibold hover:from-[#E2C88C] hover:to-[#CBAA68] transition-all"
            >
              I&apos;ve Sent Payment →
            </button>
          </>
        )}

        {step === 'upload' && (
          <form onSubmit={handleSubmit}>
            <div className="border border-[#CBAA68]/15 bg-[#0A0918] p-6 mb-6">
              <p className="text-[#6B5A80] text-xs tracking-[0.2em] uppercase mb-4">Upload Payment Screenshot</p>
              <p className="text-[#B8A8C7] text-sm leading-relaxed mb-4">
                Please upload a screenshot of your Zelle payment confirmation so Sara can verify and activate your renewal.
              </p>
              <div
                className="border-2 border-dashed border-[#CBAA68]/20 p-8 text-center cursor-pointer hover:border-[#CBAA68]/40 transition-colors"
                onClick={() => fileRef.current?.click()}
              >
                {hasFile ? (
                  <p className="text-[#CBAA68] text-sm">✓ Screenshot selected</p>
                ) : (
                  <>
                    <p className="text-[#6B5A80] text-sm mb-1">Tap to upload</p>
                    <p className="text-[#4A3D5C] text-xs">JPG, PNG, or PDF</p>
                  </>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={() => setHasFile(!!fileRef.current?.files?.length)}
              />
            </div>
            {error && <p className="text-red-400 text-xs mb-3">{error}</p>}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep('info')}
                className="flex-1 py-3 border border-[#CBAA68]/20 text-[#6B5A80] text-xs tracking-[0.15em] uppercase hover:text-[#B8A8C7] transition-all"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={!hasFile || submitting}
                className="flex-1 py-3 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-xs tracking-[0.25em] uppercase font-semibold disabled:opacity-50 hover:from-[#E2C88C] hover:to-[#CBAA68] transition-all"
              >
                {submitting ? 'Submitting…' : 'Submit Renewal'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
