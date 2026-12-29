{
const $ = (i) => document.getElementById(i), TAU = Math.PI * 2, calm = matchMedia('(prefers-reduced-motion:reduce)').matches
const S = GFX.sprite, glow = GFX.glow, rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a)), pick = (a) => a[(Math.random() * a.length) | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const W = 360
let H = 640
// ---- parts
const PARTS = {
  gun: { name: '主砲', list: [
    ['twin', '双牙', 'bolt', 'まっすぐ飛ぶ2連の矢。集中して削る。'],
    ['fan', '扇羽', 'i_rapid', '広がる5枚の羽。小物の群れに強い。'],
    ['fly', '蛍火', 'fly', '敵を追う蛍。威力は低いが外さない。'],
    ['lance', '月貫', 'lance', '敵を貫く長い光。間隔は遅い。']] },
  ring: { name: '光輪', list: [
    ['steal', '奪輪', 'i_ring', '囲んだ弾がすべて敵へ飛ぶ。'],
    ['burst', '爆輪', 'shotC', '奪った弾がその場で爆ぜ、近くの敵を焼く。'],
    ['mend', '癒輪', 'i_heal', '一度に25発奪うと灯がひとつ戻る。12秒に1回。'],
    ['long', '長尾', 'ally', '光の線が1.6倍長く残る。奪った弾は少し弱い。']] },
  aid: { name: '供', list: [
    ['pull', '招き', 'shard', '遠くの欠片と札を引き寄せる。'],
    ['twins', '双灯', 'lantern0', 'まわりを回る2つの灯が弾を撃つ。'],
    ['ward', '結界', 'i_guard', '18秒ごとに被弾を1回防ぐ膜を張る。'],
    ['graze', '紙一重', 'shotB', '弾をかすめるほど射撃が速くなる。']] },
}
const partOf = (id) => { for (const s in PARTS) { const p = PARTS[s].list.find((x) => x[0] === id); if (p) return { slot: s, id, name: p[1], icon: p[2], text: p[3] } } }
// Short-lived powers. They work at once and are gone when the time is up.
const TEMP = {
  star: ['無敵', 7, '触れた弾は欠片に、敵には体当たり'],
  petal: ['花の盾', 12, 'まわる花びらが弾を消す'],
  mirror: ['水鏡', 11, '前から来る弾をはね返す'],
  fire: ['炎弾', 10, '近くを焼き払う炎を上乗せ'],
  bolt: ['雷弾', 10, '近い敵から順に雷が走る'],
  ice: ['氷弾', 10, '敵を鈍らせ、弾を凍らせて砕く'],
  slow: ['時ゆるめ', 6, '敵と弾だけが遅くなる'],
  twin: ['分身', 12, '左右の分身も一緒に撃つ'],
  nova: ['一掃', 0, '画面の弾をすべて奪う'],
}
const AMMO = ['fire', 'bolt', 'ice']
const SAVE = 'korin-1'
let save = { eq: { gun: 'twin', ring: 'steal', aid: 'pull' }, own: ['twin', 'steal', 'pull'], best: 0, clear: 0, snd: 1, ember: 0, up: {}, depth: 0, deepest: 0, seen: [], run: null, bird: 'crane', birds: ['crane', 'swallow', 'owl'], stat: { kills: 0, total: 0, curse: 0, deep: 0 } }
try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s?.own) save = { ...save, ...s, eq: { ...save.eq, ...s.eq }, stat: { ...save.stat, ...s.stat } } } catch {}
const keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)) } catch {} }
// ---- light of each part of the night
const ENV = {
  dusk: { amb: [0.46, 0.4, 0.56], moon: [1.0, 0.7, 0.55], warm: [2.6, 1.25, 0.42], fog: [0.56, 0.34, 0.42], sky: [0.75, 0.45, 0.45], deep: [0.09, 0.14, 0.25], key: [0.5, 0.45, 0.46], samb: [0.5, 0.48, 0.55], shaft: [0.2, 0.12, 0.06], tint: [1.06, 0.98, 0.98], dim: 0.7 },
  night: { amb: [0.27, 0.34, 0.56], moon: [0.5, 0.68, 0.95], warm: [3.4, 1.6, 0.5], fog: [0.11, 0.18, 0.34], sky: [0.2, 0.3, 0.52], deep: [0.03, 0.09, 0.17], key: [0.48, 0.54, 0.64], samb: [0.44, 0.47, 0.6], shaft: [0.05, 0.09, 0.15], tint: [0.97, 1, 1.07], dim: 0.76 },
  bloom: { amb: [0.34, 0.28, 0.5], moon: [0.7, 0.55, 0.85], warm: [3.6, 1.5, 0.6], fog: [0.26, 0.13, 0.32], sky: [0.42, 0.24, 0.48], deep: [0.07, 0.06, 0.17], key: [0.52, 0.48, 0.6], samb: [0.48, 0.45, 0.58], shaft: [0.13, 0.07, 0.15], tint: [1.03, 0.98, 1.05], dim: 0.74 },
}
let env = structuredClone(ENV.dusk), envTo = 'dusk'
// ---- state
let mode = 'title', time = 0, clock = 0, hold = 0, slow = 0, shake = 0, hurtFx = 0, theme = 'garden', speed = 3.2
const me = { x: 180, y: 480, vx: 0, inv: 0, life: 5, max: 5, lv: 1, rapid: 0, tail: 0, guard: 0, wardT: 0, mendT: 0, graze: 0, fire: 0, buff: {} }
let arcs = []
let run = {}, foes = [], boss = null, shots = [], arrows = [], items = [], fx = [], flashes = [], trail = [], packs = [], queue = [], lights = []
const MAX = 3000, bx = new Float32Array(MAX), by = new Float32Array(MAX), vx = new Float32Array(MAX), vy = new Float32Array(MAX), kind = new Uint8Array(MAX), near = new Uint8Array(MAX)
let nb = 0
const SIZE = [0.86, 0.86, 0.7, 1.15], REACH = [4.6, 4.6, 5.6, 9], SPR = ['shotA', 'shotB', 'shotC', 'thorn']
const { BIRDS, BOONS, CURSES, NODES, MODS, UP, RARE } = ROGUE
const has = (id) => run.b?.[id] || 0, cursed = (id) => !!run.c?.includes(id), up = (id) => save.up[id] || 0, nodeNow = () => run.map?.[run.row]?.[run.col]
const bird = () => BIRDS[run.bird || save.bird], mul = (k) => bird()[k] ?? 1, isBird = (id) => (run.bird || save.bird) === id
const pace = () => (save.easy ? 0.78 : 1) * (1 - has('hush') * 0.07) * (cursed('haste') ? 1.18 : 1) * (run.mod === 'moon' ? 1.18 : 1) * (1 + (run.depth || 0) * 0.05)
const add = (x, y, a, v, k = 0) => { if (nb < MAX) { v *= pace(); bx[nb] = x; by[nb] = y; vx[nb] = Math.cos(a) * v; vy[nb] = Math.sin(a) * v; near[nb] = 0; kind[nb++] = k } }
const drop = (i) => { nb--; bx[i] = bx[nb]; by[i] = by[nb]; vx[i] = vx[nb]; vy[i] = vy[nb]; kind[i] = kind[nb]; near[i] = near[nb] }
const aimAt = (x, y) => Math.atan2(me.y - y, me.x - x)
const ringShot = (x, y, n, v, o = 0, k = 0) => { for (let i = 0; i < n; i++) add(x, y, o + (i / n) * TAU, v, k) }
function pack(x, y, a, v, n, bad = false) {
  if (run.mod === 'swarm') n = Math.round(n * 1.35)
  packs.push({ x, y, vx: Math.cos(a) * v * pace(), vy: Math.sin(a) * v * pace(), bad, t: time }); if (packs.length > 14) packs.shift()
  for (let i = bad ? 3 : 0; i < n; i++) { const r = 6.6 * Math.sqrt(i + 0.4), q = i * 2.4; add(x + Math.cos(q) * r, y + Math.sin(q) * r, a, v, 2) }
  if (bad) add(x, y, a, v, 3)
}
// ---- sound
let ac, bus, wet, song = 0, nextNote = 0
function audio() {
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)()
    if (!bus) { bus = ac.createGain(); bus.gain.value = 0.8; const c = ac.createDynamicsCompressor(); bus.connect(c).connect(ac.destination); wet = ac.createDelay(1); wet.delayTime.value = 0.31; const f = ac.createGain(); f.gain.value = 0.36; wet.connect(f).connect(wet); f.connect(bus) }
    ac.resume(); nextNote = Math.max(nextNote, ac.currentTime + 0.1)
  } catch {}
}
function tone(f, d = 0.1, v = 0.05, type = 'triangle', at = 0, to = 0, echo = false) {
  if (!save.snd || !bus || ac.state !== 'running') return
  const o = ac.createOscillator(), g = ac.createGain(), t = at || ac.currentTime
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d)
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0004, t + d)
  o.connect(g).connect(bus); if (echo) g.connect(wet); o.start(t); o.stop(t + d + 0.02)
}
let hissBuf
function hiss(d = 0.2, v = 0.08, freq = 1200, at = 0) {
  if (!save.snd || !bus || ac.state !== 'running') return
  if (!hissBuf) { hissBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = hissBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = at || ac.currentTime
  s.buffer = hissBuf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0004, t + d); s.connect(f).connect(g).connect(bus); s.start(t, Math.random() * 0.5, d)
}
// Koto-like plucks over a slow bass, in the miyako-bushi scale.
const SCALE = [0, 1, 5, 7, 8], note = (k, root = 220) => root * 2 ** (Math.floor(k / 5) + SCALE[((k % 5) + 5) % 5] / 12)
const TUNE = { calm: [5, -9, 3, -9, 7, 8, -9, 5, 3, -9, 2, -9, 5, -9, -9, -9, 8, -9, 7, 5, -9, 7, -9, 3, 2, -9, 3, -9, 0, -9, -9, -9], fight: [5, 5, 8, 7, 5, 3, 5, -9, 10, 8, 7, 8, 5, -9, 3, 2, 3, 3, 7, 5, 3, 2, 0, -9, 2, 3, 5, 7, 8, 7, 5, 3] }
function music() {
  if (!bus || ac.state !== 'running' || !save.snd) return
  if (nextNote < ac.currentTime - 0.5) nextNote = ac.currentTime + 0.05
  const hot = !!boss && mode === 'play', beat = hot ? 0.172 : 0.25
  while (nextNote < ac.currentTime + 0.25) {
    const i = song % 32, bar = (song >> 3) % 4, t = nextNote, k = (hot ? TUNE.fight : TUNE.calm)[i]
    if (k > -9 && mode !== 'rest') { tone(note(k, 293.7), hot ? 0.28 : 0.7, 0.045, 'triangle', t, 0, true); tone(note(k, 587.3), 0.09, 0.014, 'square', t) }
    if (song % (hot ? 2 : 8) === 0) tone(note([0, -2, -4, -5][bar], 73.4), hot ? 0.22 : 1.5, 0.1, hot ? 'sawtooth' : 'sine', t)
    if (mode === 'play' && song % 4 === 0) tone(95, 0.16, hot ? 0.2 : 0.09, 'sine', t, 42)
    if (mode === 'play' && me.buff.star > 0) tone(note([5, 7, 8, 10][song % 4], 587.3), 0.12, 0.035, 'square', t)
    if (hot && song % 4 === 2) hiss(0.07, 0.05, 5200, t)
    nextNote += beat; song++
  }
}
// ---- small effects
const spark = (x, y, c, n = 8, v = 120, life = 0.5, size = 2.6) => { if (fx.length > 700) return; for (let i = 0; i < n; i++) { const a = rnd(TAU), s = rnd(v * 0.25, v); fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, a: 1, l: life * rnd(0.6, 1.3), c, z: size * rnd(0.6, 1.3) }) } }
const boom = (x, y, r, c) => { flashes.push({ x, y, r, c, a: 1 }); if (lights.length < 12) lights.push({ x, y, r: r * 1.5, c, p: 3.2, a: 1 }) }
const num = (x, y, v, c, s = 1) => fx.push({ x, y, vx: 0, vy: -26, a: 1, l: 0.8, c, text: String(v), z: s })
let sayT = 0
const say = (t, d = 2.2) => { $('say').textContent = t; $('say').classList.add('on'); sayT = d }
// ---- enemies
const HPS = { moth: 9, koi: 24, lantern: 42, bud: 54 }, R = { moth: 15, koi: 14, lantern: 17, bud: 17, queen: 44, lotus: 50, dragon: 26 }
const rad = (f) => R[f.type] * (f.big ? 1.7 : 1)
const spawn = (type, o) => foes.push({ type, x: 180, y: -30, t: 0, hurt: 0, hp: HPS[type] * (1 + run.wave * 0.17) * (o.big ? 11 : 1), ...o })
function foeStep(f, dt) {
  f.t += dt; f.hurt = Math.max(0, f.hurt - dt * 7)
  const t = f.t, every = (s, off, fn) => { const k = Math.floor((t - off) / s); if (t >= off && k !== f.k) { f.k = k; fn(k) } }
  if (f.type === 'moth') {
    f.y = -24 + t * 74 + (f.dive ? Math.max(0, t - 2) ** 2 * 60 : 0); f.x = f.x0 + Math.sin(t * 1.7 + f.ph) * f.amp
    if (!f.quiet && f.y < H * 0.5) every(2.1, 0.9 + f.ph * 0.13, () => { const a = aimAt(f.x, f.y); for (let i = -f.fan; i <= f.fan; i++) add(f.x, f.y + 6, a + i * 0.2, 96) })
    return f.y < H + 40
  }
  if (f.type === 'koi') {
    const s = t * 1 - f.lag; if (s < 0) { f.x = -60; return true }
    f.x = f.dir > 0 ? -30 + s * 88 : W + 30 - s * 88; f.y = f.y0 + Math.sin(s * 1.9) * 52 + s * 9; f.rot = Math.atan2(Math.cos(s * 1.9) * 99 + 9, 88 * f.dir) - Math.PI / 2
    every(1.15, 0.6 + f.lag, () => { if (f.x > 10 && f.x < W - 10) { add(f.x, f.y, Math.PI / 2 - 0.35, 78, 1); add(f.x, f.y, Math.PI / 2 + 0.35, 78, 1) } })
    return s < 5.2
  }
  if (f.type === 'lantern') {
    const away = f.big ? 0 : Math.max(0, t - 9); f.y += (f.y1 - f.y) * Math.min(1, dt * 1.6) - away * away * 3; f.x = f.x0 + Math.sin(t * 0.8) * 16
    if (!away) every(f.big ? 0.85 : 1.9, 1.3, (k) => { ringShot(f.x, f.y, Math.min(20, (f.big ? 13 : 11) + run.wave | 0), f.big && k % 2 ? 92 : 70, k * 0.31, f.big ? k % 2 : 0); if (f.big && k % 4 === 3) pack(f.x, f.y, aimAt(f.x, f.y), 62, 26) })
    return f.y > -50
  }
  if (f.type === 'bud') {
    const away = f.big ? 0 : Math.max(0, t - 11); f.y += (f.y1 - f.y) * Math.min(1, dt * 1.4) + away * away * 2; f.x = f.x0
    if (!away) every(f.big ? 1.5 : 2.7, 1.2, (k) => { pack(f.x, f.y + 8, Math.PI / 2 + clamp((me.x - f.x) / 300, -0.6, 0.6) + (f.big ? Math.sin(k * 2.1) * 0.5 : 0), 62, Math.min(36, 22 + run.wave * 1.5 | 0), f.bad && k % 2 === 1); if (f.big) ringShot(f.x, f.y, 12, 80, k * 0.4, 1); tone(180, 0.2, 0.04, 'sine', 0, 320) })
    return f.y < H + 50
  }
}
const BOSS = {
  queen: { name: '月喰いの蛾', hp: [560, 700], r: R.queen },
  dragon: { name: '白鱗の龍鯉', hp: [520, 650], r: R.dragon },
  lotus: { name: '大蓮華', hp: [950, 1200, 1450], r: R.lotus },
}
const bossMax = (type, i) => BOSS[type].hp[i] * (1 + (run.depth || 0) * 0.12) * (type === 'lotus' ? 1.25 : 1)
function bossIn(type) { boss = { type, stage: 0, x: 180, y: -90, t: 0, pt: 0, hurt: 0, open: 0, hp: bossMax(type, 0), k: {}, ready: false, seg: [] }; say(BOSS[type].name, 2.6); tone(110, 1.4, 0.1, 'sawtooth', 0, 55); if (type === 'lotus') envTo = 'bloom' }
function bossStep(dt) {
  const b = boss; b.t += dt; b.pt += dt; b.hurt = Math.max(0, b.hurt - dt * 9)
  if (b.type === 'dragon') return dragonStep(dt)
  const y0 = H * 0.235, t = b.pt, every = (id, s, fn) => { b.k[id] = (b.k[id] ?? s * 0.45) + dt; while (b.k[id] >= s) { b.k[id] -= s; fn() } }
  if (b.t < 2.4) { b.y += (y0 - b.y) * Math.min(1, dt * 2.4); return }
  b.ready = true
  const amp = b.type === 'queen' ? 84 : 44
  b.x += (180 + Math.sin(b.t * 0.6) * amp - b.x) * Math.min(1, dt * 2); b.y += (y0 + Math.sin(b.t * 1.1) * 13 - b.y) * Math.min(1, dt * 2)
  if (t < 1.3) return
  every('gift', 19, () => carrier())
  const { x, y } = b, a = aimAt(x, y)
  if (b.type === 'queen') {
    if (b.stage === 0) {
      every('a', 1.5, () => { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) add(x + s * 38, y, Math.PI / 2 + s * (0.1 + i * 0.17), 66 + i * 6, 1) })
      every('g', 2.8, () => pack(x, y + 20, a, 64, 26)); every('b', 2.1, () => { for (let i = -1; i < 2; i++) add(x, y + 20, a + i * 0.16, 112) })
    } else {
      every('a', 0.13, () => { for (const s of [-1, 1]) add(x + s * 36, y, Math.PI / 2 + s * (0.25 + 1.0 * Math.abs(Math.sin(t * 0.9))), 84, 1) })
      every('g', 2.5, () => { const bad = (b.n = (b.n || 0) + 1) % 3 === 0; pack(x - 34, y + 14, a - 0.28, 60, 24, bad); pack(x + 34, y + 14, a + 0.28, 60, 24) })
      every('b', 3.4, () => ringShot(x, y, 22, 58, t))
    }
    return
  }
  if (b.stage === 0) {
    every('a', 1.2, () => ringShot(x, y, 19, 64, t * 0.7)); every('g', 2.4, () => pack(x, y, Math.PI / 2 + Math.sin(t * 1.7) * 0.6, 64, 28))
  } else if (b.stage === 1) {
    every('a', 0.13, () => { for (let i = 0; i < 3; i++) add(x, y, t * 1.05 + (i / 3) * TAU, 76, 1) })
    every('g', 2.2, () => pack(x, y, Math.PI / 2 + Math.sin(t * 2.3) * 0.7, 62, 30)); every('s', 3.7, () => pack(x, y, a, 52, 22, true))
  } else {
    every('a', 0.27, () => { const o = Math.sin(t * 0.5) * 2.4; for (let i = 0; i < 5; i++) { add(x, y, o + (i / 5) * TAU, 80); add(x, y, -o + (i / 5) * TAU + 0.2, 66, 1) } })
    every('g', 2.6, () => { const o = Math.sin(t * 1.3) * 0.25, l = t % 5.2 < 2.6; pack(x, y, Math.PI / 2 + 0.5 + o, 58, 32, l); pack(x, y, Math.PI / 2 - 0.5 + o, 58, 32, !l) })
    every('b', 5.6, () => { for (let i = 0; i < 38; i++) add(x, y, (i / 38) * TAU + t, 48 + 14 * Math.sin((i / 38) * TAU * 5)) })
  }
}
// The dragon swims: its body follows the path of its head.
function dragonStep(dt) {
  const b = boss, t = b.pt, k = b.stage ? 1.25 : 1; b.ph = (b.ph || 0) + dt * k
  const p = b.ph, gx = 180 + Math.sin(p * 0.83) * 128, gy = b.t < 2.2 ? -90 + b.t * 95 : H * 0.25 + Math.sin(p * 1.57) * 74, ox = b.x, oy = b.y
  b.x += (gx - b.x) * Math.min(1, dt * 3.2); b.y += (gy - b.y) * Math.min(1, dt * 3.2); if (Math.hypot(b.x - ox, b.y - oy) > 0.05) b.dir = Math.atan2(b.y - oy, b.x - ox)
  if (!b.seg.length) b.seg = Array.from({ length: 13 }, (_, i) => [b.x, b.y - i * 24, 0])
  let q = [b.x, b.y]; b.seg.forEach((s, i) => { const dx = q[0] - s[0], dy = q[1] - s[1], d = Math.hypot(dx, dy) || 1, gap = i ? 21 : 27; if (d > gap) { s[0] = q[0] - (dx / d) * gap; s[1] = q[1] - (dy / d) * gap } s[2] = Math.atan2(dy, dx); q = s })
  b.ready = b.t > 2.4; if (!b.ready || t < 1.2) return
  const every = (id, s, fn) => { b.k[id] = (b.k[id] ?? s * 0.45) + dt; while (b.k[id] >= s) { b.k[id] -= s; fn() } }, a = aimAt(b.x, b.y)
  every('gift', 19, () => carrier()); every('g', b.stage ? 2.3 : 2.7, () => { b.n = (b.n || 0) + 1; pack(b.x, b.y, a, 66, 26, b.stage && b.n % 3 === 0) })
  every('s', b.stage ? 0.2 : 0.3, () => { b.i = ((b.i || 0) + 1) % 12; const s = b.seg[b.i]; for (const e of [-1, 1]) add(s[0], s[1], s[2] + (e * Math.PI) / 2, 70 + b.stage * 8, 1) })
  every('f', 2.9, () => { for (let i = -2; i < 3; i++) add(b.x, b.y, a + i * 0.15, 108) }); if (b.stage) every('r', 3.3, () => { const s = b.seg[6]; ringShot(s[0], s[1], 18, 62, t) })
}
function clearShots(gain = true) { for (let i = 0; i < nb; i++) { if (gain && i % 3 === 0) items.push(shard(bx[i], by[i])); if (i % 2) spark(bx[i], by[i], [1, 0.6, 0.4], 2, 60, 0.4) } nb = 0; packs = [] }
function hitBoss(d, soft) {
  const b = boss; if (!b?.ready || b.pt < 0.6) return; b.hp -= d; if (!soft) b.hurt = 1; run.score += d * 2
  if (b.hp > 0) return
  const def = BOSS[b.type]; clearShots(); boom(b.x, b.y, 150, [1, 0.6, 0.75]); spark(b.x, b.y, [1, 0.75, 0.85], 60, 260, 1.1, 3.4); shake = calm ? 0 : 11; hold = 0.12; hiss(0.7, 0.2, 500); tone(300, 0.8, 0.12, 'square', 0, 50)
  if (++b.stage < def.hp.length) { b.hp = bossMax(b.type, b.stage); b.pt = -0.4; b.k = {}; dropItem(b.stage === 1 ? 'heal' : 'power', b.x, b.y + 30); say(b.type === 'lotus' ? ['', '二分咲き', '満開'][b.stage] : b.type === 'queen' ? '翅を散らす' : '鱗が逆立つ', 1.6); return }
  boss = null; run.bosses++
  if (b.type !== 'lotus') { dropItem('heal', 160, b.y + 20); dropItem('power', 200, b.y + 20); run.score += 5000 } else { run.score += 20000; run.won = true; slow = 1.6; run.dusk = 2.2 }
}
// ---- pickups
const shard = (x, y) => ({ k: 'shard', x, y, vx: rnd(-40, 40), vy: rnd(-90, -20), t: 0 })
function dropItem(k, x, y) { items.push({ k, x: clamp(x, 24, W - 24), y, vx: 0, vy: -50, t: 0 }) }
function pickTemp() { // favour what is not running yet
  const idle = Object.keys(TEMP).filter((k) => !(me.buff[k] > 0) && k !== run.lastTemp); return (run.lastTemp = pick(idle))
}
const carrier = (k) => spawn('moth', { x0: rnd(80, 280), ph: rnd(3), amp: 56, fan: 0, quiet: true, item: 'x_' + (k || pickTemp()) })
function empower(k) {
  const [name, sec, text] = TEMP[k]; say(name + (sec ? ' ' + Math.round(sec * (1 + has('last') * 0.3)) + '秒　' : '　') + text, 2.4); run.temps++
  if (AMMO.includes(k)) for (const a of AMMO) delete me.buff[a]
  if (sec) me.buff[k] = sec * (1 + has('last') * 0.3)
  if (k === 'star') { me.inv = 0; boom(me.x, me.y, 130, [1, 0.8, 0.3]); [0, 4, 7, 12, 16, 19].forEach((s, i) => tone(523 * 2 ** (s / 12), 0.22, 0.06, 'square', ac ? ac.currentTime + i * 0.05 : 0, 0, true)) }
  if (k === 'nova') {
    boom(me.x, me.y, 420, [0.9, 0.85, 1]); hiss(0.8, 0.2, 700); tone(180, 0.8, 0.12, 'sawtooth', 0, 900); if (!calm) { shake = 9; hold = 0.1 }
    for (let i = 0; i < nb; i++) { if (i < 220) shots.push({ x: bx[i], y: by[i], vx: rnd(-90, 90), vy: rnd(-90, 90), w: 0.15 + i * 0.004, d: 2.2, l: 6 }); else items.push(shard(bx[i], by[i])) }
    run.total += nb; nb = 0; packs = []
    for (const f of [...foes]) hitFoe(f, 30)
  }
  buffs()
}
function gift() { // three parts float down; touching one equips it and keeps it
  const all = Object.keys(PARTS).flatMap((s) => PARTS[s].list.map((p) => p[0])).filter((id) => !Object.values(run.eq).includes(id)), fresh = all.filter((id) => !save.own.includes(id)), opts = []
  for (const pool of [fresh, fresh, all]) { const left = pool.filter((id) => !opts.includes(id)), p = pick(left.length ? left : all.filter((id) => !opts.includes(id))); opts.push(p) }
  opts.forEach((id, i) => items.push({ k: 'part', id, x: 66 + i * 114, y: -30 - i * 4, vx: 0, vy: 0, t: 0 })); say('部品をひとつ選んで触れる', 3.6)
}
function take(o) {
  if (o.k === 'shard') { run.money += (1 + has('purse') * 0.4) * (cursed('haste') ? 2 : 1) * (run.mod === 'moon' ? 2 : 1); run.shards++; run.score += 30; tone(1180 + (run.shards % 6) * 90, 0.05, 0.016, 'triangle'); return }
  boom(o.x, o.y, 44, [1, 0.9, 0.6]); [0, 4, 7].forEach((s, i) => tone(523 * 2 ** (s / 12), 0.2, 0.05, 'triangle', ac ? ac.currentTime + i * 0.06 : 0, 0, true))
  if (o.k.startsWith('x_')) return empower(o.k.slice(2))
  if (o.k === 'part') { const p = partOf(o.id); run.eq[p.slot] = o.id; run.got.push(o.id); if (!save.own.includes(o.id)) save.own.push(o.id); save.eq[p.slot] = o.id; keep(); say(p.name + '　' + p.text, 3.4); items.forEach((q) => { if (q.k === 'part') { q.gone = true; if (q !== o) spark(q.x, q.y, [0.7, 0.9, 1], 14, 90) } }); hud(); return }
  const label = { power: ['射撃強化', () => (me.lv = Math.min(6, me.lv + 1))], heal: ['灯がともる', () => (me.life = Math.min(me.max, me.life + 1))], rapid: ['速射', () => (me.rapid = 12)], ring: ['光の線が伸びる', () => (me.tail = Math.min(3, me.tail + 1))], guard: ['守りの膜', () => (me.guard = Math.min(2, me.guard + 1))] }[o.k]
  label[1](); say(label[0], 1.1); hud()
}
// ---- the player's ring
const cross = (a, b, c, d) => { const q = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x); if (Math.abs(q) < 1e-6) return null; const u = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / q, v = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / q; return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? { x: a.x + u * (b.x - a.x), y: a.y + u * (b.y - a.y) } : null }
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) c = !c } return c }
const tailLife = () => 2.1 * (1 + me.tail * 0.16) * (run.eq?.ring === 'long' ? 1.6 : 1) * (1 + has('tail') * 0.2) * (cursed('blind') ? 0.7 : 1) * mul('tail')
function walk(x, y) {
  x = clamp(x, 12, W - 12); y = clamp(y, 54, H - 22); me.vx = me.vx * 0.6 + (x - me.x) * 0.4; me.x = x; me.y = y
  const end = trail.at(-1), p = { x, y, t: time }
  if (end && Math.hypot(x - end.x, y - end.y) < 3) return
  if (end) for (let i = 0; i < trail.length - 4; i++) {
    const hit = cross(end, p, trail[i], trail[i + 1]); if (!hit) continue
    const P = [hit, ...trail.slice(i + 1)]; let area = 0; P.forEach((a, k) => { const b = P[(k + 1) % P.length]; area += a.x * b.y - b.x * a.y })
    if (Math.abs(area) / 2 < 380) continue
    close(P); trail = [p]; return
  }
  trail.push(p)
}
function close(P) {
  const list = []; let bad = 0, sx = 0, sy = 0
  P.forEach((p) => { sx += p.x / P.length; sy += p.y / P.length })
  const reach = has('wave') ? 50 + has('wave') * 30 : 0
  for (let i = nb - 1; i >= 0; i--) { const take = kind[i] !== 3 || has('thorn'); if (inside(P, bx[i], by[i])) take ? list.push(i) : bad++; else if (reach && take && Math.hypot(bx[i] - sx, by[i] - sy) < reach) list.push(i) }
  const caught = foes.filter((f) => inside(P, f.x, f.y))
  if (bad) { flashes.push({ P, a: 1, c: [1, 0.2, 0.5] }); say('棘で輪が割れた', 0.9); tone(150, 0.3, 0.07, 'sawtooth'); hiss(0.25, 0.1, 2400); P.forEach((p, i) => i % 3 || spark(p.x, p.y, [1, 0.3, 0.6], 2, 90)); return }
  flashes.push({ P, a: 1, c: bird().core.map((v) => v * 0.55) })
  if (isBird('peacock') && time - (run.fanAt ?? -9) > 0.7) { run.fanAt = time; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; arrows.push({ x: me.x, y: me.y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, d: 2.6 + me.lv * 0.35, s: 'fly', r: 0, home: 1, l: 2.4 }) } tone(980, 0.16, 0.03, 'triangle', 0, 1700) }
  if (reach && list.length) flashes.push({ x: sx, y: sy, r: reach, c: [0.5, 0.95, 1], a: 1 })
  const m = list.length, boost = 1 + Math.min(1.5, m / 40)
  for (const f of caught) hitFoe(f, 16 + m)
  if (!m) return
  const type = run.eq.ring, link = has('chain') && time - (run.ringAt ?? -9) < 4 ? 1 + has('chain') * 0.5 : 1, d = 2.1 * boost * (type === 'long' ? 0.75 : 1) * (1 + has('deep') * 0.25) * (cursed('blind') ? 2 : 1) * link * might() * mul('ring')
  if (isBird('crane')) me.inv = Math.max(me.inv, 0.8)
  run.ringAt = time; if (has('dawn') && m >= 30 && !(me.buff.star > 3)) { me.buff.star = 3; buffs(); boom(me.x, me.y, 120, [1, 0.8, 0.3]) }
  if (type === 'burst') {
    boom(sx, sy, 60 + m * 2.4, [1, 0.75, 0.35]); const reach = 80 + m * 3; hiss(0.4, 0.14, 700)
    for (const f of [...foes]) if (Math.hypot(f.x - sx, f.y - sy) < reach) hitFoe(f, m * d * 0.6)
    if (boss && Math.hypot(boss.x - sx, boss.y - sy) < reach + 60) hitBoss(m * d * 1.35); else if (boss) hitBoss(m * d * 0.55)
    for (const i of list) { spark(bx[i], by[i], [1, 0.8, 0.4], 3, 150, 0.5); drop(i) }
  } else list.forEach((i, k) => { const a = rnd(TAU); shots.push({ x: bx[i], y: by[i], vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, w: 0.12 + k * 0.006, d, l: 5 }); drop(i) })
  if (has('storm')) { for (const q of [...foes, ...(boss?.ready ? [boss] : [])]) { bolt(me.x, me.y - 20, q.x, q.y); q === boss ? hitBoss(26) : hitFoe(q, 26) } hiss(0.2, 0.1, 3000) }
  run.best = Math.max(run.best, m); run.total += m; save.stat.total += m; run.score += m * m * 4; run.meter = Math.min(1, (run.meter || 0) + m / 60)
  num(sx, sy, m, [0.85, 1, 0.45], Math.min(5, 1.4 + m * 0.07)); lights.push({ x: sx, y: sy, r: 110, c: [0.6, 1, 0.3], p: 1.5 + m * 0.05, a: 1 })
  ;[0, 5, 7, 12, 17].slice(0, 2 + Math.min(3, (m / 10) | 0)).forEach((s, i) => tone(392 * 2 ** (s / 12), 0.3, 0.055, 'triangle', ac ? ac.currentTime + i * 0.05 : 0, 0, true))
  if (type === 'mend' && m >= 25 && time > me.mendT && me.life < me.max) { me.mendT = time + 12; me.life++; say('灯がひとつ戻った', 1.2); hud() }
  if (m >= 18 && !calm) { hold = 0.08; shake = Math.min(8, m / 6) }
}
const might = () => (cursed('blood') ? 1.6 : 1) * (has('brave') && me.life <= 2 ? 1.6 : 1)
const bolt = (x, y, X, Y) => { const P = [[x, y, 1]]; for (let j = 1; j < 7; j++) P.push([x + ((X - x) * j) / 7 + rnd(-9, 9), y + ((Y - y) * j) / 7 + rnd(-9, 9), 1]); P.push([X, Y, 1]); arcs.push({ P, a: 1 }) }
let bangs = []
// Every arrow that lands: boon multipliers first, then what it sets off.
function strike(q, base) {
  const crit = Math.random() < has('crit') * 0.12, d = base * (1 + has('sharp') * 0.2) * might() * mul('dmg') * (isBird('hawk') ? 1 + clamp(1.15 - Math.hypot(q.x - me.x, q.y - me.y) / 300, 0, 1) : 1) * (crit ? 2.5 : 1) * (has('steam') && q.burn > 0 && q.ice > 0 ? 1.7 : 1)
  if (crit) spark(q.x + rnd(-8, 8), q.y + rnd(-8, 8), [1, 0.9, 0.3], 5, 160, 0.3, 3)
  if (has('fire')) q.burn = 3
  if (has('frost') && Math.random() < has('frost') * 0.15) q.ice = 1.3
  if (has('zap') && ++run.zap >= 20) { run.zap = 0; const near = [...foes.filter((f) => !f.dead && f.y > -10), ...(boss?.ready ? [boss] : [])].sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y)).slice(0, 2 + has('zap')); let p = me; for (const f of near) { bolt(p.x, p.y, f.x, f.y); p = f; bangs.push({ q: f, d: 7 + has('zap') * 5 }) } tone(1900, 0.09, 0.03, 'sawtooth', 0, 300) }
  q === boss ? hitBoss(d) : hitFoe(q, d)
}
function hitFoe(f, d, soft) {
  f.hp -= d; if (!soft) f.hurt = 1; if (f.hp > 0 || f.dead) return
  f.dead = true; const c = { moth: [0.8, 0.6, 1], koi: [1, 0.6, 0.3], lantern: [1, 0.65, 0.25], bud: [1, 0.45, 0.65] }[f.type]
  boom(f.x, f.y, 62, c); spark(f.x, f.y, c, 18, 170, 0.7); hiss(0.18, 0.08, 900); tone(240, 0.16, 0.05, 'square', 0, 70)
  run.kills++; save.stat.kills++; run.score += { moth: 100, koi: 220, lantern: 500, bud: 700 }[f.type]; if (!calm) shake = Math.max(shake, 2.5)
  for (let i = 0; i < ({ moth: 1, koi: 2, lantern: 6, bud: 7 }[f.type] * (f.big ? 4 : 1)); i++) items.push(shard(f.x + rnd(-10, 10), f.y + rnd(-10, 10)))
  if (has('blast')) bangs.push({ x: f.x, y: f.y, r: 58 + has('blast') * 12, d: 9 + has('blast') * 7 })
  if (f.big) { clearShots(); shake = calm ? 0 : 9; dropItem('power', f.x, f.y) }
  if (f.item) return dropItem(f.item, f.x, f.y)
  run.luck += { moth: 0.015, koi: 0.02, lantern: 0.12, bud: 0.15 }[f.type]
  if (Math.random() < run.luck && time - run.lastDrop > 14) { run.luck = 0; run.lastDrop = time; dropItem('x_' + pickTemp(), f.x, f.y) }
}
function hurt() {
  if (me.inv > 0 || run.won || me.buff.star > 0) return
  if (me.guard) { me.guard--; me.inv = 1.2; boom(me.x, me.y, 80, [0.4, 0.7, 1]); tone(700, 0.3, 0.07, 'triangle', 0, 1400); for (let i = nb - 1; i >= 0; i--) if (Math.hypot(bx[i] - me.x, by[i] - me.y) < 90) drop(i); hud(); return }
  me.life--; run.hits++; me.lv = Math.max(1, me.lv - 1); me.inv = 2.4; trail = []; hurtFx = 1; slow = 0.35; if (!calm) shake = 10; tone(110, 0.5, 0.14, 'square', 0, 40); hiss(0.4, 0.16, 600); boom(me.x, me.y, 90, [1, 0.35, 0.3]); spark(me.x, me.y, [1, 0.9, 0.8], 24, 190)
  for (let i = nb - 1; i >= 0; i--) if (Math.hypot(bx[i] - me.x, by[i] - me.y) < 130) drop(i)
  if (me.life <= 0 && has('phoenix') && !run.reborn) { run.reborn = true; me.life = Math.min(3, me.max); say('不死鳥が灯をともす', 2.4); empower('nova'); me.buff.star = 4; buffs() }
  hud(); if (me.life <= 0) over(false)
}
// ---- the player's guns
function target(x, y) { let best = null, d = 1e9; for (const f of foes) { const q = Math.hypot(f.x - x, f.y - y); if (q < d && f.y > -10 && f.y < H && !f.dead) { d = q; best = f } } if (boss?.ready) { const q = Math.hypot(boss.x - x, boss.y - y) * 0.8; if (q < d) best = boss } return best }
function shoot(dt) {
  const g = run.eq.gun, lv = me.lv, rate = (me.rapid > 0 ? 1.7 : 1) * (run.eq.aid === 'graze' ? 1 + me.graze * 0.9 : 1) * (1 + has('swift') * 0.13) * mul('rate')
  const first = arrows.length
  me.fire = Math.max(me.fire - dt * rate, -dt * rate); const Y = me.y - 20, shot = (x, a, v, d, s, o) => arrows.push({ x, y: Y, vx: Math.sin(a) * v, vy: -Math.cos(a) * v, d, s, r: a, ...o })
  if (me.fire <= 0) {
    if (g === 'twin') { me.fire += 0.115; const n = 1 + (lv > 2) + (lv > 4); for (const s of [-1, 1]) for (let i = 0; i < n; i++) shot(me.x + s * (6 + i * 9), s * i * 0.035, 640, 1.15 + (lv % 2 ? 0 : 0.3), 'bolt') }
    if (g === 'fan') { me.fire += 0.2; const n = 4 + lv; for (let i = 0; i < n; i++) shot(me.x, (i - (n - 1) / 2) * 0.13, 520, 1.15, 'bolt') }
    if (g === 'fly') { me.fire += 0.23; const n = 1 + Math.ceil(lv / 2); for (let i = 0; i < n; i++) shot(me.x, (i - (n - 1) / 2) * 0.8, 300, 2.1 + lv * 0.15, 'fly', { home: 1, l: 2.2 }) }
    if (g === 'lance') { me.fire += 0.58 - lv * 0.02; shot(me.x, 0, 900, 7 + lv * 1.9, 'lance', { hit: new Set() }); if (lv > 3) for (const s of [-1, 1]) shot(me.x + s * 15, s * 0.05, 900, 3 + lv * 0.5, 'lance', { hit: new Set() }) }
    if ((run.tick = (run.tick || 0) + 1) % 2 === 0) tone(g === 'lance' ? 420 : 880, 0.04, 0.009, 'square', 0, 300)
  }
  if (me.buff.twin > 0 || has('crowd')) for (const s of arrows.slice(first)) for (const side of [-1, 1]) arrows.push({ ...s, x: s.x + side * 46, y: s.y + 16, d: s.d * (me.buff.twin > 0 ? 0.55 : 0.35), hit: s.hit && new Set() })
  special(dt)
  if (run.eq.aid === 'twins') { me.aux = (me.aux || 0) - dt; if (me.aux <= 0) { me.aux = 0.3; for (const s of [0, Math.PI]) { const a = time * 2.6 + s, x = me.x + Math.cos(a) * 32, y = me.y + Math.sin(a) * 20, q = target(x, y), r = q ? Math.atan2(q.x - x, y - q.y) : 0; arrows.push({ x, y, vx: Math.sin(r) * 480, vy: -Math.cos(r) * 480, d: 1.5 + lv * 0.25, s: 'fly', r }) } } }
}
// Extra ammunition, fired on top of the main gun.
function special(dt) {
  const b = me.buff, k = 1 + me.lv * 0.14; me.amm = (me.amm || 0) - dt
  if (!AMMO.some((a) => b[a] > 0) || me.amm > 0) return
  if (b.fire > 0) { me.amm = 0.05; for (let i = 0; i < 2; i++) { const a = rnd(-0.32, 0.32); arrows.push({ x: me.x, y: me.y - 20, vx: Math.sin(a) * 540, vy: -Math.cos(a) * 540, d: 1.15 * k, s: 'ember', r: rnd(TAU), l: 0.72, burn: 1, hit: new Set() }) } if (Math.random() < 0.3) hiss(0.09, 0.025, 900) }
  if (b.ice > 0) { me.amm = 0.15; for (const s of [-0.16, 0, 0.16]) arrows.push({ x: me.x, y: me.y - 20, vx: Math.sin(s) * 460, vy: -Math.cos(s) * 460, d: 1.5 * k, s: 'icicle', r: s, frost: 1 }); tone(1500, 0.05, 0.01, 'triangle', 0, 2100) }
  if (b.bolt > 0) {
    me.amm = 0.34; let x = me.x, y = me.y - 22; const done = new Set()
    for (let i = 0; i < 5; i++) {
      let q = null, d = i ? 190 : 420; for (const f of [...foes, ...(boss?.ready ? [boss] : [])]) { const D = Math.hypot(f.x - x, f.y - y); if (!f.dead && !done.has(f) && f.y > -10 && D < d) { d = D; q = f } }
      if (!q) break; done.add(q); const P = [[x, y, 1]]; for (let j = 1; j < 7; j++) P.push([x + ((q.x - x) * j) / 7 + rnd(-9, 9), y + ((q.y - y) * j) / 7 + rnd(-9, 9), 1]); P.push([q.x, q.y, 1]); arcs.push({ P, a: 1 }); x = q.x; y = q.y
      spark(x, y, [0.85, 0.6, 1], 4, 130, 0.3); q === boss ? hitBoss(8.5 * k) : hitFoe(q, 8.5 * k)
    }
    if (done.size) { hiss(0.1, 0.06, 3200); lights.push({ x, y, r: 80, c: [0.75, 0.5, 1], p: 2, a: 0.8 }) }
  }
}
// ---- the run: route, fights, choices
// Small scenes; each fight strings together a random few that suit how far the run has come.
const vee = (x, n, fan, item) => { for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; spawn('moth', { x0: x + k * 30, ph: i * 0.25, amp: 26, fan, t: -Math.abs(k) * 0.28, item: item && i === n >> 1 ? item : 0 }) } }
const koi = (dir, y0, n, item) => { for (let i = 0; i < n; i++) spawn('koi', { dir, y0, lag: i * 0.42, item: item && i === n - 1 ? item : 0 }) }
const SCENES = [ // [first row it can appear in, seconds, build(row, item)]
  [0, 4.5, (r, it) => vee(rnd(110, 250), 5 + (r > 3 ? 2 : 0), r > 2 ? 1 : 0, it)],
  [0, 5.5, (r, it) => { vee(90, 4, r > 4 ? 1 : 0); vee(270, 4, r > 4 ? 1 : 0, it) }],
  [0, 5.5, (r, it) => koi(pick([1, -1]), rnd(100, 170), 5 + (r > 3 ? 2 : 0), it)],
  [0, 7, (r, it) => spawn('bud', { x0: rnd(110, 250), y1: H * 0.24, bad: r > 3, item: it })],
  [0, 6.5, (r, it) => { spawn('lantern', { x0: 180, y1: H * 0.2, item: it }); vee(pick([80, 280]), 3, 0) }],
  [2, 7.5, (r, it) => { spawn('bud', { x0: 90, y1: H * 0.2, item: it }); spawn('bud', { x0: 270, y1: H * 0.29, bad: true }) }],
  [2, 7, (r, it) => { spawn('lantern', { x0: 80, y1: H * 0.17, item: it }); spawn('lantern', { x0: 280, y1: H * 0.23 }) }],
  [2, 6, (r, it) => { koi(1, 100, 5); koi(-1, 185, 5, it) }],
  [4, 8, (r, it) => { spawn('bud', { x0: 180, y1: H * 0.2, bad: true, item: it }); koi(pick([1, -1]), 190, 6) }],
  [4, 8, (r, it) => { for (const [x, y] of [[70, 0.26], [180, 0.15], [290, 0.26]]) spawn('lantern', { x0: x, y1: H * y, item: x === 180 ? it : 0 }) }],
]
function fight(node) {
  const r = run.row, q = [], pool = SCENES.filter((x) => x[0] <= r), gifts = ['power', Math.random() < 0.28 ? 'heal' : 'ring', 'guard']
  let t = 1.2, prev; run.wave = r * 0.75 + run.depth; run.mod = node.mod; run.t = 0; run.done = 0; queue = []
  if (node.type === 'boss') { t = 1.5; const type = r > 4 ? 'lotus' : pick(['queen', 'dragon'].filter((x) => x !== save.lastBoss)); if (r < 5) save.lastBoss = type; q.push({ at: t, f: () => bossIn(type) }) }
  else {
    const n = node.type === 'elite' ? 3 : 5 + (r > 3 ? 1 : 0), slots = ROGUE.pick([[1, 3], [0, 2], [1, 2]])
    for (let i = 0; i < n; i++) { let c; do c = pick(pool); while (c === prev && pool.length > 1); prev = c; const it = slots.includes(i) ? gifts.shift() : 0; q.push({ at: t, f: () => c[2](r, it) }); t += c[1] }
    if (node.type === 'elite') { q.push({ at: t, f: () => { const type = pick(['lantern', 'bud']); spawn(type, { x0: 180, y1: H * 0.24, big: true, bad: r > 3 }); say(type === 'bud' ? '強敵　蓮の親株' : '強敵　提灯大将', 2) } }); t += 3; run.gift = true }
    const c = 1 + has('call') + (node.mod === 'bloom' ? 2 : 0); for (let i = 0; i < c; i++) q.push({ at: 3 + ((i + rnd(0.3, 0.9)) / c) * (t - 6), f: () => carrier() })
  }
  queue = q.sort((a, b) => a.at - b.at); if (has('film')) me.guard = Math.max(me.guard, 1)
  me.inv = Math.max(me.inv, 1.2); trail = []; setMode('play'); hud()
  say(node.type === 'boss' ? '主が近い' : NODES[node.type][1] + (node.mod ? '　' + MODS[node.mod][0] + '　' + MODS[node.mod][1] : run.row ? '' : '　弾の群れを、ひと筆でぐるりと囲む'), 3)
}
const setMode = (m) => { mode = m; document.body.dataset.mode = m }
// Called every step: the fight is over once nothing is left to come.
function progress(dt) {
  if (run.won) { if ((run.dusk -= dt) <= 0) over(true); return }
  if (run.row < 0) return
  if (!run.done) {
    if (queue.length || boss || foes.some((f) => f.y < H * 0.75 && !f.quiet) || (nodeNow().type === 'boss' && run.t < 2)) return
    if (run.gift) { run.gift = false; gift() }
    clearShots(); run.done = 1.7; return
  }
  if ((run.done -= dt) > 0) return
  foes = []; items = []; arrows = []; shots = []; me.buff = {}; buffs(); run.cleared++; offer(nodeNow().type)
}
const luck = () => up('luck') + run.row * 0.25
function offer(type) { // a new boon after every fight
  run.offer = { type, list: ROGUE.draw(run.b, 3, { luck: luck(), min: type === 'elite' || type === 'boss' ? 1 : 0 }) }; keepRun(); showOffer()
}
let cards = []
function choose(title, sub, list, foot = []) {
  cards = [...list, ...foot]; setMode('choose'); $('ch').textContent = title; $('cs').textContent = sub
  $('cards').innerHTML = list.map((c, i) => `<button class="card r${c.rare ?? 0}" data-card="${i}" ${c.off ? 'disabled' : ''}><b>${c.mark}</b><span><strong>${c.name}</strong>${c.tag ? `<em>${c.tag}</em>` : ''}<small>${c.text}</small></span>${c.price ? `<i>${c.price}</i>` : ''}</button>`).join('')
  $('foot').innerHTML = foot.map((c, i) => `<button data-card="${list.length + i}" ${c.off ? 'disabled' : ''}>${c.name}</button>`).join('')
}
$('choose').onclick = (e) => { const b = e.target.closest('[data-card]'); if (b && !b.disabled) { audio(); cards[+b.dataset.card].act() } }
function boonCard(id, act, price) {
  const b = BOONS[id], lv = has(id); return { mark: b[0], name: b[1] + (lv ? ' ' + '＋'.repeat(lv) : ''), rare: b[2], tag: RARE[b[2]] + (b[3] > 1 ? ` ${lv + 1}/${b[3]}` : '') + (b[5] ? '・合わせ技' : save.seen.includes(id) ? '' : '・初'), text: b[4], price, act }
}
function gain(id) {
  run.b[id] = has(id) + 1; if (!save.seen.includes(id)) save.seen.push(id); if (id === 'oil') { me.max++; me.life++ }
  ;[0, 4, 7, 12].forEach((s, i) => tone(523 * 2 ** (s / 12), 0.25, 0.05, 'triangle', ac ? ac.currentTime + i * 0.06 : 0, 0, true)); hud()
}
function showOffer() {
  const o = run.offer
  choose(o.type === 'boss' ? '主の恩恵' : '恩恵', 'ひとつ選ぶ。この夜が終わるまで続く。', o.list.map((id) => boonCard(id, () => { gain(id); run.offer = null; route() })), [
    { name: `引き直す（あと${run.rolls}回）`, off: !run.rolls, act: () => { run.rolls--; o.list = ROGUE.draw(run.b, 3, { luck: luck(), min: o.type === 'fight' ? 0 : 1, skip: o.list }); keepRun(); showOffer() } },
    { name: '選ばず欠片25', act: () => { run.money += 25; run.offer = null; route() } }])
}
function visit(node) {
  run.open = true
  if (node.type === 'spring') {
    keepRun()
    const n = 2 + up('rest'), dry = cursed('greed')
    return choose('泉', dry ? '貪りの代償で、水は灯を戻さない。' : '水面に灯が揺れている。', [
      { mark: '灯', name: '灯をともす', text: `灯が${n}つ戻る（いま ${me.life} / ${me.max}）`, off: dry || me.life >= me.max, act: () => { me.life = Math.min(me.max, me.life + n); leave() } },
      { mark: '羽', name: '羽を洗う', text: '射撃が1段強くなる', rare: 1, off: me.lv >= 6, act: () => { me.lv++; leave() } },
      ...(run.c.length ? [{ mark: '清', name: '代償を流す', text: '祠で負った代償と、その力を手放す', act: () => { if (cursed('blood')) me.max += 2; run.c = run.c.filter((x) => x === 'greed' && false); leave() } }] : [])], [{ name: '先へ進む', act: leave }])
  }
  if (node.type === 'shrine') {
    node.stock ??= Object.keys(CURSES).filter((k) => !cursed(k)).sort(() => Math.random() - 0.5).slice(0, 2); keepRun()
    return choose('祠', '力には代償がある。断ってもよい。', node.stock.map((id) => { const c = CURSES[id]; return { mark: c[0], name: c[1], rare: 3, tag: '代償つき', text: c[2] + '。ただし' + c[3], act: () => { run.c.push(id); save.stat.curse++; if (id === 'blood') { me.max = Math.max(1, me.max - 2); me.life = Math.min(me.life, me.max) } if (id === 'greed') { const [x] = ROGUE.draw(run.b, 1, { min: 2 }); if (x) { gain(x); say(BOONS[x][1] + '　' + BOONS[x][4], 3) } } leave() } } }), [{ name: '手を合わせて去る', act: leave }])
  }
  const off = isBird('crow') ? 0.7 : 1; node.stock ??= [...ROGUE.draw(run.b, 3, { luck: luck() + 1 }).map((id) => ({ id, p: Math.round([38, 64, 105][BOONS[id][2]] * off) })), { heal: 1, p: Math.round(32 * off) }, ...(() => { const left = Object.values(PARTS).flatMap((x) => x.list.map((p) => p[0])).filter((id) => !save.own.includes(id)); return left.length ? [{ part: pick(left), p: Math.round(60 * off) }] : [] })()]
  keepRun(); const buy = (x, f) => () => { run.money -= x.p; x.sold = true; f(); keepRun(); visit(node) }
  choose('夜市', `欠片 ${Math.floor(run.money)}`, node.stock.map((x) => { const off = x.sold || run.money < x.p, price = x.sold ? '売切' : x.p
    if (x.id) return { ...boonCard(x.id, buy(x, () => gain(x.id)), price), off }
    if (x.heal) return { mark: '灯', name: '灯油の小瓶', text: `灯が1つ戻る（いま ${me.life} / ${me.max}）`, price, off: off || me.life >= me.max, act: buy(x, () => me.life++) }
    const p = partOf(x.part); return { mark: '部', name: p.name, tag: PARTS[p.slot].name + '・ずっと使える', rare: 1, text: p.text, price, off, act: buy(x, () => { save.own.push(p.id); save.eq[p.slot] = run.eq[p.slot] = p.id; run.got.push(p.id) }) } }), [{ name: '市を出る', act: leave }])
}
const leave = () => { run.open = false; hud(); tone(620, 0.12, 0.04); route() }
function route() { // the map: pick one of the roads that lead on
  setMode('route'); keepRun(); const next = run.row + 1, open = run.row < 0 ? run.map[0].map((_, i) => i) : nodeNow().to
  const X = (r, i) => ((i + 0.5) / run.map[r].length) * 100, Y = (r) => 95 - (r / (run.map.length - 1)) * 90
  $('lines').innerHTML = run.map.slice(0, -1).flatMap((row, r) => row.flatMap((n, i) => n.to.map((j) => { const on = run.path[r] === i && (run.path[r + 1] === j || (r === run.row && r + 1 === next)); return `<line x1="${X(r, i)}" y1="${Y(r)}" x2="${X(r + 1, j)}" y2="${Y(r + 1)}" class="${on ? 'on' : ''}"/>` }))).join('')
  $('nodes').innerHTML = run.map.flatMap((row, r) => row.map((n, i) => `<button data-n="${i}" style="left:${X(r, i)}%;top:${Y(r)}%" class="n-${n.type} ${run.path[r] === i ? 'been' : ''} ${n.mod ? 'mod' : ''}" ${r === next && open.includes(i) ? '' : 'disabled'} aria-label="${NODES[n.type][1]}">${NODES[n.type][0]}</button>`)).join('')
  const kinds = [...new Set(open.map((i) => run.map[next][i].type))]
  $('info').innerHTML = kinds.map((k) => `<b>${NODES[k][1]}</b> ${NODES[k][2]}`).join('<br>') + [...new Set(open.map((i) => run.map[next][i].mod).filter(Boolean))].map((m) => `<br><b>${MODS[m][0]}</b> ${MODS[m][1]}（橙の縁）`).join('')
  $('mine').innerHTML = `<span>${bird().name}</span><span>灯 ${me.life} / ${me.max}</span><span>射撃 ${me.lv}</span><span>欠片 ${Math.floor(run.money)}</span>`; $('bag').innerHTML = bag()
  if (run.row < 3) { theme = run.row < 1 ? 'garden' : 'ruin'; envTo = run.row < 1 ? 'dusk' : 'night' } else { theme = 'lake'; envTo = run.row < 6 ? 'night' : 'bloom' }
}
$('nodes').onclick = (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; audio(); tone(780, 0.1, 0.04); run.row++; run.col = +b.dataset.n; run.path.push(run.col); const n = nodeNow(); ['fight', 'elite', 'boss'].includes(n.type) ? fight(n) : visit(n) }
const bag = () => [...Object.entries(run.b || {}).map(([id, l]) => `<li class="r${BOONS[id][2]}"><b>${BOONS[id][0]}</b><span>${BOONS[id][1]}${l > 1 ? ' ' + l : ''}<small>${BOONS[id][4]}</small></span></li>`), ...(run.c || []).map((id) => `<li class="r3"><b>${CURSES[id][0]}</b><span>${CURSES[id][1]}<small>${CURSES[id][2]}、${CURSES[id][3]}</small></span></li>`)].join('') || '<li class="none">恩恵はまだありません。</li>'
// The run is stored on the map and between choices, so it survives closing the app.
function keepRun() { const { zap, ...r } = run; save.run = { r, me: { life: me.life, max: me.max, lv: me.lv, tail: me.tail, guard: me.guard } }; keep() }
function reset() {
  foes = []; boss = null; shots = []; arrows = []; items = []; fx = []; flashes = []; trail = []; packs = []; bangs = []; arcs = []; nb = 0; time = 0; queue = []; slow = hold = 0
  Object.assign(me, { x: 180, y: H * 0.78, inv: 1.5, rapid: 0, wardT: 6, mendT: 0, graze: 0, fire: 0, buff: {} }); buffs()
}
function start() {
  audio(); reset(); run = { t: 0, wave: 0, score: 0, shards: 0, money: up('purse') * 40, kills: 0, hits: 0, best: 0, total: 0, got: [], eq: { ...save.eq }, won: false, temps: 0, luck: 0, lastDrop: 0, b: {}, c: [], zap: 0, map: ROGUE.route(), row: -1, col: 0, path: [], rolls: 1 + up('roll'), depth: save.depth, cleared: 0, bosses: 0, done: 0, bird: save.bird }
  const full = bird().life + up('oil'); Object.assign(me, { life: full, max: full, lv: 1 + up('edge'), tail: 0, guard: 0 })
  if (run.bird === 'crow') { run.money += 60; const [id] = ROGUE.draw({}, 1, { min: 1 }); gain(id) }
  if (run.bird === 'phoenix') gain('phoenix')
  WORLD.reset(); hud(); route()
}
function resume() {
  audio(); reset(); const s = structuredClone(save.run); run = { bird: 'crane', ...s.r, zap: 0, done: 0 }; Object.assign(me, s.me); WORLD.reset(); hud(); run.offer ? showOffer() : run.open ? visit(nodeNow()) : route()
}
function over(win) {
  setMode('end'); save.best = Math.max(save.best, Math.round(run.score)); const fire = Math.round((run.cleared * 4 + run.bosses * 12 + (win ? 25 : 0)) * (1 + run.depth * 0.2)); save.ember += fire; save.run = null
  if (win && run.depth) save.stat.deep++
  const met = Object.keys(BIRDS).filter((id) => !save.birds.includes(id) && save.stat[BIRDS[id].need[0]] >= BIRDS[id].need[1]); save.birds.push(...met)
  let deeper = false; if (win) { save.clear++; if (run.depth === save.deepest && save.deepest < 9) { save.deepest++; save.depth = save.deepest; deeper = true } } keep()
  $('et').textContent = win ? '夜明け' : '灯が消えた'
  $('es').innerHTML = [['残り火', '+' + fire], ['得点', Math.round(run.score).toLocaleString()], ['最高', save.best.toLocaleString()], ['進んだ道', run.cleared + (run.map ? ' / 8' : '')], ['一度に奪った弾', run.best], ['被弾', run.hits]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')
  $('eg').textContent = met.length ? `新しい鳥が仲間になった: ${met.map((id) => BIRDS[id].name).join('、')}` : deeper ? `深度${save.deepest}がひらいた。敵が強くなり、残り火も増える。` : run.got.length ? '手に入れた部品: ' + run.got.map((i) => partOf(i).name).join('、') : '残り火は表紙の「灯火」で、次からの力に変えられます。'
  $('eb').innerHTML = bag()
  if (win) [0, 5, 7, 12, 17].forEach((s, i) => tone(392 * 2 ** (s / 12), 0.9, 0.07, 'triangle', ac ? ac.currentTime + i * 0.14 : 0, 0, true))
}
// ---- one step of the simulation
function step(dt) {
  time += dt; if (!boss) run.t += dt
  while (queue.length && queue[0].at <= run.t && !boss) queue.shift().f()
  progress(dt); if (mode !== 'play') return
  WORLD.move(dt * speed); speed += ((boss?.type === 'lotus' ? 1.1 : 3.2) - speed) * Math.min(1, dt)
  for (const k of ['inv', 'rapid']) me[k] = Math.max(0, me[k] - dt)
  me.graze = Math.max(0, me.graze - dt * 0.35)
  const B = me.buff
  for (const k in B) if ((B[k] -= dt) <= 0) { delete B[k]; if (k === 'star') me.inv = 1.2; tone(420, 0.25, 0.04, 'triangle', 0, 210); buffs() }
  const edt = dt * (B.slow > 0 ? 0.34 : 1), petals = B.petal > 0 ? Array.from({ length: 7 }, (_, i) => { const a = time * 4.6 + (i / 7) * TAU; return [me.x + Math.cos(a) * 38, me.y + Math.sin(a) * 34] }) : null
  if (run.eq.aid === 'ward' && !me.guard && (me.wardT -= dt) <= 0) { me.guard = 1; me.wardT = 18; hud() }
  if (!run.won) shoot(dt)
  const life = tailLife(); while (trail.length && time - trail[0].t > life) trail.shift()
  const night = isBird('owl')
  if (isBird('phoenix') && trail.length > 1) { // the trail itself is fire
    const near = (x, y, r) => trail.some((p, i) => i % 2 && (p.x - x) ** 2 + (p.y - y) ** 2 < r * r)
    for (const f of foes) if (!f.dead && near(f.x, f.y, rad(f) + 7)) { hitFoe(f, 48 * dt * might(), true); if (Math.random() < 0.3) spark(f.x, f.y, [1, 0.5, 0.15], 2, 90, 0.4, 3) }
    if (boss?.ready && near(boss.x, boss.y, BOSS[boss.type].r + 9)) { hitBoss(34 * dt * might(), true); if (Math.random() < 0.3) spark(boss.x + rnd(-25, 25), boss.y + rnd(-20, 20), [1, 0.5, 0.15], 2, 90, 0.4, 3) }
    if (Math.random() < 0.5) { const p = pick(trail); fx.push({ x: p.x, y: p.y, vx: rnd(-12, 12), vy: rnd(-46, -14), a: 1, l: 0.5, c: [1, rnd(0.35, 0.7), 0.1], z: 2.6 }) }
  }
  for (const g of bangs.splice(0)) {
    if (g.q) { if (g.q === boss) hitBoss(g.d); else if (!g.q.dead) hitFoe(g.q, g.d); continue }
    boom(g.x, g.y, g.r, [1, 0.55, 0.2]); for (const f of [...foes]) if (!f.dead && Math.hypot(f.x - g.x, f.y - g.y) < g.r + 12) hitFoe(f, g.d); if (boss && Math.hypot(boss.x - g.x, boss.y - g.y) < g.r + 40) hitBoss(g.d)
  }
  if (boss) { if (boss.ice > 0) boss.ice -= dt; if (boss.burn > 0) { boss.burn -= dt; if (Math.random() < 0.3) spark(boss.x + rnd(-20, 20), boss.y + rnd(-20, 20), [1, 0.5, 0.15], 1, 60, 0.5, 3); hitBoss(has('fire') * 6 * dt, true) } }
  foes = foes.filter((f) => { if (f.ice > 0) f.ice -= dt; if (f.burn > 0 && !f.dead) { f.burn -= dt; if (Math.random() < 0.2) spark(f.x, f.y, [1, 0.5, 0.15], 1, 60, 0.5, 3); hitFoe(f, has('fire') * 6 * dt, true) } return !f.dead && foeStep(f, edt * (f.ice > 0 ? 0.3 : 1)) && !f.dead }); if (boss) bossStep(edt)
  for (let i = nb - 1; i >= 0; i--) {
    const calmed = night && (bx[i] - me.x) ** 2 + (by[i] - me.y) ** 2 < 7400 ? edt * 0.5 : edt
    bx[i] += vx[i] * calmed; by[i] += vy[i] * calmed
    if (bx[i] < -30 || bx[i] > W + 30 || by[i] < -40 || by[i] > H + 30) { drop(i); continue }
    const dx = bx[i] - me.x, dy = by[i] - me.y, q = dx * dx + dy * dy, r = (REACH[kind[i]] + 2.4) * (1 - has('light') * 0.2) * mul('hit')
    if (q < 2900) { // barriers only matter close to the ship
      if (B.star > 0 && q < 800) { items.push(shard(bx[i], by[i])); spark(bx[i], by[i], [1, 0.85, 0.4], 2, 90, 0.3); drop(i); continue }
      if (B.mirror > 0 && Math.abs(dx) < 40 && dy < -16 && dy > -44 && vy[i] > 0) { shots.push({ x: bx[i], y: by[i], vx: vx[i] * 2, vy: -vy[i] * 3, w: 0.1, d: 2.4, l: 5 }); run.total++; run.score += 10; if (Math.random() < 0.4) tone(1300, 0.06, 0.02, 'triangle', 0, 1900); fx.push({ x: bx[i], y: by[i], vx: 0, vy: -40, a: 1, l: 0.25, c: [0.6, 0.95, 1], z: 4 }); drop(i); continue }
      if (petals && petals.some(([x, y]) => (x - bx[i]) ** 2 + (y - by[i]) ** 2 < 260)) { spark(bx[i], by[i], [1, 0.6, 0.75], 2, 80, 0.3); run.score += 5; drop(i); continue }
    }
    if (q < 520 && !near[i]) { near[i] = 1; run.score += 15; if (isBird('swallow') && (run.skim = (run.skim || 0) + 1) % 4 === 0) items.push(shard(bx[i], by[i])); if (run.eq.aid === 'graze') { me.graze = Math.min(1, me.graze + 0.06); fx.push({ x: me.x + dx * 0.6, y: me.y + dy * 0.6, vx: dx * 4, vy: dy * 4, a: 1, l: 0.25, c: [0.7, 0.95, 1], z: 2 }) } }
    if (q < r * r && me.inv <= 0) { hurt(); if (mode !== 'play') return }
  }
  if (B.star > 0 || petals) {
    const reach = B.star > 0 ? 30 : 44, d = (B.star > 0 ? 150 : 46) * dt
    for (const f of foes) if (!f.dead && Math.hypot(f.x - me.x, f.y - me.y) < rad(f) + reach) hitFoe(f, d)
    if (boss && Math.hypot(boss.x - me.x, boss.y - me.y) < BOSS[boss.type].r + reach) hitBoss(d * 0.6)
  }
  for (const f of foes) if (me.inv <= 0 && !f.dead && Math.hypot(f.x - me.x, f.y - me.y) < rad(f) * 0.72) { hurt(); if (mode !== 'play') return }
  if (boss?.ready && me.inv <= 0 && boss.seg.some((g) => Math.hypot(g[0] - me.x, g[1] - me.y) < 15)) { hurt(); if (mode !== 'play') return }
  if (boss?.ready && me.inv <= 0 && Math.hypot(boss.x - me.x, boss.y - me.y) < BOSS[boss.type].r * 0.75) { hurt(); if (mode !== 'play') return }
  arrows = arrows.filter((s) => {
    if (s.home) { const q = target(s.x, s.y); if (q) { const a = Math.atan2(q.y - s.y, q.x - s.x), k = Math.min(1, dt * 7); s.vx += (Math.cos(a) * 340 - s.vx) * k; s.vy += (Math.sin(a) * 340 - s.vy) * k } if ((s.l -= dt) < 0) return false }
    if (s.burn) { if ((s.l -= dt) < 0) return false; s.r += dt * 6; s.vx *= 0.985; s.vy *= 0.985 }
    if (s.frost) for (let i = nb - 1; i >= 0; i--) if ((bx[i] - s.x) ** 2 + (by[i] - s.y) ** 2 < 110) { spark(bx[i], by[i], [0.7, 0.92, 1], 3, 80, 0.35); if (Math.random() < 0.4) items.push(shard(bx[i], by[i])); drop(i); return false }
    s.x += s.vx * dt; s.y += s.vy * dt; if (s.y < -30 || s.x < -20 || s.x > W + 20 || s.y > H + 20) return false
    const long = s.s === 'lance' ? 18 : 6, spent = (q) => { if (!s.hit && has('pierce')) { s.hit = new Set(); s.left = has('pierce') } if (!s.hit) return true; s.hit.add(q); return s.left !== undefined && --s.left < 0 }
    for (const f of foes) if (!f.dead && Math.abs(f.x - s.x) < rad(f) + 3 && Math.abs(f.y - s.y) < rad(f) + long && !s.hit?.has(f)) { if (s.frost) f.ice = 1.4; strike(f, s.d); spark(s.x, s.y, [1, 0.9, 0.5], 2, 80, 0.22, 2); if (spent(f)) return false }
    if (boss && Math.hypot(boss.x - s.x, boss.y - s.y) < BOSS[boss.type].r + long * 0.5 && !s.hit?.has(boss)) { if (s.frost) boss.ice = 1.4; strike(boss, s.d); if (Math.random() < 0.6) spark(s.x, s.y, [1, 0.9, 0.5], 2, 90, 0.22, 2); if (!boss || spent(boss)) return false }
    if (boss?.seg.length && !s.hit?.has(boss) && boss.seg.some((g) => Math.abs(g[0] - s.x) < 15 && Math.abs(g[1] - s.y) < 15 + long)) { strike(boss, s.d * 0.75); if (Math.random() < 0.5) spark(s.x, s.y, [0.6, 1, 1], 2, 90, 0.22, 2); if (!boss || spent(boss)) return false }
    return true
  })
  shots = shots.filter((s) => {
    s.w -= dt; if ((s.l -= dt) < 0) return false
    if (s.w < 0) { const q = target(s.x, s.y); if (q) { const dx = q.x - s.x, dy = q.y - s.y, D = Math.hypot(dx, dy) || 1; if (D < (q === boss ? 34 : 18)) { q === boss ? hitBoss(s.d) : hitFoe(q, s.d); spark(s.x, s.y, [0.8, 1, 0.4], 3, 110, 0.3); if (Math.random() < 0.2) tone(rnd(700, 1000), 0.05, 0.02, 'square'); return false } const k = Math.min(1, dt * 7); s.vx += ((dx / D) * 460 - s.vx) * k; s.vy += ((dy / D) * 460 - s.vy) * k } else { s.vy -= 500 * dt } }
    s.x += s.vx * dt; s.y += s.vy * dt; return s.y > -40
  })
  const pull = run.done ? 999 : run.eq.aid === 'pull' ? 150 : 58
  items = items.filter((o) => {
    if (o.gone) return false; o.t += dt; const dx = me.x - o.x, dy = me.y - o.y, D = Math.hypot(dx, dy) || 1
    if (o.k === 'part') { if (run.done) run.done = Math.max(run.done, 0.6); o.y += dt * (o.y < H * 0.42 ? 74 : 26); if (D < 30) take(o); return o.y < H + 40 && !o.gone }
    if (D < pull || run.won) { o.vx += (dx / D) * 900 * dt; o.vy += (dy / D) * 900 * dt; o.vx *= 0.93; o.vy *= 0.93 } else { o.vx *= 0.97; o.vy += ((o.k === 'shard' ? 76 : 46) - o.vy) * dt * 2.2 }
    o.x += o.vx * dt; o.y += o.vy * dt; if (o.k !== 'shard') o.x = clamp(o.x, 20, W - 20)
    if (D < (o.k === 'shard' ? 20 : 28)) { take(o); return false } return o.y < H + 30
  })
}
// ---- drawing
const motes = Array.from({ length: 44 }, (_, i) => ({ x: rnd(-13, 13), y: rnd(0.3, 9), z: rnd(-46, 10), p: rnd(TAU), fly: i % 2 }))
function drawMotes(front) {
  for (const m of motes) {
    if ((m.y > 4.5) !== front) continue
    const t = clock + m.p; let z = ((m.z + WORLD.scroll * (m.fly ? 1 : 1.15)) % 58 + 58) % 58 - 46, y = m.fly ? m.y * 0.5 + Math.sin(t) * 0.5 : ((m.y - clock * 0.55) % 9 + 9) % 9
    const p = GFX.toField([m.x + Math.sin(t * 0.7) * 1.4, y, z]); if (p[2] < 3) continue
    const k = 27 / p[2], c = p[2] > 27 ? Math.min(1, (p[2] - 30) / 26) : Math.min(1, (23 - p[2]) / 8), blur = Math.max(0, c), night = envTo !== 'dusk'
    if (m.fly) { const a = (0.35 + 0.65 * Math.max(0, Math.sin(t * 1.9))) * (night ? 1 : 0.55); glow(p[0], p[1], (5 + blur * 13) * k, [0.75, 1, 0.35], a * (0.75 - blur * 0.4)); if (blur < 0.4) GFX.rect(p[0], p[1], 2.4 * k, 2.4 * k, [1.6, 2, 0.9], a, 0, 1) }
    else { const s = 3.4 * k; if (blur > 0.35) glow(p[0], p[1], (4 + blur * 9) * k, [1, 0.62, 0.72], 0.22); else GFX.rect(p[0], p[1], s * Math.abs(Math.cos(t * 2.2)) + 0.8, s * 0.7, [1, 0.72, 0.79], 0.85, t * 1.3) }
  }
}
function halo(x, y, r, tilt, c, a, w = 2.4) { const P = []; for (let i = 0; i <= 28; i++) { const q = (i / 28) * TAU; P.push([x + Math.cos(q) * r, y + Math.sin(q) * r * tilt, 0.75 + 0.25 * Math.sin(q * 2 + clock * 5)]) } GFX.ribbon(P, w, c, a) }
function aura(fr) {
  const B = me.buff, { x, y } = me, fade = (k) => (B[k] > 1.8 || (clock * 9) % 2 < 1 ? 1 : 0.35)
  if (B.twin > 0 || has('crowd')) for (const s of [-1, 1]) { S(fr, x + s * 46, y + 16 + Math.sin(clock * 4 + s) * 2, { s: 0.9, a: B.twin > 0 ? 0.55 * fade('twin') : 0.4, c: [0.55, 1, 0.75] }); glow(x + s * 46, y + 16, 22, [0.4, 1, 0.5], 0.25) }
  if (B.star > 0) { const h = clock * 5, c = [1 + 0.4 * Math.sin(h), 0.8 + 0.4 * Math.sin(h + 2.1), 0.6 + 0.5 * Math.sin(h + 4.2)], f = fade('star'); glow(x, y, 74, c, 0.5 * f); for (let i = 0; i < 3; i++) halo(x, y, 28 + i * 6 + Math.sin(clock * 8 + i * 2) * 2, 0.9 - i * 0.18, c, 0.8 * f, 2); S(fr, x, y, { c: [1.3, 1.1, 0.5], flash: 0.35 * f, s: 1.06 }); if (Math.random() < 0.6) fx.push({ x: x + rnd(-22, 22), y: y + rnd(-14, 18), vx: 0, vy: 70, a: 1, l: 0.5, c, z: 3 }) }
  if (B.petal > 0) for (let i = 0; i < 7; i++) { const a = time * 4.6 + (i / 7) * TAU, X = x + Math.cos(a) * 38, Y = y + Math.sin(a) * 34; glow(X, Y, 15, [1, 0.35, 0.6], 0.45 * fade('petal')); S('petal', X, Y, { rot: a + Math.PI / 2, s: 1.35, a: fade('petal') }) }
  if (B.mirror > 0) { const P = [], Q = [], f = fade('mirror'); for (let i = 0; i <= 14; i++) { const q = i / 7 - 1; P.push([x + q * 42, y - 34 + q * q * 15, 1.1 - Math.abs(q) * 0.7]); Q.push([x + q * 34, y - 27 + q * q * 12, 0.9 - Math.abs(q) * 0.7]) } GFX.ribbon(P, 5, [0.35, 0.85, 1.3], 0.9 * f); GFX.ribbon(P, 2, [1.4, 1.8, 2], f); GFX.ribbon(Q, 2, [0.3, 0.7, 1.1], 0.6 * f); glow(x, y - 28, 44, [0.2, 0.6, 1], 0.3 * f) }
}
function text(x, y, s, z, c, a) { const w = 6 * 1.25 * z; [...s].forEach((d, i) => S('d' + d, x + (i - (s.length - 1) / 2) * w, y, { s: z, c, a })) }
function paint(dt) {
  GFX.begin(); drawMotes(false)
  const live = mode === 'play' || mode === 'rest', L = []
  for (const f of foes) {
    if (f.big) { glow(f.x, f.y, 64, [1, 0.25, 0.35], 0.32); halo(f.x, f.y, 40 + Math.sin(f.t * 3) * 3, 0.6, [1, 0.35, 0.4], 0.8, 2.4) }
    const q = { s: f.big ? 1.75 : 1, c: f.ice > 0 ? [0.55, 0.85, 1.4] : null, flash: f.hurt > 0.4 && (clock * 15) % 2 < 1 ? 0.6 : 0 }, a = f.t * 10
    if (f.type === 'moth') S('moth' + ((a * 1.2) & 3), f.x, f.y, q)
    if (f.type === 'koi') S('koi' + (((a % 6) + 6) % 6 | 0), f.x, f.y, { ...q, rot: f.rot })
    if (f.type === 'lantern') { glow(f.x, f.y, 44, [1, 0.5, 0.15], 0.35 + 0.08 * Math.sin(a)); S('lantern' + ((f.t * 5) & 3), f.x, f.y + Math.sin(f.t * 3) * 3, q); L.push({ x: f.x, y: f.y, r: 70, c: [1, 0.55, 0.2], p: 2 }) }
    if (f.type === 'bud') { S('bud' + ((f.t * 4) % 3 | 0), f.x, f.y, { ...q, s: 1.1 * q.s }); glow(f.x, f.y - 8, 30, [1, 0.35, 0.6], 0.25 + 0.15 * Math.sin(f.t * 2.3)) }
    if (f.quiet) glow(f.x, f.y, 34, [1, 0.8, 0.35], 0.55)
    if (f.item) halo(f.x, f.y + 20, 22, 0.35, [1, 0.85, 0.4], 0.5, 1.8)
  }
  if (boss) {
    const b = boss, q = { flash: b.hurt > 0.4 && (clock * 15) % 2 < 1 ? 0.13 : 0 }
    if (b.type === 'queen') { glow(b.x, b.y, 120, [0.5, 0.6, 1], 0.3); S('queen' + ((b.t * 6) & 3), b.x, b.y, { ...q, s: 1.12 }); L.push({ x: b.x, y: b.y, r: 120, c: [0.55, 0.65, 1], p: 3 }) }
    else if (b.type === 'dragon') {
      L.push({ x: b.x, y: b.y, r: 110, c: [0.45, 0.95, 1], p: 3 })
      for (let i = b.seg.length - 1; i >= 0; i--) { const g = b.seg[i], last = i === b.seg.length - 1; if (i % 3 === 0) glow(g[0], g[1], 34, [0.3, 0.8, 1], 0.22); S(last ? 'dtail' : 'dbody' + (i % 2), g[0], g[1], { ...q, rot: g[2] - Math.PI / 2, s: last ? 1.05 : 1.12 - i * 0.022 }) }
      glow(b.x, b.y, 60, [0.4, 0.9, 1], 0.35); S('dhead', b.x, b.y, { ...q, rot: (b.dir ?? 1.57) - Math.PI / 2, s: 1.2 })
    } else {
      b.open += (b.stage + 1 + (b.ready ? 0 : -1) - b.open) * Math.min(1, dt * 2.2); const o = clamp(Math.round(b.open), 0, 3), breath = 1 + Math.sin(b.t * 2) * 0.02
      glow(b.x, b.y, 150 + b.stage * 14, [1, 0.35, 0.6], 0.32); for (let i = 0; i < 3; i++) halo(b.x, b.y + 4, 74 + i * 15 + Math.sin(b.t * 1.4 + i) * 4, 0.42, [1, 0.55, 0.75], 0.3, 1.8)
      S('boss' + o + ((b.t * 3) % 3 | 0), b.x, b.y, { ...q, s: 1.06, sx: breath, sy: 2 - breath }); const a = aimAt(b.x, b.y); S('eye', b.x, b.y + 8, { s: 1.7 }); S('iris', b.x + Math.cos(a) * 5, b.y + 8 + Math.sin(a) * 2, { s: 1.7 }); L.push({ x: b.x, y: b.y, r: 130, c: [1, 0.45, 0.65], p: 3.2 })
    }
  }
  for (const o of items) {
    if (o.k === 'shard') { S('shard', o.x, o.y, { sx: 0.45 + 0.55 * Math.abs(Math.cos(o.t * 5)) }); continue }
    const y = o.y + Math.sin(o.t * 3) * 3; glow(o.x, y, 30, o.k === 'part' ? [0.6, 0.85, 1] : [1, 0.85, 0.45], 0.5)
    if (o.k === 'part') { const p = partOf(o.id); halo(o.x, y, 25, 0.95, [0.7, 0.95, 1], 0.9, 2.2); S(p.icon, o.x, y, { s: p.icon === 'lantern0' ? 0.9 : p.icon.startsWith('i_') ? 1.2 : 1.7 }) } else if (o.k.startsWith('x_')) { halo(o.x, y, 19, 0.95, [1, 0.95, 0.8], 0.55 + 0.35 * Math.sin(o.t * 6), 1.8); S(o.k, o.x, y, { s: 1.2 }) } else S('i_' + o.k, o.x, y, { s: 1.15 })
  }
  for (const s of arrows) if (s.burn) { const k = clamp(s.l / 0.72, 0, 1); glow(s.x, s.y, 26 - k * 12, [1, 0.38, 0.08], 0.2 + 0.4 * k); S('ember', s.x, s.y, { rot: s.r, s: 2.5 - k * 1.3, a: 0.35 + 0.6 * k }) } else S(s.s, s.x, s.y, { rot: s.r && !s.home ? s.r : 0, a: 0.8, s: s.s === 'fly' ? 0.8 : 1 })
  if (trail.length > 1 && live) { const T = tailLife(), P = trail.map((p) => [p.x, p.y, Math.max(0, 1 - (time - p.t) / T)]); P.push([me.x, me.y, 1]); GFX.ribbon(P, isBird('phoenix') ? 10 : 7, bird().glow, 0.55); GFX.ribbon(P, 2.4, bird().core, 1) }
  for (const f of flashes) if (f.P) { const cx = f.P.reduce((s, p) => s + p.x, 0) / f.P.length, cy = f.P.reduce((s, p) => s + p.y, 0) / f.P.length; f.P.forEach((p, i) => { const q = f.P[(i + 1) % f.P.length]; GFX.tri(cx, cy, f.c, f.a * 0.18); GFX.tri(p.x, p.y, f.c, f.a * 0.75); GFX.tri(q.x, q.y, f.c, f.a * 0.75) }); GFX.ribbon([...f.P, f.P[0]].map((p) => [cx + (p.x - cx) * (1 + (1 - f.a) * 0.25), cy + (p.y - cy) * (1 + (1 - f.a) * 0.25), 1]), 3, f.c, f.a * 1.4) }
  for (let i = 0; i < nb; i++) S(SPR[kind[i]], bx[i], by[i], kind[i] === 3 ? { s: SIZE[3], rot: clock * 2.4 } : { s: SIZE[kind[i]] })
  for (const q of arcs) { GFX.ribbon(q.P, 7, [0.6, 0.3, 1], q.a * 0.7); GFX.ribbon(q.P, 2.2, [1.7, 1.4, 2], q.a) }
  for (const s of shots) { glow(s.x, s.y, 9, [0.6, 1, 0.2], 0.5); S('ally', s.x, s.y, { s: 0.9 }) }
  if (live && (me.inv <= 0 || (time * 12) % 2 < 1.3)) {
    const who = run.bird, lean = clamp(me.vx * 0.35, -1, 1), fr = Math.abs(lean) > 0.55 ? who + (lean > 0 ? 'R' : 'L') : who + ((clock * 9) % 6 | 0)
    GFX.rect(me.x + 9, me.y + 26, 34, 9, [0, 0, 0], 0.22); halo(me.x, me.y - 2, 21, 0.38, [1, 0.8, 0.3], 0.55, 2); S(fr, me.x, me.y, { s: 0.98 }); if (who === 'owl') glow(me.x, me.y, 86, [1, 0.75, 0.3], 0.13 + 0.04 * Math.sin(clock * 3), 2); halo(me.x, me.y + bird().head, 8.5, 0.42, [1.5, 1.2, 0.5], 1, 1.7)
    aura(fr)
    if (me.guard) { glow(me.x, me.y, 30, [0.35, 0.7, 1], 0.55, 2); if (me.guard > 1) glow(me.x, me.y, 37, [0.35, 0.7, 1], 0.4, 2) }
    if (run.eq?.aid === 'twins') for (const s of [0, Math.PI]) { const a = time * 2.6 + s; glow(me.x + Math.cos(a) * 32, me.y + Math.sin(a) * 20, 15, [1, 0.6, 0.2], 0.6); S('lantern0', me.x + Math.cos(a) * 32, me.y + Math.sin(a) * 20, { s: 0.42 }) }
    glow(me.x, me.y, 5, [0.6, 1, 0.2], 1); GFX.rect(me.x, me.y, 4.4, 4.4, [1.8, 2, 1.4], 1)
  }
  if (mode === 'title' || mode === 'end') { const x = 180 + Math.sin(clock * 0.7) * 10, y = roomY() + Math.sin(clock * 1.3) * 6; if (mode === 'title') { glow(x, y, 90, [1, 0.75, 0.35], 0.28); halo(x, y, 46, 0.4, [1, 0.8, 0.3], 0.6, 3); const id = peek || save.bird, known = save.birds.includes(id); S(id + ((clock * 7) % 6 | 0), x, y, { s: 1.7 * roomS, c: known ? null : [0.08, 0.1, 0.2] }); if (known) halo(x, y + BIRDS[id].head * 1.7 * roomS, 15 * roomS, 0.42, [1.5, 1.2, 0.5], 1, 3); L.push({ x, y, r: 110, c: [1, 0.72, 0.35], p: 3 }) } }
  for (const f of flashes) if (!f.P) { glow(f.x, f.y, f.r * (1.25 - f.a * 0.5), f.c, f.a * 0.9); glow(f.x, f.y, f.r * (1.6 - f.a), f.c, f.a * 0.7, 2) }
  for (const p of fx) p.text ? text(p.x, p.y, p.text, p.z, p.c.map((v) => v * 1.25), Math.min(1, p.a * 2)) : GFX.rect(p.x, p.y, p.z, p.z, p.c.map((v) => v * 1.7), p.a, 0, 0.6)
  drawMotes(true)
  if (live) L.unshift({ x: me.x, y: me.y, r: 80, c: [1, 0.78, 0.42], p: 1.9 })
  const all = [L[0], ...lights.map((l) => ({ ...l, p: l.p * l.a })), ...L.slice(1)].filter(Boolean)
  const j = () => (calm ? 0 : rnd(-0.5, 0.5) * shake)
  GFX.camera(); GFX.render({ ...env, ...(me.buff.slow > 0 && live ? { tint: [0.62, 1.02, 1.12], dim: env.dim * 0.85 } : {}), time: clock, scroll: WORLD.scroll }, WORLD.chunks(theme), all, [j(), j()], hurtFx)
}
function effects(dt) {
  clock += dt; shake *= Math.exp(-dt * 7); if (shake < 0.2) shake = 0; hurtFx = Math.max(0, hurtFx - dt * 1.6)
  arcs = arcs.filter((q) => (q.a -= dt * 6) > 0)
  fx = fx.filter((p) => { p.a -= dt / p.l; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.text) { p.vx *= 0.95; p.vy *= 0.95 } return p.a > 0 })
  flashes = flashes.filter((f) => (f.a -= dt * (f.P ? 2.6 : 2.9)) > 0); lights = lights.filter((l) => (l.a -= dt * 2.4) > 0)
  const to = ENV[envTo], k = Math.min(1, dt * 0.7); for (const key in to) env[key] = Array.isArray(to[key]) ? env[key].map((v, i) => v + (to[key][i] - v) * k) : env[key] + (to[key] - env[key]) * k
  GFX.cam.sway += (((me.x - 180) / 180) * 1.3 * (mode === 'play') - GFX.cam.sway) * Math.min(1, dt * 1.8)
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('on')
}
// ---- page
function hud() {
  $('life').innerHTML = Array.from({ length: me.max }, (_, i) => `<i class="${i < me.life ? 'on' : ''}"></i>`).join('') ; $('life').setAttribute('aria-label', '灯 ' + me.life)
  $('lv').textContent = '射撃 ' + (me.lv === 6 ? '極' : me.lv); $('tl').textContent = '線 ' + (me.tail + 1 + has('tail')); $('rw').textContent = run.row >= 0 ? `${run.row + 1} / 8` : ''
}
// Running powers, each with the time it has left.
let chips = []
function buffs() {
  const box = $('buffs'), list = Object.keys(me.buff); box.innerHTML = list.map((k) => `<div><canvas></canvas><span>${TEMP[k][0]}<i><u></u></i></span></div>`).join('')
  chips = list.map((k, i) => { icon('x_' + k, box.children[i].firstChild); return [k, box.children[i], box.children[i].querySelector('u')] })
}
let lastHud = '', lastTags = ''
function bars() {
  for (const [k, el, u] of chips) { const v = me.buff[k] || 0; u.style.width = Math.min(100, (v / TEMP[k][1] / (1 + has('last') * 0.3)) * 100) + '%'; el.className = v < 2 ? 'end' : '' }
  const parts = items.filter((o) => o.k === 'part' || o.k.startsWith('x_')), tags = $('tags'), sig = parts.map((o) => o.k + (o.id || '')).join()
  if (sig !== lastTags) { lastTags = sig; tags.innerHTML = parts.map((o) => o.k !== 'part' ? `<b class="t">${TEMP[o.k.slice(2)][0]}</b>` : `<b>${partOf(o.id).name}<small>${PARTS[partOf(o.id).slot].name}${save.own.includes(o.id) ? '' : '・初'}</small></b>`).join('') }
  parts.forEach((o, i) => { const t = tags.children[i].style; t.left = (o.x / W) * 100 + '%'; t.top = ((o.y + (o.k === 'part' ? 30 : 21)) / H) * 100 + '%' })
  const s = [boss ? Math.max(0, boss.hp / bossMax(boss.type, boss.stage)).toFixed(3) : -1, Math.round(run.score || 0), Math.floor(run.money || 0), boss?.stage].join()
  if (s === lastHud) return; lastHud = s
  $('boss').hidden = !boss; if (boss) { $('bn').textContent = BOSS[boss.type].name; $('bh').style.width = Math.max(0, boss.hp / bossMax(boss.type, boss.stage)) * 100 + '%'; $('bs').textContent = '◆'.repeat(BOSS[boss.type].hp.length - boss.stage - 1) }
  $('score').textContent = Math.round(run.score || 0).toLocaleString(); $('sh').textContent = '欠片 ' + Math.floor(run.money || 0)
}
function aviary() {
  const id = peek || save.bird, b = BIRDS[id], own = save.birds.includes(id), pc = (k, n) => (b[k] ? `${n}${b[k] > 1 ? '+' : '−'}${Math.round(Math.abs(b[k] - 1) * 100)}%` : '')
  $('birds').innerHTML = `<div class="cage">${Object.entries(BIRDS).map(([k, x]) => `<button data-bird="${k}" class="${save.birds.includes(k) ? '' : 'lock'}" aria-pressed="${save.bird === k}" ${k === id ? 'data-peek' : ''}><canvas></canvas><span>${save.birds.includes(k) ? x.name : '未会'}</span></button>`).join('')}</div>
<p class="note" aria-live="polite">${own ? `<b>${b.trait}</b>　${b.text}<br><small>${['灯' + (b.life + up('oil')), pc('dmg', '射撃'), pc('rate', '連射'), pc('ring', '輪'), pc('tail', '線')].filter(Boolean).join('　')}</small>` : `${b.need[2]}と仲間になる（${Math.min(save.stat[b.need[0]], b.need[1])} / ${b.need[1]}）`}</p>${own ? '' : `<button class="call" data-call="${id}" ${save.ember < b.cost ? 'disabled' : ''}>残り火 ${b.cost} で迎える（いま ${save.ember}）</button>`}`
  $('birds').querySelectorAll('[data-bird]').forEach((x) => icon(x.dataset.bird + 1, x.firstChild, 54))
}
function icon(name, c, size = 44) {
  const f = ART.f[name], g = c.getContext('2d'), k = Math.max(1, Math.floor(size / Math.max(f[2], f[3])))
  c.width = c.height = size; g.imageSmoothingEnabled = false; g.drawImage(GFX.tex.colorImg, f[0], f[1], f[2], f[3], (size - f[2] * k) / 2, (size - f[3] * k) / 2, f[2] * k, f[3] * k)
}
let shown = null, tab = 'birds', peek = null, roomS = 1
// The big bird sits between the title and whatever the open tab needs.
function roomY() {
  const k = H / stage.clientHeight, top = $('title').querySelector('h1'), a = (top.offsetTop + top.offsetHeight) * k, b = document.querySelector('.tabs').offsetTop * k
  roomS = clamp((b - a) / 86, 0.55, 1); return Math.max((a + b) / 2 + 8 * roomS, a + 18)
}
function shop() {
  $('play').textContent = save.run ? `続きから飛ぶ（${BIRDS[save.run.r.bird || 'crane'].name}）` : '夜へ飛ぶ'; $('fresh').hidden = !save.run; $('deep').textContent = '深度 ' + save.depth; $('deep').disabled = !save.deepest
  $('embers').textContent = save.ember; document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === tab)); $('birds').hidden = tab !== 'birds'; aviary(); $('parts').hidden = tab !== 'parts'; $('ups').hidden = tab !== 'ups'
  $('ups').innerHTML = Object.entries(UP).map(([id, u]) => { const l = up(id), cost = u[2][l]; return `<button data-up="${id}" ${cost === undefined || save.ember < cost ? 'disabled' : ''} class="${cost === undefined ? 'full' : ''}"><b>${u[0]}</b><span>${u[1]}<small>${u[3]}</small></span><i>${cost === undefined ? '極み' : cost}<small>${l} / ${u[2].length}</small></i></button>` }).join('')
  for (const el of document.querySelectorAll('.loadout')) {
    el.innerHTML = Object.entries(PARTS).map(([s, p]) => `<div class="slot"><b>${p.name}</b>${p.list.map(([id, n]) => { const own = save.own.includes(id); return `<button data-part="${id}" class="${own ? '' : 'lock'}" aria-pressed="${save.eq[s] === id}"><canvas></canvas><span>${own ? n : '未発見'}</span></button>` }).join('')}</div>`).join('') + `<p class="note" aria-live="polite">${shown ? (save.own.includes(shown) ? partOf(shown).text : 'まだ見つけていない部品です。道中の選択で手に入ります。') : `弾の群れをひと筆で囲むと、奪って撃ち返せます。棘のある群れは囲めません。部品 ${save.own.length} / 12`}</p>`
    el.querySelectorAll('button').forEach((b) => icon(partOf(b.dataset.part).icon, b.firstChild))
  }
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; return shop() }
  const v = e.target.closest('[data-bird]'); if (v) { peek = v.dataset.bird; if (save.birds.includes(peek)) { save.bird = peek; keep(); audio(); tone(740, 0.14, 0.05, 'triangle', 0, 988) } return shop() }
  const w = e.target.closest('[data-call]'); if (w) { const id = w.dataset.call; if (save.ember >= BIRDS[id].cost && !save.birds.includes(id)) { save.ember -= BIRDS[id].cost; save.birds.push(id); save.bird = id; keep(); audio(); [0, 4, 7, 12].forEach((s, i) => tone(523 * 2 ** (s / 12), 0.3, 0.06, 'triangle', ac ? ac.currentTime + i * 0.08 : 0, 0, true)) } return shop() }
  const u = e.target.closest('[data-up]'); if (u) { const id = u.dataset.up, cost = UP[id][2][up(id)]; if (save.ember >= cost) { save.ember -= cost; save.up[id] = up(id) + 1; keep(); audio(); tone(523, 0.3, 0.06, 'triangle', 0, 1046, true) } return shop() }
  const b = e.target.closest('[data-part]'); if (!b) return; const p = partOf(b.dataset.part); shown = p.id; if (save.own.includes(p.id)) { save.eq[p.slot] = p.id; keep(); audio(); tone(660, 0.1, 0.04) } shop() })
