export type SoundCue = "click" | "success" | "warn" | "clear";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Plays a restrained, low-volume synthesized Web Audio micro-cue.
 * Does nothing when disabled or when browser audio is unavailable.
 */
export function playUiSound(cue: SoundCue, enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const config: Record<
      SoundCue,
      { freq: number; endFreq: number; duration: number; vol: number; type: OscillatorType }
    > = {
      click: { freq: 520, endFreq: 440, duration: 0.045, vol: 0.025, type: "sine" },
      success: { freq: 587, endFreq: 784, duration: 0.11, vol: 0.03, type: "triangle" },
      warn: { freq: 340, endFreq: 260, duration: 0.12, vol: 0.028, type: "sine" },
      clear: { freq: 480, endFreq: 310, duration: 0.08, vol: 0.024, type: "sine" },
    };

    const c = config[cue];
    osc.type = c.type;
    osc.frequency.setValueAtTime(c.freq, now);
    osc.frequency.exponentialRampToValueAtTime(c.endFreq, now + c.duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(c.vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + c.duration);

    osc.start(now);
    osc.stop(now + c.duration + 0.01);
  } catch {
    // Graceful no-op for unsupported audio contexts
  }
}
