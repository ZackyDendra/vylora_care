export type AlarmToneId =
  | 'soft_chime'
  | 'bubble_pop'
  | 'classic_bell'
  | 'urgent_pulse'
  | 'negoro_angin'
  | 'mardua_holong'
  | 'dj_temanku_jahat_tante'
  | 'mars_esa_unggul';

export const ALARM_VOLUME_KEY = 'vylora_alarm_volume_v1';
export const ALARM_TONE_KEY = 'vylora_alarm_tone_v1';
export const ALARM_SETTINGS_EVENT = 'vylora_alarm_settings_updated';

const VALID_TONES: AlarmToneId[] = [
  'soft_chime',
  'bubble_pop',
  'classic_bell',
  'urgent_pulse',
  'negoro_angin',
  'mardua_holong',
  'dj_temanku_jahat_tante',
  'mars_esa_unggul',
];

const TONE_FILES: Partial<Record<AlarmToneId, string>> = {
  classic_bell: '/sounds/alarm.mp3',
  negoro_angin: '/sounds/negoro-angin.mp3',
  mardua_holong: '/sounds/mardua-holong.mp3',
  dj_temanku_jahat_tante: '/sounds/dj-temanku-jahat-tante.mp3',
  mars_esa_unggul: '/sounds/mars-esa-unggul.mp3',
};

let timer: ReturnType<typeof setInterval> | null = null;
let ctx: AudioContext | null = null;
let audioEl: HTMLAudioElement | null = null;
let activeAudioSrc: string | null = null;
let audioUnlocked = false;
const failedAudioSrc = new Set<string>();

export function getAlarmVolume(): number {
  if (typeof window === 'undefined') return 80;
  try {
    const raw = window.localStorage.getItem(ALARM_VOLUME_KEY);
    if (raw === null) return 80;
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return 80;
    return Math.max(0, Math.min(100, parsed));
  } catch {
    return 80;
  }
}

export function getAlarmTone(): AlarmToneId {
  if (typeof window === 'undefined') return 'classic_bell';
  try {
    const raw = window.localStorage.getItem(ALARM_TONE_KEY) as AlarmToneId | null;
    if (raw && VALID_TONES.includes(raw)) return raw;
    return 'classic_bell';
  } catch {
    return 'classic_bell';
  }
}

function getNormalizedVolume(): number {
  return Math.max(0, Math.min(1, getAlarmVolume() / 100));
}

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

function ensureAudioElementForTone(tone: AlarmToneId): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  const src = TONE_FILES[tone];
  if (!src || failedAudioSrc.has(src)) return null;

  const vol = getNormalizedVolume();
  if (!audioEl || activeAudioSrc !== src) {
    if (audioEl) {
      try {
        audioEl.pause();
      } catch {
        // Abaikan
      }
    }
    const el = new Audio(src);
    el.loop = true;
    el.preload = 'auto';
    el.volume = vol;
    el.addEventListener('error', () => {
      failedAudioSrc.add(src);
      if (audioEl === el) {
        audioEl = null;
        activeAudioSrc = null;
      }
    });
    audioEl = el;
    activeAudioSrc = src;
  } else {
    audioEl.volume = vol;
  }
  return audioEl;
}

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

  const vol = getNormalizedVolume();
  const el = ensureAudioElementForTone(getAlarmTone());
  if (el && !audioUnlocked) {
    try {
      el.muted = false;
      el.volume = Math.min(0.01, vol);
      await el.play();
      el.pause();
      el.currentTime = 0;
      el.volume = vol;
      audioUnlocked = true;
    } catch {
      if (audioEl) {
        audioEl.volume = vol;
      }
    }
  }
}

