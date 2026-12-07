import Link from 'next/link';
import type { ZmanPackageConfig } from '@/types/zman';

interface Props {
  pkg: ZmanPackageConfig;
}

export default function ZmanPackageCard({ pkg }: Props) {
  const isPopular = pkg.badge === 'Most Popular';
  const isBestValue = pkg.badge === 'Best Value';
  const highlighted = isPopular || isBestValue;

  return (
    <div
      className={`relative p-8 flex flex-col ${
        highlighted
          ? 'border border-[#CBAA68]/50 bg-[#0F0D1E] shadow-[0_0_40px_rgba(203,170,104,0.1)]'
          : 'border border-[#CBAA68]/15 bg-[#0A0918]'
      }`}
    >
      {pkg.badge && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] text-[9px] tracking-[0.2em] uppercase font-bold">
          {pkg.badge}
        </span>
      )}

      <div className="mb-6">
        <p className="text-[#CBAA68] tracking-[0.25em] uppercase text-xs mb-1">{pkg.hebrewName}</p>
        <h3
          className="text-2xl font-light text-[#F6F0E7] mb-1"
          style={{ fontFamily: 'var(--font-cormorant), serif' }}
        >
          {pkg.name}
        </h3>
        <div className="mt-3">
          <span className="text-4xl font-light text-[#CBAA68]" style={{ fontFamily: 'var(--font-cormorant), serif' }}>
            ${pkg.price}
          </span>
          <span className="text-[#6B5A80] text-sm ml-2">
            {pkg.durationMonths === 1 ? '/ month' : `every ${pkg.durationMonths} months`}
          </span>
        </div>
        {pkg.durationMonths > 1 && (
          <p className="text-[#6B5A80] text-xs mt-1">
            ${(pkg.price / pkg.durationMonths).toFixed(0)}/month equivalent
          </p>
        )}
      </div>

      <p className="text-[#B8A8C7] text-sm leading-relaxed mb-6">{pkg.description}</p>

      <ul className="space-y-2 mb-8 flex-1">
        {pkg.highlights.map((h) => (
          <li key={h} className="flex items-start gap-2 text-sm text-[#B8A8C7]">
            <span className="text-[#CBAA68] mt-0.5 text-xs" aria-hidden="true">◈</span>
            {h}
          </li>
        ))}
      </ul>

      <Link
        href={`/zman/enroll?package=${pkg.id}`}
        className={`block text-center py-3 text-[11px] tracking-[0.25em] uppercase transition-all ${
          highlighted
            ? 'bg-gradient-to-r from-[#CBAA68] to-[#E2C88C] text-[#090A1A] font-semibold hover:from-[#E2C88C] hover:to-[#CBAA68]'
            : 'border border-[#CBAA68]/40 text-[#CBAA68] hover:bg-[#CBAA68]/10'
        }`}
      >
        Enroll — {pkg.name}
      </Link>
    </div>
  );
}
