const SOUND_STORAGE_KEY = 'astrolab_sound_enabled';

let audioCtx: AudioContext | null = null;
let soundEnabledCache: boolean | null = null;

function readInitialSoundPreference(): boolean {
  if (soundEnabledCache !== null) return soundEnabledCache;
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    soundEnabledCache = raw === null ? true : raw === 'true';
  } catch {
    soundEnabledCache = true;
  }
  return soundEnabledCache;
}

export function isSoundEnabled(): boolean {
  return readInitialSoundPreference();
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabledCache = enabled;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
  } catch {
    // Ignore storage issues safely
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Tactile polycarbonate micro-click inspired by classic BlackBerry keys & early iOS keyboard pop.
 * Very subtle, warm, zero harsh robotic square/sawtooth waves.
 */
export function playTap(): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // Warm pitched dome body (ultra short rounded sine drop)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(195, now + 0.016);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.032, now + 0.002);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.02);

    // Subtle organic wood/acrylic micro-transient
    const bufferSize = Math.floor(ctx.sampleRate * 0.009);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1750, now);
    filter.Q.setValueAtTime(1.6, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.018, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.009);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
  } catch {
    // Fail silently if audio graph is blocked
  }
}

/**
 * Silky double-step mechanical tab switch (recalls BlackBerry trackball notch / iOS toggle).
 */
export function playSwitch(): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.connect(ctx.destination);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.022);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.024, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

    osc.connect(gain);
    gain.connect(filter);
    osc.start(now);
    osc.stop(now + 0.032);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Warm acoustic two-note marimba/glass chime (recalls early iOS unlock / BlackBerry confirmation).
 */
export function playUnlock(): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, now);
    filter.connect(ctx.destination);

    const notes = [
      { freq: 659.25, delay: 0, duration: 0.14, peak: 0.028 }, // E5
      { freq: 987.77, delay: 0.065, duration: 0.19, peak: 0.032 }, // B5
    ];

    for (const n of notes) {
      const start = now + n.delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(n.peak, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + n.duration);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(start);
      osc.stop(start + n.duration + 0.01);
    }
  } catch {
    // Ignore audio errors
  }
}

/**
 * Muted soft low thud for PIN rejection or blocked action (never shrill beep).
 */
export function playSoftError(): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(135, now + 0.055);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.03, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  } catch {
    // Ignore audio errors
  }
}
