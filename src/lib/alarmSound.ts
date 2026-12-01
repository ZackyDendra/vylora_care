let timer: ReturnType<typeof setInterval> | null = null;
let ctx: AudioContext | null = null;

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

export function playMedicationAlarmSound() {
  try {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const pattern = [1046.5, 1318.5, 1046.5, 1567.98];

    pattern.forEach((freq, idx) => {
      const start = now + idx * 0.12;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.45, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(start);
      osc.stop(start + 0.12);
    });
  } catch {
    // Abaikan jika browser memblokir audio sebelum interaksi
  }
}

export function startAlarmLoop(ms = 1500) {
  stopAlarmLoop();
  playMedicationAlarmSound();
  timer = setInterval(() => {
    ensureContext();
    playMedicationAlarmSound();
  }, ms);
}

export function stopAlarmLoop() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}