'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, History, User } from 'lucide-react';

export default function BottomNav() {
  const pathname = usePathname();
  const menus = [
    { name: 'Beranda', href: '/', icon: Home },
    { name: 'Edukasi', href: '/education', icon: BookOpen },
    { name: 'Riwayat', href: '/history', icon: History },
    { name: 'Profil', href: '/profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 z-50 flex w-full max-w-[430px] items-center justify-between border-t border-rose-200/80 bg-white/95 px-6 py-2.5 backdrop-blur-md">
      {menus.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;

        return (
          <Link
            key={item.name}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`group flex flex-col items-center gap-1 rounded-xl px-2.5 py-1 text-xs transition ${
              active
                ? 'font-bold text-[#9C4260]'
                : 'font-semibold text-slate-600 hover:text-[#9C4260]'
            }`}
          >
            <div
              className={`rounded-xl p-1.5 transition ${
                active
                  ? 'bg-[#F8D7E3] text-[#8A3652] ring-1 ring-[#E5A9BE]'
                  : 'bg-slate-100 text-slate-700 group-hover:bg-[#FCE4EC] group-hover:text-[#9C4260]'
              }`}
            >
              <Icon size={21} strokeWidth={active ? 2.6 : 2.2} />
            </div>
            <span className="leading-tight tracking-tight">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}