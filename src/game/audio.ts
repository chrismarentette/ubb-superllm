class CozySynth {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.05,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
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
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPromptClick() {
    this.tone(420, 0.055, 'triangle', 0.03, 0, 520);
  }

  playPlace() {
    this.tone(330, 0.07, 'sine', 0.04, 0, 410);
  }

  playEquip() {
    this.tone(392, 0.08, 'triangle', 0.04, 0, 523.25);
  }

  playCombineSuccess() {
    this.tone(523.25, 0.14, 'triangle', 0.055, 0);
    this.tone(659.25, 0.16, 'triangle', 0.055, 0.07);
    this.tone(783.99, 0.24, 'sine', 0.06, 0.14);
  }

  playCombineKnown() {
    this.tone(392, 0.1, 'sine', 0.04, 0);
    this.tone(392, 0.1, 'sine', 0.035, 0.1);
  }

  playCombineMiss() {
    this.tone(190, 0.14, 'triangle', 0.045, 0, 145);
  }

  playBench(record: boolean) {
    if (record) {
      this.tone(440, 0.12, 'triangle', 0.05, 0);
      this.tone(554.37, 0.14, 'triangle', 0.05, 0.06);
      this.tone(659.25, 0.16, 'triangle', 0.055, 0.12);
      this.tone(880, 0.28, 'sine', 0.06, 0.19);
    } else {
      this.tone(330, 0.1, 'sine', 0.04, 0);
      this.tone(440, 0.14, 'sine', 0.04, 0.07);
    }
  }

  playCrisis() {
    this.tone(310, 0.12, 'square', 0.025, 0);
    this.tone(255, 0.18, 'square', 0.025, 0.14);
  }

  playResolve() {
    this.tone(440, 0.1, 'sine', 0.045, 0);
    this.tone(659.25, 0.2, 'sine', 0.05, 0.08);
  }

  playUpgrade() {
    this.tone(293.66, 0.1, 'triangle', 0.05, 0);
    this.tone(440, 0.12, 'triangle', 0.05, 0.07);
    this.tone(587.33, 0.22, 'sine', 0.06, 0.14);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.35, 'triangle', 0.06, idx * 0.1);
    });
  }
}

export const synth = new CozySynth();
