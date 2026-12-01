'use client';

import { useEffect, useState } from 'react';

export type MascotMood = 'alarm' | 'snoozed' | 'stopped';

interface AlarmMascot3DProps {
  mood?: MascotMood;
}

export default function AlarmMascot3D({ mood = 'alarm' }: AlarmMascot3DProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 160);
    }, mood === 'alarm' ? 2400 : 3800);

    return () => clearInterval(blinkInterval);
  }, [mood]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      x: Number((-ny * 16).toFixed(1)),
      y: Number((nx * 20).toFixed(1)),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const moodBadge =
    mood === 'snoozed'
      ? { label: 'Zzz... Tunda 5 Menit', cls: 'bg-amber-300/90 text-slate-900' }
      : mood === 'stopped'
        ? { label: 'Yay! Sudah Diminum', cls: 'bg-emerald-300/90 text-slate-950' }
        : { label: 'Waktunya Minum Obat!', cls: 'bg-rose-200/95 text-rose-950' };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="mx-auto mb-3 flex flex-col items-center justify-center select-none"
      style={{ perspective: '900px' }}
    >
      <div className="flex h-32 w-32 items-center justify-center">
        <div
          className="relative h-28 w-28 transition-transform duration-150 ease-out"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            animation:
              mood === 'alarm'
                ? 'cat3dBounce 1.5s ease-in-out infinite'
                : 'cat3dFloat 3s ease-in-out infinite',
          }}
        >
          {/* Glow lembut di belakang kucing */}
          <div
            className="absolute inset-1 rounded-full bg-rose-300/30 blur-xl"
            style={{ transform: 'translateZ(-24px)' }}
          />

          {/* Telinga Kiri */}
          <div
            className="absolute -top-2 left-2.5 h-9 w-8 origin-bottom rounded-tl-2xl rounded-tr-md bg-rose-100 shadow-inner"
            style={{
              transform: 'translateZ(6px) rotate(-18deg)',
              animation:
                mood === 'alarm'
                  ? 'earTwitchLeft 2.2s ease-in-out infinite'
                  : 'none',
            }}
          >
            <div className="mx-auto mt-2 h-5 w-4 rounded-tl-xl rounded-tr-sm bg-rose-300/90" />
          </div>

          {/* Telinga Kanan */}
          <div
            className="absolute -top-2 right-2.5 h-9 w-8 origin-bottom rounded-tr-2xl rounded-tl-md bg-rose-100 shadow-inner"
            style={{
              transform: 'translateZ(6px) rotate(18deg)',
              animation:
                mood === 'alarm'
                  ? 'earTwitchRight 2.4s ease-in-out infinite'
                  : 'none',
            }}
          >
            <div className="mx-auto mt-2 h-5 w-4 rounded-tr-xl rounded-tl-sm bg-rose-300/90" />
          </div>

          {/* Kepala 3D */}
          <div
            className="relative h-24 w-28 rounded-[42px] bg-gradient-to-b from-white via-rose-50 to-rose-200 shadow-[0_14px_28px_rgba(0,0,0,0.45),inset_0_-6px_12px_rgba(190,18,60,0.22)]"
            style={{ transform: 'translateZ(14px)' }}
          >
            {/* Bel / Kalung pengingat kecil */}
            <div
              className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-300 shadow-[0_3px_8px_rgba(251,191,36,0.7)] ring-2 ring-amber-100"
              style={{
                position: 'absolute',
                bottom: '-6px',
                left: '50%',
                transform: 'translateX(-50%) translateZ(18px)',
              }}
            >
              <span className="h-1 w-0.5 rounded-full bg-amber-700" />
            </div>

            {/* Mata Kiri & Kanan */}
            <div
              className="flex items-center justify-center gap-6 pt-8"
              style={{ transform: 'translateZ(10px)' }}
            >
              {mood === 'stopped' ? (
                <>
                  <span className="h-2.5 w-3.5 rounded-t-full border-t-2 border-slate-800" />
                  <span className="h-2.5 w-3.5 rounded-t-full border-t-2 border-slate-800" />
                </>
              ) : mood === 'snoozed' || blinking ? (
                <>
                  <span className="h-0.5 w-3.5 rounded-full bg-slate-800" />
                  <span className="h-0.5 w-3.5 rounded-full bg-slate-800" />
                </>
              ) : (
                <>
                  <span className="relative flex h-4 w-4 items-center justify-center rounded-full bg-slate-900">
                    <span className="h-1.5 w-1.5 -translate-x-0.5 -translate-y-0.5 rounded-full bg-white" />
                  </span>
                  <span className="relative flex h-4 w-4 items-center justify-center rounded-full bg-slate-900">
                    <span className="h-1.5 w-1.5 -translate-x-0.5 -translate-y-0.5 rounded-full bg-white" />
                  </span>
                </>
              )}
            </div>

            {/* Pipi Merona & Hidung/Mulut */}
            <div
              className="mt-0.5 flex items-center justify-between px-4"
              style={{ transform: 'translateZ(8px)' }}
            >
              <span className="h-2.5 w-4 rounded-full bg-rose-400/60 blur-[1px]" />

              <div className="flex flex-col items-center">
                <div className="h-1.5 w-2 rounded-full bg-rose-500" />
                {mood === 'stopped' ? (
                  <div className="mt-0.5 h-2 w-3.5 rounded-b-full border-b-2 border-slate-800" />
                ) : mood === 'snoozed' ? (
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-rose-400" />
                ) : (
                  <div className="mt-0.5 flex items-center">
                    <span className="h-2 w-2.5 rounded-bl-full border-b-2 border-l-2 border-slate-800" />
                    <span className="h-2 w-2.5 rounded-br-full border-b-2 border-r-2 border-slate-800" />
                  </div>
                )}
              </div>

              <span className="h-2.5 w-4 rounded-full bg-rose-400/60 blur-[1px]" />
            </div>
          </div>
        </div>
      </div>

      <span
        className={`mt-1 inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-bold shadow-sm ${moodBadge.cls}`}
      >
        {moodBadge.label}
      </span>

      <style jsx>{`
        @keyframes cat3dBounce {
          0%,
          100% {
            translate: 0 0;
          }
          50% {
            translate: 0 -8px;
          }
        }
        @keyframes cat3dFloat {
          0%,
          100% {
            translate: 0 0;
          }
          50% {
            translate: 0 -4px;
          }
        }
        @keyframes earTwitchLeft {
          0%,
          78%,
          100% {
            rotate: 0deg;
          }
          85% {
            rotate: -10deg;
          }
          92% {
            rotate: 4deg;
          }
        }
        @keyframes earTwitchRight {
          0%,
          80%,
          100% {
            rotate: 0deg;
          }
          87% {
            rotate: 10deg;
          }
          94% {
            rotate: -4deg;
          }
        }
      `}</style>
    </div>
  );
}