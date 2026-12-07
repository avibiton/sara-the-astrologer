'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setLoading(true);
    setError('');
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      router.push('/admin/zman');
      router.refresh();
    } else {
      setError('Invalid password');
    }
    setLoading(false);
  }

  return (
    <div>
      <div className="mb-4">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          placeholder="Admin password"
          className="w-full bg-[#0A0918] border border-[#CBAA68]/20 text-[#F6F0E7] px-4 py-3 text-sm focus:outline-none focus:border-[#CBAA68]/60 placeholder:text-[#4A3D5C]"
        />
      </div>
      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
      <button
        type="button"
        onClick={handleLogin}
        disabled={loading || !password}
        className="w-full py-3 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-[11px] tracking-[0.25em] uppercase font-semibold disabled:opacity-50 transition-all"
      >
        {loading ? 'Signing in…' : 'Sign In'}
      </button>
    </div>
  );
}
