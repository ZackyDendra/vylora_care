'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Droplet, Pill, Flower2, BookOpen, History, User, GlassWater } from 'lucide-react';

function getCoreName(fullName?: string | null): string {
  if (!fullName) return 'Teman';
  const cleaned = fullName.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'Teman';

  const parts = cleaned.split(' ');
  const prefixes = ['muhammad', 'mochammad', 'achmad', 'ahmad', 'nur'];
  if (parts.length > 1 && prefixes.includes(parts[0].toLowerCase())) {
    return parts[1];
  }

  return parts[0];
}

export default function HomePage() {
  const [userName, setUserName] = useState<string>('Teman');
  const [summary, setSummary] = useState({
    water: { current: 850, target: 2000 },
    medication: { taken: 1, total: 2 },
  });

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.name) {
          setUserName(getCoreName(data.user.name));
        }
      })
      .catch(() => {});

    fetch('/api/dashboard')
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setSummary(data);
      })
      .catch(() => {});
  }, []);

  const mainMenus = [
    { title: 'Water Tracker', href: '/water', icon: GlassWater, bg: 'bg-blue-50 text-blue-500' },
    { title: 'Urinary Tracker', href: '/urinary', icon: Droplet, bg: 'bg-purple-50 text-purple-500' },
    { title: 'Medication Reminder', href: '/medication', icon: Pill, bg: 'bg-pink-50 text-pink-500' },
    { title: "Women's Health", href: '/womens-health', icon: Flower2, bg: 'bg-rose-50 text-rose-500' },
    { title: 'Health Education', href: '/education', icon: BookOpen, bg: 'bg-indigo-50 text-indigo-500' },
    { title: 'Riwayat', href: '/history', icon: History, bg: 'bg-teal-50 text-teal-600' },
    { title: 'Profil', href: '/profile', icon: User, bg: 'bg-violet-50 text-violet-500' },
  ];

  return (
    <div className="p-5 space-y-5">
      {/* Header Brand */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-pink-200/70 flex items-center justify-center text-[#B85D7A]">
            <Flower2 size={24} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#9C4260] leading-tight">Vylora Care</h1>
            <p className="text-[11px] text-gray-500">Your Health, Your Care, Your Confidence.</p>
          </div>
        </div>
      </div>

      {/* Greeting Banner */}
      <div>
        <h2 className="text-xl font-bold text-slate-800">Hai, {userName}!</h2>
        <p className="text-xs text-gray-500 mb-3">Yuk jaga kesehatanmu hari ini âœ¨</p>

        <div className="bg-gradient-to-r from-[#F9DCE5] to-[#F4D0DC] rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <h3 className="font-semibold text-[#8A3652] text-sm">Kesehatanmu hari ini</h3>
            <p className="text-xs text-[#A34D69] mt-0.5">Tetap semangat, kamu hebat!</p>
          </div>
          <Flower2 size={42} className="text-[#C76B88] opacity-80" />
        </div>r
      </div>

      {/* Ringkasan Hari Ini */}
      <div>
        <h3 className="text-sm font-bold text-slate-700 mb-2.5">Ringkasan Hari Ini</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/90 p-3.5 rounded-2xl shadow-sm border border-pink-50">
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Droplet size={15} className="text-blue-500" />
              <span>Minum Air</span>
            </div>4
            <p className="text-sm font-bold text-slate-800">
              {summary.water.current}{' '}
              <span className="text-xs font-normal text-gray-400">/ {summary.water.target} ml</span>
            </p>
          </div>

          <div className="bg-white/90 p-3.5 rounded-2xl shadow-sm border border-pink-50">
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Pill size={15} className="text-rose-400" />
              <span>Obat</span>
            </div>
            <p className="text-sm font-bold text-slate-800">
              {summary.medication.taken}{' '}
              <span className="text-xs font-normal text-gray-400">/ {summary.medication.total} dosis</span>
            </p>
          </div>
        </div>
      </div>

      {/* Menu Utama */}
      <div>
        <h3 className="text-sm font-bold text-slate-700 mb-2.5">Menu Utama</h3>
        <div className="grid grid-cols-4 gap-2.5">
          {mainMenus.map((menu) => {
            const Icon = menu.icon;
            return (
              <Link
                key={menu.title}
                href={menu.href}
                className="bg-white/90 p-2.5 rounded-2xl shadow-sm border border-pink-50/80 flex flex-col items-center text-center gap-1.5 hover:scale-[1.02] transition"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${menu.bg}`}>
                  <Icon size={20} />
                </div>
                <span className="text-[10px] font-medium text-slate-600 leading-tight">{menu.title}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