export async function playSynthAlarm(overrideTone?: AlarmToneId): Promise<void> {
  const vol = getNormalizedVolume();
  if (vol <= 0) return;

  const audioCtx = ensureContext();
  if (!audioCtx) return;

  if (audioCtx.state === 'suspended') {
    try {
      await audioCtx.resume();
    } catch {
      // Abaikan
    }
  }

  const selectedTone = overrideTone ?? getAlarmTone();
  const now = audioCtx.currentTime;
  const peakGain = Math.max(0.02, Math.min(0.85, vol * 0.85));

  const notes: Array<{ freq: number; offset: number; duration: number; type: OscillatorType }> =
    selectedTone === 'soft_chime'
      ? [
          { freq: 523.25, offset: 0, duration: 0.28, type: 'sine' },
          { freq: 659.25, offset: 0.18, duration: 0.3, type: 'sine' },
          { freq: 783.99, offset: 0.36, duration: 0.42, type: 'sine' },
        ]
      : selectedTone === 'bubble_pop'
        ? [
            { freq: 440, offset: 0, duration: 0.13, type: 'triangle' },
            { freq: 660, offset: 0.14, duration: 0.13, type: 'triangle' },
            { freq: 880, offset: 0.28, duration: 0.16, type: 'triangle' },
            { freq: 660, offset: 0.44, duration: 0.14, type: 'triangle' },
          ]
        : selectedTone === 'urgent_pulse'
          ? [
              { freq: 920, offset: 0, duration: 0.15, type: 'sawtooth' },
              { freq: 920, offset: 0.2, duration: 0.15, type: 'sawtooth' },
              { freq: 1046.5, offset: 0.4, duration: 0.18, type: 'sawtooth' },
              { freq: 920, offset: 0.62, duration: 0.15, type: 'sawtooth' },
            ]
          : [
              { freq: 880, offset: 0, duration: 0.13, type: 'sine' },
              { freq: 1174.66, offset: 0.14, duration: 0.13, type: 'sine' },
              { freq: 880, offset: 0.28, duration: 0.13, type: 'sine' },
              { freq: 1318.51, offset: 0.42, duration: 0.13, type: 'sine' },
              { freq: 880, offset: 0.56, duration: 0.13, type: 'sine' },
              { freq: 1174.66, offset: 0.7, duration: 0.16, type: 'sine' },
            ];

  for (const n of notes) {
    const start = now + n.offset;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = n.type;
    osc.frequency.setValueAtTime(n.freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + n.duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(start);
    osc.stop(start + n.duration + 0.02);
  }
}

function startSynthInterval(ms: number, tone: AlarmToneId) {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  playSynthAlarm(tone).catch(() => {});
  timer = setInterval(() => {
    playSynthAlarm(tone).catch(() => {});
  }, ms);
}

export function playMedicationAlarmSound() {
  if (typeof window === 'undefined') return;
  const vol = getNormalizedVolume();
  if (vol <= 0) return;

  const tone = getAlarmTone();
  const el = ensureAudioElementForTone(tone);
  if (el) {
    el.muted = false;
    el.loop = false;
    el.volume = vol;
    el.currentTime = 0;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        playSynthAlarm(tone).catch(() => {});
      });
    }
    return;
  }
  playSynthAlarm(tone).catch(() => {});
}

export function startAlarmLoop(ms = 1400) {
  stopAlarmLoop();
  const vol = getNormalizedVolume();
  if (vol <= 0) return;

  const tone = getAlarmTone();
  const el = ensureAudioElementForTone(tone);
  if (el) {
    el.muted = false;
    el.loop = true;
    el.volume = vol;
    el.currentTime = 0;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        startSynthInterval(ms, tone);
      });
    }
    return;
  }

  startSynthInterval(ms, tone);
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

if (typeof window !== 'undefined') {
  window.addEventListener(ALARM_SETTINGS_EVENT, () => {
    const vol = getNormalizedVolume();
    const tone = getAlarmTone();
    const expectedSrc = TONE_FILES[tone] ?? null;
    if (audioEl && activeAudioSrc !== expectedSrc) {
      try {
        audioEl.pause();
      } catch {
        // Abaikan
      }
      audioEl = null;
      activeAudioSrc = null;
    }
    if (audioEl) {
      audioEl.volume = vol;
    }
  });
}