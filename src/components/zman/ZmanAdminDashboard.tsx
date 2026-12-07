'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ZmanEnrollment, ZmanGift, ZmanStatus } from '@/types/zman';
import { ZMAN_PACKAGES } from '@/data/zman';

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
  const [expandedId, setExpandedId] = useState<string | null>(null);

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

  return (
    <div className="min-h-screen bg-[#090A1A] p-6">
      {/* Header */}
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-[#CBAA68] tracking-[0.3em] uppercase text-xs mb-1">Admin Dashboard</p>
            <h1 className="text-3xl font-light text-[#F6F0E7]" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
              ZMAN | זמן
            </h1>
          </div>
          <button onClick={logout} className="text-[#6B5A80] text-xs tracking-[0.15em] uppercase hover:text-[#B8A8C7] transition-colors">
            Sign Out
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Active Subscribers', value: active, color: 'text-green-400' },
            { label: 'Awaiting Confirmation', value: pending, color: 'text-blue-400' },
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
                    {['Date', 'Name', 'Email', 'Package', 'Amount', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-[#6B5A80] text-xs tracking-[0.15em] uppercase font-normal">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {enrollments.length === 0 && (
                    <tr><td colSpan={7} className="text-center py-12 text-[#4A3D5C]">No enrollments yet</td></tr>
                  )}
                  {enrollments.map((e) => (
                    <>
                      <tr
                        key={e.id}
                        className="border-b border-[#CBAA68]/5 hover:bg-[#CBAA68]/3 cursor-pointer"
                        onClick={() => setExpandedId(expandedId === e.id ? null : e.id)}
                      >
                        <td className="px-4 py-3 text-[#6B5A80] text-xs">{fmt(e.createdAt)}</td>
                        <td className="px-4 py-3 text-[#F6F0E7]">{e.name}</td>
                        <td className="px-4 py-3 text-[#B8A8C7]">{e.email}</td>
                        <td className="px-4 py-3 text-[#B8A8C7]">{packageName(e.package)}</td>
                        <td className="px-4 py-3 text-[#CBAA68]">${e.finalPrice}</td>
                        <td className={`px-4 py-3 text-xs ${STATUS_COLORS[e.status]}`}>
                          {STATUS_LABELS[e.status]}
                        </td>
                        <td className="px-4 py-3">
                          {e.status === 'pending_confirmation' && (
                            <button
                              onClick={(ev) => { ev.stopPropagation(); updateEnrollmentStatus(e.id, 'active'); }}
                              disabled={updating === e.id}
                              className="px-3 py-1 bg-green-900/40 border border-green-500/40 text-green-400 text-[10px] tracking-[0.15em] uppercase hover:bg-green-900/60 disabled:opacity-50 transition-all"
                            >
                              {updating === e.id ? '…' : 'Confirm ✓'}
                            </button>
                          )}
                          {e.status === 'active' && (
                            <button
                              onClick={(ev) => { ev.stopPropagation(); updateEnrollmentStatus(e.id, 'cancelled'); }}
                              disabled={updating === e.id}
                              className="px-3 py-1 bg-red-900/20 border border-red-500/20 text-red-400 text-[10px] tracking-[0.15em] uppercase hover:bg-red-900/40 disabled:opacity-50 transition-all"
                            >
                              {updating === e.id ? '…' : 'Cancel'}
                            </button>
                          )}
                        </td>
                      </tr>
                      {expandedId === e.id && (
                        <tr key={`${e.id}-detail`} className="bg-[#0A0918]">
                          <td colSpan={7} className="px-6 py-4">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                              <div><span className="text-[#6B5A80] block uppercase tracking-widest">Birth Date</span><span className="text-[#F6F0E7]">{e.birthDate}</span></div>
                              <div><span className="text-[#6B5A80] block uppercase tracking-widest">Birth Time</span><span className="text-[#F6F0E7]">{e.birthTime}</span></div>
                              <div><span className="text-[#6B5A80] block uppercase tracking-widest">Birth Location</span><span className="text-[#F6F0E7]">{e.birthLocation}</span></div>
                              <div><span className="text-[#6B5A80] block uppercase tracking-widest">Delivery</span><span className="text-[#F6F0E7]">{e.deliveryFormat === 'whatsapp' ? `WhatsApp: ${e.whatsappNumber}` : 'Email PDF'}</span></div>
                              {e.promoCode && <div><span className="text-[#6B5A80] block uppercase tracking-widest">Promo</span><span className="text-[#F6F0E7]">{e.promoCode} ({e.discountPercent}%)</span></div>}
                              {e.paymentConfirmedAt && <div><span className="text-[#6B5A80] block uppercase tracking-widest">Confirmed</span><span className="text-[#F6F0E7]">{fmt(e.paymentConfirmedAt)}</span></div>}
                              <div><span className="text-[#6B5A80] block uppercase tracking-widest">ID</span><span className="text-[#4A3D5C] font-mono">{e.id}</span></div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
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

        <div className="mt-8 p-4 border border-[#CBAA68]/5 bg-[#0A0918]">
          <p className="text-[#4A3D5C] text-xs">
            <strong className="text-[#6B5A80]">Note:</strong> Data is stored locally in <code>zman-data/</code> at the project root.
            For cloud deployment, configure a database via <code>ZMAN_DB_URL</code>. Uploaded payment screenshots are in <code>zman-data/uploads/</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
