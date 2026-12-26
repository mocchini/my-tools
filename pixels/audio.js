// 効果音とBGMをその場で合成する
const SCALE = [0, 2, 4, 7, 9], hz = (n) => 220 * 2 ** (n / 12)
export class Sound {
  volume = 0.5; music = 0.35; combo = 0; last = 0; step = 0
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return }
    const c = (this.ctx = new AudioContext()); this.out = c.createGain(); this.bgm = c.createGain()
    const k = c.createDynamicsCompressor(); this.out.connect(k); this.bgm.connect(k); k.connect(c.destination)
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    this.apply(); this.next = c.currentTime + 0.3; this.timer = setInterval(() => this.play(), 200)
  }
  apply() { if (this.ctx) { this.out.gain.value = this.volume * 0.5; this.bgm.gain.value = this.music * 0.22 } }
  tone(f, len, type = 'sine', gain = 0.2, at = 0, to = 0, out = this.out) {
    if (!this.ctx) return; const c = this.ctx, t = Math.max(c.currentTime, at || 0), o = c.createOscillator(), g = c.createGain()
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len)
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02)
  }
  boom(len = 0.5, gain = 0.5, f = 500) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain()
    s.buffer = this.noise; q.type = 'lowpass'; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(50, t + len); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    s.connect(q).connect(g).connect(this.out); s.start(t, Math.random() * 0.4, len)
  }
  dig(n) { // 掘り続けると音が上がる
    if (!this.ctx || !n) { this.combo = Math.max(0, this.combo - 0.4); return }
    const t = this.ctx.currentTime; this.combo = Math.min(24, this.combo + Math.min(0.5, 0.06 * Math.log10(1 + n)))
    if (t - this.last < 0.07) return; this.last = t
    const k = Math.floor(this.combo + Math.random() * 3); this.tone(hz(12 * Math.floor(k / 5) + SCALE[k % 5]), 0.07, 'triangle', 0.045 + Math.min(0.05, n / 40000)); if (n > 400) this.boom(0.1, 0.06, 300 + Math.min(900, n / 10))
  }
  jingle(notes, type = 'triangle', gain = 0.18, gap = 0.085) { if (this.ctx) notes.forEach((n, i) => this.tone(hz(n), 0.28, type, gain, this.ctx.currentTime + i * gap)) }
  buy() { this.jingle([12, 19], 'square', 0.05, 0.05) }
  get() { this.jingle([12, 16, 19, 24]) }
  gold() { this.jingle([12, 16, 19, 24, 28, 31, 36], 'triangle', 0.25, 0.11) }
  clear() { this.jingle([12, 12, 12, 16, 19, 16, 19, 24, 28, 31, 36], 'square', 0.12, 0.15) }
  bomb() { this.boom(1.1, 0.9, 900); this.tone(110, 0.8, 'sine', 0.5, 0, 28) }
  play() {
    const c = this.ctx; if (document.hidden || this.music <= 0) { this.next = c.currentTime + 0.2; return }
    const CH = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]]
    while (this.next < c.currentTime + 0.5) {
      const s = this.step++, ch = CH[(s >> 4) % 4]
      if (s % 16 === 0) for (const n of ch) this.tone(hz(n - 12), 3.6, 'sine', 0.16, this.next, 0, this.bgm)
      if (s % 2 === 0 && (s * 7) % 5 !== 0) this.tone(hz(ch[(s >> 1) % 3] + 12 + ((s >> 3) % 2) * 12), 0.5, 'triangle', 0.1, this.next, 0, this.bgm)
      this.next += 0.24
    }
  }
}
