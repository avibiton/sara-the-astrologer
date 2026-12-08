'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ZmanSkill } from '@/types/zman';

const FIELDS: { key: keyof Omit<ZmanSkill, 'updatedAt'>; label: string; placeholder: string; rows: number }[] = [
  {
    key: 'framework',
    label: 'Astrological Framework',
    placeholder: 'Describe your astrological system — Kabbalistic astrology, Hebrew calendar cycles, depth psychology, how you read a natal chart, what you emphasize...',
    rows: 5,
  },
  {
    key: 'voice',
    label: 'Voice & Tone',
    placeholder: 'How do you speak to clients? Warm but precise? Spiritual but grounded? What feeling should every forecast leave the client with?',
    rows: 4,
  },
  {
    key: 'structure',
    label: 'Report Structure',
    placeholder: 'Describe the structure of your forecast: opening, key themes section, specific dates/windows, closing. How long is each part?',
    rows: 5,
  },
  {
    key: 'difficultTransits',
    label: 'How You Handle Difficult Transits',
    placeholder: 'When Saturn squares the Sun or the Moon is void — how do you frame challenges? Do you reframe, give direct warning, offer practical guidance?',
    rows: 4,
  },
  {
    key: 'phrasesToUse',
    label: 'Phrases & Language You Use',
    placeholder: 'Words, phrases, or expressions that are authentically yours. E.g. "the cosmic invitation", "Rosh Chodesh portal", Hebrew terms you use...',
    rows: 3,
  },
  {
    key: 'phrasesToAvoid',
    label: 'Language to Avoid',
    placeholder: 'Generic horoscope phrases, anything that feels impersonal. E.g. "the stars say", "destiny awaits", vague platitudes...',
    rows: 3,
  },
  {
    key: 'depthMonthly',
    label: 'Monthly Package — Depth',
    placeholder: 'What depth of analysis does the monthly package include? What are the boundaries of a monthly forecast vs. deeper packages?',
    rows: 3,
  },
  {
    key: 'depthQuarterly',
    label: '3-Month Package — Depth',
    placeholder: 'How is the 3-month forecast deeper than monthly? Seasonal overview, longer arc themes?',
    rows: 3,
  },
  {
    key: 'depthAnnual',
    label: 'Annual Package — Depth',
    placeholder: 'What makes the annual forecast the most comprehensive? Year-ahead themes, major transits, life cycles?',
    rows: 3,
  },
];

export default function ZmanSkillBuilder({ existing }: { existing: ZmanSkill | null }) {
  const router = useRouter();
  const [form, setForm] = useState<Omit<ZmanSkill, 'updatedAt'>>({
    framework: existing?.framework ?? '',
    voice: existing?.voice ?? '',
    structure: existing?.structure ?? '',
    difficultTransits: existing?.difficultTransits ?? '',
    phrasesToUse: existing?.phrasesToUse ?? '',
    phrasesToAvoid: existing?.phrasesToAvoid ?? '',
    depthMonthly: existing?.depthMonthly ?? '',
    depthQuarterly: existing?.depthQuarterly ?? '',
    depthAnnual: existing?.depthAnnual ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    await fetch('/api/admin/zman/skill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="min-h-screen bg-[#090A1A] p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[#CBAA68] tracking-[0.3em] uppercase text-xs">Admin</p>
          <button onClick={() => router.push('/admin/zman')} className="text-[#6B5A80] text-xs tracking-[0.15em] uppercase hover:text-[#B8A8C7] transition-colors">
            ← Dashboard
          </button>
        </div>
        <h1 className="text-3xl font-light text-[#F6F0E7] mb-2" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
          Sara&apos;s Skill Blueprint
        </h1>
        <p className="text-[#6B5A80] text-sm mb-10">
          This defines how Claude generates every ZMAN forecast. The more detail you provide, the more your voice comes through in every report.
          {existing?.updatedAt && (
            <span className="ml-2 text-[#4A3D5C]">Last saved {new Date(existing.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          )}
        </p>

        <div className="space-y-8">
          {FIELDS.map(({ key, label, placeholder, rows }) => (
            <div key={key}>
              <label className="block text-[#CBAA68] text-xs tracking-[0.2em] uppercase mb-2">{label}</label>
              <textarea
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                rows={rows}
                placeholder={placeholder}
                className="w-full bg-[#0A0918] border border-[#CBAA68]/15 text-[#F6F0E7] px-4 py-3 text-sm leading-relaxed focus:outline-none focus:border-[#CBAA68]/40 placeholder-[#4A3D5C] resize-none transition-colors"
              />
            </div>
          ))}
        </div>

        <div className="mt-10 flex items-center gap-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-10 py-3 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-xs tracking-[0.25em] uppercase font-semibold hover:from-[#E2C88C] hover:to-[#CBAA68] disabled:opacity-50 transition-all"
          >
            {saving ? 'Saving…' : 'Save Blueprint'}
          </button>
          {saved && <span className="text-green-400 text-xs tracking-[0.15em] uppercase">Saved ✓</span>}
        </div>
      </div>
    </div>
  );
}
