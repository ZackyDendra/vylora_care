'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  BellRing,
  Play,
  Square,
  Check,
  LogOut,
  Droplets,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  ALARM_SETTINGS_EVENT,
  ALARM_TONE_KEY,
  ALARM_VOLUME_KEY,
  type AlarmToneId,
  getAlarmTone,
  getAlarmVolume,
  playSynthAlarm,
  unlockAlarmAudio,
} from '@/lib/alarmSound';

interface AlarmToneOption {
  id: AlarmToneId;
  label: string;
  desc: string;
  audioSrc?: string;
}

interface ProfileUser {
  name: string;
  email: string;
  daily_water_target: number;
}

const ALARM_TONES: AlarmToneOption[] = [
  { id: 'classic_bell', label: 'Classic Bell', desc: 'Nada lonceng jelas', audioSrc: '/sounds/alarm.mp3' },
  { id: 'soft_chime', label: 'Soft Chime', desc: 'Lembut & menenangkan' },
  { id: 'bubble_pop', label: 'Bubble Pop', desc: 'Ceria ala 3D pastel' },
  { id: 'urgent_pulse', label: 'Urgent Pulse', desc: 'Tegas untuk dosis penting' },
  { id: 'negoro_angin', label: 'Negoro Angin', desc: 'Lagu lokal MP3', audioSrc: '/sounds/negoro-angin.mp3' },
  { id: 'mardua_holong', label: 'Mardua Holong', desc: 'Lagu Batak MP3', audioSrc: '/sounds/mardua-holong.mp3' },
  {
    id: 'dj_temanku_jahat_tante',
    label: 'DJ Tante',
    desc: 'Remix MP3',
    audioSrc: '/sounds/dj-temanku-jahat-tante.mp3',
  },
  {
    id: 'mars_esa_unggul',
    label: 'Mars Esa Unggul',
    desc: 'Mars kampus MP3',
    audioSrc: '/sounds/mars-esa-unggul.mp3',
  },
];

const CUTE_FONT_STYLE = {
  fontFamily:
    'var(--font-fredoka), var(--font-nunito), var(--font-quicksand), "Comic Sans MS", "Chalkboard SE", "Arial Rounded MT Bold", sans-serif',
} as const;

const PROFILE_CACHE_KEY = 'vylora_user_profile_cache';

