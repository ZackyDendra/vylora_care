'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Droplets,
  UserPlus,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { unlockAlarmAudio } from '@/lib/alarmSound';

const CUTE_FONT_STYLE = {
  fontFamily:
    'var(--font-fredoka), var(--font-nunito), var(--font-quicksand), "Comic Sans MS", "Chalkboard SE", "Arial Rounded MT Bold", sans-serif',
} as const;

const DISPOSABLE_OR_TYPO_DOMAINS = new Set([
  'gmial.com',
  'gamil.com',
  'gnail.com',
  'gmai.com',
  'yaho.com',
  'yahooo.com',
  'hotmial.com',
  'outlok.com',
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'yopmail.com',
  'sharklasers.com',
  'trashmail.com',
  'example.com',
  'test.com',
]);

function validateEmailStrict(rawEmail: string): string | null {
  const email = rawEmail.trim().toLowerCase();
  if (!email) return 'Email wajib diisi.';

  const emailRegex = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;
  if (!emailRegex.test(email)) {
    return 'Format email tidak valid (contoh: nama@gmail.com).';
  }

  const [localPart, domain] = email.split('@');
  if (!localPart || localPart.length < 2 || localPart.startsWith('.') || localPart.endsWith('.')) {
    return 'Bagian nama pada email terlalu pendek atau tidak valid.';
  }

  const domainParts = domain.split('.');
  const tld = domainParts[domainParts.length - 1] || '';
  if (tld.length < 2) {
    return 'Ekstensi domain email tidak valid.';
  }

  if (DISPOSABLE_OR_TYPO_DOMAINS.has(domain)) {
    return `Domain "${domain}" tidak diizinkan. Gunakan email aktif yang valid.`;
  }

  return null;
}

function validatePasswordStrict(password: string): string | null {
  if (password.length < 8) {
    return 'Password minimal 8 karakter.';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password harus mengandung kombinasi huruf dan angka.';
  }
  return null;
}

