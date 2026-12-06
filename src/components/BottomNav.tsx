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
    <nav className="fixed bottom-0 z-50 flex w-full max-w-[430px] items-center justify-between border-t border-pink-100 bg-white/95 px-6 py-2.5 backdrop-blur-md">
      {menus.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;

        return (
          <Link
            key={item.name}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`group flex flex-col items-center gap-1 rounded-xl px-2 py-1 text-xs transition ${
              active
                ? 'font-semibold text-[#B85D7A]'
                : 'font-medium text-slate-600 hover:text-[#B85D7A]'
            }`}
          >
            <div
              className={`rounded-xl p-1.5 transition ${
                active
                  ? 'bg-[#FCE4EC] text-[#B85D7A]'
                  : 'bg-slate-100/80 text-slate-600 group-hover:bg-[#FCE4EC]/60 group-hover:text-[#B85D7A]'
              }`}
            >
              <Icon size={21} strokeWidth={active ? 2.4 : 2.15} />
            </div>
            <span className="leading-tight tracking-tight">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}