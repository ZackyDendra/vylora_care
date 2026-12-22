'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type NavKey = 'home' | 'education' | 'history' | 'profile';

const NAV_ITEMS: { href: string; label: string; key: NavKey }[] = [
  { href: '/', label: 'Beranda', key: 'home' },
  { href: '/education', label: 'Edukasi', key: 'education' },
  { href: '/history', label: 'Riwayat', key: 'history' },
  { href: '/profile', label: 'Profil', key: 'profile' },
];

function NavIcon3D({ kind, active }: { kind: NavKey; active: boolean }) {
  const shadow = active
    ? 'drop-shadow-[0_3px_4px_rgba(138,38,80,0.35)]'
    : 'drop-shadow-[0_2px_2px_rgba(30,41,59,0.2)]';

  if (kind === 'home') {
    return (
      <svg viewBox="0 0 36 36" aria-hidden="true" className={`h-6 w-6 ${shadow}`}>
        <defs>
          <linearGradient id="navHomeRoof" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#BE123C" />
          </linearGradient>
          <linearGradient id="navHomeBody" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF1F2" />
            <stop offset="100%" stopColor="#FECDD3" />
          </linearGradient>
        </defs>
        <path
          d="M8.5 17.5V28.5c0 1.1.9 2 2 2h15c1.1 0 2-.9 2-2v-11"
          fill="url(#navHomeBody)"
          stroke="#9F1239"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M5 17.2 18 6.5l13 10.7"
          fill="none"
          stroke="url(#navHomeRoof)"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="15.2" y="21" width="5.6" height="9.5" rx="1.4" fill="#E11D48" />
        <path d="M10.5 18.2h15" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.7" />
      </svg>
    );
  }

  if (kind === 'education') {
    return (
      <svg viewBox="0 0 36 36" aria-hidden="true" className={`h-6 w-6 ${shadow}`}>
        <defs>
          <linearGradient id="navBookLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="navBookRight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <path
          d="M18 10.5c-2.9-2.2-6.8-3-11-2.5v17.5c4.2-.5 8.1.3 11 2.5Z"
          fill="url(#navBookLeft)"
          stroke="#1E40AF"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M18 10.5c2.9-2.2 6.8-3 11-2.5v17.5c-4.2-.5-8.1.3-11 2.5Z"
          fill="url(#navBookRight)"
          stroke="#1E40AF"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M18 10.5V28" stroke="#DBEAFE" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'history') {
    return (
      <svg viewBox="0 0 36 36" aria-hidden="true" className={`h-6 w-6 ${shadow}`}>
        <defs>
          <linearGradient id="navClockFace" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        <circle
          cx="18.5"
          cy="18.5"
          r="10.5"
          fill="url(#navClockFace)"
          stroke="#475569"
          strokeWidth="1.6"
        />
        <path
          d="M18.5 12.8v6l4.2 2.5"
          fill="none"
          stroke="#BE123C"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 13.5 6.8 9.2l4.5 1.3"
          fill="none"
          stroke="#334155"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18.5" cy="18.5" r="1.6" fill="#0F172A" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className={`h-6 w-6 ${shadow}`}>
      <defs>
        <linearGradient id="navUserGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F472B6" />
          <stop offset="55%" stopColor="#DB2777" />
          <stop offset="100%" stopColor="#831843" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="12.5" r="5.3" fill="url(#navUserGrad)" />
      <path
        d="M8.5 28.5c0-4.8 4.2-8.2 9.5-8.2s9.5 3.4 9.5 8.2c0 1-.8 1.8-1.8 1.8H10.3c-1 0-1.8-.8-1.8-1.8Z"
        fill="url(#navUserGrad)"
      />
      <ellipse cx="16.2" cy="10.8" rx="1.8" ry="1" fill="#FBCFE8" opacity="0.85" />
    </svg>
  );
}

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center">
      <nav
        aria-label="Navigasi utama"
        className="pointer-events-auto w-full max-w-[430px] rounded-t-3xl border-t-2 border-x-2 border-[#E67AA6] bg-white/95 px-3 pt-3 pb-2 shadow-[0_-6px_20px_-8px_rgba(156,42,92,0.28)] backdrop-blur"
      >
        <div className="grid grid-cols-4 gap-1">
          {NAV_ITEMS.map(({ href, label, key }) => {
            const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                className="group flex flex-col items-center gap-1 py-0.5"
              >
                <span
                  className={`relative flex h-10 w-10 items-center justify-center rounded-2xl transition ${
                    isActive
                      ? 'bg-gradient-to-b from-[#FFE4EF] to-[#F9C6DC] ring-2 ring-[#DF6898] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_10px_-3px_rgba(156,42,92,0.4)]'
                      : 'bg-gradient-to-b from-white to-[#F1F5F9] ring-1 ring-[#E2E8F0] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] group-hover:from-[#FFF7FA] group-hover:to-[#FCE7F3]'
                  }`}
                >
                  {isActive && (
                    <svg
                      viewBox="0 0 40 10"
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-1.5 h-2 w-7 text-[#DF6898]"
                    >
                      <path d="M4 9 L9 1 L15 9 Z M25 9 L31 1 L36 9 Z" fill="currentColor" />
                    </svg>
                  )}
                  <NavIcon3D kind={key} active={isActive} />
                </span>
                <span
                  className={`text-[11px] leading-none ${
                    isActive ? 'font-bold text-[#8A2650]' : 'font-semibold text-[#475569]'
                  }`}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}