function BrandBadge3D() {
  return (
    <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-[28px] border border-[#E67AA6] bg-gradient-to-b from-[#FFF9FC] via-[#FFDCEB] to-[#F3A8C8] shadow-[inset_0_3px_6px_rgba(255,255,255,0.95),0_8px_0_#C85A89,0_14px_24px_rgba(138,38,80,0.22)]">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/80 bg-gradient-to-b from-[#FF8BB8] to-[#C9487C] text-white shadow-[inset_0_2px_3px_rgba(255,255,255,0.55),0_3px_0_#8F2652]">
        <Sparkles size={22} strokeWidth={2.4} />
      </div>
      <span
        aria-hidden="true"
        className="absolute -top-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-amber-200 bg-gradient-to-b from-amber-200 to-amber-400 text-[12px] shadow-[0_3px_0_#B45309]"
      >
        ✦
      </span>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [waterTarget, setWaterTarget] = useState('2000');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const parsedWater = Number(waterTarget);

    if (trimmedName.length < 2) {
      setErrorMsg('Nama lengkap minimal 2 karakter.');
      return;
    }

    const emailErr = validateEmailStrict(normalizedEmail);
    if (emailErr) {
      setErrorMsg(emailErr);
      return;
    }

    const passErr = validatePasswordStrict(password);
    if (passErr) {
      setErrorMsg(passErr);
      return;
    }

    if (!Number.isFinite(parsedWater) || parsedWater < 500 || parsedWater > 6000) {
      setErrorMsg('Target minum harian harus antara 500 ml sampai 6000 ml.');
      return;
    }

    setSubmitting(true);
    void unlockAlarmAudio();

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: trimmedName,
          email: normalizedEmail,
          password,
          daily_water_target_ml: Math.round(parsedWater),
        }),
      });

      const data = (await res.json().catch(() => null)) as
        | { error?: string; message?: string }
        | null;

      if (!res.ok) {
        setErrorMsg(data?.error || data?.message || 'Pendaftaran gagal. Coba periksa data kamu.');
        return;
      }

      setSuccessMsg(
        data?.message || 'Akun berhasil dibuat! Mengarahkan ke halaman masuk...'
      );
      window.setTimeout(() => {
        router.replace('/login');
        router.refresh();
      }, 900);
    } catch {
      setErrorMsg('Koneksi bermasalah. Coba lagi beberapa saat.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={CUTE_FONT_STYLE}
      className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#FCE4EE] via-[#F9EEF6] to-[#EDE7FA] px-4 py-8"
    >
      {/* Ornamen 3D lembut di latar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-10 h-40 w-40 rounded-full bg-gradient-to-br from-[#FFD3E6] to-[#E697B9] opacity-75 shadow-[inset_-10px_-10px_24px_rgba(163,56,102,0.28)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-28 -left-12 h-28 w-28 rounded-full bg-gradient-to-br from-[#FFF4FA] to-[#D8C7F5] opacity-80 shadow-[inset_-8px_-8px_18px_rgba(109,83,168,0.22)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-14 right-6 h-36 w-36 rounded-full bg-gradient-to-tl from-[#F3A8C8] to-[#FFF5F9] opacity-65"
      />

      <main className="relative z-10 w-full max-w-[420px] space-y-5">
        {/* Header 3D */}
        <div className="space-y-2.5 text-center">
          <BrandBadge3D />
          <div className="pt-1">
            <span className="inline-flex items-center rounded-full border border-[#E6A2BE] bg-white/85 px-3 py-0.5 text-[10px] font-bold tracking-wider text-[#9E2F5B] uppercase shadow-[0_2px_0_#E6A2BE]">
              Vylora Care • Daftar Akun
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#4A152A]">
              Buat Akun Baru
            </h1>
            <p className="mt-1 text-xs font-medium text-[#7C2C48]">
              Mulai catat jadwal obat, hidrasi, dan kesehatanmu secara personal
            </p>
          </div>
        </div>

        {/* Kartu Form 3D */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-3.5 rounded-[30px] border border-[#E67AA6] bg-gradient-to-b from-white via-[#FFF9FC] to-[#FFEAF3] p-5 shadow-[inset_0_2px_0_rgba(255,255,255,0.95),0_7px_0_#D978A2,0_18px_32px_rgba(138,38,80,0.14)]"
        >
          {/* Nama Lengkap */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-name"
              className="block pl-1 text-xs font-bold text-[#5C1D35]"
            >
              Nama Lengkap
            </label>
            <div className="relative flex items-center rounded-2xl border border-[#E49AB9] bg-white shadow-[inset_0_2px_4px_rgba(138,38,80,0.08),0_3px_0_#F2BED4] transition focus-within:border-[#C9487C] focus-within:ring-2 focus-within:ring-[#F5A9C8]/60">
              <User size={17} className="pointer-events-none ml-3.5 shrink-0 text-[#B83B6D]" />
              <input
                id="register-name"
                name="full_name"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Contoh: Emiliana Syahira"
                className="w-full rounded-2xl bg-transparent px-3 py-3 text-sm font-medium text-[#3B1022] placeholder:text-[#B9859B] focus:outline-none"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
              className="block pl-1 text-xs font-bold text-[#5C1D35]"
            >
              Email Aktif
            </label>
            <div className="relative flex items-center rounded-2xl border border-[#E49AB9] bg-white shadow-[inset_0_2px_4px_rgba(138,38,80,0.08),0_3px_0_#F2BED4] transition focus-within:border-[#C9487C] focus-within:ring-2 focus-within:ring-[#F5A9C8]/60">
              <Mail size={17} className="pointer-events-none ml-3.5 shrink-0 text-[#B83B6D]" />
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@gmail.com"
                className="w-full rounded-2xl bg-transparent px-3 py-3 text-sm font-medium text-[#3B1022] placeholder:text-[#B9859B] focus:outline-none"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="block pl-1 text-xs font-bold text-[#5C1D35]"
            >
              Password
            </label>
            <div className="relative flex items-center rounded-2xl border border-[#E49AB9] bg-white shadow-[inset_0_2px_4px_rgba(138,38,80,0.08),0_3px_0_#F2BED4] transition focus-within:border-[#C9487C] focus-within:ring-2 focus-within:ring-[#F5A9C8]/60">
              <Lock size={17} className="pointer-events-none ml-3.5 shrink-0 text-[#B83B6D]" />
              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 karakter (huruf & angka)"
                className="w-full rounded-2xl bg-transparent px-3 py-3 text-sm font-medium text-[#3B1022] placeholder:text-[#B9859B] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                className="mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#8A2650] transition hover:bg-[#FFE4EF] active:scale-95"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {/* Target Minum Harian */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <label
                htmlFor="register-water"
                className="text-xs font-bold text-[#5C1D35]"
              >
                Target Minum Harian (ml)
              </label>
              <div className="flex items-center gap-1">
                {[1500, 2000, 2500].map((preset) => {
                  const active = waterTarget === String(preset);
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setWaterTarget(String(preset))}
                      className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                        active
                          ? 'bg-[#C9487C] text-white'
                          : 'bg-[#FFE4EF] text-[#8A2650] hover:bg-[#FFD2E5]'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="relative flex items-center rounded-2xl border border-[#E49AB9] bg-white shadow-[inset_0_2px_4px_rgba(138,38,80,0.08),0_3px_0_#F2BED4] transition focus-within:border-[#C9487C] focus-within:ring-2 focus-within:ring-[#F5A9C8]/60">
              <Droplets size={17} className="pointer-events-none ml-3.5 shrink-0 text-sky-600" />
              <input
                id="register-water"
                name="daily_water_target_ml"
                type="number"
                min={500}
                max={6000}
                step={50}
                value={waterTarget}
                onChange={(e) => setWaterTarget(e.target.value)}
                className="w-full rounded-2xl bg-transparent px-3 py-3 text-sm font-medium text-[#3B1022] focus:outline-none"
              />
            </div>
          </div>

          {/* Notifikasi Error / Sukses */}
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
            >
              <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Tombol Daftar 3D */}
          <button
            type="submit"
            disabled={submitting}
            className="mt-1 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#A83262] bg-gradient-to-b from-[#F073A4] via-[#D95388] to-[#B83B6D] py-3.5 text-sm font-bold text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.45),0_5px_0_#88224B,0_10px_18px_rgba(136,34,75,0.28)] transition hover:brightness-105 active:translate-y-1 active:shadow-[inset_0_2px_0_rgba(255,255,255,0.35),0_1px_0_#88224B] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <UserPlus size={17} strokeWidth={2.4} />
            <span>{submitting ? 'Mendaftarkan...' : 'Daftar Akun'}</span>
          </button>
        </form>

        {/* Footer Masuk */}
        <p className="text-center text-xs font-semibold text-[#6E2240]">
          Sudah punya akun Vylora Care?{' '}
          <Link
            href="/login"
            className="inline-block rounded-lg px-1.5 py-0.5 font-bold text-[#B83B6D] underline decoration-[#E67AA6] decoration-2 underline-offset-4 transition hover:bg-white/70 hover:text-[#8A2650]"
          >
            Masuk di sini
          </Link>
        </p>
      </main>
    </div>
  );
}