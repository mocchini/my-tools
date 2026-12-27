// 戦闘の舞台。低い解像度で描き、画素をそのまま拡大する
import { canvas, glyph, mask, ditherV, RAMP, BAYER } from './glyph.js'
import { hero, drawEnemy, HW, HH } from './sprites.js'
import { ENEMY } from './data-enemies.js'
import { CARDS, IDIOM } from './data-cards.js'
const rnd = (a, b) => a + Math.random() * (b - a), wait = (t) => new Promise((r) => setTimeout(r, t))
const seq = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647)
const DIGIT = { 0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111', 3: '11111000100010000010000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100', '+': '00000001000010011111001000010000000', '-': '00000000000000011111000000000000000' }
function digits(g, s, x, y, k, c) { s = String(s); x = Math.round(x - (s.length * 6 * k) / 2); y = Math.round(y); for (const pass of [0, 1]) [...s].forEach((ch, i) => { const m = DIGIT[ch]; if (!m) return; for (let j = 0; j < 35; j++) if (m[j] === '1') { const a = x + i * 6 * k + (j % 5) * k, b = y + Math.floor(j / 5) * k; if (pass) { g.fillStyle = Math.floor(j / 5) < 3 ? '#ffffff' : c; g.fillRect(a, b, k, k) } else { g.fillStyle = '#0a1026'; g.fillRect(a - 1, b - 1, k + 2, k + 2) } } }) }

// ---- 背景。書庫ごとに1枚描いておく
const PAL = { 0: ['#0c1430', '#17244a', '#233765', '#5d4a5c', '#8a5e4c', '#c98a52'], 1: ['#0c1430', '#1b2a4d', '#2f4a7c', '#5d4a5c', '#8a5e4c', '#c98a52'], 2: ['#081c34', '#0f3a58', '#1f6480', '#2d4a72', '#3f7f94', '#7fd0cf'], 3: ['#0d0a26', '#231a4e', '#4a3a86', '#3b2f68', '#7a5fb0', '#d8b8f0'] }
export function backdrop(arch, w, h) {
  const c = canvas(w, h), g = c.getContext('2d'), P = PAL[arch], R = seq(arch * 7919 + 13), fl = Math.round(arch ? Math.max(h * 0.6, h - 62) : h * 0.74), px = (x, y, a, b, q) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)) }
  ditherV(g, 0, 0, w, fl, [[0, P[0]], [0.55, P[1]], [1, P[2]]])
  const cx = Math.round(w * (arch ? 0.52 : 0.5)), disc = (x, y, r, q) => { g.fillStyle = q; for (let j = -r; j <= r; j++) { const a = Math.floor(Math.sqrt(r * r - j * j)); g.fillRect(x - a, y + j, a * 2 + 1, 1) } }
  // 光の輪
  const glow = (x, y, r, q, k = 1) => { g.fillStyle = q; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) / r; if (d < 1 && (1 - d) * k > (BAYER[((y + j) & 3) * 4 + ((x + i) & 3)] + 0.5) / 16) g.fillRect(x + i, y + j, 1, 1) } }
  if (!arch) {
    // 表題。大きな月の窓の前に立つ
    const ww = Math.min(112, Math.round(w * 0.6)), wx = cx - (ww >> 1), wy = Math.round(h * 0.36), wh = fl - wy - 6, my = wy + Math.round(wh * 0.52), mr = Math.round(Math.min(ww * 0.36, wh * 0.4))
    px(wx - 4, wy - 4, ww + 8, wh + 10, P[3]); px(wx - 2, wy - 2, ww + 4, wh + 4, P[4]); ditherV(g, wx, wy, ww, wh, [[0, '#13204a'], [0.6, '#2f4f8a'], [1, '#6d88c0']]); for (let i = 0; i < 26; i++) px(wx + R() * ww, wy + R() * wh * 0.7, 1, 1, '#e9ecf5')
    glow(cx, my, mr + 20, '#aebcf5', 1.1); disc(cx, my, mr, '#ffe3a0'); disc(cx - 1, my - 1, mr - 2, '#fff3cf'); for (const [a, b, q] of [[-0.45, -0.35, 5], [0.4, -0.5, 3], [0.5, 0.2, 6], [-0.55, 0.3, 4], [0.05, -0.65, 2]]) glow(cx + Math.round(a * mr), my + Math.round(b * mr), q + 2, '#e2bf84', 1.4)
    px(cx - 1, wy, 2, wh, P[3]); px(wx, wy + Math.round(wh * 0.3), ww, 2, P[3])
  } else if (arch === 1) {
    const wx = cx - 30, wy = Math.round(h * 0.06), ww = 60, wh = Math.round(h * 0.44); px(wx - 3, wy - 3, ww + 6, wh + 6, P[3]); ditherV(g, wx, wy, ww, wh, [[0, '#16244a'], [0.6, '#33538c'], [1, '#7690c4']]); glow(cx + 9, wy + Math.round(wh * 0.38), 24, '#aebcf5', 0.7); disc(cx + 9, wy + Math.round(wh * 0.38), 10, '#fff3cf'); disc(cx + 6, wy + Math.round(wh * 0.36), 2, '#e6cf9c'); disc(cx + 12, wy + Math.round(wh * 0.44), 1, '#e6cf9c')
    for (let i = 0; i < 9; i++) px(wx + R() * ww, wy + R() * wh * 0.8, 1, 1, '#e9ecf5'); px(cx - 1, wy, 2, wh, P[3]); px(wx, wy + wh / 2, ww, 2, P[3]); px(wx - 5, wy + wh + 2, ww + 10, 3, P[4])
  } else if (arch === 2) { for (let k = 0; k < 5; k++) { const x = w * (0.12 + k * 0.2); g.fillStyle = P[2]; for (let y = 0; y < fl; y++) for (let i = 0; i < 9; i++) { const a = Math.round(x + y * 0.22 + i); if ((1 - y / fl) * 0.7 > (BAYER[(y & 3) * 4 + (a & 3)] + 0.5) / 16) g.fillRect(a, y, 1, 1) } } } else { for (let i = 0; i < 70; i++) { const q = R(); px(R() * w, R() * fl, q > 0.9 ? 2 : 1, q > 0.9 ? 2 : 1, q > 0.6 ? '#f1e6ff' : P[4]) } glow(cx, Math.round(h * 0.3), Math.round(h * 0.34), P[2], 0.75); g.fillStyle = P[4]; for (let a = 0; a < 260; a++) { const r = 8 + a * 0.15, t = a * 0.12; g.fillRect(Math.round(cx + Math.cos(t) * r * 1.5), Math.round(h * 0.3 + Math.sin(t) * r * 0.6), 1, 1) } }
  // 本棚
  const spine = arch < 2 ? ['#6d3636', '#a65a42', '#2c5a5c', '#3f4f88', '#b8863c', '#54345c'] : arch === 2 ? ['#1d4f6b', '#2c6f78', '#30508a', '#4d8a80', '#25405e', '#5f9aa8'] : ['#4a3a86', '#6a4a9c', '#34306e', '#8c62ae', '#54407c', '#3a4a8e']
  const shelf = (x, y, a, b) => { px(x - 2, y - 2, a + 4, b + 2, P[3]); px(x, y, a, b, P[0]); const rows = Math.max(1, Math.round(b / 17)), rh = b / rows; for (let r = 0; r < rows; r++) { const by = Math.round(y + (r + 1) * rh) - 2; for (let i = x + 1; i < x + a - 2;) { const bw = 2 + Math.floor(R() * 3), bh = Math.round(rh * (0.5 + R() * 0.32)), q = spine[Math.floor(R() * 6)]; if (R() > 0.12) { px(i, by - bh, bw, bh, q); px(i, by - bh, 1, bh, P[4]); if (bw > 3) px(i + 1, by - bh + 3, bw - 2, 1, P[5]) } i += bw + (R() > 0.85 ? 2 : 0) } px(x, by, a, 2, P[4]) } }
  const top = Math.round(h * 0.03)
  if (arch === 3) { for (let k = 0; k < 6; k++) { const x = Math.round((k * w) / 6 + R() * 8), y = Math.round(h * (0.08 + R() * 0.36)); if (Math.abs(x + 12 - cx) > 34) { shelf(x, y, 24, 18); px(x + 4, y + 21, 1, 3 + R() * 5, P[4]); px(x + 16, y + 20, 1, 4, P[4]) } } } else if (!arch) { const e = Math.min(112, Math.round(w * 0.6)) / 2 + 9, a = Math.round(cx - e); if (a > 8) { shelf(-4, -6, a, fl + 4); shelf(Math.round(cx + e), -6, w - Math.round(cx + e) + 4, fl + 4) } } else { const sw = Math.round((cx - 40)); if (arch === 1) { shelf(-4, top, Math.max(10, sw), fl - top - 2); shelf(cx + 40, top, w - cx - 36, fl - top - 2) } else { shelf(4, top + 14, Math.round(w * 0.24), fl - top - 18); shelf(Math.round(w * 0.38), top + 28, Math.round(w * 0.22), fl - top - 32); shelf(Math.round(w * 0.71), top + 8, Math.round(w * 0.3), fl - top - 12) } }
  // 遠くを沈める網目
  g.fillStyle = P[0]; for (let y = 0; y < fl; y++) for (let x = 0; x < w; x++) if ((arch || Math.abs(x - cx) > Math.min(56, w * 0.3) + 3) && (arch === 3 ? 0.12 : 0.34) > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16) g.fillRect(x, y, 1, 1)
  // 床
  if (arch < 2) { ditherV(g, 0, fl, w, h - fl, [[0, '#4a3646'], [0.35, '#33284a'], [1, '#141a38']]); for (let i = -8; i < 16; i++) { g.fillStyle = '#1b1d3e'; for (let y = 0; y < h - fl; y++) g.fillRect(Math.round(cx + (i * w * 0.09) * (1 + y / 30)), fl + y, 1, 1) } px(0, fl, w, 1, '#8a5e4c'); glow(cx, fl + 14, Math.round(w * 0.3), '#6d7fb8', 0.34) } else if (arch === 2) { ditherV(g, 0, fl, w, h - fl, [[0, '#2f86a0'], [0.3, '#175270'], [1, '#081c34']]); g.save(); g.globalAlpha = 0.35; for (let y = 0; y < h - fl; y += 1) g.drawImage(c, 0, Math.max(0, fl - 1 - y * 2), w, 1, Math.round(Math.sin(y * 0.9) * 2), fl + y, w, 1); g.restore(); px(0, fl, w, 1, '#a8ecea') } else { ditherV(g, 0, fl, w, h - fl, [[0, '#7a5fb0'], [0.25, '#3b2f68'], [1, '#0d0a26']]); for (let i = 0; i < 26; i++) { const y = fl + 3 + R() * (h - fl - 6), x = R() * w; px(x, y, 3 + R() * 9, 1, P[4]) } px(0, fl, w, 1, '#d8b8f0') }
  return c
}

