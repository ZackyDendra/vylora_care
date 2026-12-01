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
    <nav className="fixed bottom-0 w-full max-w-[430px] bg-white/95 backdrop-blur-md border-t border-pink-100 px-6 py-2.5 flex justify-between items-center z-50">
      {menus.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.name}
            href={item.href}
            className={`flex flex-col items-center gap-1 text-xs font-medium transition ${
              active ? 'text-[#B85D7A]' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <div className={`p-1.5 rounded-xl ${active ? 'bg-[#FCE4EC]' : ''}`}>
              <Icon size={20} />
            </div>
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
