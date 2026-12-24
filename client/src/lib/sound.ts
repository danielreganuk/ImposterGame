const MUTE_KEY = 'imposter_sound_muted';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === 'true';
    } catch {
      this.muted = false;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(next: boolean): void {
    this.muted = next;
    try {
      localStorage.setItem(MUTE_KEY, String(next));
    } catch {
      // ignore
    }
  }

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  pop(): void {
    this.tone(420, 0.08, 'triangle', 0.07, 0, 620);
  }

  cardSlide(): void {
    this.tone(240, 0.14, 'sine', 0.06, 0, 480);
  }

  yourTurn(): void {
    this.tone(523.25, 0.12, 'triangle', 0.09, 0);
    this.tone(659.25, 0.12, 'triangle', 0.09, 0.09);
    this.tone(783.99, 0.18, 'triangle', 0.1, 0.18);
  }

  voteLock(): void {
    this.tone(330, 0.09, 'triangle', 0.07, 0);
    this.tone(493.88, 0.14, 'triangle', 0.08, 0.08);
  }

  drumrollReveal(): void {
    this.tone(180, 0.16, 'sawtooth', 0.05, 0, 110);
    this.tone(220, 0.16, 'sawtooth', 0.06, 0.18, 130);
    this.tone(392, 0.35, 'triangle', 0.1, 0.38, 523.25);
  }

  victory(): void {
    this.tone(523.25, 0.13, 'triangle', 0.09, 0);
    this.tone(659.25, 0.13, 'triangle', 0.09, 0.1);
    this.tone(783.99, 0.13, 'triangle', 0.09, 0.2);
    this.tone(1046.5, 0.32, 'triangle', 0.11, 0.3);
  }

  imposterSting(): void {
    this.tone(293.66, 0.18, 'sawtooth', 0.06, 0);
    this.tone(277.18, 0.22, 'sawtooth', 0.06, 0.18);
    this.tone(220, 0.42, 'sawtooth', 0.08, 0.38, 146.83);
  }
}

export const sound = new SoundEngine();
