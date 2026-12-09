'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ZmanEnrollment, ZmanGift, ZmanStatus } from '@/types/zman';
import { ZMAN_PACKAGES } from '@/data/zman';

const PACKAGE_MONTHS: Record<string, number> = { monthly: 1, quarterly: 3, annual: 12 };

// Returns ISO date string YYYY-MM-DD for the expiry, computing from activeSince+package if renewalDate not stored
function getExpiryDate(e: ZmanEnrollment): string | null {
  if (e.renewalDate) return e.renewalDate;
  const base = e.activeSince ?? e.createdAt;
  if (base) {
    const months = PACKAGE_MONTHS[e.package] ?? 1;
    const d = new Date(base);
    d.setMonth(d.getMonth() + months);
    return d.toISOString().slice(0, 10);
  }
  return null;
}

function daysUntilRenewal(renewalDate?: string): number | null {
  if (!renewalDate) return null;
  const [y, m, d] = renewalDate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function fmtDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const STATUS_LABELS: Record<ZmanStatus, string> = {
  pending_payment: 'Awaiting Payment',
  pending_confirmation: 'Payment Received — Confirm',
  active: 'Active',
  paused: 'Paused',
  cancelled: 'Cancelled',
};

const STATUS_COLORS: Record<ZmanStatus, string> = {
  pending_payment: 'text-yellow-500',
  pending_confirmation: 'text-blue-400',
  active: 'text-green-400',
  paused: 'text-orange-400',
  cancelled: 'text-red-400',
};

function packageName(id: string) {
  return ZMAN_PACKAGES.find((p) => p.id === id)?.name ?? id;
}

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

type EditForm = {
  name: string;
  email: string;
  package: string;
  status: ZmanStatus;
  notes: string;
  deliveryFormat: 'pdf' | 'whatsapp';
  whatsappNumber: string;
};

export default function ZmanAdminDashboard({
  enrollments: initialEnrollments,
  gifts: initialGifts,
}: {
  enrollments: ZmanEnrollment[];
  gifts: ZmanGift[];
}) {
  const router = useRouter();
  const [enrollments, setEnrollments] = useState(initialEnrollments);
  const [gifts] = useState(initialGifts);
  const [tab, setTab] = useState<'enrollments' | 'gifts'>('enrollments');
  const [updating, setUpdating] = useState<string | null>(null);
  const [sendingReminder, setSendingReminder] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [screenshotId, setScreenshotId] = useState<string | null>(null);

  async function updateEnrollmentStatus(id: string, status: ZmanStatus) {
    setUpdating(id);
    const res = await fetch('/api/admin/zman/enrollments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json();
    if (data.success) {
      setEnrollments((prev) => prev.map((e) => (e.id === id ? data.enrollment : e)));
    }
    setUpdating(null);
  }

  function openEdit(e: ZmanEnrollment) {
    setEditingId(e.id);
    setEditForm({ name: e.name, email: e.email, package: e.package, status: e.status, notes: e.notes ?? '', deliveryFormat: e.deliveryFormat, whatsappNumber: e.whatsappNumber ?? '' });
    setExpandedId(null);
  }

  async function saveEdit() {
    if (!editingId || !editForm) return;
    setUpdating(editingId);
    const res = await fetch('/api/admin/zman/enrollments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editingId, ...editForm }),
    });
    const data = await res.json();
    if (data.success) {
      setEnrollments((prev) => prev.map((e) => (e.id === editingId ? data.enrollment : e)));
    }
    setUpdating(null);
    setEditingId(null);
    setEditForm(null);
  }

  async function deleteEnrollment(id: string) {
    setUpdating(id);
    await fetch('/api/admin/zman/enrollments', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    setEnrollments((prev) => prev.filter((e) => e.id !== id));
    setDeleteConfirmId(null);
    setUpdating(null);
  }

  async function sendRenewalReminder(id: string) {
    setSendingReminder(id);
    await fetch('/api/admin/zman/send-renewal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    setSendingReminder(null);
  }

  async function updateGiftStatus(id: string, status: string) {
    setUpdating(id);
    await fetch('/api/admin/zman/gifts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    setUpdating(null);
    router.refresh();
  }

  async function logout() {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    router.push('/admin/zman/login');
  }

  const pending = enrollments.filter((e) => e.status === 'pending_confirmation').length;
  const active = enrollments.filter((e) => e.status === 'active').length;
  const revenue = enrollments.filter((e) => e.status === 'active').reduce((sum, e) => sum + e.finalPrice, 0);
  const expiringSoon = enrollments.filter((e) => {
    if (e.status !== 'active') return false;
    const exp = getExpiryDate(e);
    if (!exp) return false;
    const d = daysUntilRenewal(exp);
    return d !== null && d >= 0 && d <= 7;
  }).length;

  return (
    <div className="min-h-screen bg-[#090A1A] p-6">
      {/* Edit Modal */}
      {editingId && editForm && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0A0918] border border-[#CBAA68]/20 w-full max-w-md p-6">
            <h2 className="text-[#F6F0E7] text-lg font-light mb-6" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
              Edit Enrollment
            </h2>
            <div className="space-y-4">
              {[
                { label: 'Name', key: 'name' as const, type: 'text' },
                { label: 'Email', key: 'email' as const, type: 'email' },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label className="block text-[#6B5A80] text-xs tracking-widest uppercase mb-1">{label}</label>
                  <input
                    type={type}
                    value={editForm[key]}
                    onChange={(e) => setEditForm((f) => f ? { ...f, [key]: e.target.value } : f)}
                    className="w-full bg-[#090A1A] border border-[#CBAA68]/20 text-[#F6F0E7] px-3 py-2 text-sm focus:outline-none focus:border-[#CBAA68]/50"
                  />
                </div>
              ))}
              <div>
                <label className="block text-[#6B5A80] text-xs tracking-widest uppercase mb-1">Package</label>
                <select
                  value={editForm.package}
                  onChange={(e) => setEditForm((f) => f ? { ...f, package: e.target.value } : f)}
                  className="w-full bg-[#090A1A] border border-[#CBAA68]/20 text-[#F6F0E7] px-3 py-2 text-sm focus:outline-none focus:border-[#CBAA68]/50"
                >
                  {ZMAN_PACKAGES.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} — ${p.price}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#6B5A80] text-xs tracking-widest uppercase mb-1">Status</label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm((f) => f ? { ...f, status: e.target.value as ZmanStatus } : f)}
                  className="w-full bg-[#090A1A] border border-[#CBAA68]/20 text-[#F6F0E7] px-3 py-2 text-sm focus:outline-none focus:border-[#CBAA68]/50"
                >
                  {Object.entries(STATUS_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#6B5A80] text-xs tracking-widest uppercase mb-1">Delivery</label>
                <div className="flex gap-2">
                  {(['pdf', 'whatsapp'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setEditForm((f) => f ? { ...f, deliveryFormat: fmt } : f)}
                      className={`flex-1 py-2 text-xs tracking-[0.15em] uppercase border transition-all ${editForm.deliveryFormat === fmt ? 'bg-[#CBAA68]/10 border-[#CBAA68]/50 text-[#CBAA68]' : 'border-[#CBAA68]/20 text-[#6B5A80] hover:text-[#B8A8C7]'}`}
                    >
                      {fmt === 'pdf' ? 'Email PDF' : 'WhatsApp'}
                    </button>
                  ))}
                </div>
              </div>
              {editForm.deliveryFormat === 'whatsapp' && (
                <div>
                  <label className="block text-[#6B5A80] text-xs tracking-widest uppercase mb-1">WhatsApp Number</label>
                  <input
                    type="tel"
                    value={editForm.whatsappNumber}
                    onChange={(e) => setEditForm((f) => f ? { ...f, whatsappNumber: e.target.value } : f)}
                    placeholder="+1234567890"
                    className="w-full bg-[#090A1A] border border-[#CBAA68]/20 text-[#F6F0E7] px-3 py-2 text-sm focus:outline-none focus:border-[#CBAA68]/50"
                  />
                </div>
              )}
              <div>
                <label className="block text-[#6B5A80] text-xs tracking-widest uppercase mb-1">Notes</label>
                <textarea
                  value={editForm.notes}
                  onChange={(e) => setEditForm((f) => f ? { ...f, notes: e.target.value } : f)}
                  rows={3}
                  className="w-full bg-[#090A1A] border border-[#CBAA68]/20 text-[#F6F0E7] px-3 py-2 text-sm focus:outline-none focus:border-[#CBAA68]/50 resize-none"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setEditingId(null); setEditForm(null); }}
                className="flex-1 py-2 border border-[#CBAA68]/20 text-[#6B5A80] text-xs tracking-[0.15em] uppercase hover:text-[#B8A8C7] transition-all"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                disabled={updating === editingId}
                className="flex-1 py-2 bg-[#CBAA68]/10 border border-[#CBAA68]/40 text-[#CBAA68] text-xs tracking-[0.15em] uppercase hover:bg-[#CBAA68]/20 disabled:opacity-50 transition-all"
              >
                {updating === editingId ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0A0918] border border-red-500/20 w-full max-w-sm p-6 text-center">
            <p className="text-[#F6F0E7] mb-2">Remove this enrollment?</p>
            <p className="text-[#6B5A80] text-xs mb-6">This cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2 border border-[#CBAA68]/20 text-[#6B5A80] text-xs tracking-[0.15em] uppercase hover:text-[#B8A8C7] transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteEnrollment(deleteConfirmId)}
                disabled={updating === deleteConfirmId}
                className="flex-1 py-2 bg-red-900/30 border border-red-500/40 text-red-400 text-xs tracking-[0.15em] uppercase hover:bg-red-900/50 disabled:opacity-50 transition-all"
              >
                {updating === deleteConfirmId ? 'Removing…' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Screenshot Modal */}
      {screenshotId && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setScreenshotId(null)}
        >
          <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setScreenshotId(null)}
              className="absolute -top-8 right-0 text-[#6B5A80] text-xs tracking-[0.2em] uppercase hover:text-[#B8A8C7]"
            >
              Close ✕
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/admin/zman/screenshot?id=${screenshotId}`}
              alt="Payment screenshot"
              className="w-full max-h-[80vh] object-contain border border-[#CBAA68]/20"
            />
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-[#CBAA68] tracking-[0.3em] uppercase text-xs mb-1">Admin Dashboard</p>
            <h1 className="text-3xl font-light text-[#F6F0E7]" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
              ZMAN | זמן
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <a href="/admin/zman/forecasts" className="text-[#CBAA68] text-xs tracking-[0.15em] uppercase hover:text-[#E2C88C] transition-colors">
              Forecasts ✦
            </a>
            <a href="/admin/zman/skill" className="text-[#6B5A80] text-xs tracking-[0.15em] uppercase hover:text-[#B8A8C7] transition-colors">
              Skill Blueprint
            </a>
            <button onClick={logout} className="text-[#6B5A80] text-xs tracking-[0.15em] uppercase hover:text-[#B8A8C7] transition-colors">
              Sign Out
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Active Subscribers', value: active, color: 'text-green-400' },
            { label: 'Awaiting Confirmation', value: pending, color: 'text-blue-400' },
            { label: 'Expiring within 7 Days', value: expiringSoon, color: expiringSoon > 0 ? 'text-orange-400' : 'text-[#4A3D5C]' },
            { label: 'Monthly Revenue', value: `$${revenue}`, color: 'text-[#CBAA68]' },
          ].map((s) => (
            <div key={s.label} className="border border-[#CBAA68]/10 p-4 bg-[#0A0918]">
              <p className="text-[#6B5A80] text-xs tracking-widest uppercase mb-1">{s.label}</p>
              <p className={`text-2xl font-light ${s.color}`} style={{ fontFamily: 'var(--font-cormorant), serif' }}>
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6">
          {(['enrollments', 'gifts'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-6 py-2 text-xs tracking-[0.2em] uppercase transition-all ${
                tab === t ? 'bg-[#CBAA68]/10 text-[#CBAA68] border border-[#CBAA68]/30' : 'text-[#6B5A80] border border-transparent hover:text-[#B8A8C7]'
              }`}>
              {t}
            </button>
          ))}
        </div>

        {/* Enrollments Table */}
        {tab === 'enrollments' && (
          <div className="border border-[#CBAA68]/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#CBAA68]/10 bg-[#0A0918]">
                    {['Date', 'Name', 'Email', 'Package', 'Amount', 'Expires', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-[#6B5A80] text-xs tracking-[0.15em] uppercase font-normal">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {enrollments.length === 0 && (
                    <tr><td colSpan={8} className="text-center py-12 text-[#4A3D5C]">No enrollments yet</td></tr>
                  )}
                  {enrollments.map((e) => (
                    <React.Fragment key={e.id}>
                      <tr
                        className="border-b border-[#CBAA68]/5 hover:bg-[#CBAA68]/3 cursor-pointer"
                        onClick={() => setExpandedId(expandedId === e.id ? null : e.id)}
                      >
                        <td className="px-4 py-3 text-[#6B5A80] text-xs">{fmt(e.createdAt)}</td>
                        <td className="px-4 py-3 text-[#F6F0E7]">{e.name}</td>
                        <td className="px-4 py-3 text-[#B8A8C7]">
                          {e.email}
                          {e.deliveryFormat === 'whatsapp' && <span className="ml-2 text-[9px] text-green-500/70 tracking-[0.1em] uppercase">WA</span>}
                        </td>
                        <td className="px-4 py-3 text-[#B8A8C7]">{packageName(e.package)}</td>
                        <td className="px-4 py-3 text-[#CBAA68]">${e.finalPrice}</td>
                        <td className="px-4 py-3 text-xs">
                          {e.status === 'active' ? (() => {
                            const expiry = getExpiryDate(e);
                            if (!expiry) return <span className="text-[#4A3D5C]">—</span>;
                            const d = daysUntilRenewal(expiry);
                            const color = d === null ? 'text-[#4A3D5C]' : d < 0 ? 'text-red-400' : d <= 3 ? 'text-orange-400' : d <= 7 ? 'text-yellow-500' : 'text-[#B8A8C7]';
                            return (
                              <span className={color}>
                                {fmtDate(expiry)}
                                {d !== null && d >= 0 && d <= 7 && <span className="ml-1 opacity-70">({d}d)</span>}
                                {d !== null && d < 0 && <span className="ml-1">⚠</span>}
                              </span>
                            );
                          })() : <span className="text-[#4A3D5C]">—</span>}
                        </td>
                        <td className={`px-4 py-3 text-xs ${STATUS_COLORS[e.status]}`}>
                          {STATUS_LABELS[e.status]}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2" onClick={(ev) => ev.stopPropagation()}>
                            {e.status === 'pending_confirmation' && (
                              <button
                                onClick={() => updateEnrollmentStatus(e.id, 'active')}
                                disabled={updating === e.id}
                                className="px-3 py-1 bg-green-900/40 border border-green-500/40 text-green-400 text-[10px] tracking-[0.15em] uppercase hover:bg-green-900/60 disabled:opacity-50 transition-all"
                              >
                                {updating === e.id ? '…' : 'Confirm ✓'}
                              </button>
                            )}
                            {e.status === 'active' && (
                              <>
                                <button
                                  onClick={() => sendRenewalReminder(e.id)}
                                  disabled={sendingReminder === e.id}
                                  className="px-3 py-1 border border-orange-500/30 text-orange-400 text-[10px] tracking-[0.15em] uppercase hover:bg-orange-900/20 disabled:opacity-50 transition-all"
                                  title="Send renewal reminder email"
                                >
                                  {sendingReminder === e.id ? '…' : '↻ Remind'}
                                </button>
                                <button
                                  onClick={() => updateEnrollmentStatus(e.id, 'cancelled')}
                                  disabled={updating === e.id}
                                  className="px-3 py-1 bg-red-900/20 border border-red-500/20 text-red-400 text-[10px] tracking-[0.15em] uppercase hover:bg-red-900/40 disabled:opacity-50 transition-all"
                                >
                                  {updating === e.id ? '…' : 'Cancel'}
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => openEdit(e)}
                              className="px-3 py-1 border border-[#CBAA68]/20 text-[#CBAA68] text-[10px] tracking-[0.15em] uppercase hover:bg-[#CBAA68]/10 transition-all"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(e.id)}
                              className="px-3 py-1 border border-red-500/20 text-red-400/60 text-[10px] tracking-[0.15em] uppercase hover:bg-red-900/20 hover:text-red-400 transition-all"
                            >
                              ✕
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedId === e.id && (
                        <tr className="bg-[#0A0918]">
                          <td colSpan={7} className="px-6 py-4">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                              <div><span className="text-[#6B5A80] block uppercase tracking-widest">Birth Date</span><span className="text-[#F6F0E7]">{e.birthDate}</span></div>
                              <div><span className="text-[#6B5A80] block uppercase tracking-widest">Birth Time</span><span className="text-[#F6F0E7]">{e.birthTime}</span></div>
                              <div><span className="text-[#6B5A80] block uppercase tracking-widest">Birth Location</span><span className="text-[#F6F0E7]">{e.birthLocation}</span></div>
                              <div><span className="text-[#6B5A80] block uppercase tracking-widest">Delivery</span><span className="text-[#F6F0E7]">{e.deliveryFormat === 'whatsapp' ? `WhatsApp: ${e.whatsappNumber}` : 'Email PDF'}</span></div>
                              {e.promoCode && <div><span className="text-[#6B5A80] block uppercase tracking-widest">Promo</span><span className="text-[#F6F0E7]">{e.promoCode} ({e.discountPercent}%)</span></div>}
                              {e.paymentConfirmedAt && <div><span className="text-[#6B5A80] block uppercase tracking-widest">Confirmed</span><span className="text-[#F6F0E7]">{fmt(e.paymentConfirmedAt)}</span></div>}
                              {(() => { const exp = getExpiryDate(e); if (!exp) return null; const d = daysUntilRenewal(exp); return <div><span className="text-[#6B5A80] block uppercase tracking-widest">Expires</span><span className={d !== null && d <= 7 ? 'text-orange-400' : 'text-[#F6F0E7]'}>{fmtDate(exp)}{!e.renewalDate && <span className="text-[#4A3D5C] ml-1">(est.)</span>}</span></div>; })()}
                              {e.notes && <div className="col-span-2"><span className="text-[#6B5A80] block uppercase tracking-widest">Notes</span><span className="text-[#F6F0E7]">{e.notes}</span></div>}
                              {(e.paymentScreenshotData || e.paymentScreenshotPath) && (
                                <div>
                                  <span className="text-[#6B5A80] block uppercase tracking-widest mb-1">Payment Screenshot</span>
                                  <button
                                    onClick={() => setScreenshotId(e.id)}
                                    className="px-3 py-1 border border-[#CBAA68]/30 text-[#CBAA68] text-[10px] tracking-[0.15em] uppercase hover:bg-[#CBAA68]/10 transition-all"
                                  >
                                    View Screenshot
                                  </button>
                                </div>
                              )}
                              <div><span className="text-[#6B5A80] block uppercase tracking-widest">ID</span><span className="text-[#4A3D5C] font-mono">{e.id}</span></div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Gifts Table */}
        {tab === 'gifts' && (
          <div className="border border-[#CBAA68]/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#CBAA68]/10 bg-[#0A0918]">
                    {['Date', 'From', 'To', 'Package', 'Amount', 'Gift Code', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-[#6B5A80] text-xs tracking-[0.15em] uppercase font-normal">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {gifts.length === 0 && (
                    <tr><td colSpan={8} className="text-center py-12 text-[#4A3D5C]">No gifts yet</td></tr>
                  )}
                  {gifts.map((g) => (
                    <tr key={g.id} className="border-b border-[#CBAA68]/5 hover:bg-[#CBAA68]/3">
                      <td className="px-4 py-3 text-[#6B5A80] text-xs">{fmt(g.createdAt)}</td>
                      <td className="px-4 py-3 text-[#F6F0E7]">{g.purchaserName}</td>
                      <td className="px-4 py-3 text-[#B8A8C7]">{g.recipientName}</td>
                      <td className="px-4 py-3 text-[#B8A8C7]">{packageName(g.package)}</td>
                      <td className="px-4 py-3 text-[#CBAA68]">${g.finalPrice}</td>
                      <td className="px-4 py-3 font-mono text-xs text-[#B8A8C7]">{g.giftCode}</td>
                      <td className="px-4 py-3 text-xs text-[#B8A8C7]">{g.status}</td>
                      <td className="px-4 py-3">
                        {g.status === 'pending_confirmation' && (
                          <button
                            onClick={() => updateGiftStatus(g.id, 'sent')}
                            disabled={updating === g.id}
                            className="px-3 py-1 bg-green-900/40 border border-green-500/40 text-green-400 text-[10px] tracking-[0.15em] uppercase hover:bg-green-900/60 disabled:opacity-50 transition-all"
                          >
                            {updating === g.id ? '…' : 'Confirm & Send'}
                          </button>
                        )}
                      </td>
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
