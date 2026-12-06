import type { Weapon } from "./weapons";
// Original procedural sound: no third-party recordings or licenses required.
export class RangeAudio {
  private context?: AudioContext;
  volume = 0.45;
  private get ctx() {
    this.context ??= new AudioContext();
    if (this.context.state === "suspended") void this.context.resume();
    return this.context;
  }
  shot(w: Weapon, suppressed: boolean) {
    if (!this.volume) return;
    const ctx = this.ctx;
    const duration = (w.kind === "Bow" || w.kind === "Crossbow") ? 0.17 : suppressed ? 0.13 : 0.35;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / ctx.sampleRate;
      samples[i] =
        (Math.random() * 2 - 1) * Math.exp(-t * (suppressed ? 40 : 18)) * 0.8 +
        Math.sin(t * ((w.kind === "Bow" || w.kind === "Crossbow") ? 950 : 400 + w.variant * 23) * Math.PI * 2) *
          Math.exp(-t * 30) *
          0.3;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = suppressed
      ? 800
      : w.category === "Shotguns"
        ? 1600
        : 2800 + w.variant * 150;
    const gain = ctx.createGain();
    gain.gain.value = this.volume * (suppressed ? 0.25 : 0.65);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  }
  click(reload = false) {
    if (!this.volume) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(reload ? 230 : 140, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.08);
    g.gain.setValueAtTime(this.volume * 0.16, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.13);
  }
  impact(distance: number, steel: boolean, x: number) {
    if (!this.volume) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const gain = ctx.createGain();
    const pan = ctx.createPanner();
    pan.panningModel = "HRTF";
    pan.distanceModel = "inverse";
    pan.refDistance = 15;
    pan.positionX.value = x;
    pan.positionZ.value = -distance;
    o.type = steel ? "sine" : "triangle";
    o.frequency.value = steel ? 1900 : 650;
    gain.gain.setValueAtTime(this.volume * 0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (steel ? 0.6 : 0.15));
    o.connect(gain).connect(pan).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.65);
  }
  dispose() {
    void this.context?.close();
  }
}
