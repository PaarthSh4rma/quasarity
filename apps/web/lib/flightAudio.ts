type Cue =
  "launch" | "submit" | "common" | "rare" | "quasar" | "finish" | "award";
type Tone = [frequency: number, start: number, length: number, gain: number];
const cues: Record<Cue, Tone[]> = {
  launch: [
    [147, 0, 0.16, 0.045],
    [220, 0.07, 0.18, 0.05],
    [330, 0.14, 0.2, 0.047],
  ],
  submit: [[252, 0, 0.06, 0.035]],
  common: [
    [392, 0, 0.15, 0.065],
    [523, 0.068, 0.14, 0.045],
  ],
  rare: [
    [329.6, 0, 0.18, 0.056],
    [493.9, 0.055, 0.22, 0.052],
    [659.3, 0.12, 0.23, 0.05],
  ],
  quasar: [
    [196, 0, 0.35, 0.072],
    [392, 0.04, 0.37, 0.056],
    [587.3, 0.12, 0.28, 0.043],
    [784, 0.22, 0.32, 0.037],
  ],
  finish: [
    [261.6, 0, 0.18, 0.057],
    [329.6, 0.084, 0.17, 0.046],
    [392, 0.16, 0.27, 0.041],
  ],
  award: [
    [523.3, 0, 0.18, 0.037],
    [698.5, 0.1, 0.22, 0.042],
    [1046.5, 0.16, 0.27, 0.027],
  ],
};

export class FlightAudio {
  private context: AudioContext | undefined;

  prepare() {
    try {
      this.context ??= new AudioContext();
      if (this.context.state === "suspended")
        void this.context.resume().catch(() => {});
    } catch {
      // Audio output is optional on devices or browsers without Web Audio.
    }
  }

  play(cue: Cue, delay = 0) {
    const engine = this.context;
    if (!engine || engine.state !== "running") return;
    const start = engine.currentTime + delay;
    for (const [frequency, offset, duration, volume] of cues[cue]) {
      const oscillator = engine.createOscillator();
      const envelope = engine.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      const begin = start + offset;
      envelope.gain.setValueAtTime(0.0001, begin);
      envelope.gain.exponentialRampToValueAtTime(volume, begin + 0.022);
      envelope.gain.exponentialRampToValueAtTime(0.0001, begin + duration);
      oscillator.connect(envelope);
      envelope.connect(engine.destination);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(begin);
      oscillator.stop(begin + duration);
    }
  }

  close() {
    if (this.context && this.context.state !== "closed")
      void this.context.close().catch(() => {});
    this.context = undefined;
  }
}
