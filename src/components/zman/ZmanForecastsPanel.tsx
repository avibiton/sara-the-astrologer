'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ZmanForecast } from '@/types/zman';

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function currentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(m: string) {
  const [year, month] = m.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

const STATUS_COLORS = {
  draft: 'text-yellow-500',
  approved: 'text-blue-400',
  sent: 'text-green-400',
};

export default function ZmanForecastsPanel({ forecasts: initialForecasts }: { forecasts: ZmanForecast[] }) {
  const router = useRouter();
  const [forecasts, setForecasts] = useState(initialForecasts);
  const [transits, setTransits] = useState('');
  const [month, setMonth] = useState(currentMonth());
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState<string | null>(null);
  const [generatingAudio, setGeneratingAudio] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [error, setError] = useState('');
  const [genResult, setGenResult] = useState('');

  const monthForecasts = forecasts.filter((f) => f.month === month);

  async function handleGenerate() {
    if (!transits.trim()) { setError('Please enter this month\'s key transits first.'); return; }
    setError('');
    setGenerating(true);
    setGenResult('');
    const res = await fetch('/api/admin/zman/generate-forecasts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transits, month }),
    });
    const data = await res.json();
    if (!data.success) { setError(data.error || 'Generation failed'); setGenerating(false); return; }
    setGenResult(`Generated ${data.results.filter((r: { error?: string }) => !r.error).length} forecasts.`);
    setGenerating(false);
    router.refresh();
    // Re-fetch forecasts by reloading
    window.location.reload();
  }

  async function handleSend(forecast: ZmanForecast) {
    setSending(forecast.id);
    const textToSend = editingId === forecast.id ? editText : forecast.draftText;
    const res = await fetch('/api/admin/zman/send-forecast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: forecast.id, editedText: textToSend }),
    });
    const data = await res.json();
    if (data.success) {
      setForecasts((prev) => prev.map((f) => f.id === forecast.id ? { ...f, status: 'sent', sentAt: new Date().toISOString() } : f));
      setEditingId(null);
    }
    setSending(null);
  }

  async function handleGenerateAudio(forecast: ZmanForecast) {
    setGeneratingAudio(forecast.id);
    const res = await fetch('/api/admin/zman/generate-audio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: forecast.id }),
    });
    const data = await res.json();
    if (data.success) {
      setForecasts((prev) => prev.map((f) => f.id === forecast.id ? { ...f, audioData: 'present' } : f));
    } else {
      setError(data.error || 'Audio generation failed');
    }
    setGeneratingAudio(null);
  }

  function openEdit(f: ZmanForecast) {
    setEditingId(f.id);
    setEditText(f.draftText);
  }

  async function saveEdit(id: string) {
    await fetch('/api/admin/zman/send-forecast', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, draftText: editText }),
    });
    setForecasts((prev) => prev.map((f) => f.id === id ? { ...f, draftText: editText } : f));
    setEditingId(null);
  }

  return (
    <div className="min-h-screen bg-[#090A1A] p-6">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <p className="text-[#CBAA68] tracking-[0.3em] uppercase text-xs">Admin</p>
          <div className="flex gap-4">
            <button onClick={() => router.push('/admin/zman/skill')} className="text-[#6B5A80] text-xs tracking-[0.15em] uppercase hover:text-[#CBAA68] transition-colors">
              Skill Blueprint →
            </button>
            <button onClick={() => router.push('/admin/zman')} className="text-[#6B5A80] text-xs tracking-[0.15em] uppercase hover:text-[#B8A8C7] transition-colors">
              ← Dashboard
            </button>
          </div>
        </div>
        <h1 className="text-3xl font-light text-[#F6F0E7] mb-8" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
          Monthly Forecasts
        </h1>

        {/* Generate Panel */}
        <div className="border border-[#CBAA68]/15 bg-[#0A0918] p-6 mb-8">
          <p className="text-[#CBAA68] text-xs tracking-[0.2em] uppercase mb-4">Generate Forecasts</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-[#6B5A80] text-xs tracking-widest uppercase mb-1">Month</label>
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full bg-[#090A1A] border border-[#CBAA68]/20 text-[#F6F0E7] px-3 py-2 text-sm focus:outline-none focus:border-[#CBAA68]/40"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[#6B5A80] text-xs tracking-widest uppercase mb-1">This Month&apos;s Key Transits</label>
              <textarea
                value={transits}
                onChange={(e) => setTransits(e.target.value)}
                rows={3}
                placeholder="e.g. New Moon in Sagittarius Dec 1 • Jupiter direct in Gemini • Venus enters Aquarius Dec 7 • Mars square Saturn Dec 15..."
                className="w-full bg-[#090A1A] border border-[#CBAA68]/20 text-[#F6F0E7] px-3 py-2 text-sm focus:outline-none focus:border-[#CBAA68]/40 placeholder-[#4A3D5C] resize-none"
              />
            </div>
          </div>
          {error && <p className="text-red-400 text-xs mb-3">{error}</p>}
          {genResult && <p className="text-green-400 text-xs mb-3">{genResult}</p>}
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="px-8 py-3 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-xs tracking-[0.25em] uppercase font-semibold hover:from-[#E2C88C] hover:to-[#CBAA68] disabled:opacity-50 transition-all"
          >
            {generating ? 'Generating with Claude…' : `Draft Forecasts for ${monthLabel(month)}`}
          </button>
        </div>

        {/* Forecasts List */}
        <div className="mb-4 flex items-center gap-3">
          <p className="text-[#CBAA68] text-xs tracking-[0.2em] uppercase">
            {monthLabel(month)} — {monthForecasts.length} forecast{monthForecasts.length !== 1 ? 's' : ''}
          </p>
          <span className="text-[#4A3D5C] text-xs">
            {monthForecasts.filter((f) => f.status === 'sent').length} sent ·{' '}
            {monthForecasts.filter((f) => f.status === 'draft').length} pending review
          </span>
        </div>

        {monthForecasts.length === 0 && (
          <div className="border border-[#CBAA68]/8 p-10 text-center text-[#4A3D5C]">
            No forecasts for {monthLabel(month)} yet. Enter the transits above and click Draft.
          </div>
        )}

        <div className="space-y-4">
          {monthForecasts.map((f) => (
            <div key={f.id} className="border border-[#CBAA68]/10 bg-[#0A0918]">
              {/* Row header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#CBAA68]/8">
                <div>
                  <span className="text-[#F6F0E7] text-sm">{f.clientName}</span>
                  <span className="text-[#6B5A80] text-xs ml-3">{f.clientEmail}</span>
                  <span className="text-[#4A3D5C] text-xs ml-3 capitalize">{f.clientPackage}</span>
                  {f.deliveryFormat === 'whatsapp' && (
                    <span className="text-[10px] ml-3 text-green-500/70 tracking-[0.1em] uppercase">WhatsApp</span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] tracking-[0.15em] uppercase ${STATUS_COLORS[f.status]}`}>
                    {f.status === 'sent' ? `Sent ${f.sentAt ? fmt(f.sentAt) : ''}` : f.status}
                  </span>
                  {f.audioData ? (
                    <span className="text-[10px] text-purple-400 tracking-[0.1em] uppercase">♪ Audio</span>
                  ) : (
                    <button
                      onClick={() => handleGenerateAudio(f)}
                      disabled={generatingAudio === f.id}
                      className="px-3 py-1 border border-purple-500/30 text-purple-400 text-[10px] tracking-[0.15em] uppercase hover:bg-purple-900/30 disabled:opacity-50 transition-all"
                    >
                      {generatingAudio === f.id ? 'Generating…' : '♪ Gen Audio'}
                    </button>
                  )}
                  {f.status !== 'sent' && editingId !== f.id && (
                    <button onClick={() => openEdit(f)} className="px-3 py-1 border border-[#CBAA68]/20 text-[#CBAA68] text-[10px] tracking-[0.15em] uppercase hover:bg-[#CBAA68]/10 transition-all">
                      Edit
                    </button>
                  )}
                  {f.status !== 'sent' && f.deliveryFormat === 'whatsapp' && f.whatsappNumber && (
                    <>
                      <a
                        href={`https://wa.me/${f.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(editingId === f.id ? editText : f.draftText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 bg-green-900/40 border border-green-500/40 text-green-400 text-[10px] tracking-[0.15em] uppercase hover:bg-green-900/60 transition-all"
                      >
                        ↗ WhatsApp
                      </a>
                      <button
                        onClick={() => handleSend(f)}
                        disabled={sending === f.id}
                        className="px-3 py-1 border border-[#4A3D5C] text-[#6B5A80] text-[10px] tracking-[0.15em] uppercase hover:text-[#B8A8C7] disabled:opacity-50 transition-all"
                      >
                        {sending === f.id ? '…' : '✓ Mark Sent'}
                      </button>
                    </>
                  )}
                  {f.status !== 'sent' && f.deliveryFormat !== 'whatsapp' && (
                    <button
                      onClick={() => handleSend(f)}
                      disabled={sending === f.id}
                      className="px-3 py-1 bg-green-900/40 border border-green-500/40 text-green-400 text-[10px] tracking-[0.15em] uppercase hover:bg-green-900/60 disabled:opacity-50 transition-all"
                    >
                      {sending === f.id ? '…' : 'Approve & Send'}
                    </button>
                  )}
                </div>
              </div>

              {/* Forecast text */}
              <div className="px-5 py-4">
                {editingId === f.id ? (
                  <>
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={12}
                      className="w-full bg-[#090A1A] border border-[#CBAA68]/20 text-[#F6F0E7] px-4 py-3 text-sm leading-relaxed focus:outline-none focus:border-[#CBAA68]/40 resize-none font-mono"
                    />
                    <div className="flex gap-3 mt-3">
                      <button onClick={() => setEditingId(null)} className="px-4 py-2 border border-[#CBAA68]/20 text-[#6B5A80] text-xs tracking-[0.15em] uppercase hover:text-[#B8A8C7] transition-all">
                        Cancel
                      </button>
                      <button onClick={() => saveEdit(f.id)} className="px-4 py-2 border border-[#CBAA68]/30 text-[#CBAA68] text-xs tracking-[0.15em] uppercase hover:bg-[#CBAA68]/10 transition-all">
                        Save Draft
                      </button>
                      {f.deliveryFormat === 'whatsapp' && f.whatsappNumber ? (
                        <>
                          <a
                            href={`https://wa.me/${f.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(editText)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-green-900/40 border border-green-500/40 text-green-400 text-xs tracking-[0.15em] uppercase hover:bg-green-900/60 transition-all"
                          >
                            ↗ Open in WhatsApp
                          </a>
                          <button
                            onClick={() => handleSend(f)}
                            disabled={sending === f.id}
                            className="px-4 py-2 border border-[#4A3D5C] text-[#6B5A80] text-xs tracking-[0.15em] uppercase hover:text-[#B8A8C7] disabled:opacity-50 transition-all"
                          >
                            {sending === f.id ? '…' : '✓ Mark Sent'}
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleSend(f)}
                          disabled={sending === f.id}
                          className="px-4 py-2 bg-green-900/40 border border-green-500/40 text-green-400 text-xs tracking-[0.15em] uppercase hover:bg-green-900/60 disabled:opacity-50 transition-all"
                        >
                          {sending === f.id ? '…' : 'Approve & Send This'}
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-[#B8A8C7] text-sm leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto">
                      {f.draftText}
                    </div>
                    {f.audioData && (
                      <div className="mt-4 pt-4 border-t border-[#CBAA68]/8 flex items-center gap-4">
                        <span className="text-[#6B5A80] text-xs tracking-[0.1em] uppercase">Voice Recording</span>
                        <audio
                          controls
                          src={`/api/admin/zman/audio?id=${f.id}`}
                          className="h-8 flex-1"
                          style={{ filter: 'invert(0.8) hue-rotate(240deg)' }}
                        />
                        <a
                          href={`/api/admin/zman/audio?id=${f.id}`}
                          download
                          className="px-3 py-1 border border-purple-500/30 text-purple-400 text-[10px] tracking-[0.15em] uppercase hover:bg-purple-900/30 transition-all"
                        >
                          ↓ MP3
                        </a>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Past months */}
        {forecasts.filter((f) => f.month !== month).length > 0 && (
          <div className="mt-10">
            <p className="text-[#4A3D5C] text-xs tracking-[0.2em] uppercase mb-4">Past Months</p>
            <div className="border border-[#CBAA68]/8 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#0A0918] border-b border-[#CBAA68]/8">
                    {['Month', 'Client', 'Package', 'Status', 'Sent'].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-[#4A3D5C] text-xs tracking-widest uppercase font-normal">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {forecasts.filter((f) => f.month !== month).map((f) => (
                    <tr key={f.id} className="border-b border-[#CBAA68]/5">
                      <td className="px-4 py-3 text-[#6B5A80] text-xs">{monthLabel(f.month)}</td>
                      <td className="px-4 py-3 text-[#F6F0E7]">{f.clientName}</td>
                      <td className="px-4 py-3 text-[#6B5A80] capitalize">{f.clientPackage}</td>
                      <td className={`px-4 py-3 text-xs ${STATUS_COLORS[f.status]}`}>{f.status}</td>
                      <td className="px-4 py-3 text-[#6B5A80] text-xs">{f.sentAt ? fmt(f.sentAt) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
