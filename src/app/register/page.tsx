'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Flower2, User, Mail, Lock, Droplet, UserPlus, Sparkles } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    daily_water_target: 2000,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal mendaftar.');
        setLoading(false);
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setError('Terjadi kesalahan jaringan.');
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden p-6 flex flex-col justify-center bg-gradient-to-b from-[#FFE6EF] via-[#FDF2F8] to-[#EFE7FA]">
      {/* Dekorasi 3D Ambient Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-gradient-to-br from-pink-200 via-rose-200 to-rose-300/70"
        style={{
          boxShadow:
            'inset -8px -8px 18px rgba(184, 93, 122, 0.25), inset 8px 8px 16px rgba(255, 255, 255, 0.9), 0 14px 28px rgba(184, 93, 122, 0.14)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-32 -left-8 w-24 h-24 rounded-full bg-gradient-to-br from-purple-100 via-fuchsia-100 to-pink-200/80"
        style={{
          boxShadow:
            'inset -6px -6px 14px rgba(139, 92, 246, 0.18), inset 6px 6px 14px rgba(255, 255, 255, 0.95), 0 12px 24px rgba(139, 92, 246, 0.12)',
        }}
      />

      {/* Hero 3D Clay Flower */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-2 mb-5">
        <div className="relative animate-flower-bloom">
          <div
            className="w-16 h-16 rounded-[24px] bg-gradient-to-br from-[#FFBFD4] via-[#F59AB8] to-[#D46A8E] flex items-center justify-center text-white"
            style={{
              boxShadow:
                'inset -5px -6px 12px rgba(138, 44, 77, 0.35), inset 5px 5px 10px rgba(255, 255, 255, 0.75), 0 14px 24px rgba(184, 93, 122, 0.28)',
            }}
          >
            <Flower2 size={32} className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]" />
          </div>
          <div
            className="w-7 h-7 rounded-xl bg-gradient-to-br from-amber-100 to-amber-300 text-amber-600 flex items-center justify-center absolute -top-2 -right-2 rotate-12"
            style={{
              boxShadow:
                'inset -2px -3px 5px rgba(217, 119, 6, 0.25), inset 2px 2px 4px rgba(255, 255, 255, 0.9), 0 6px 12px rgba(245, 158, 11, 0.25)',
            }}
          >
            <Sparkles size={13} />
          </div>
        </div>

        <div>
          <span className="inline-block px-3 py-0.5 rounded-full bg-white/80 text-[#9C4260] text-[10px] font-bold tracking-wide shadow-sm mb-1">
            VYLORA CARE • DAFTAR AKUN
          </span>
          <h1 className="text-xl font-extrabold text-[#8A3652] tracking-tight">
            Buat Akun Baru
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Mulai catat kesehatan harianmu secara personal
          </p>
        </div>
      </div>

      {/* Form Registrasi 3D Clay */}
      <form
        onSubmit={handleRegister}
        className="relative z-10 bg-white/85 backdrop-blur-md rounded-[32px] p-5 border border-white/90 space-y-3.5"
        style={{
          boxShadow:
            'inset -4px -6px 14px rgba(244, 182, 204, 0.22), inset 4px 6px 14px rgba(255, 255, 255, 0.95), 0 20px 36px rgba(156, 66, 96, 0.12)',
        }}
      >
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-600 text-xs p-3 rounded-2xl font-medium">
            {error}
          </div>
        )}

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1 ml-1">
            Nama Lengkap
          </label>
          <div className="relative">
            <User
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B85D7A]"
            />
            <input
              type="text"
              required
              placeholder="Contoh: Emiliana Syahira"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full text-xs pl-10 pr-3.5 py-2.5 rounded-2xl bg-[#FDF7FA] border border-pink-100 text-slate-700 placeholder:text-gray-400 focus:outline-none focus:border-[#B85D7A] focus:bg-white transition"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1 ml-1">
            Email
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B85D7A]"
            />
            <input
              type="email"
              required
              placeholder="nama@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full text-xs pl-10 pr-3.5 py-2.5 rounded-2xl bg-[#FDF7FA] border border-pink-100 text-slate-700 placeholder:text-gray-400 focus:outline-none focus:border-[#B85D7A] focus:bg-white transition"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1 ml-1">
            Password
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B85D7A]"
            />
            <input
              type="password"
              required
              placeholder="Minimal 6 karakter"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full text-xs pl-10 pr-3.5 py-2.5 rounded-2xl bg-[#FDF7FA] border border-pink-100 text-slate-700 placeholder:text-gray-400 focus:outline-none focus:border-[#B85D7A] focus:bg-white transition"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1 ml-1">
            Target Minum Harian (ml)
          </label>
          <div className="relative">
            <Droplet
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-400"
            />
            <input
              type="number"
              min={500}
              max={5000}
              step={100}
              value={form.daily_water_target}
              onChange={(e) =>
                setForm({ ...form, daily_water_target: Number(e.target.value) })
              }
              className="w-full text-xs pl-10 pr-3.5 py-2.5 rounded-2xl bg-[#FDF7FA] border border-pink-100 text-slate-700 focus:outline-none focus:border-[#B85D7A] focus:bg-white transition"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-b from-[#CF6B8B] to-[#B04F6E] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all duration-150 active:translate-y-[3px] disabled:opacity-60"
          style={{
            boxShadow:
              'inset 0 2px 3px rgba(255, 255, 255, 0.55), 0 6px 0 #8A3652, 0 12px 20px rgba(176, 79, 110, 0.3)',
          }}
        >
          <UserPlus size={17} />
          {loading ? 'Mendaftarkan...' : 'Daftar Akun'}
        </button>
      </form>

      <div className="relative z-10 text-center mt-4">
        <p className="text-xs text-slate-500">
          Sudah punya akun VYLORA CARE?{' '}
          <Link
            href="/login"
            className="font-extrabold text-[#9C4260] underline decoration-pink-300 underline-offset-4 hover:text-[#7A2D47]"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}