export class Scene {
  constructor(el) { this.c = el; this.g = el.getContext('2d'); this.t = 0; this.parts = []; this.nums = []; this.fly = []; this.foes = []; this.hp = {}; this.pose = ''; this.shake = 0; this.dark = 0; this.cut = null; this.fast = 1; this.calm = false; this.mode = 'battle'; this.motes = Array.from({ length: 22 }, () => [Math.random(), Math.random(), Math.random()]); this.loop = this.loop.bind(this) }
  resize() { const r = this.c.getBoundingClientRect(); if (!r.width || !r.height) return; const w = Math.max(120, Math.floor(r.width / 2)), h = Math.max(90, Math.floor(r.height / 2)); if (w !== this.w || h !== this.h || this.bgA !== this.arch) { this.c.width = this.w = w; this.c.height = this.h = h; this.g.imageSmoothingEnabled = false; this.bg = backdrop(this.arch ?? 1, w, h); this.bgA = this.arch } }
  start() { if (this.on) return; this.on = true; this.last = performance.now(); requestAnimationFrame(this.loop) }
  stop() { this.on = false }
  battle(S) { this.arch = ((S.arch - 1) % 3) + 1; this.who = S.hero; this.pose = S.hp <= 0 ? 'down' : ''; this.parts = []; this.nums = []; this.fly = []; this.foes = []; this.resize(); this.sync(S); for (const f of this.foes) f.born = 0; this.start() }
  sync(S) { const l = S.b ? S.b.en.filter((e) => e.hp > 0) : []; for (const e of l) { const f = this.foes.find((q) => q.i === e.i); if (f) f.e = e; else this.foes.push({ i: e.i, k: e.k, e, born: this.t }) } this.foes = this.foes.filter((f) => l.some((e) => e.i === f.i)); this.place() }
  place() {
    if (!this.w) return
    const n = this.foes.length, floor = Math.round(this.h - 30), L = 50, W = this.w - L - 4, boss = this.foes.some((f) => ENEMY[f.k].boss)
    this.foes.forEach((f, j) => { const big = ENEMY[f.k].boss, el = ENEMY[f.k].kind === 'elite', cap = Math.floor(this.h * 0.5); f.n = Math.min(big ? 66 : el ? 52 : n === 1 ? 46 : n === 2 ? 38 : 32, cap, Math.floor(W / n) - 8); f.tx = Math.round(L + (W * (j + 0.5)) / n); f.ty = floor - (n > 1 && j % 2 ? 7 : 0); if (boss && !big) f.n = Math.min(f.n, 28); f.x ??= f.tx; f.y ??= f.ty })
  }
  at(i) { const f = this.foes.find((q) => q.i === i); return f ? { x: f.x, y: f.y - f.n / 2, f } : { x: this.w * 0.7, y: this.h * 0.5 } }
  heroAt() { return { x: 27, y: this.h - 52 } }
  // ---- 粒
  burst(x, y, e, n = 14, pow = 1) {
    if (this.calm) n = Math.ceil(n / 3); const R = RAMP[e] || RAMP['']
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), s = rnd(20, 90) * pow, p = { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 120, life: rnd(0.3, 0.7), c: R[1 + Math.floor(rnd(0, 3))], s: rnd(0, 1) > 0.7 ? 2 : 1 }; if (e === '火') { p.g = -90; p.vy *= 0.6; p.life = rnd(0.4, 0.95) } if (e === '水') { p.s = rnd(1, 3) | 0; p.g = 170 } if (e === '墨') { p.g = 220; p.s = rnd(1, 4) | 0; p.stick = 1 } if (e === '地') { p.s = rnd(2, 4) | 0; p.vy = -Math.abs(p.vy) * 1.3; p.g = 320 } this.parts.push(p) }
  }
  strike(x, y, e, big) {
    const k = big ? 1.6 : 1; this.fx ||= []
    if (e === '天') { const pts = [[x + rnd(-14, 14), 0]]; for (let q = 0; q < y; q += 9) pts.push([x + rnd(-8, 8), q]); pts.push([x, y]); this.fx.push({ k: 'bolt', pts, life: 0.22, w: big ? 3 : 2 }); if (!this.calm) this.flash = 0.35 }
    if (e === '刃') this.fx.push({ k: 'slash', x, y, r: 26 * k, a: rnd(-0.9, -0.3), life: 0.2 })
    if (e === '水') this.fx.push({ k: 'ring', x, y, r: 24 * k, life: 0.35, e })
    if (e === '地') this.fx.push({ k: 'spike', x, y: y + 18, n: big ? 7 : 4, life: 0.35 })
    if (e === '火') this.fx.push({ k: 'pillar', x, y: y + 20, w: 12 * k, life: 0.4 })
    if (e === '墨') this.fx.push({ k: 'blot', x, y, r: 13 * k, life: 0.45 })
    this.burst(x, y, e, big ? 30 : 13, big ? 1.5 : 1)
  }
  crumble(f) { const m = mask(f.k, f.n), R = RAMP[ENEMY[f.k].look[4]], o = f.x - f.n / 2, p = f.y - f.n; for (let y = 0; y < f.n; y++) for (let x = 0; x < f.n; x++) if (m[y * f.n + x] && (!this.calm || (x + y) % 3 === 0)) this.parts.push({ x: o + x, y: p + y, vx: rnd(-26, 26) + (x - f.n / 2) * 1.2, vy: rnd(-70, 5), g: 210, life: rnd(0.5, 1.25), c: R[1 + ((x + y) % 3)], s: 1, wait: (y / f.n) * 0.25 }) }
  num(x, y, s, c, k = 1) { const q = this.nums.filter((n) => n.life > 0.45 && Math.abs(n.x0 - x) < 26).length; this.nums.push({ x0: x, x: Math.max(12, Math.min(this.w - 12, x + (q ? [14, -14, 5, -7][q % 4] : 0))), y: Math.max(26, y - (q % 6) * 8), s, c, k, life: 0.95 }) }
  bump(n) { if (!this.calm) this.shake = Math.max(this.shake, n) }
  throwGlyph(ch, e, to) { const h = this.heroAt(); return new Promise((r) => { this.fly.push({ ch, e, x: h.x + 14, y: h.y - 8, x0: h.x + 14, y0: h.y - 8, to, t: 0, d: 0.17 / this.fast, r }) }) }
  async idiom(k, isNew) { const e = IDIOM[k].e; this.cut = { k: [...k], e, t: 0, isNew }; this.dark = 0.72; this.pose = 'cast'; await wait((420 + [...k].length * 130) / this.fast); this.bump(4 + [...k].length); for (let i = 0; i < 3; i++) this.burst(this.w / 2 + rnd(-40, 40), this.h * 0.4, e, 16, 1.6); await wait((isNew ? 620 : 260) / this.fast); this.cut = null; this.dark = 0 }

  // ---- 1コマ
  loop(now) { if (!this.on) return; const dt = Math.min(0.12, (now - this.last) / 1000); this.last = now; this.t += dt; if (this.w && this.c.offsetParent) this.draw(dt); requestAnimationFrame(this.loop) }
  draw(dt) {
    const g = this.g, w = this.w, h = this.h, t = this.t; g.save(); if (this.shake > 0.3) { g.translate(Math.round(rnd(-1, 1) * this.shake), Math.round(rnd(-1, 1) * this.shake * 0.6)); this.shake *= Math.pow(0.002, dt) }
    g.drawImage(this.bg, 0, 0)
    // 漂うもの
    for (const m of this.motes) { const up = this.arch < 2 ? -0.008 : this.arch === 2 ? 0.03 : 0.004; m[1] -= up * dt * (0.5 + m[2]); if (m[1] < 0) m[1] = 1; if (m[1] > 1) m[1] = 0; const x = ((m[0] + Math.sin(t * 0.3 + m[2] * 9) * 0.02) * w) | 0, y = (m[1] * h) | 0; if (Math.sin(t * 2 + m[2] * 20) > -0.3) { g.fillStyle = this.arch < 2 ? '#c98a52' : this.arch === 2 ? '#a8ecea' : '#f1e6ff'; g.fillRect(x, y, 1, 1); if (this.arch === 2 && m[2] > 0.6) { g.fillRect(x + 2, y - 1, 1, 1); g.fillRect(x + 1, y - 2, 1, 1) } } }
    if (this.arch === 2) { g.fillStyle = '#7fd0cf'; for (let i = 0; i < 9; i++) { const y = h * 0.76 + i * h * 0.026, x = ((i * 47 + t * (6 + i)) % (w + 30)) - 20; g.fillRect(x | 0, y | 0, 7 + (i % 4) * 4, 1) } }
    // 主人公
    const fl = h - 26; if (!this.arch) { const y = Math.round(h * 0.9), o = { b: Math.round(Math.sin(t * 2) * 0.9), blink: t % 3.4 < 0.12 ? 1 : 0, t: Math.sin(t * 1.8) * 1.5 }, k = h > 230 && w > 170 ? 2 : 1, hx = Math.round(w / 2 - (HW * k) / 2 - 4 * k); g.fillStyle = 'rgba(6,10,26,.6)'; g.fillRect(hx + 8 * k, y - 2, 38 * k, 3); g.fillRect(hx + 13 * k, y + 1, 28 * k, 1); g.drawImage(hero(this.who, o), hx, y - (HH - 2) * k, HW * k, HH * k); g.drawImage(hero('猫', { ...o, b: 0, blink: t % 5 < 0.15 ? 1 : 0 }), hx + 36 * k, y - (HH - 3) * k + 1, HW * k, HH * k) } else if (this.who) { const b = this.pose ? 0 : Math.round(Math.sin(t * 2.4) * 0.9), im = hero(this.who, { pose: this.pose, b, blink: t % 3.4 < 0.12 ? 1 : 0, t: Math.sin(t * 1.8) * 1.5 }), hx = -3 + (this.hx || 0); this.hx = (this.hx || 0) * Math.pow(0.004, dt); g.fillStyle = 'rgba(6,10,26,.55)'; g.fillRect(8, fl, 34, 2); g.fillRect(12, fl + 2, 26, 1); if (this.pose === 'down') { g.save(); g.translate(4, fl + 2); g.rotate(-Math.PI / 2); g.drawImage(im, 0, 0); g.restore() } else { g.drawImage(im, Math.round(hx), fl - HH + 2) } if (this.guard) { g.strokeStyle = '#a6cc66'; g.fillStyle = '#a6cc66'; const r = 25; for (let a = 0; a < 44; a++) { const q = a / 44 * 6.28 + t * 0.5; if (a % 4 < 2) g.fillRect(Math.round(23 + Math.cos(q) * r * 0.9), Math.round(fl - 26 + Math.sin(q) * r * 1.15), 1, 1) } } }
    // 敵
    for (const f of this.foes) { f.x += (f.tx - f.x) * Math.min(1, dt * 10); f.y += (f.ty - f.y) * Math.min(1, dt * 10); f.dx = (f.dx || 0) * Math.pow(0.003, dt); f.hit = Math.max(0, (f.hit || 0) - dt); const born = Math.min(1, (t - f.born) * 3); if (born < 1 && !f.gone) { g.globalAlpha = Math.max(0, Math.floor(born * 4) / 4) } if (!f.gone) drawEnemy(g, ENEMY[f.k], Math.round(f.x + f.dx), Math.round(f.y), f.n, t, { hit: f.hit > 0.06, flash: f.hit > 0.1, sleep: f.e.sleep, still: f.e.stun }); g.globalAlpha = 1
      const s = f.e.st; if (!f.gone && !this.calm) { if (s.bu && Math.random() < dt * 14) this.parts.push({ x: f.x + rnd(-f.n / 3, f.n / 3), y: f.y - rnd(0, f.n * 0.6), vx: rnd(-6, 6), vy: -26, g: -20, life: 0.6, c: RAMP.火[2 + (Math.random() * 2 | 0)], s: 2 }); if (s.we && Math.random() < dt * 6) this.parts.push({ x: f.x + rnd(-f.n / 3, f.n / 3), y: f.y - f.n * 0.7, vx: 0, vy: 20, g: 120, life: 0.5, c: '#63c8ee', s: 1 }); if (s.bl && Math.random() < dt * 5) this.parts.push({ x: f.x + rnd(-f.n / 3, f.n / 3), y: f.y - f.n * 0.4, vx: 0, vy: 8, g: 60, life: 0.7, c: '#ea82c4', s: 2 }); if (s.ch && Math.random() < dt * 5) this.parts.push({ x: f.x + rnd(-f.n / 2, f.n / 2), y: f.y - rnd(0, f.n), vx: 0, vy: 0, g: 6, life: 0.5, c: '#d3f5ff', s: 1 }) } }
    // 狙いの印
    const tg = this.foes.length > 1 && !this.busy && this.foes.find((f) => f.i === this.tgt); if (tg) { const y = Math.round(tg.y - tg.n - 12 + Math.sin(t * 5) * 1.5); g.fillStyle = '#0a1026'; g.fillRect(tg.x - 5 | 0, y - 1, 11, 3); g.fillStyle = '#f0c566'; for (let i = 0; i < 4; i++) g.fillRect((tg.x | 0) - 4 + i, y + i, 9 - i * 2, 1) }
    // 効果
    for (const f of this.fx || []) { f.life -= dt; f.t = (f.t || 0) + dt; const q = f.t / (f.t + Math.max(0, f.life))
      if (f.k === 'bolt') for (const [c, z] of [['#8067d6', f.w + 2], ['#ffffff', f.w]]) { g.fillStyle = c; for (let i = 1; i < f.pts.length; i++) { const [a, b] = f.pts[i - 1], [x, y] = f.pts[i]; for (let j = 0; j < 9; j++) g.fillRect(a + ((x - a) * j) / 9 - z / 2 | 0, b + ((y - b) * j) / 9 | 0, z, 2) } }
      if (f.k === 'slash') for (let i = 0; i < 60; i++) { const u = i / 60, z = Math.sin(u * 3.14) * 3.4 * (1 - q * 0.7), a = f.a, d = (u - 0.5) * 2 * f.r; if (u > q * 1.2 - 0.2) { g.fillStyle = z > 2 ? '#fff' : '#94a3c4'; g.fillRect(f.x + Math.cos(a) * d | 0, f.y - Math.sin(a) * d - Math.cos(u * 3.14 - 1.57) * 5 | 0, Math.ceil(z), Math.ceil(z)) } }
      if (f.k === 'ring') { g.fillStyle = RAMP.水[3]; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; g.fillRect(f.x + Math.cos(a) * f.r * q | 0, f.y + Math.sin(a) * f.r * q * 0.7 | 0, i % 5 ? 1 : 3, i % 5 ? 1 : 3) } }
      if (f.k === 'spike') for (let i = 0; i < f.n; i++) { const hgt = Math.sin(Math.min(1, q * 1.6) * 1.9) * (16 + (i * 7) % 9), x = f.x + (i - f.n / 2 + 0.5) * 8; for (let y = 0; y < hgt; y++) { const z = Math.ceil((1 - y / hgt) * 5); g.fillStyle = RAMP.地[y < hgt * 0.4 ? 1 : 2]; g.fillRect(x - z / 2 | 0, f.y - y | 0, z, 1) } }
      if (f.k === 'pillar') for (let y = 0; y < 46; y++) { const z = f.w * (1 - q) * (0.7 + 0.5 * Math.sin(y * 0.5 - t * 30)) * (1 - y / 60); if (z > 1) { g.fillStyle = RAMP.火[y < 12 ? 3 : y < 28 ? 2 : 1]; g.fillRect(f.x - z / 2 | 0, f.y - y | 0, Math.ceil(z), 1) } }
      if (f.k === 'blot') { g.fillStyle = '#2a1030'; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = f.r * Math.min(1, q * 3) * (i % 3 ? 0.9 : 0.4), z = (i % 3 ? 4 : 9) * (1 - Math.max(0, q - 0.5) * 2); if (z > 0) g.fillRect(f.x + Math.cos(a) * r - z / 2 | 0, f.y + Math.sin(a) * r - z / 2 | 0, Math.ceil(z), Math.ceil(z)) } }
    } this.fx = (this.fx || []).filter((f) => f.life > 0)
    for (const f of this.fly) { f.t += dt; const q = Math.min(1, f.t / f.d), x = f.x0 + (f.to.x - f.x0) * q, y = f.y0 + (f.to.y - f.y0) * q - Math.sin(q * 3.14) * 16; const im = glyph(f.ch, 18, f.e); g.globalAlpha = 0.35; g.drawImage(im, x - 16 | 0, y - 8 | 0); g.globalAlpha = 1; g.drawImage(im, x - 10 | 0, y - 10 | 0); if (q >= 1 && !f.done) { f.done = 1; f.r() } } this.fly = this.fly.filter((f) => !f.done)
    for (const p of this.parts) { if (p.wait > 0) { p.wait -= dt; g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, p.s, p.s); continue } p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > fl + 5 && p.g > 100) { p.y = fl + 5; p.vy *= -0.3; p.vx *= 0.6 } g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, p.s, p.s) } this.parts = this.parts.filter((p) => p.life > 0).slice(-2600)
    if (this.dark) { g.fillStyle = `rgba(6,8,24,${this.dark})`; g.fillRect(-9, -9, w + 18, h + 18) }
    if (this.cut) { const c = this.cut, n = c.k.length, z = Math.min(n > 2 ? 40 : 58, Math.floor(w / n) - 6); c.t += dt * this.fast; const R = RAMP[c.e]; g.fillStyle = R[0]; const bh = Math.round(Math.min(1, c.t * 6) * (z * 0.62)); g.fillRect(-9, h * 0.42 - bh | 0, w + 18, bh * 2); g.fillStyle = R[2]; g.fillRect(-9, h * 0.42 - bh | 0, w + 18, 1); g.fillRect(-9, h * 0.42 + bh | 0, w + 18, 1); for (let i = 0; i < 14; i++) { g.fillStyle = R[1]; g.fillRect(((i * 53 - c.t * 420 * (1 + (i % 3))) % (w + 60) + w + 60) % (w + 60) - 30 | 0, h * 0.42 - bh + ((i * 17) % Math.max(1, bh * 2)) | 0, 18, 1) }
      c.k.forEach((ch, i) => { const q = Math.min(1, Math.max(0, (c.t - 0.08 - i * 0.11) * 7)); if (q <= 0) return; const s = 1 + (1 - q) * 1.6, im = glyph(ch, z, c.e), d = (z + 2) * s, x = w / 2 + (i - (n - 1) / 2) * (z + 4); g.globalAlpha = Math.min(1, q * 1.5); g.drawImage(im, x - d / 2 | 0, h * 0.42 - d / 2 | 0, d | 0, d | 0); g.globalAlpha = 1 }) }
    for (const n of this.nums) { n.life -= dt; const q = 0.95 - n.life, y = n.y - Math.min(1, q * 5) * 13 - q * 7; if (n.life > 0.16 || Math.floor(t * 30) % 2) digits(g, n.s, n.x, y, n.k, n.c) } this.nums = this.nums.filter((n) => n.life > 0)
    if (this.flash > 0) { g.fillStyle = `rgba(233,236,245,${this.flash})`; g.fillRect(-9, -9, w + 18, h + 18); this.flash -= dt * 3 }
    g.restore()
  }

  // ---- 出来事の記録を、順に見せる。on は画面側の合図
  async play(log, S, on) {
    this.busy = true; const sp = () => this.fast, vis = () => this.foes; let spell = null, first = false, hits = 0; const total = log.filter((l) => l.t === 'hit').length
    for (const l of log) {
      if (this.skip) { on(l); continue }
      if (l.t === 'idiom') { on(l); await this.idiom(l.k, l.isNew) } else if (l.t === 'spell') { spell = l; first = true; hits = 0; on(l); this.pose = 'cast'; if (l.r !== '攻') { const h = this.heroAt(); this.burst(h.x, h.y, l.e, 12); await wait(150 / sp()) } }
      else if (l.t === 'hit') {
        const p = this.at(l.i); if (first && spell && spell.r === '攻' && l.e !== undefined) { first = false; await this.throwGlyph([...spell.c][0], spell.e, p) }
        const big = l.d + l.block >= 25 || l.idi; if (p.f) { p.f.hit = 0.16; p.f.dx = 5 } this.strike(p.x, p.y, l.e ?? '', big); this.bump(big ? 6 : 1.8); this.num(p.x, p.y - 6, l.d || (l.block ? '0' : 0), l.d ? RAMP[l.e ?? ''][2] : '#94a3c4', l.d >= 20 ? 2 : 1); on(l); hits++
        if (l.dead && p.f && !p.f.gone) { p.f.gone = 1; this.crumble(p.f); this.bump(4) }
        await wait((total > 14 ? 45 : total > 7 ? 75 : 125) / sp())
      } else if (l.t === 'miss' || l.t === 'imm') { const p = this.at(l.i); if (p.f) p.f.dx = l.t === 'miss' ? 9 : 0; on(l); await wait(90 / sp()) }
      else if (l.t === 'st') { const p = this.at(l.i); this.burst(p.x, p.y, { bu: '火', ch: '水', we: '水', bl: '墨' }[l.k], 9, 0.8); on(l); await wait(60 / sp()) }
      else if (l.t === 'burn') { const p = this.at(l.i); this.strike(p.x, p.y, '火'); this.num(p.x, p.y, l.d, RAMP.火[2]); if (p.f) { p.f.hit = 0.12; if (l.dead && !p.f.gone) { p.f.gone = 1; this.crumble(p.f) } } on(l); await wait(150 / sp()) }
      else if (l.t === 'emove') { this.pose = ''; on(l); const p = this.at(l.i); if (p.f) { p.f.dx = l.v.a || l.v.copy ? -22 : 0; if (!l.v.a) this.burst(p.x, p.y, l.v.g ? '刃' : '墨', 9) } await wait(130 / sp()) }
      else if (l.t === 'php') { const h = this.heroAt(); if (l.d) { this.pose = 'hurt'; this.hx = -7; this.bump(Math.min(9, 2 + l.d * 0.35)); this.burst(h.x, h.y, l.burn ? '火' : 'r', 12); this.num(h.x, h.y - 20, l.d, '#ee6a55', l.d >= 12 ? 2 : 1) } else { this.burst(h.x + 10, h.y, '刃', 10); this.num(h.x, h.y - 20, 0, '#94a3c4') } on(l); await wait(170 / sp()); if (S.hp > 0) this.pose = '' }
      else if (l.t === 'guard') { const h = this.heroAt(); this.num(h.x, h.y - 24, '+' + l.n, RAMP.地[2]); on(l); await wait(90 / sp()) }
      else if (l.t === 'heal') { const h = this.heroAt(); for (let i = 0; i < 12; i++) this.parts.push({ x: h.x + rnd(-14, 14), y: h.y + rnd(0, 24), vx: 0, vy: rnd(-50, -20), g: 0, life: 0.7, c: '#dff5b0', s: 2 }); this.num(h.x, h.y - 30, '+' + l.n, '#83c777'); on(l); await wait(110 / sp()) }
      else if (l.t === 'spawn' || l.t === 'half') { const e = S.b?.en.find((q) => q.i === l.i); if (l.t === 'spawn' && e && e.hp > 0 && !vis().some((f) => f.i === l.i)) { this.foes.push({ i: e.i, k: e.k, e, born: this.t }); this.place() } on(l); if (l.t === 'half') { this.bump(9); this.flash = this.calm ? 0 : 0.5 } await wait(260 / sp()) }
      else if (l.t === 'over') { this.pose = 'down'; on(l); await wait(900 / sp()) } else on(l)
    }
    this.pose = S.hp <= 0 ? 'down' : ''; this.busy = false; this.skip = false
  }
}
