let timer: ReturnType<typeof setInterval> | null = null;
let ctx: AudioContext | null = null;
let audioEl: HTMLAudioElement | null = null;
let audioUnlocked = false;
let audioFileAvailable: boolean | null = null;

export function getAlarmDeviceId(): string {
  if (typeof window === 'undefined') return 'server';
  const key = 'vylora_alarm_device_id';
  try {
    let id = window.localStorage.getItem(key);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `dev_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      window.localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return 'fallback-device';
  }
}

export function getActiveAlarmDeviceId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem('vylora_active_alarm_device_id');
  } catch {
    return null;
  }
}

export function setActiveAlarmDeviceId(deviceId: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!deviceId) {
      window.localStorage.removeItem('vylora_active_alarm_device_id');
    } else {
      window.localStorage.setItem('vylora_active_alarm_device_id', deviceId);
    }
  } catch {
    // Abaikan jika storage diblokir
  }
}

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;

  if (!ctx) {
    ctx = new AC();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function ensureAudioElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (audioFileAvailable === false) return null;

  if (!audioEl) {
    const el = new Audio('/sounds/alarm.mp3');
    el.loop = true;
    el.preload = 'auto';
    el.volume = 1;
    el.addEventListener('error', () => {
      audioFileAvailable = false;
      audioEl = null;
    });
    el.addEventListener('canplaythrough', () => {
      audioFileAvailable = true;
    });
    audioEl = el;
  }
  return audioEl;
}

/**
 * Panggil fungsi ini saat user mengetuk tombol di HP (misal klik bell, tes alarm,
 * simpan pengingat, atau aktifkan alarm) agar izin pemutaran suara di browser HP terbuka.
 */
export async function unlockAlarmAudio(): Promise<void> {
  if (typeof window === 'undefined') return;

  const audioCtx = ensureContext();
  if (audioCtx && audioCtx.state === 'suspended') {
    try {
      await audioCtx.resume();
    } catch {
      // Abaikan
    }
  }

  // Mainkan nada diam sangat singkat untuk membuka AudioContext di HP
  if (audioCtx) {
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.04);
    } catch {
      // Abaikan
    }
  }

  const el = ensureAudioElement();
  if (el && !audioUnlocked) {
    try {
      el.muted = false;
      el.volume = 0.01;
      await el.play();
      el.pause();
      el.currentTime = 0;
      el.volume = 1;
      audioUnlocked = true;
      audioFileAvailable = true;
    } catch {
      el.volume = 1;
    }
  }
}

async function playSynthAlarm(): Promise<void> {
  const audioCtx = ensureContext();
  if (!audioCtx) return;

  if (audioCtx.state === 'suspended') {
    try {
      await audioCtx.resume();
    } catch {
      // Abaikan
    }
  }

  const now = audioCtx.currentTime;
  const pattern = [880, 1174.66, 880, 1318.51, 880, 1174.66];

  pattern.forEach((freq, idx) => {
    const start = now + idx * 0.14;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.8, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.13);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(start);
    osc.stop(start + 0.14);
  });
}

function startSynthInterval(ms: number) {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  playSynthAlarm().catch(() => {});
  timer = setInterval(() => {
    playSynthAlarm().catch(() => {});
  }, ms);
}

export function playMedicationAlarmSound() {
  if (typeof window === 'undefined') return;
  const el = ensureAudioElement();
  if (el) {
    el.muted = false;
    el.volume = 1;
    el.currentTime = 0;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        playSynthAlarm().catch(() => {});
      });
    }
    return;
  }
  playSynthAlarm().catch(() => {});
}

export function startAlarmLoop(ms = 1400) {
  stopAlarmLoop();
  const el = ensureAudioElement();
  if (el) {
    el.muted = false;
    el.loop = true;
    el.volume = 1;
    el.currentTime = 0;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        startSynthInterval(ms);
      });
    }
    return;
  }

  startSynthInterval(ms);
}

export function stopAlarmLoop() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  if (audioEl) {
    try {
      audioEl.pause();
      audioEl.currentTime = 0;
    } catch {
      // Abaikan
    }
  }
}