function CatFace3D({
  className = '',
  idSuffix = 'prof',
}: {
  className?: string;
  idSuffix?: string;
}) {
  const coatGradId = `profCoat-${idSuffix}`;
  const innerEarId = `profEar-${idSuffix}`;

  return (
    <svg
      viewBox="0 0 76 46"
      aria-hidden="true"
      className={`pointer-events-none shrink-0 drop-shadow-[0_3px_4px_rgba(138,38,80,0.3)] ${className}`}
    >
      <defs>
        <linearGradient id={coatGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF9FC" />
          <stop offset="65%" stopColor="#FFD6E7" />
          <stop offset="100%" stopColor="#F5A9C8" />
        </linearGradient>
        <linearGradient id={innerEarId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
      </defs>
      <path
        d="M12 24 L15 5 L29 17 Z"
        fill={`url(#${coatGradId})`}
        stroke="#D95B8E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M16.2 20 L17.6 10.5 L24.5 16.5 Z" fill={`url(#${innerEarId})`} />
      <path
        d="M64 24 L61 5 L47 17 Z"
        fill={`url(#${coatGradId})`}
        stroke="#D95B8E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M59.8 20 L58.4 10.5 L51.5 16.5 Z" fill={`url(#${innerEarId})`} />
      <ellipse
        cx="38"
        cy="28"
        rx="23"
        ry="15.5"
        fill={`url(#${coatGradId})`}
        stroke="#D95B8E"
        strokeWidth="2"
      />
      <ellipse cx="38" cy="18.5" rx="9" ry="3.2" fill="#FFFFFF" opacity="0.75" />
      <circle cx="29.5" cy="27.5" r="3.2" fill="#4A152A" />
      <circle cx="28.4" cy="26.3" r="1.15" fill="#FFFFFF" />
      <circle cx="46.5" cy="27.5" r="3.2" fill="#4A152A" />
      <circle cx="45.4" cy="26.3" r="1.15" fill="#FFFFFF" />
      <ellipse cx="23.5" cy="31.5" rx="3.8" ry="2.1" fill="#FB7185" opacity="0.45" />
      <ellipse cx="52.5" cy="31.5" rx="3.8" ry="2.1" fill="#FB7185" opacity="0.45" />
      <path d="M36 30.2 L40 30.2 L38 32.8 Z" fill="#E11D48" />
      <path
        d="M34.3 34.3 Q36.2 36.8 38 34.2 Q39.8 36.8 41.7 34.3"
        fill="none"
        stroke="#7C2C48"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileUser>({
    name: 'Memuat...',
    email: '',
    daily_water_target: 2000,
  });
  const [volume, setVolume] = useState<number>(80);
  const [tone, setTone] = useState<AlarmToneId>('classic_bell');
  const [previewing, setPreviewing] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setVolume(getAlarmVolume());
    setTone(getAlarmTone());

    if (typeof window !== 'undefined') {
      try {
        const cached = window.localStorage.getItem(PROFILE_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as Partial<ProfileUser>;
          setProfile((prev) => ({
            name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name : prev.name,
            email: typeof parsed.email === 'string' ? parsed.email : prev.email,
            daily_water_target:
              typeof parsed.daily_water_target === 'number' && parsed.daily_water_target > 0
                ? parsed.daily_water_target
                : prev.daily_water_target,
          }));
        }
      } catch {
        // Abaikan cache rusak
      }
    }

    let active = true;
    const loadSessionProfile = async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (res.status === 401) {
          if (active) router.replace('/login');
          return;
        }
        if (!res.ok) return;

        const data = (await res.json().catch(() => null)) as
          | { user?: Partial<ProfileUser> | null }
          | Partial<ProfileUser>
          | null;
        if (!active || !data || typeof data !== 'object') return;

        const rawUser: Partial<ProfileUser> =
          'user' in data && data.user && typeof data.user === 'object'
            ? data.user
            : (data as Partial<ProfileUser>);

        const nextProfile: ProfileUser = {
          name:
            typeof rawUser.name === 'string' && rawUser.name.trim()
              ? rawUser.name.trim()
              : 'Pengguna',
          email: typeof rawUser.email === 'string' ? rawUser.email.trim() : '',
          daily_water_target:
            typeof rawUser.daily_water_target === 'number' && rawUser.daily_water_target > 0
              ? rawUser.daily_water_target
              : 2000,
        };

        setProfile(nextProfile);
        if (typeof window !== 'undefined') {
          try {
            window.localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(nextProfile));
          } catch {
            // Abaikan
          }
        }
      } catch {
        // Biarkan fallback cache bila offline
      }
    };

    void loadSessionProfile();
    return () => {
      active = false;
    };
  }, [router]);

  const stopPreview = () => {
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    if (previewAudioRef.current) {
      try {
        previewAudioRef.current.pause();
        previewAudioRef.current.currentTime = 0;
      } catch {
        // Abaikan
      }
      previewAudioRef.current = null;
    }
    setPreviewing(false);
  };

  useEffect(() => () => stopPreview(), []);

  const persistAlarmSettings = (nextVolume: number, nextTone: AlarmToneId) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(ALARM_VOLUME_KEY, String(nextVolume));
      window.localStorage.setItem(ALARM_TONE_KEY, nextTone);
      window.dispatchEvent(new Event(ALARM_SETTINGS_EVENT));
    } catch {
      // Abaikan jika storage diblokir
    }
    if (previewAudioRef.current) {
      previewAudioRef.current.volume = Math.max(0, Math.min(1, nextVolume / 100));
    }
    setSavedNotice('Pengaturan alarm tersimpan');
    window.setTimeout(() => {
      setSavedNotice((prev) => (prev === 'Pengaturan alarm tersimpan' ? null : prev));
    }, 1800);
  };

  const playTonePreview = async () => {
    stopPreview();
    if (volume <= 0) return;

    await unlockAlarmAudio();
    const selected = ALARM_TONES.find((t) => t.id === tone);
    setPreviewing(true);

    if (selected?.audioSrc) {
      const audio = new Audio(selected.audioSrc);
      audio.volume = Math.max(0, Math.min(1, volume / 100));
      previewAudioRef.current = audio;

      audio.addEventListener('ended', stopPreview);
      audio.addEventListener('error', () => {
        stopPreview();
        void playSynthAlarm(tone);
      });

      try {
        await audio.play();
        previewTimerRef.current = window.setTimeout(() => {
          stopPreview();
        }, 60000);
        return;
      } catch {
        stopPreview();
      }
    }

    await playSynthAlarm(tone);
    previewTimerRef.current = window.setTimeout(() => {
      setPreviewing(false);
    }, 3000);
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    stopPreview();

    try {
      await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem('vylora_active_alarm_device_id');
        window.localStorage.removeItem(PROFILE_CACHE_KEY);
      }

      router.replace('/login');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deletingAccount || loggingOut) return;
    const confirmed = window.confirm(
      'Hapus akun Vylora Care dan seluruh data terkait secara permanen?'
    );
    if (!confirmed) return;

    setDeletingAccount(true);
    stopPreview();

    try {
      const res = await fetch('/api/auth/account', { method: 'DELETE' });
      if (!res.ok) {
        window.alert(
          'Penghapusan otomatis belum tersedia. Kirim permintaan ke dendrazacky@gmail.com.'
        );
        return;
      }

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem('vylora_active_alarm_device_id');
        window.localStorage.removeItem(PROFILE_CACHE_KEY);
      }

      router.replace('/login');
      router.refresh();
    } catch {
      window.alert(
        'Terjadi kendala jaringan. Kirim permintaan penghapusan akun ke dendrazacky@gmail.com.'
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div
      style={CUTE_FONT_STYLE}
      className="mx-auto min-h-[calc(100dvh-74px)] max-w-[430px] space-y-4 px-4 pt-3.5 pb-24"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            aria-label="Kembali ke Beranda"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E67AA6] bg-gradient-to-b from-white to-[#FFE4EF] text-[#8A2650] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_0_#D86B98] transition active:translate-y-0.5"
          >
            <ArrowLeft size={18} strokeWidth={2.5} />
          </Link>
          <div>
            <h1 className="text-base font-bold leading-tight text-[#5C1D35]">Profil Pengguna</h1>
            <p className="text-[11px] font-medium text-[#8A2650]">Akun & pengaturan alarm</p>
          </div>
        </div>
        <CatFace3D idSuffix="header" className="h-7 w-11" />
      </div>

      <div className="rounded-3xl border border-[#E67AA6] bg-gradient-to-b from-white via-[#FFF9FC] to-[#FFE8F2] p-5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_5px_0_#E6A2BE]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#E67AA6] bg-gradient-to-b from-[#FFF4F8] to-[#FFD6E7] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),0_4px_0_#E6A2BE]">
          <CatFace3D idSuffix="avatar" className="h-9 w-12" />
        </div>
        <h2 className="mt-3 text-base font-bold text-[#4A152A]">{profile.name}</h2>
        <p className="text-xs font-medium text-[#8A2650]">{profile.email}</p>

        <div className="mt-4 grid grid-cols-2 gap-2.5 text-left">
          <div className="rounded-2xl border border-[#F2BED4] bg-white/90 p-3 shadow-[0_2px_0_#F5C7DB]">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#8A2650]">
              <Droplets size={13} className="text-sky-600" />
              <span>Target Minum</span>
            </div>
            <p className="mt-1 text-xs font-bold text-[#4A152A]">
              {profile.daily_water_target} ml / hari
            </p>
          </div>

          <div className="rounded-2xl border border-[#F2BED4] bg-white/90 p-3 shadow-[0_2px_0_#F5C7DB]">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#8A2650]">
              <ShieldCheck size={13} className="text-emerald-600" />
              <span>Status Akun</span>
            </div>
            <p className="mt-1 text-xs font-bold text-emerald-700">Aktif</p>
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-3xl border border-[#E67AA6] bg-gradient-to-b from-white via-[#FFF9FC] to-[#FFE8F2] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_5px_0_#E6A2BE]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[#E67AA6] bg-gradient-to-b from-[#FFF4F8] to-[#FFD6E7] text-[#C9487C] shadow-[0_3px_0_#E6A2BE]">
              <BellRing size={17} />
            </div>
            <div>
              <h2 className="text-xs font-bold text-[#5C1D35]">Suara & Nada Dering Alarm</h2>
              <p className="text-[10px] font-medium text-[#8A2650]">
                Atur volume dan nada pengingat obat
              </p>
            </div>
          </div>

          {savedNotice && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
              <Check size={11} strokeWidth={3} />
              Tersimpan
            </span>
          )}
        </div>

        <div className="space-y-2 rounded-2xl border border-[#F2BED4] bg-white/95 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
          <div className="flex items-center justify-between text-xs font-bold text-[#4A152A]">
            <span className="inline-flex items-center gap-1.5">
              {volume === 0 ? (
                <VolumeX size={15} className="text-rose-500" />
              ) : (
                <Volume2 size={15} className="text-[#C9487C]" />
              )}
              Volume Alarm
            </span>
            <span className="rounded-full bg-[#FFE4EF] px-2.5 py-0.5 text-[11px] text-[#8A2650]">
              {volume}%
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={volume}
            aria-label="Volume alarm"
            onChange={(e) => {
              const nextVol = Number(e.target.value);
              setVolume(nextVol);
              persistAlarmSettings(nextVol, tone);
            }}
            className="h-2.5 w-full cursor-pointer accent-[#C9487C]"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#5C1D35]">Pilih Nada Dering</p>
          <div className="grid grid-cols-2 gap-2">
            {ALARM_TONES.map((item) => {
              const active = tone === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    stopPreview();
                    setTone(item.id);
                    persistAlarmSettings(volume, item.id);
                  }}
                  className={`rounded-2xl border p-3 text-left transition active:translate-y-0.5 ${
                    active
                      ? 'border-[#B83B6D] bg-gradient-to-b from-[#EB6F9F] to-[#C9487C] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_3px_0_#9E2F5B]'
                      : 'border-[#E67AA6] bg-white text-[#4A152A] shadow-[0_3px_0_#F2BED4] hover:bg-[#FFF5F9]'
                  }`}
                >
                  <p className="text-xs font-bold">{item.label}</p>
                  <p
                    className={`mt-0.5 text-[10px] ${
                      active ? 'text-rose-100' : 'text-[#8A2650]'
                    }`}
                  >
                    {item.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            disabled={volume === 0}
            onClick={() => void playTonePreview()}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#EB6F9F] to-[#C9487C] py-3 text-xs font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_0_#9E2F5B] transition hover:brightness-105 active:translate-y-0.5 disabled:opacity-50"
          >
            <Play size={14} />
            Tes Nada Dering
          </button>

          {previewing && (
            <button
              type="button"
              onClick={stopPreview}
              className="inline-flex items-center justify-center gap-1 rounded-full border border-rose-300 bg-white px-4 py-3 text-xs font-bold text-rose-700 shadow-[0_3px_0_#FECDD3]"
            >
              <Square size={13} />
              Stop
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        disabled={loggingOut || deletingAccount}
        onClick={() => void handleLogout()}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-gradient-to-b from-white to-[#FFF1F2] py-3 text-xs font-bold text-rose-700 shadow-[0_3px_0_#FECDD3] transition hover:bg-rose-50 active:translate-y-0.5 disabled:opacity-60"
      >
        <LogOut size={15} />
        {loggingOut ? 'Keluar...' : 'Keluar Akun'}
      </button>

      <button
        type="button"
        disabled={deletingAccount || loggingOut}
        onClick={() => void handleDeleteAccount()}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-300 bg-gradient-to-b from-[#FFF5F5] to-[#FFE4E6] py-3 text-xs font-bold text-rose-800 shadow-[0_3px_0_#FDA4AF] transition hover:bg-rose-100 active:translate-y-0.5 disabled:opacity-60"
      >
        <Trash2 size={15} />
        {deletingAccount ? 'Menghapus Akun...' : 'Hapus Akun & Data'}
      </button>
    </div>
  );
}