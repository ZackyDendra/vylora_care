'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User, Flower2, LogOut } from 'lucide-react';

interface UserProfile {
  name: string;
  email: string;
  daily_water_target: number;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="p-2 bg-white rounded-full shadow-sm">
          <ArrowLeft size={18} />
        </Link>
        <User size={20} className="text-violet-500" />
        <h1 className="text-base font-bold text-slate-800">Profil Pengguna</h1>
      </div>

      <div className="bg-white/90 rounded-2xl p-5 shadow-sm flex flex-col items-center text-center space-y-2">
        <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center text-[#B85D7A]">
          <Flower2 size={32} />
        </div>
        <h2 className="text-base font-bold text-slate-800">
          {user?.name || 'Memuat...'}
        </h2>
        <p className="text-xs text-gray-500">{user?.email || ''}</p>
        <div className="w-full pt-3 border-t border-gray-100 text-left text-xs space-y-1.5">
          <p>
            <strong>Target Minum Harian:</strong>{' '}
            {user?.daily_water_target || 2000} ml
          </p>
          <p>
            <strong>Status Akun:</strong> Aktif
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="w-full py-3 rounded-full bg-rose-50 text-rose-600 border border-rose-200 font-semibold text-xs flex items-center justify-center gap-2 hover:bg-rose-100 transition"
      >
        <LogOut size={16} />
        Keluar Akun
      </button>
    </div>
  );
}