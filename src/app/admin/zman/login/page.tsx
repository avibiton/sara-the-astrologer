import type { Metadata } from 'next';
import AdminLoginForm from '@/components/zman/AdminLoginForm';

export const metadata: Metadata = {
  title: 'Admin Login',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-[#090A1A] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <p className="text-[#CBAA68] tracking-[0.4em] uppercase text-xs mb-3">ZMAN | זמן</p>
          <h1 className="text-2xl font-light text-[#F6F0E7]" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
            Admin Access
          </h1>
        </div>
        <AdminLoginForm />
      </div>
    </div>
  );
}
