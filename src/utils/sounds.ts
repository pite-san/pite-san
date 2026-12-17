let sharedAudioCtx: AudioContext | null = null;
let globalSoundEnabled = true;

export function setSoundEnabled(enabled: boolean): void {
  globalSoundEnabled = enabled;
}

export function isSoundEnabled(): boolean {
  return globalSoundEnabled;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

interface ToneOptions {
  type?: OscillatorType;
  freq: number;
  slideTo?: number;
  start?: number;
  dur: number;
  peak: number;
  attack?: number;
}

function playTone(ctx: AudioContext, options: ToneOptions): void {
  const now = ctx.currentTime;
  const start = now + (options.start ?? 0);
  const attack = options.attack ?? 0.012;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = options.type ?? 'sine';
  osc.frequency.setValueAtTime(options.freq, start);
  if (options.slideTo) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(options.slideTo, 20),
      start + options.dur
    );
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(options.peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + options.dur);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + options.dur + 0.02);
}

function playNoiseBurst(
  ctx: AudioContext,
  options: {
    dur: number;
    peak: number;
    filterType?: BiquadFilterType;
    freq: number;
    slideTo?: number;
    q?: number;
    start?: number;
  }
): void {
  const now = ctx.currentTime;
  const start = now + (options.start ?? 0);
  const frameCount = Math.max(1, Math.floor(ctx.sampleRate * options.dur));
  const buffer = ctx.createBuffer(1, frameCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = options.filterType ?? 'bandpass';
  filter.frequency.setValueAtTime(options.freq, start);
  if (options.slideTo) {
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(options.slideTo, 20),
      start + options.dur
    );
  }
  filter.Q.value = options.q ?? 1;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(options.peak, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + options.dur);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(start);
  source.stop(start + options.dur + 0.02);
}

/** Soft bubble/pop on button taps */
export function playBubbleTap(): void {
  if (!globalSoundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, {
      type: 'sine',
      freq: 430,
      slideTo: 720,
      dur: 0.055,
      peak: 0.028,
      attack: 0.006,
    });
  } catch {
    // ignore audio restrictions
  }
}

/** Soft bubble/pop on button taps (legacy alias) */
export function playClick(): void {
  playBubbleTap();
}

/** Playful bubble + shimmer when switching theme or color mode */
export function playThemeSwitch(): void {
  if (!globalSoundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, {
      type: 'sine',
      freq: 560,
      slideTo: 880,
      dur: 0.08,
      peak: 0.028,
    });
    playTone(ctx, {
      type: 'triangle',
      freq: 1320,
      start: 0.045,
      dur: 0.12,
      peak: 0.018,
    });
  } catch {
    // ignore audio restrictions
  }
}

/** Bright coin-clink chime when logging income */
export function playCoinClink(): void {
  if (!globalSoundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, { type: 'sine', freq: 1174.66, dur: 0.16, peak: 0.04 });
    playTone(ctx, {
      type: 'sine',
      freq: 1567.98,
      start: 0.055,
      dur: 0.24,
      peak: 0.05,
    });
    playTone(ctx, {
      type: 'triangle',
      freq: 2349.32,
      start: 0.075,
      dur: 0.14,
      peak: 0.018,
    });
  } catch {
    // ignore audio restrictions
  }
}

/** Bright coin-clink chime (legacy alias) */
export function playCoinChime(): void {
  playCoinClink();
}

/** Gentle downward pluck when logging an expense */
export function playExpensePluck(): void {
  if (!globalSoundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, {
      type: 'triangle',
      freq: 440,
      slideTo: 220,
      dur: 0.14,
      peak: 0.034,
      attack: 0.008,
    });
    playTone(ctx, {
      type: 'sine',
      freq: 660,
      slideTo: 330,
      dur: 0.09,
      peak: 0.014,
      attack: 0.006,
    });
  } catch {
    // ignore audio restrictions
  }
}

/** Crisp camera-shutter click when generating a PNG receipt */
export function playShutterClick(): void {
  if (!globalSoundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playNoiseBurst(ctx, {
      dur: 0.045,
      peak: 0.05,
      filterType: 'highpass',
      freq: 1800,
      q: 0.7,
    });
    playTone(ctx, {
      type: 'square',
      freq: 1100,
      slideTo: 520,
      dur: 0.035,
      peak: 0.022,
      attack: 0.003,
    });
    playNoiseBurst(ctx, {
      dur: 0.03,
      peak: 0.022,
      filterType: 'bandpass',
      freq: 2600,
      q: 1.2,
      start: 0.055,
    });
  } catch {
    // ignore audio restrictions
  }
}

/** Celebratory two-tone chime on Save and Split Bill settled */
export function playCelebrationChime(): void {
  if (!globalSoundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, { type: 'sine', freq: 783.99, dur: 0.18, peak: 0.036 });
    playTone(ctx, {
      type: 'sine',
      freq: 1174.66,
      start: 0.085,
      dur: 0.28,
      peak: 0.044,
    });
    playTone(ctx, {
      type: 'triangle',
      freq: 1567.98,
      start: 0.1,
      dur: 0.2,
      peak: 0.016,
    });
  } catch {
    // ignore audio restrictions
  }
}

/** Celebratory two-tone chime (legacy alias) */
export function playSaveChime(): void {
  playCelebrationChime();
}

/** Soft swoosh when opening/closing modals or changing tabs */
export function playSwoosh(): void {
  if (!globalSoundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playNoiseBurst(ctx, {
      dur: 0.16,
      peak: 0.022,
      filterType: 'bandpass',
      freq: 420,
      slideTo: 1150,
      q: 1.4,
    });
  } catch {
    // ignore audio restrictions
  }
}

/** Gentle pop sound on delete */
export function playPop(): void {
  if (!globalSoundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, {
      type: 'sine',
      freq: 360,
      slideTo: 140,
      dur: 0.07,
      peak: 0.048,
      attack: 0.004,
    });
  } catch {
    // ignore audio restrictions
  }
}

/** Soft airy pop when push-to-talk recording begins */
export function playSoftPop(): void {
  if (!globalSoundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, {
      type: 'sine',
      freq: 520,
      slideTo: 760,
      dur: 0.09,
      peak: 0.032,
      attack: 0.008,
    });
    playNoiseBurst(ctx, {
      dur: 0.05,
      peak: 0.012,
      filterType: 'bandpass',
      freq: 1400,
      q: 1.6,
    });
  } catch {
    // ignore audio restrictions
  }
}
