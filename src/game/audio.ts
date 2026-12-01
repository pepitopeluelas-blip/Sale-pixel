// Audio 100% sintetizado con WebAudio: efectos y música chiptune.
import { getSave } from './save';

type SfxName =
  | 'hit' | 'pickup' | 'levelup' | 'evolve' | 'hurt' | 'ultimate'
  | 'click' | 'crack' | 'reveal' | 'legend' | 'boss' | 'chest' | 'coin' | 'death';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private track: 'menu' | 'battle' | 'boss' | null = null;
  private step = 0;
  private lastHit = 0;
  private lastPickup = 0;

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.connect(this.master);
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.connect(this.master);
    this.applySettings();
    return this.ctx;
  }

  /** Debe llamarse tras un gesto del usuario. */
  unlock() {
    const ctx = this.ensure();
    if (ctx && ctx.state === 'suspended') void ctx.resume();
  }

  applySettings() {
    if (!this.ctx) return;
    const s = getSave().settings;
    this.master!.gain.value = s.muted ? 0 : 1;
    this.musicGain!.gain.value = s.music * 0.35;
    this.sfxGain!.gain.value = s.sfx * 0.6;
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, slideTo?: number, delay = 0, out?: GainNode) {
    const ctx = this.ctx!;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(out ?? this.sfxGain!);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private noise(dur: number, vol: number, delay = 0) {
    const ctx = this.ctx!;
    const t = ctx.currentTime + delay;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(g);
    g.connect(this.sfxGain!);
    src.start(t);
  }

  play(name: SfxName) {
    const ctx = this.ensure();
    if (!ctx || ctx.state !== 'running') return;
    switch (name) {
      case 'hit': {
        const now = performance.now();
        if (now - this.lastHit < 45) return; // limitar spam
        this.lastHit = now;
        this.tone(220 + Math.random() * 60, 0.06, 'square', 0.08, 90);
        break;
      }
      case 'pickup': {
        const now = performance.now();
        if (now - this.lastPickup < 40) return;
        this.lastPickup = now;
        this.tone(880 + Math.random() * 200, 0.05, 'square', 0.04, 1400);
        break;
      }
      case 'coin': this.tone(988, 0.06, 'square', 0.08); this.tone(1319, 0.12, 'square', 0.08, undefined, 0.06); break;
      case 'levelup': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'square', 0.1, undefined, i * 0.07)); break;
      case 'evolve':
        [262, 330, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.14, undefined, i * 0.09));
        this.tone(1047, 0.8, 'square', 0.06, 2093, 0.75);
        break;
      case 'hurt': this.tone(180, 0.15, 'sawtooth', 0.12, 60); break;
      case 'ultimate': this.noise(0.7, 0.3); this.tone(110, 0.8, 'sawtooth', 0.2, 30); this.tone(880, 0.5, 'square', 0.08, 110, 0.05); break;
      case 'click': this.tone(660, 0.04, 'square', 0.06); break;
      case 'crack': this.noise(0.12, 0.25); this.tone(400, 0.08, 'square', 0.06, 200); break;
      case 'reveal': [659, 784, 988].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.12, undefined, i * 0.06)); break;
      case 'legend': [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => this.tone(f, 0.25, 'square', 0.1, undefined, i * 0.08)); break;
      case 'boss': this.tone(80, 1.2, 'sawtooth', 0.2, 50); this.tone(120, 1.2, 'square', 0.1, 70, 0.2); break;
      case 'chest': [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.15, 'square', 0.09, undefined, i * 0.05)); break;
      case 'death': [392, 330, 262, 196, 131].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.14, undefined, i * 0.15)); break;
    }
  }

  // ─────────── Música ───────────
  playMusic(track: 'menu' | 'battle' | 'boss' | null) {
    if (this.track === track) return;
    this.track = track;
    if (this.musicTimer) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
    if (!track) return;
    this.step = 0;
    const bpm = track === 'menu' ? 104 : track === 'battle' ? 138 : 156;
    const stepMs = 60000 / bpm / 2; // corcheas
    this.musicTimer = window.setInterval(() => this.tick(), stepMs);
  }

  private tick() {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || !this.musicGain) return;
    const s = this.step++;
    const N = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
    const bar = Math.floor(s / 8) % 4;
    let chords: number[][];
    let lead: number[];
    if (this.track === 'menu') {
      chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
      lead = [76, 0, 72, 74, 76, 0, 79, 0, 77, 0, 74, 72, 74, 0, 0, 0, 72, 0, 67, 69, 72, 0, 74, 0, 71, 0, 67, 0, 71, 74, 0, 0];
    } else if (this.track === 'battle') {
      chords = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]];
      lead = [74, 74, 77, 74, 81, 0, 79, 77, 74, 0, 72, 74, 0, 0, 70, 72, 72, 72, 76, 72, 79, 0, 77, 76, 73, 0, 76, 79, 81, 0, 0, 0];
    } else {
      chords = [[45, 48, 52], [44, 48, 51], [43, 46, 50], [44, 47, 50]];
      lead = [69, 72, 76, 81, 80, 76, 72, 69, 68, 71, 75, 80, 79, 75, 71, 68, 67, 70, 74, 79, 78, 74, 70, 67, 68, 71, 74, 80, 81, 0, 81, 0];
    }
    const ch = chords[bar];
    // bajo
    if (s % 2 === 0) this.tone(N(ch[0] - 12), 0.18, 'triangle', 0.5, undefined, 0, this.musicGain);
    // arpegio
    this.tone(N(ch[s % 3] + 12), 0.1, 'square', 0.07, undefined, 0, this.musicGain);
    // melodía
    const note = lead[s % lead.length];
    if (note) this.tone(N(note), 0.2, 'square', 0.12, undefined, 0, this.musicGain);
    // percusión
    if (this.track !== 'menu' && s % 4 === 2) {
      const len = Math.floor(ctx.sampleRate * 0.05);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.value = 0.25;
      src.connect(g);
      g.connect(this.musicGain);
      src.start();
    }
  }
}

export const audio = new AudioEngine();