const rest = (on) => { if (mode === 'play' && on) { setMode('rest'); $('pb').innerHTML = bag() } else if (mode === 'rest' && !on) { mode = 'play'; document.body.dataset.mode = 'play'; audio() } }
$('stop').onclick = () => rest(true); $('cont').onclick = () => rest(false); $('quit').onclick = $('home').onclick = () => { mode = 'title'; document.body.dataset.mode = 'title'; theme = 'garden'; envTo = 'dusk'; foes = []; boss = null; nb = 0; items = []; arrows = []; shots = []; trail = []; run = {}; peek = null; me.buff = {}; buffs(); WORLD.reset(); bars(); shop() }
$('play').onclick = () => (save.run ? resume() : start()); $('again').onclick = $('fresh').onclick = start
$('deep').onclick = () => { save.depth = (save.depth + 1) % (save.deepest + 1); keep(); shop() }
$('toTitle').onclick = () => $('home').onclick()
for (const b of document.querySelectorAll('.snd')) b.onclick = () => { save.snd = save.snd ? 0 : 1; keep(); audio(); label() }
for (const b of document.querySelectorAll('.gfx')) b.onclick = () => { auto = false; GFX.quality = (GFX.quality + 2) % 3; fit(); label() }
const label = () => { document.querySelectorAll('.snd').forEach((b) => (b.textContent = '音 ' + (save.snd ? '入' : '切'))); document.querySelectorAll('.gfx').forEach((b) => (b.textContent = '画質 ' + ['軽', '中', '高'][GFX.quality])); $('ease').textContent = save.easy ? '弾 ゆるやか' : '弾 ふつう' }
$('ease').onclick = () => { save.easy = save.easy ? 0 : 1; keep(); label() }
document.addEventListener('visibilitychange', () => { if (document.hidden) { rest(true); ac?.suspend?.() } else if (mode !== 'rest') ac?.resume?.() })
// The ship moves by the finger's travel, so the finger never has to cover it.
const stage = $('stage'); let grip = null
stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button,.panel') || !e.isPrimary) return; grip = [e.clientX, e.clientY]; stage.setPointerCapture(e.pointerId) })
stage.addEventListener('pointermove', (e) => { if (!grip || !e.isPrimary) return; const k = 1.35 * mul('gain') * (W / stage.clientWidth), list = e.getCoalescedEvents?.() || []; for (const q of list.length ? list : [e]) { if (mode === 'play') walk(me.x + (q.clientX - grip[0]) * k, me.y + (q.clientY - grip[1]) * k); grip = [q.clientX, q.clientY] } })
for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, (e) => { if (e.isPrimary) grip = null })
const held = {}; addEventListener('keydown', (e) => { held[e.key] = 1; if (e.key === 'Escape' || e.key === 'p') rest(mode === 'play'); if (e.key.startsWith('Arrow')) e.preventDefault() }); addEventListener('keyup', (e) => delete held[e.key])
function fit() { const b = stage.getBoundingClientRect(); if (b.width < 40) return; H = GFX.resize(b.width, b.height, devicePixelRatio || 1); GFX.camera(); me.y = Math.min(me.y, H - 22) }
// Falls back to lighter graphics when frames come late for a while.
let prev = 0, late = 0, seen = 0, auto = true
function frame(now) {
  const raw = (now - prev) / 1000 || 0, dt = Math.min(0.034, raw); prev = now
  if (auto && raw < 0.3) { seen++; late += raw > 0.024 ? 1 : 0; if (seen === 90) { if (late > 40 && GFX.quality) { GFX.quality--; fit(); label() } seen = late = 0 } }
  const kx = (held.ArrowRight || held.d ? 1 : 0) - (held.ArrowLeft || held.a ? 1 : 0), ky = (held.ArrowDown || held.s ? 1 : 0) - (held.ArrowUp || held.w ? 1 : 0)
  if (mode === 'play') { if (kx || ky) walk(me.x + kx * 260 * dt, me.y + ky * 260 * dt); me.vx *= 0.9; slow = Math.max(0, slow - dt); if (hold > 0) hold -= dt; else step(dt * (slow > 0 ? 0.35 : 1)); bars() } else if (mode !== 'rest') WORLD.move(dt * 1.6)
  if (mode !== 'rest') effects(dt); music(); paint(dt); requestAnimationFrame(frame)
}
;(async () => {
  try { await GFX.init($('cv')) } catch (e) { $('load').textContent = 'この端末ではWebGL2が使えないため、表示できません。'; console.error(e); return }
  fit(); WORLD.init(); shop(); label(); const ro = new ResizeObserver(fit); ro.observe(stage)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {})
  document.body.dataset.mode = 'title'; if (window.TEST) { auto = false; return } requestAnimationFrame(frame)
})()
// 自動テスト用。公開ページでは何も出さない
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.proto = { fight, route, offer, gain, resume, over, visit, setMode, cards: () => cards, empower, carrier, TEMP, start, walk, me, step, paint, effects, fit, gift, bossIn, bars, shop, save: () => save, auto: (v) => (auto = v), run: () => run, st: () => ({ mode, time, H, foes, boss, nb, items, theme, packs: packs.map((p) => ({ ...p, x: p.x + p.vx * (time - p.t), y: p.y + p.vy * (time - p.t) })) }), b: { bx, by, vx, vy, kind, n: () => nb }, empty: () => { queue = []; run.row = 0; run.map[0][0].type = 'fight'; run.t = -999; setMode('play'); queue = [{ at: 999, f() {} }] }, look: (th, e) => { theme = th; envTo = e; env = structuredClone(ENV[e]) }, tick: () => { if (hold > 0) hold -= 1 / 60; else step(1 / 60); effects(1 / 60) } }
}
