const { SLOT, YOKAI, FUDA, TOOL, ACTIVE, PASSIVE, HERO, SHRINE, NIGHT, EVENTS, BOSS, name: nameOf, RANK, WORTH, KING, GOD, grade, nextAt, dan, HIGH, KEYS } = LORE
const PALE = [0.72, 0.7, 0.72], DUSK = [1.05, 1, 1.05], SKIN = ['', 'B', 'B', 'C', 'D'], RIM = [null, null, [1.4, 1, 0.3], [2, 0.35, 0.2], [1.15, 0.95, 0.5]]
const $ = (id) => document.getElementById(id), TAU = Math.PI * 2, rnd = (a = 1, b = 0) => b + Math.random() * (a - b), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hyp = Math.hypot
const GOLD = [1.15, 0.8, 0.25], EVIL = [0.62, 0.05, 0.17], CALM = [0.4, 1.4, 1.7]
let save = { tools: [], act: 'dash', pas: 'pack', hero: 'suzu', heroes: ['suzu'], own: [], virtue: 0, up: {}, deep: 0, deepest: 0, far: 0, nights: 0, friend: null, mate: 'chochin', snd: 1, best: 0, wins: 0, book: {}, long: 0, q: null }
try { save = { ...save, ...JSON.parse(localStorage.getItem('hyakki-1') || '{}') } } catch {}
if (!ACTIVE[save.act]) save.act = 'dash'; if (!PASSIVE[save.pas]) save.pas = 'pack'; if (!HERO[save.hero]) save.hero = 'suzu'; if (!YOKAI[save.mate]) save.mate = 'chochin'
if (save.wins && !save.deepest) save.deepest = 1
const keep = () => { try { localStorage.setItem('hyakki-1', JSON.stringify(save)) } catch {} }
let mode = 'load', time = 0, clock = 0, hurtFlash = 0, shake = 0, slowmo = 0, dawn = 0
const me = {}, stick = { x: 0, z: 0, on: false }, keys = new Set()
let webs = [], drops = [], zones = [], ghosts = [], foes = [], dazed = [], troop = [], shots = [], bolts = [], souls = [], items = [], fires = [], fxs = [], nums = [], later = [], trail = [], run = {}
const head = new Int32Array(4096), next = new Int32Array(2000)

// ---- sound
let ac, bus, noiseBuf
function audio() {
  if (!save.snd) return
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)(); bus = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = 0.8; bus.connect(g); g.connect(ac.destination)
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    if (ac.state !== 'running') ac.resume()
  } catch {}
}
const live = () => save.snd && ac && ac.state === 'running'
function tone(f, len, vol, type = 'triangle', to = 0, at = 0) {
  if (!live()) return
  const o = ac.createOscillator(), g = ac.createGain(), t = at || ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(bus); o.start(t); o.stop(t + len + 0.02)
}
function hiss(len, vol, f, at = 0, q = 1, type = 'bandpass') {
  if (!live()) return
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = at || ac.currentTime; s.buffer = noiseBuf; b.type = type; b.frequency.value = f; b.Q.value = q
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + len)
}
const heard = {}
const sfx = (k, gap, fn) => { if (!live() || (heard[k] || 0) > ac.currentTime) return; heard[k] = ac.currentTime + gap; fn() }
const SCALE = [0, 1, 5, 7, 8, 12, 13, 17, 19, 20], note = (i) => 146.8 * 2 ** (SCALE[((i % 10) + 10) % 10] / 12)
const drum = (t, v, f = 92) => { tone(f, 0.32, v, 'sine', f * 0.45, t); hiss(0.05, v * 0.4, 900, t) }
const pluck = (f, t, v) => { tone(f, 0.4, v, 'sawtooth', 0, t); tone(f * 2.01, 0.16, v * 0.5, 'square', 0, t) }
let beat = 0, nextBeat = 0
const RIFF = [[0, 3, 4, 3, 2, 0, 1, 0], [5, 4, 3, 4, 2, 3, 1, 0], [0, 0, 5, 6, 5, 4, 3, 2], [7, 6, 5, 3, 4, 2, 1, 0]]
function music() { // festival drums, a plucked line and a flute that joins as the night deepens
  if (!live()) return
  if (nextBeat < ac.currentTime - 0.3) nextBeat = ac.currentTime + 0.05
  while (nextBeat < ac.currentTime + 0.18) {
    const heat = mode === 'play' ? clamp(time / 300, 0, 1) : 0, len = 60 / (mode === 'play' ? 104 + heat * 28 : 84) / 2, s = beat % 16, bar = (beat / 16) | 0, q = mode === 'play' ? 1 : 0.55, big = foes.some((f) => f.boss)
    if (!dawn) { if ([0, 6, 8].includes(s) || (big && s % 2 === 0)) drum(nextBeat, 0.3 * q, big ? 70 : 88); if (heat > 0.15 && [3, 11, 14, 15].includes(s)) drum(nextBeat, 0.13 * q, 150) }
    if (heat > 0.05 && s % 4 === 2) hiss(0.06, 0.05 * q, 6200, nextBeat, 3)
    if (s % 2 === 0) { const r = RIFF[(bar + (big ? 2 : 0)) % 4]; if (!(bar % 8 > 5 && s % 4)) pluck(note(r[s / 2]) * (big ? 1 : 2), nextBeat, 0.028 * q) }
    if (bar % 4 >= 2 && s % 8 === 0) tone(note(RIFF[bar % 4][s / 2] + 5) * 2, len * 7, 0.03 * q, 'sine', 0, nextBeat)
    beat++; nextBeat += len
  }
}

// ---- helpers
const lvl = (k) => run.f?.[k] || 0
const up = (k) => save.up[k] || 0, who = (h) => run.hero === h
const power = () => (1 + 0.15 * lvl('might')) * (1 + 0.05 * up('pray')) * (1 + 0.08 * lvl('abyss')), area = () => 1 + 0.12 * lvl('wide'), pace = () => (1 + 0.12 * lvl('tempo')) * (run.rage > 0 ? 1.25 : 1) * (run.rush > 0 ? 3 : 1)
const cap = () => 10 + up('line') + (who('suzu') ? 2 : 0) + 3 * lvl('line') + Math.floor((me.lv || 1) / 4)
const fx = (mode, x, y, z, w, c, life, o = {}) => { if (fxs.length < 700) fxs.push({ mode, x, y, z, w, c, life, t: 0, h: w, grow: 0, a: 1, add: 1, rot: 0, p: 0, q: 0, vx: 0, vy: 0, vz: 0, ...o }) }
const puff = (x, y, z, n, c, v = 2.4, size = 0.2) => { for (let i = 0; i < n; i++) { const a = rnd(TAU), s = rnd(v, v * 0.3); fx(1, x, y, z, rnd(size, size * 0.5), c, rnd(0.55, 0.25), { vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rnd(2.4, 0.4) }) } }
const cell = (x, z) => ((Math.floor(z) & 63) << 6) | (Math.floor(x) & 63)
function rehash() { head.fill(-1); for (let i = 0; i < foes.length && i < 2000; i++) { const c = cell(foes[i].x, foes[i].z); next[i] = head[c]; head[c] = i } }
function each(x, z, r, fn) { // living foes within r, counting their size
  const R = r + 0.6
  for (let j = Math.floor(z - R); j <= z + R; j++) for (let i = Math.floor(x - R); i <= x + R; i++) for (let k = head[((j & 63) << 6) | (i & 63)]; k >= 0; k = next[k]) { const f = foes[k]; if (f && f.hp > 0 && hyp(f.x - x, f.z - z) < r + f.r && fn(f) === false) return }
  for (const f of run.bosses) if (f.hp > 0 && f.up && hyp(f.x - x, f.z - z) < r + f.r) if (fn(f) === false) return
}
function nearest(x, z, r, skip) { let b = null, d = 1e9; each(x, z, r, (f) => { const q = hyp(f.x - x, f.z - z) - f.r - (f.boss ? 0.5 : 0); if (q < d && !skip?.has(f)) { d = q; b = f } }); return b }
const say = (t, s = 2.2) => { $('say').innerHTML = t; $('say').classList.add('on'); run.say = s }
const has = (p) => run.pas === p, craft = (v) => (has('craft') ? v * 1.5 : v)
const wait = (s, fn, theirs) => later.push([s, fn, theirs]), frozen = () => run.stop > 0

// ---- damage
function hit(f, d, o = {}) {
  if (f.hp <= 0) return
  let crit = false
  d *= power() * (run.rage > 0 && o.by !== 'taiko' ? 2 : 1) * rnd(1.12, 0.9); if (Math.random() < 0.1 * lvl('luck')) { d *= 2.5; crit = true }
  if (f.ice > 0) d *= 1.3
  f.hp -= d; f.flash = 0.09; run.dealt = (run.dealt || 0) + d; if (o.by) run.by[o.by] = (run.by[o.by] || 0) + d
  if (nums.length < 26 && (crit || Math.random() < 0.35)) nums.push({ x: f.x + rnd(0.3, -0.3), y: f.boss ? 2.6 : 1.4, z: f.z, v: Math.max(1, Math.round(d)), t: 0, crit })
  if (!f.boss) {
    if (o.slow) { f.slow = Math.max(f.slow, o.slow * (1 + 0.35 * lvl('chill'))); f.slowK = o.slowK || 0.55 - 0.12 * lvl('chill') }
    if (o.stun) f.stun = Math.max(f.stun, o.stun * (f.big ? 0.4 : 1))
    if (o.ice) { f.ice = Math.max(f.ice || 0, o.ice * (f.big ? 0.4 : 1)); f.stun = Math.max(f.stun, f.ice) }
    if (o.kx) { const k = (f.big ? 0.25 : 1) * (f.k === 'nuri' ? 0.3 : 1); f.kx += o.kx * k; f.kz += o.kz * k }
  }
  if (o.fire && lvl('ember')) { f.burn = 3; f.burnD = Math.max(f.burnD || 0, (2 + d * 0.18) * lvl('ember')) }
  sfx('hit', 0.05, () => hiss(0.06, 0.07, 1700, 0, 1.2))
  if (f.hp <= 0) slay(f)
}
const blast = (x, z, r, d, o) => each(x, z, r, (f) => { const a = Math.atan2(f.z - z, f.x - x); hit(f, d, o?.push ? { ...o, kx: Math.cos(a) * o.push, kz: Math.sin(a) * o.push } : o) })
function slay(f) {
  run.kills++; const y = YOKAI[f.k]
  if (f.boss) return fall(f)
  puff(f.x, 0.8, f.z, 7, [0.5, 0.2, 0.7], 2.6, 0.45); fx(1, f.x, 0.8, f.z, 1.6, [0.7, 0.35, 0.9], 0.25)
  sfx('die', 0.06, () => { tone(340, 0.12, 0.05, 'square', 90) })
  const late = 1 + Math.floor(time / 150); if (souls.length < 190) souls.push({ x: f.x, z: f.z, v: (f.big ? 15 : y.xp) * late, t: 0, s: 0 }); else souls[(Math.random() * souls.length) | 0].v += y.xp * late
  run.since += 1
  const mine = troop.filter((a) => a.k === f.k && a.t === 0).length
  const p = f.big ? 1 : run.kills === 3 || run.kills === 14 ? 1 : (time - run.last > 3.5 ? 0.028 + 0.006 * (time - run.last) : 0.006) * (1 + 0.45 * lvl('bond')) * (1 + 0.08 * up('tie')) * (who('neko') ? 1.4 : 1) * (mine % 3 || troop.some((a) => a.k === f.k && a.t > 1) ? 1.5 : 1)
  if (Math.random() < p && (dazed.length < 6 || f.big)) { dazed.push({ k: f.k, big: !!f.big, x: f.x, z: f.z, t: 0, life: f.big ? 40 : 15 }); run.last = time; if (run.taught < 1) { run.taught = 1; say('目を回した妖怪に触れると、行列に加わる', 4.5) } }
  if (f.big) drop(f.x + 1, f.z + 0.3, true); else if (Math.random() < clamp((time - run.drop - (has('eye') ? 4 : 9)) * (has('eye') ? 0.012 : 0.006), 0, 0.15)) drop(f.x + 0.3, f.z)
}
// ---- the bearer's own skill
const hush = (r) => { bolts = bolts.filter((b) => { if (hyp(b.x - me.x, b.z - me.z) > r) return true; puff(b.x, 0.7, b.z, 4, [1.2, 1, 0.6], 2, 0.18); return false }) }
const coolM = () => ACTIVE[run.act][3] * (1 - 0.12 * lvl('skill')) * (who('tengu') ? 0.75 : 1)
function cast() {
  if (mode !== 'play' || run.cool > 0 || dawn) return
  audio(); run.cool = coolM(); run.casts++; const m = 1 + 0.25 * lvl('skill'), k = run.act
  if (k === 'dash') { let x = stick.x, z = stick.z; if (hyp(x, z) < 0.15) { x = me.dx; z = me.dz } const l = hyp(x, z) || 1; me.rx = x / l; me.rz = z / l; me.rush = 0.24; me.inv = Math.max(me.inv, 0.55); me.cut = new Set(); me.cutD = 24 * m * scale(); sfx('dash', 0.1, () => { hiss(0.25, 0.2, 2400, 0, 0.7); tone(500, 0.2, 0.05, 'triangle', 1300) }) }
  if (k === 'bell') { fx(3, me.x, 0.1, me.z, 1, [1.6, 1.3, 0.6], 0.6, { grow: 21, p: 0.09 }); wait(0.12, () => fx(3, me.x, 0.1, me.z, 1, [1.5, 0.9, 0.4], 0.6, { grow: 21, p: 0.06 })); blast(me.x, me.z, 5.6, 26 * m * scale(), { push: 17, stun: 1.3 * m, by: 'skill' }); hush(12); me.inv = Math.max(me.inv, 0.5); shake = Math.max(shake, 0.3); sfx('gong', 0.1, () => { [392, 588, 987, 1480].forEach((f, i) => tone(f, 1.4 - i * 0.2, 0.09 - i * 0.015, 'sine')); drum(ac.currentTime, 0.3, 80) }) }
  if (k === 'lamp') { zones.push({ x: me.x, z: me.z, t: 0, life: 8 + lvl('skill'), r: 3.7 * m ** 0.5, d: 11 * m, tick: 0 }); fx(8, me.x, 0, me.z, 2.4, [1.5, 0.9, 0.35], 0.6, { h: 8, a: 0.5 }); sfx('light', 0.1, () => [0, 7, 14].forEach((s, i) => tone(392 * 2 ** (s / 12), 0.5, 0.06, 'triangle', 0, ac.currentTime + i * 0.08))) }
  if (k === 'decoy') { run.decoy = { x: me.x, z: me.z, t: 6 + lvl('skill') * 0.7, d: 55 * m }; me.inv = Math.max(me.inv, 0.6); puff(me.x, 0.8, me.z, 18, [1, 0.95, 0.8], 3.4, 0.4); sfx('put', 0.1, () => { drum(ac.currentTime, 0.35, 64); tone(588, 0.6, 0.06, 'sine') }) }
  if (k === 'feast') {
    const near = foes.filter((f) => !f.big && f.hp > 0 && hyp(f.x - me.x, f.z - me.z) < 5.5).sort((a, b) => (troop.some((t) => t.k === b.k) - troop.some((t) => t.k === a.k)) || hyp(a.x - me.x, a.z - me.z) - hyp(b.x - me.x, b.z - me.z)).slice(0, 2 + (lvl('skill') > 1) + (lvl('skill') > 3))
    if (!near.length) { run.cool = 1; say('近くに妖怪がいない', 1.4); return }
    for (const f of near) { f.hp = 0; run.kills++; dazed.push({ k: f.k, x: f.x, z: f.z, t: 0, life: 18 }); fx(4, (f.x + me.x) / 2, 0.8, (f.z + me.z) / 2, hyp(f.x - me.x, f.z - me.z), CALM, 0.45, { h: 0.3, rot: -Math.atan2(f.z - me.z, f.x - me.x) }); puff(f.x, 1, f.z, 12, CALM, 3, 0.28) } foes = foes.filter((f) => f.hp > 0); rehash()
    sfx('charm', 0.1, () => [0, 5, 9, 14].forEach((s, i) => tone(523 * 2 ** (s / 12), 0.35, 0.06, 'sine', 0, ac.currentTime + i * 0.07)))
  }
  if (k === 'call') { run.rush = 4 + 0.6 * lvl('skill'); for (const a of troop) { a.cd = Math.min(a.cd, rnd(0.25)); if (a.t === 4) a.rite = Math.min(a.rite, rnd(1.5)); a.pulse = 0.3; fx(3, a.x, 0.08, a.z, 0.5, GOLD, 0.4, { grow: 6, p: 0.2 }) } sfx('horn', 0.1, () => { [0, 0.16, 0.32].forEach((t) => drum(ac.currentTime + t, 0.42, 95)); tone(294, 0.7, 0.09, 'sawtooth', 440) }) }
}
function own(dt) { // dash, lantern ground, lantern light
  run.cool -= dt; if (run.rush > 0) run.rush -= dt
  if (me.rush > 0) { me.rush -= dt; TOWN.move(me, me.rx * 15 * dt, 0, 0.2); TOWN.move(me, 0, me.rz * 15 * dt, 0.2); each(me.x, me.z, 0.95, (f) => { if (me.cut.has(f)) return; me.cut.add(f); hit(f, me.cutD, { by: 'skill', stun: 0.5 }); fx(5, f.x, 0.8, f.z, 1.9, [0.9, 1.6, 1.8], 0.2, { rot: -Math.atan2(me.rz, me.rx), p: 0.6, q: 1.9 }) }); if (ghosts.length < 12) ghosts.push({ x: me.x, z: me.z, t: 0 }) }
  if (who('yuki')) each(me.x, me.z, 2.5, (f) => { if (!f.boss) { f.slow = Math.max(f.slow, 0.15); f.slowK = 0.6 } })
  if (run.decoy && (run.decoy.t -= dt) <= 0) { const o = run.decoy; run.decoy = null; fx(3, o.x, 0.08, o.z, 1.2, [1.6, 1, 0.5], 0.5, { grow: 17, p: 0.14 }); puff(o.x, 0.8, o.z, 26, [1.4, 1, 0.6], 6, 0.35); blast(o.x, o.z, 3.8, o.d * scale(), { push: 10, stun: 0.8, by: 'skill' }); shake = Math.max(shake, 0.35); sfx('burst', 0.1, () => { tone(90, 0.4, 0.3, 'sine', 36); hiss(0.4, 0.25, 500) }) }
  for (const w of webs) { w.t += dt; w.tick -= dt; const go = w.tick <= 0; if (go) w.tick = 0.4; each(w.x, w.z, w.r, (f) => { if (!f.boss) { f.slow = Math.max(f.slow, 0.2); f.slowK = f.big ? 0.6 : 0.28 } if (go) hit(f, w.d, { by: w.by, slow: 0.4, slowK: f.big ? 0.6 : 0.28 }) }) } webs = webs.filter((w) => w.t < w.life)
  for (const o of drops) o.t += dt; drops = drops.filter((o) => o.t < 0.4)
  for (const g of ghosts) g.t += dt; ghosts = ghosts.filter((g) => g.t < 0.35)
  for (const o of zones) { o.t += dt; o.tick -= dt; if (hyp(o.x - me.x, o.z - me.z) < o.r) me.hp = Math.min(me.max, me.hp + 4 * dt); if (o.tick <= 0) { o.tick = 0.4; each(o.x, o.z, o.r, (f) => hit(f, o.d * scale() * 0.55, { by: 'skill', slow: 0.7, fire: 1 })) } } zones = zones.filter((o) => o.t < o.life)
  if (lvl('lamp') && (run.glow -= dt) <= 0) { run.glow = 0.45; each(me.x, me.z, (1.5 + 0.2 * lvl('lamp')) * area(), (f) => hit(f, 2.6 * lvl('lamp') * (1 + time / 200), { by: 'lamp', fire: 1 })) }
}
// ---- things lying about
function drop(x, z, good) {
  if (items.length > 6) return; const p = me.hp / me.max, w = Object.entries(TOOL).map(([k, v]) => [k, k === 'dango' ? (good ? 0 : v[2] * (p < 0.5 ? 2 : p > 0.9 ? 0.4 : 1)) : k === 'peach' ? v[2] * (p < 0.35 ? 4 : p > 0.7 ? 0.3 : 1) : k === 'ofuda' && run.ward > 2 ? 0.3 : v[2]])
  let r = rnd(w.reduce((s, a) => s + a[1], 0)), i = 0; while (i < w.length - 1 && (r -= w[i][1]) > 0) i++
  items.push({ k: w[i][0], x, z, t: 0 }); run.drop = time
}
function pick(k) {
  const T = TOOL[k]; run.used[k] = (run.used[k] || 0) + 1; if (!save.tools.includes(k)) { save.tools.push(k); keep() }
  fx(3, me.x, 0.08, me.z, 0.6, T[3], 0.55, { grow: 9, p: 0.16 }); puff(me.x, 1, me.z, 12, T[3], 3, 0.25)
  if (k !== 'dango') say(`<b>${T[0]}</b><small>${T[1]}</small>`, 2.4)
  if (k === 'dango') { me.hp = Math.min(me.max, me.hp + craft(30)); sfx('eat', 0.1, () => tone(520, 0.2, 0.08, 'triangle', 1040)) }
  if (k === 'peach') { me.hp = me.max; sfx('eat', 0.1, () => [0, 4, 7, 12].forEach((s, i) => tone(523 * 2 ** (s / 12), 0.3, 0.07, 'triangle', 0, ac.currentTime + i * 0.07))) }
  if (k === 'glass') { run.stop = run.stopM = craft(5); fx(3, me.x, 0.1, me.z, 1, T[3], 0.9, { grow: 34, p: 0.06 }); sfx('stop', 0.1, () => { tone(1200, 0.7, 0.09, 'sine', 90); for (let i = 0; i < 5; i++) tone(1900, 0.03, 0.04, 'square', 0, ac.currentTime + 0.9 + i) }) }
  if (k === 'club') { run.rage = run.rageM = craft(10); shake = Math.max(shake, 0.3); sfx('rage', 0.1, () => { drum(ac.currentTime, 0.45, 70); tone(110, 0.6, 0.1, 'sawtooth', 220) }) }
  if (k === 'ofuda') { run.ward = Math.min(6, run.ward + Math.round(craft(3))); sfx('ward', 0.1, () => [0, 7, 12].forEach((s, i) => tone(660 * 2 ** (s / 12), 0.5, 0.05, 'sine', 0, ac.currentTime + i * 0.06))) }
  if (k === 'fue') { for (const s of souls) s.s = Math.max(s.s, 0.1 + rnd(3)); sfx('fue', 0.1, () => [0, 5, 7].forEach((s, i) => tone(1174 * 2 ** (s / 12), 0.35, 0.05, 'sine', 0, ac.currentTime + i * 0.13))) }
  if (k === 'taiko') {
    const near = [...foes, ...run.bosses.filter((b) => b.up)].filter((f) => f.hp > 0 && hyp(f.x - me.x, f.z - me.z) < 11).sort((a, b) => hyp(a.x - me.x, a.z - me.z) - hyp(b.x - me.x, b.z - me.z)).slice(0, 60); sfx('taiko', 0.1, () => { drum(ac.currentTime, 0.6, 55); hiss(1.1, 0.3, 900) }); shake = 0.55
    near.forEach((f, i) => wait(0.05 + i * 0.012, () => { if (f.hp <= 0) return; if (i < 34) { fx(8, f.x, 4, f.z, 0.7, [1.6, 1.5, 0.7], 0.28, { h: 14 }); fx(1, f.x, 0.6, f.z, 2, [1.4, 1.2, 0.4], 0.25) } hit(f, f.boss ? f.max * craft(0.03) : craft(42) * scale(), { by: 'taiko', stun: 1.2 }) }))
  }
}
function scatter(dt) { // now and then something turns up in the streets, out of sight
  run.lay -= dt; if (run.lay > 0 || dawn) return; run.lay = rnd(27, 19) * (has('eye') ? 0.5 : 1); if (items.filter((i) => i.far).length > 2) return
  for (let n = 0; n < 30; n++) { const a = rnd(TAU), x = me.x + Math.cos(a) * rnd(13, 8), z = me.z + Math.sin(a) * rnd(17, 11); if (TOWN.free(x, z, 0.5) && TOWN.far(x, z) < 34) { drop(x, z, true); if (items.at(-1)) items.at(-1).far = 1; return } }
}
function wound(d, x, z) {
  if (me.inv > 0 || mode !== 'play' || dawn) return
  if (run.ward > 0) { run.ward--; me.inv = 0.9; me.flash = 0; fx(3, me.x, 0.1, me.z, 1.4, [1.6, 0.7, 0.35], 0.5, { grow: 13, p: 0.16 }); puff(me.x, 1, me.z, 16, [1.5, 1.2, 0.7], 5, 0.22); blast(me.x, me.z, 2.8, 12 * scale(), { push: 11, stun: 0.6, by: 'ofuda' }); shake = Math.max(shake, 0.18); sfx('guard', 0.1, () => { tone(1320, 0.35, 0.09, 'triangle', 660); hiss(0.1, 0.12, 3200) }); return }
  if (Math.random() < 0.09 * lvl('dodge')) { me.inv = 0.6; fx(5, me.x, 0.8, me.z, 2.2, [0.8, 1.4, 1.6], 0.25, { p: 0.6, q: 2, grow: 3 }); sfx('miss', 0.1, () => hiss(0.12, 0.08, 5200)); return }
  d *= 1 - 0.12 * lvl('ward'); me.hp -= d; me.inv = 0.7; me.flash = 0.2; hurtFlash = 1; shake = Math.max(shake, 0.25); run.hits++
  puff(me.x, 1, me.z, 6, [1.4, 0.2, 0.2], 3, 0.25); sfx('ow', 0.1, () => { tone(180, 0.22, 0.16, 'square', 70); hiss(0.12, 0.14, 500) })
  if (navigator.vibrate) try { navigator.vibrate(25) } catch {}
  if (me.hp <= 0 && has('guts') && !run.stood) { run.stood = 1; me.hp = me.max / 2; me.inv = 2.6; slowmo = 0.9; fx(8, me.x, 0, me.z, 3, [1.5, 1, 0.5], 1.2, { h: 10, a: 0.6 }); fx(3, me.x, 0.08, me.z, 1, [1.6, 0.9, 0.4], 0.7, { grow: 18, p: 0.12 }); blast(me.x, me.z, 5.5, 30 * scale(), { push: 16, stun: 1.5, by: 'bell' }); hush(9); say('<b>不屈</b><small>灯はまだ消えない</small>', 3); sfx('rise', 0.1, () => { drum(ac.currentTime, 0.6, 58); [0, 7, 12].forEach((s, i) => tone(330 * 2 ** (s / 12), 0.7, 0.08, 'triangle', 0, ac.currentTime + i * 0.1)) }) }
  if (me.hp <= 0) { me.hp = 0; over(false) }
}

// ---- the parade
const book = (k, t) => { if ((save.book[k] ?? -1) < t) { save.book[k] = t; run.fresh.push(nameOf(k, t)); keep() } }
function join(k, t = 0, x = me.x, z = me.z, quiet) {
  const lord = troop.find((a) => a.k === k && a.t > 1); if (lord && t < 2) return feed(lord, t, x, z, quiet)
  const same = troop.filter((a) => a.k === k && a.t === t)
  if (troop.length >= cap() && same.length < 2) { me.hp = Math.min(me.max, me.hp + 8); gain(6 + time / 20); if (!quiet) say('行列は満員。かわりに力を分けてもらった'); return false }
  troop.push({ k, t, x, z, cd: rnd(0.8, 0.2), age: 0, hop: 0, a: rnd(TAU), px: x, pz: z, face: 0, fed: 0, rite: 5 }); book(k, t); save.long = Math.max(save.long, troop.length); run.long = Math.max(run.long, troop.length)
  if (!quiet) { fx(3, x, 0.08, z, 0.6, CALM, 0.5, { grow: 6, p: 0.18 }); puff(x, 0.8, z, 12, CALM, 3, 0.25); sfx('join', 0.1, () => [0, 4, 7].forEach((s, i) => tone(note(3) * 2 * 2 ** (s / 12), 0.22, 0.07, 'triangle', 0, ac.currentTime + i * 0.07))); const n = same.length + 1; say(`<b>${nameOf(k, t)}</b>が行列に加わった${t < 2 && n < 3 ? `<small>${VAN(k) && !run.vanSaid ? '先頭に立ち、行く手を切り開く' : `あと${3 - n}体で${nameOf(k, t + 1)}`}</small>` : ''}`); if (VAN(k)) run.vanSaid = 1 }
  if (same.length >= 2 && t < 2) fuse([same[0], same[1], troop.at(-1)])
  tray(); return true
}
function fuse(three) {
  const { k, t } = three[0], x = three.reduce((s, a) => s + a.x, 0) / 3, z = three.reduce((s, a) => s + a.z, 0) / 3
  troop = troop.filter((a) => !three.includes(a)); for (const a of three) fx(4, (a.x + x) / 2, 0.8, (a.z + z) / 2, hyp(a.x - x, a.z - z), GOLD, 0.4, { h: 0.3, rot: -Math.atan2(z - a.z, x - a.x) })
  fx(8, x, 2, z, 2.4, [1.4, 1, 0.4], 1.1, { h: 9 }); fx(3, x, 0.08, z, 1, GOLD, 0.7, { grow: 12, p: 0.12 }); puff(x, 1, z, 30, GOLD, 6, 0.32); shake = 0.35; slowmo = 0.7; run.fused++
  sfx('fuse', 0.1, () => { drum(ac.currentTime, 0.5, 70); [0, 5, 7, 12, 17].forEach((s, i) => tone(293.7 * 2 ** (s / 12), 0.5, 0.075, 'triangle', 0, ac.currentTime + i * 0.075)) })
  if (mode === 'play') blast(x, z, 4.5, 30 * (t + 1) * (1 + time / 120), { push: 9, stun: 0.8 })
  join(k, t + 1, x, z, true); const a = troop.at(-1); if (a) a.age = -0.5
  say(`三体そろって<b>${nameOf(k, t + 1)}</b>に<small>${t ? 'これからは同じ妖怪に触れるたび、合体して育つ' : YOKAI[k].act[1]}</small>`, 3.4)
  if (t + 1 === 2 && a) for (const o of troop.filter((o) => o.k === k && o !== a)) { troop.splice(troop.indexOf(o), 1); feed(a, o.t, o.x, o.z, true) }
  tray()
}
function feed(a, t, x, z, quiet) { // a great yokai takes in one of its own kind
  const was = a.t, d0 = dan(a.fed); a.fed += WORTH[t]; a.t = grade(a.fed); run.fused++; a.pulse = 0.35; run.top = Math.max(run.top, a.t)
  fx(4, (a.x + x) / 2, 0.8, (a.z + z) / 2, hyp(a.x - x, a.z - z), CALM, 0.35, { h: 0.28, rot: -Math.atan2(z - a.z, x - a.x) }); puff(a.x, 1, a.z, 9, GOLD, 3.4, 0.24)
  sfx('feed', 0.08, () => [0, 7, 12].forEach((s, i) => tone(330 * 2 ** ((s + Math.min(12, a.fed / 2)) / 12), 0.2, 0.06, 'triangle', 0, ac.currentTime + i * 0.05)))
  if (a.t > was) rise(a); else if (dan(a.fed) > d0) { fx(3, a.x, 0.08, a.z, 1, GOLD, 0.6, { grow: 10, p: 0.12 }); if (!quiet) say(`<b>${nameOf(a.k, a.t)}</b>が${kan(dan(a.fed))}段に<small>攻撃がさらに強くなった</small>`) }
  else if (!quiet) say(`<b>${nameOf(a.k, a.t)}</b>が育った<small>あと${nextAt(a.fed) - a.fed}体ぶんで${a.t < 4 ? RANK[a.t + 1] : kan(dan(a.fed) + 1) + '段'}</small>`)
  tray(); return true
}
function rise(a) {
  const god = a.t === 4, c = god ? [1.5, 1.4, 1.1] : [1.6, 0.4, 0.2]; book(a.k, a.t); a.rite = 1.6; slowmo = god ? 1.5 : 1; shake = god ? 0.7 : 0.45
  fx(8, a.x, 3, a.z, god ? 5 : 3.4, c, 1.6, { h: 14, a: 0.4 }); for (let i = 0; i < 3; i++) wait(i * 0.12, () => fx(3, a.x, 0.08, a.z, 1, c, 0.8, { grow: 14 + i * 5, p: 0.1 })); puff(a.x, 1.2, a.z, god ? 60 : 40, c, 8, 0.36)
  if (mode === 'play') blast(a.x, a.z, god ? 9 : 6, might(a) * 6, { push: 12, stun: 1.4, by: a.k })
  sfx('rise', 0.1, () => { drum(ac.currentTime, 0.55, 58); drum(ac.currentTime + 0.22, 0.5, 58); (god ? [0, 7, 12, 16, 19, 24, 28] : [0, 3, 7, 12, 15]).forEach((s, i) => tone(220 * 2 ** (s / 12), 0.9, 0.08, 'triangle', 0, ac.currentTime + i * 0.09)) })
  say(god ? `<b>${nameOf(a.k, 4)}</b>が降り立った<small>奥義「${HIGH[a.k][1]}」：${HIGH[a.k][2]}</small>` : `<b>${nameOf(a.k, 3)}</b>となった<small>${HIGH[a.k][0]}</small>`, 4.2)
}
const VAN = (k) => !!YOKAI[k].front
function march(dt) { // everyone follows the path the lantern took
  const L = trail.at(-1); if (!L || hyp(L[0] - me.x, L[1] - me.z) > 0.14) { trail.push([me.x, me.z]); if (trail.length > 420) trail.splice(0, 120) }
  if (hyp(me.vx, me.vz) > 0.4) { const g = Math.atan2(me.vz, me.vx) - me.hd, u = Math.atan2(Math.sin(g), Math.cos(g)); me.hd += clamp(u, -7 * dt, 7 * dt) }
  for (const deep of [0, 1]) { // the vanguard fans out ahead of the lantern
    const list = troop.filter((a) => VAN(a.k) && !a.t === !deep), n = list.length, gap = n > 1 ? Math.min(deep ? 0.95 : 0.8, 2 / (n - 1)) : 0
    list.forEach((a, i) => { const g = me.hd + (i - (n - 1) / 2) * gap, R = deep ? 2.05 + a.t * 0.12 : troop.some((b) => b.t && VAN(b.k)) ? 1.15 : 1.5; let r = 0.4; while (r < R && !TOWN.solid(me.x + Math.cos(g) * (r + 0.35), me.z + Math.sin(g) * (r + 0.35))) r += 0.2; a.gx = me.x + Math.cos(g) * r + me.vx * 0.1; a.gz = me.z + Math.sin(g) * r + me.vz * 0.1 })
  }
  const big = troop.filter((a) => a.t && a.k !== 'onibi' && !VAN(a.k)).sort((a, b) => b.t - a.t), small = troop.filter((a) => !a.t && a.k !== 'onibi' && !VAN(a.k)), rings = troop.filter((a) => a.k === 'onibi')
  let d = 0.55
  const row = (list, per, gap, side) => {
    for (let i = 0; i < list.length; i += per) {
      const r = list.slice(i, i + per); d += gap * [1, 1, 1.2, 1.4, 1.6][list[i].t]; const j = Math.max(0, trail.length - 1 - Math.round(d / 0.15)), p = trail[j] || [me.x, me.z], q = trail[Math.min(trail.length - 1, j + 4)] || p, l = hyp(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l
      r.forEach((a, m) => { const o = (m - (r.length - 1) / 2) * side; let x = p[0] + nx * o, z = p[1] + nz * o; if (TOWN.solid(x, z)) { x = p[0]; z = p[1] } a.gx = x; a.gz = z })
    }
  }
  row(big, big.length > 5 ? 2 : 1, 1.25, 1.7); row(small, small.length > 14 ? 3 : small.length > 5 ? 2 : 1, 0.78, 0.85)
  for (const a of troop) {
    a.age += dt
    if (a.k === 'onibi') { const i = rings.indexOf(a), R = (a.t ? 3.1 : 2.05) * area(); a.a += dt * (a.t ? 2 : 2.6); const n = rings.filter((b) => !b.t === !a.t), m = n.indexOf(a), g = (n[0]?.a ?? a.a) + (m / n.length) * TAU; a.gx = me.x + Math.cos(g) * R; a.gz = me.z + Math.sin(g) * R; if (i === 0) n[0].a = a.a }
    const k = 1 - Math.exp(-dt * (a.k === 'onibi' ? 9 : 8)), ox = a.x, oz = a.z
    if (a.dash > 0) { a.dash -= dt; a.x += a.vx * dt; a.z += a.vz * dt } else { a.x += (a.gx - a.x) * k; a.z += (a.gz - a.z) * k }
    const s = hyp(a.x - ox, a.z - oz) / dt; a.walk = (a.walk || 0) + dt * (0.6 + Math.min(4, s) * 0.55); if (Math.abs(a.x - ox) > 0.012) a.face = a.x > ox ? 1 : 0
  }
}
const DMG = [1, 3.4], might = (a) => (a.t < 2 ? DMG[a.t] : 11 + 1.35 * a.fed), girth = (a) => [1, 1, 1, 1.12, 1.25][a.t]
function shoot(a, kind, ang, v, d, o = {}) { if (shots.length < 640) shots.push({ kind, x: a.x, z: a.z, y: 0.75, vx: Math.cos(ang) * v, vz: Math.sin(ang) * v, life: 1.3, d, r: 0.28 * area(), pierce: 0, seen: null, by: a.k, t: 0, s: 1, ...o }) }
const ACT = {
  chochin(a, f, q) { const g = Math.atan2(f.z - a.z, f.x - a.x), n = [1, 5, 5, 9, 9][a.t]; for (let i = 0; i < n; i++) shoot(a, 'fire', g + (i - (n - 1) / 2) * 0.2, 8.5, 8 * q * (a.t ? 0.62 : 1), { boom: a.t ? 0.9 * girth(a) * area() : 0, s: a.t ? 1.7 * girth(a) : 1.15, fire: 1 }); return 1.35 },
  fox(a, f, q) { const n = [1, 9, 9, 14, 14][a.t]; for (let i = 0; i < n; i++) shoot(a, 'bfire', a.t ? (i / n) * TAU : -Math.PI / 2 + rnd(0.8, -0.8), 5, 11 * q * (a.t ? 0.42 : 1), { home: f, life: 2.4, s: a.t ? 1.5 : 1.15, fire: 1 }); return 1.7 },
  kappa(a, f, q) { const g = Math.atan2(f.z - a.z, f.x - a.x); if (!a.t) shoot(a, 'water', g, 8, 10 * q, { pierce: 4, push: 2.4, slow: 0.6 }); else for (let h = 0; h < (a.t > 2 ? 2 : 1); h++) for (let i = -4; i < 5; i++) { const o = i * 0.42 * area(); shoot({ x: a.x - Math.sin(g) * o, z: a.z + Math.cos(g) * o, k: a.k }, 'water', g + h * Math.PI, 7, 11 * q * 0.6, { pierce: 30, push: 4.5, slow: 1, s: 1.8, life: 1.25 }) } return 1.9 },
  karakasa(a, f, q) { const r = (a.t ? 2.3 : 1.15) * girth(a) * area(), x = f.x, z = f.z; a.hop = 0.55; a.hx = x; a.hz = z; wait(0.3, () => { fx(3, x, 0.08, z, r * 1.1, [1.3, 0.7, 0.5], 0.35, { grow: r * 2.6, p: 0.25 }); puff(x, 0.2, z, a.t ? 14 : 5, [0.9, 0.7, 0.5], r * 2.6, 0.25); blast(x, z, r, 13 * q, { by: a.k, push: a.t ? 6 : 2.5, stun: a.t ? 0.4 : 0 }); sfx('stomp', 0.08, () => tone(a.t ? 80 : 130, 0.16, 0.12, 'sine', 45)); if (a.t) shake = Math.max(shake, 0.14) }); if (a.t > 2) wait(0.62, () => { fx(3, x, 0.08, z, r, [1.5, 0.5, 0.3], 0.4, { grow: r * 5, p: 0.14 }); blast(x, z, r * 1.5, 7 * q, { by: a.k, stun: 0.3 }) }); return a.t ? 2 : 1.75 },
  hitotsu(a, f, q) { const used = new Set(); for (let i = 0; i < [1, 3, 3, 5, 5][a.t]; i++) { const g = i ? nearest(a.x, a.z, 7, used) || f : f; used.add(g); beam(a, Math.atan2(g.z - a.z, g.x - a.x), (a.t ? 8.5 : 7) * area(), 11 * q * (a.t ? 0.62 : 1), a.t ? 0.5 : 0.28) } return 2 },
  itachi(a, f, q) {
    if (a.t) { const g = Math.atan2(f.z - a.z, f.x - a.x); for (const o of a.t > 2 ? [-0.45, 0.45] : [0]) shoot(a, 'whirl', g + o, 2.4, 6.5 * q * 0.62, { life: 2.6, whirl: 1.35 * girth(a) * area(), tick: 0 }); return 2.4 }
    const x = f.x, z = f.z, g = Math.atan2(z - a.z, x - a.x), l = hyp(x - a.x, z - a.z); a.dash = 0.16; a.vx = (Math.cos(g) * (l + 0.6)) / 0.16; a.vz = (Math.sin(g) * (l + 0.6)) / 0.16
    wait(0.09, () => { fx(5, x, 0.7, z, 2.3 * area(), [0.8, 1.6, 1.6], 0.22, { rot: -g, p: 0.62, q: 1.9, grow: 2 }); blast(x, z, 1.05 * area(), 14 * q, { by: a.k }); sfx('slash', 0.07, () => hiss(0.1, 0.1, 4200, 0, 0.8)) }); return 1.5
  },
  tanuki(a, f, q) { const r = (a.t ? 3.9 : 2.2) * girth(a) * area(); a.beat = 0.3; fx(3, a.x, 0.1, a.z, 0.8, [1.4, 1.1, 0.6], 0.4, { grow: r * 4.4, p: 0.14 }); blast(a.x, a.z, r, 15 * q * (a.t ? 0.75 : 1), { by: a.k, stun: a.t ? 1 : 0.5, push: 2 }); me.hp = Math.min(me.max, me.hp + [0.7, 2.5, 2.5, 3.5, 4.5][a.t]); sfx('drum', 0.1, () => drum(ac.currentTime, a.t ? 0.32 : 0.18, a.t ? 60 : 110)); return a.t ? 2.8 : 2.9 },
}
// a god's rite, every eight seconds or so
const RITE = {
  chochin(a, q) { for (let h = 0; h < 2; h++) wait(h * 0.3, () => { for (let i = 0; i < 18; i++) shoot(a, 'fire', ((i + h / 2) / 18) * TAU, 7.5, 9 * q * 0.7, { boom: 1.2 * area(), s: 2.2, fire: 1, life: 1.5 }) }); boomFx(a, [1.6, 0.7, 0.2]) },
  karakasa(a, q) { const seen = new Set(); for (let i = 0; i < 9; i++) wait(i * 0.13, () => { const f = nearest(me.x + rnd(5, -5), me.z + rnd(6, -6), 6, seen); if (!f) return; seen.add(f); const x = f.x, z = f.z, r = 1.9 * area(); fx(8, x, 2, z, 1.4, [1.5, 0.9, 0.6], 0.35, { h: 9 }); fx(3, x, 0.08, z, r, [1.6, 0.9, 0.6], 0.4, { grow: r * 4, p: 0.2 }); blast(x, z, r, 16 * q, { by: a.k, push: 5, stun: 0.6 }); shake = Math.max(shake, 0.16); sfx('stomp', 0.08, () => tone(75, 0.2, 0.14, 'sine', 40)) }) },
  hitotsu(a, q) { for (let i = 0; i < 16; i++) wait(i * 0.055, () => beam(a, a.a + (i / 16) * TAU, 10 * area(), 13 * q, 0.7)) },
  onibi(a, q) { const seen = new Set(); for (let i = 0; i < 10; i++) wait(i * 0.09, () => { const f = nearest(me.x + rnd(5, -5), me.z + rnd(6, -6), 6, seen); if (!f) return; seen.add(f); const x = f.x, z = f.z; fx(8, x, 2, z, 2, [1.6, 0.5, 0.25], 0.6, { h: 7 }); fx(6, x, 0.06, z, 3, [1.4, 0.4, 0.1], 0.8); blast(x, z, 1.5 * area(), 13 * q, { by: a.k, fire: 1 }); sfx('blaze', 0.09, () => hiss(0.3, 0.12, 600)) }) },
  fox(a, q) { for (let h = 0; h < 3; h++) wait(h * 0.2, () => { for (let i = 0; i < 10; i++) shoot(a, 'bfire', (i / 10) * TAU + h, 6, 11 * q * 0.5, { home: nearest(a.x + rnd(4, -4), a.z + rnd(4, -4), 7), life: 2.6, s: 1.9, fire: 1 }) }); boomFx(a, [0.6, 0.8, 1.7]) },
  kappa(a, q) { for (let h = 0; h < 2; h++) wait(h * 0.35, () => { for (let i = 0; i < 26; i++) shoot(a, 'water', ((i + h / 2) / 26) * TAU, 7, 11 * q * 0.7, { pierce: 40, push: 6, slow: 1.5, s: 2.1, life: 1.4 }) }); boomFx(a, [0.3, 1, 1.6]) },
  itachi(a, q) { for (let i = 0; i < 4; i++) shoot(a, 'whirl', (i / 4) * TAU + 0.6, 2.7, 6.5 * q * 0.7, { life: 3.4, whirl: 2 * area(), tick: 0 }); boomFx(a, [0.7, 1.6, 1.5]) },
  tanuki(a, q) { a.beat = 0.3; for (let i = 0; i < 3; i++) wait(i * 0.22, () => { fx(3, a.x, 0.1, a.z, 1, [1.6, 1.3, 0.7], 0.7, { grow: 26, p: 0.08 }); blast(a.x, a.z, 9, 9 * q, { by: a.k, stun: 1.8 }); shake = Math.max(shake, 0.25); sfx('drum', 0.1, () => drum(ac.currentTime, 0.45, 52)) }); me.hp = Math.min(me.max, me.hp + 14) },
}
const boomFx = (a, c) => { fx(3, a.x, 0.08, a.z, 1, c, 0.5, { grow: 14, p: 0.14 }); shake = Math.max(shake, 0.18); sfx('rite', 0.2, () => { drum(ac.currentTime, 0.3, 70); tone(440, 0.5, 0.05, 'triangle', 880) }) }
Object.assign(ACT, {
  azuki(a, f, q) { const g = Math.atan2(f.z - a.z, f.x - a.x), n = [1, 2, 2, 3, 3][a.t]; for (let i = 0; i < n; i++) shoot(a, 'bean', g + (i - (n - 1) / 2) * 0.17 + rnd(0.1, -0.1), 12.5, 1.75 * q * [1, 1.25, 1.2, 1, 0.8][a.t], { life: 0.6, s: a.t ? 1.25 : 1, pierce: a.t > 2 ? 1 : 0 }); sfx('bean', 0.09, () => hiss(0.03, 0.05, 3600, 0, 3)); return 0.17 },
  kotsu(a, f, q) { const g = Math.atan2(f.z - a.z, f.x - a.x), n = [1, 3, 3, 4, 4][a.t]; for (let i = 0; i < n; i++) shoot(a, 'bone', g + (i - (n - 1) / 2) * 0.35, 9, 6.6 * q * (a.t ? 0.52 : 1), { bounce: [3, 6, 6, 9, 9][a.t], life: 1.5, s: a.t ? 1.35 : 1.05, push: 1.5 }); return 1.7 },
  rokuro(a, f, q) { const g = Math.atan2(f.z - a.z, f.x - a.x), r = [2.5, 3.6, 3.6, 4, 4.4][a.t] * area(); whip(a, g, r, a.t ? 2.4 : 1.05, 12.5 * q * (a.t ? 0.72 : 1)); if (a.t > 2) wait(0.26, () => whip(a, g + Math.PI, r, 2.4, 9 * q * 0.72)); return 1.7 },
  tsurube(a, f, q) { const n = a.t > 2 ? 3 : 1, r = (a.t ? 2.15 : 1.25) * girth(a) * area(); for (let i = 0; i < n; i++) wait(i * 0.22, () => { const p = thick(a, 6.4, r); if (p) plunge(p.x, p.z, r, 17 * q * (a.t ? (n > 1 ? 0.42 : 0.72) : 1), a) }); return 2.2 },
  raiju(a, f, q) { strikes(a, [2, 5, 5, 8, 8][a.t], 7 * (0.6 + 0.4 * area()), 9.5 * q * (a.t ? 0.9 : 1)); return 1.5 },
  yukion(a, f, q) { frost(f.x, f.z, (a.t ? 2.1 : 1.15) * girth(a) * area(), 11 * q * (a.t ? 0.95 : 1), [0.8, 1.3, 1.3, 1.7, 2][a.t], a); return 2 },
  kumo(a, f, q) { for (let i = 0; i < (a.t > 2 ? 2 : 1); i++) { const p = i ? nearest(f.x + rnd(3, -3), f.z + rnd(3, -3), 5) || f : f; web(p.x, p.z, (a.t ? 2 : 1.2) * girth(a) * area(), 4 * q * (a.t ? 0.62 : 1), [2.6, 3.2, 3.2, 3.6, 4][a.t], a) } return 2.6 },
  nuri(a, f, q) { const g = thrust(a, f); for (let h = 0; h < (a.t > 2 ? 2 : 1); h++) wall(a, g + h * Math.PI, [3, 5, 5, 6, 7][a.t], 10.5 * q, a.t ? 15 : 12); return 2.3 },
})
function thrust(a, f) { const u = Math.atan2(f.z - me.z, f.x - me.x) - me.hd, v = Math.atan2(Math.sin(u), Math.cos(u)); return Math.abs(v) < 1.4 ? me.hd + clamp(v, -0.5, 0.5) : Math.atan2(f.z - a.z, f.x - a.x) } // along the way we are going, unless the trouble is behind
Object.assign(ACT, {
  koma(a, f, q) { const go = (h) => charge(a, h, [2.9, 4.2, 4.2, 4.6, 5][a.t] * (0.7 + 0.3 * area()), (a.t ? 1.05 : 0.62) * girth(a) * area(), 13 * q * [1, 1.15, 1.15, 0.9, 0.85][a.t], a.t ? 11 : 7); go(thrust(a, f)); if (a.t > 2) wait(0.36, () => { const n = ahead(a.x, a.z, 5); go(n ? thrust(a, n) : me.hd) }); return 1.55 },
  oni(a, f, q) { const g = thrust(a, f); a.beat = 0.3; for (const o of a.t > 2 ? [-0.45, 0, 0.45] : [0]) fissure(a, g + o, [3, 4, 4, 4, 5][a.t], (a.t ? 1.2 : 0.8) * girth(a) * area(), 13 * q * [1, 0.72, 0.72, 0.45, 0.45][a.t]); return 2 },
})
function charge(a, g, len, w, d, push) {
  const c = Math.cos(g), s = Math.sin(g), x0 = a.x, z0 = a.z; a.dash = 0.17; a.vx = (c * len) / 0.17; a.vz = (s * len) / 0.17
  fx(4, x0 + (c * len) / 2, 0.4, z0 + (s * len) / 2, len, [1.3, 1.05, 0.6], 0.3, { h: w * 1.9, rot: -g, p: 0.2, a: 0.6 }); for (let i = 0; i < 4; i++) puff(x0 + (c * len * i) / 4, 0.2, z0 + (s * len * i) / 4, 3, [0.8, 0.65, 0.5], 2.6, 0.32)
  each(x0 + (c * len) / 2, z0 + (s * len) / 2, len / 2 + w, (f) => { const u = (f.x - x0) * c + (f.z - z0) * s, v = -(f.x - x0) * s + (f.z - z0) * c; if (u < -0.4 || u > len + f.r || Math.abs(v) > w + f.r) return; const o = v < 0 ? -1 : 1; hit(f, d, { by: a.k, kx: (-s * o * 0.9 + c * 0.45) * push, kz: (c * o * 0.9 + s * 0.45) * push, stun: 0.25 }) })
  sfx('charge', 0.08, () => { hiss(0.2, 0.13, 700, 0, 0.6); tone(150, 0.2, 0.12, 'triangle', 60) })
}
function fissure(a, g, n, r, d) {
  const x0 = a.x, z0 = a.z; for (let i = 0; i < n; i++) wait(0.14 + i * 0.065, () => { const l = 0.8 + i * r * 1.2, x = x0 + Math.cos(g) * l, z = z0 + Math.sin(g) * l; fx(3, x, 0.07, z, r, [1.4, 0.7, 0.3], 0.32, { grow: r * 4, p: 0.25 }); fx(6, x, 0.05, z, r * 1.7, [1.2, 0.35, 0.08], 0.45); puff(x, 0.2, z, 7, [0.75, 0.5, 0.35], r * 3, 0.4); fx(8, x, 0, z, r * 0.9, [1.3, 0.6, 0.2], 0.3, { h: 2.6, a: 0.6 }); blast(x, z, r, d, { by: a.k, push: 5, stun: 0.35 }); shake = Math.max(shake, 0.05 + r * 0.05); sfx('crack', 0.05, () => { tone(95 - i * 6, 0.2, 0.15, 'sine', 40); hiss(0.12, 0.1, 380) }) })
}
function whip(a, g, r, w, d) {
  a.lash = 0.24; a.lg = g; fx(5, a.x, 0.75, a.z, r * 2, [1.5, 0.75, 0.9], 0.24, { rot: -g, p: 0.6, q: w + 0.25, grow: 1.5 }); fx(5, a.x, 0.9, a.z, r * 1.8, [1.4, 1.1, 0.8], 0.18, { rot: -g, p: 0.86, q: w })
  each(a.x, a.z, r, (f) => { let u = Math.atan2(f.z - a.z, f.x - a.x) - g; u = Math.abs(Math.atan2(Math.sin(u), Math.cos(u))); if (u < w) hit(f, d, { by: a.k, kx: Math.cos(u + g) * 5, kz: Math.sin(u + g) * 5 }) }); sfx('whip', 0.08, () => { hiss(0.14, 0.12, 1500, 0, 0.6); tone(620, 0.12, 0.03, 'triangle', 240) })
}
function thick(a, R, r) { let best = null, m = -1; for (let i = 0; i < 6; i++) { const f = nearest(a.x + rnd(R, -R) * 0.7, a.z + rnd(R, -R) * 0.7, R * 0.6); if (!f) continue; let n = 0; each(f.x, f.z, r, () => { n++ }); if (n > m) { m = n; best = f } } return best || nearest(a.x, a.z, R) } // where the crowd is thickest
function plunge(x, z, r, d, a, vast) { if (drops.length < 40) drops.push({ x, z, t: 0, s: vast ? 4 : r * 0.75, k: 'tsurube' + SKIN[a.t] + '0' }); fx(3, x, 0.06, z, r * 2, [1.5, 0.6, 0.2], 0.4, { p: 0.08, grow: -r }); wait(0.38, () => { boom(x, z, r, d, a.k); if (vast) { shake = 0.8; slowmo = 0.3 } }) }
function boom(x, z, r, d, by) {
  fx(1, x, 0.8, z, r * 3, [1.7, 1, 0.35], 0.26, { a: 0.8 }); fx(3, x, 0.08, z, r, [1.6, 0.7, 0.2], 0.4, { grow: r * 5, p: 0.2 }); fx(6, x, 0.05, z, r * 2.1, [1.4, 0.45, 0.08], 0.7); puff(x, 0.5, z, 10, [0.5, 0.35, 0.35], r * 2.4, 0.5); puff(x, 0.6, z, 9, [1.6, 0.7, 0.15], r * 3, 0.28)
  blast(x, z, r, d, { by, push: 5, fire: 1 }); shake = Math.max(shake, 0.1 + r * 0.04); sfx('boom', 0.06, () => { tone(110, 0.35, 0.2, 'sine', 34); hiss(0.3, 0.18, 420, 0, 0.6) })
}
function strikes(a, n, R, d) { // lightning picks at random
  const pool = []; each(a.x, a.z, R, (f) => { pool.push(f) }); for (let i = 0; i < n && pool.length; i++) { const f = pool.splice((Math.random() * pool.length) | 0, 1)[0]; wait(i * 0.035, () => { if (f.hp > 0) zap(f, d, a.k) }) }
}
function zap(f, d, by) { let x = f.x, y = 0; for (let i = 0; i < 4; i++) { const nx = f.x + (i < 3 ? rnd(0.7, -0.7) : rnd(1.6, -1.6)); fx(4.2, x + (nx - x) / 2, 0, f.z, 0, [1.5, 1.6, 0.8], 0.2, { seg: [x, y, nx, y + 2.1] }); x = nx; y += 2.1 } fx(1, f.x, 0.6, f.z, 1.8, [1.2, 1.2, 0.5], 0.22); fx(3, f.x, 0.06, f.z, 0.5, [1.4, 1.4, 0.7], 0.25, { grow: 6, p: 0.2 }); hit(f, d, { by, stun: 0.3 }); sfx('zap', 0.07, () => { hiss(0.16, 0.13, 2800, 0, 0.5); tone(1500, 0.1, 0.03, 'sawtooth', 180) }) }
function frost(x, z, r, d, s, a) {
  fx(2, x, 0.06, z, r * 2, [0.6, 1.2, 1.6], 0.5, { p: 0.15, q: 0.45, add: 0.6 }); for (let i = 0; i < 6 + r * 4; i++) { const u = rnd(TAU), l = Math.sqrt(Math.random()) * r; fx(1, x + Math.cos(u) * l, rnd(1, 0.1), z + Math.sin(u) * l, 0.22, [0.9, 1.5, 1.7], rnd(0.8, 0.4), { vy: rnd(1.6, 0.4) }) }
  each(x, z, r, (f) => hit(f, d, { by: a.k, ice: s, slow: s + 1.2 })); sfx('frost', 0.09, () => { hiss(0.3, 0.09, 6200, 0, 1.4); tone(1760, 0.25, 0.03, 'sine', 2640) })
}
function web(x, z, r, d, life, a) { if (webs.length > 44) webs.shift(); webs.push({ x, z, r, d, life, by: a.k, t: 0, tick: 0, rot: rnd(1) }); sfx('web', 0.12, () => hiss(0.1, 0.05, 5000, 0, 2)) }
function wall(a, g, n, d, push) { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 0.72 * area(); shoot({ x: a.x - Math.sin(g) * o, z: a.z + Math.cos(g) * o, k: a.k }, 'slab', g, 6.5, d * 0.62, { pierce: 60, push, life: 0.8, s: 1.3 }) } sfx('wall', 0.1, () => { tone(85, 0.3, 0.16, 'sine', 50); hiss(0.2, 0.1, 260) }) }
Object.assign(RITE, {
  azuki(a, q) { for (let i = 0; i < 46; i++) wait(i * 0.032, () => { for (let j = 0; j < 4; j++) shoot(a, 'bean', i * 0.29 + (j / 4) * TAU, 10, 2.6 * q, { life: 0.95, s: 1.5, pierce: 1 }) }); boomFx(a, [1.5, 0.4, 0.4]) },
  kotsu(a, q) { for (let i = 0; i < 14; i++) shoot(a, 'bone', (i / 14) * TAU, 9.5, 9 * q * 0.62, { bounce: 14, life: 2, s: 1.7, push: 2 }); boomFx(a, [1.4, 1.3, 1]) },
  rokuro(a, q) { for (let i = 0; i < 3; i++) wait(i * 0.3, () => { whip(a, i * 2.1, (4.5 + i * 1.5) * area(), 3.2, 15 * q); shake = Math.max(shake, 0.2) }) },
  tsurube(a, q) { const p = thick(a, 8, 5) || me; plunge(p.x, p.z, 5.2 * area(), 42 * q, a, true) },
  raiju(a, q) { for (let i = 0; i < 26; i++) wait(i * 0.055, () => { const pool = []; each(me.x, me.z, 9, (f) => { pool.push(f) }); const f = pool[(Math.random() * pool.length) | 0]; if (f) zap(f, 12 * q, a.k) }); boomFx(a, [1.5, 1.5, 0.6]) },
  yukion(a, q) { fx(3, me.x, 0.1, me.z, 1, [0.7, 1.4, 1.8], 0.8, { grow: 30, p: 0.1 }); frost(me.x, me.z, 9.5, 14 * q, 2.6, a); shake = Math.max(shake, 0.25) },
  kumo(a, q) { const seen = new Set(); for (let i = 0; i < 9; i++) wait(i * 0.08, () => { const f = nearest(me.x + rnd(6, -6), me.z + rnd(7, -7), 6, seen); if (f) { seen.add(f); web(f.x, f.z, 2.3 * area(), 2.4 * q, 4.5, a) } }); boomFx(a, [1.3, 1.3, 1.5]) },
  nuri(a, q) { for (let i = 0; i < 22; i++) shoot({ x: a.x + Math.cos((i / 22) * TAU) * 0.8, z: a.z + Math.sin((i / 22) * TAU) * 0.8, k: a.k }, 'slab', (i / 22) * TAU, 6.2, 15 * q, { pierce: 80, push: 15, life: 1.25, s: 1.6 }); boomFx(a, [1.1, 1.1, 1.2]); shake = Math.max(shake, 0.35) },
})
Object.assign(RITE, {
  koma(a, q) { const g = me.hd, c = Math.cos(g), s = Math.sin(g); for (let h = 0; h < 3; h++) wait(h * 0.24, () => { for (let i = -2; i < 3; i++) shoot({ x: a.x - s * i * 1.15 - c * 0.6, z: a.z + c * i * 1.15 - s * 0.6, k: a.k }, 'lion', g, 9.5, 11 * q, { pierce: 90, push: 13, life: 1.15, s: 2.1 }); shake = Math.max(shake, 0.2); sfx('roar', 0.2, () => { hiss(0.5, 0.2, 380); tone(120, 0.5, 0.14, 'sawtooth', 70) }) }) },
  oni(a, q) { a.beat = 0.3; const g = me.hd; fissure(a, g, 9, 1.75 * area(), 24 * q); wait(0.3, () => { fissure(a, g - 0.3, 6, 1.4 * area(), 12 * q); fissure(a, g + 0.3, 6, 1.4 * area(), 12 * q) }); shake = 0.6 },
})
const REACH = { koma: 4, oni: 3.6, azuki: 6, kotsu: 6.4, rokuro: 2.7, tsurube: 6.4, raiju: 6.5, yukion: 5, kumo: 5.6, nuri: 4.6, chochin: 6.4, fox: 7.2, kappa: 5.6, karakasa: 3.8, hitotsu: 6, itachi: 4.2, tanuki: 2 }
function beam(a, g, len, d, w) {
  const x = a.x + Math.cos(g) * len / 2, z = a.z + Math.sin(g) * len / 2; fx(4, x, 0.95, z, len, [0.7, 1.5, 1.7], 0.26, { h: w * 1.5, rot: -g, p: 0.1 }); fx(1, a.x, 1.1, a.z, 0.9, [0.8, 1.6, 1.8], 0.2)
  const c = Math.cos(g), s = Math.sin(g); each(x, z, len / 2, (f) => { const u = (f.x - a.x) * c + (f.z - a.z) * s, v = Math.abs(-(f.x - a.x) * s + (f.z - a.z) * c); if (u > -0.3 && u < len + f.r && v < w + f.r) hit(f, d, { by: a.k, slow: 1.4 }) }); sfx('beam', 0.08, () => tone(900, 0.16, 0.035, 'sawtooth', 300))
}
const ghost = (a, i) => { if (!i) return [a.x, a.z]; const c = Math.cos((i / 3) * TAU), s = Math.sin((i / 3) * TAU), x = a.x - me.x, z = a.z - me.z; return [me.x + x * c - z * s, me.z + x * s + z * c] }
function ahead(x, z, r) { let b = null, m = 1e9; each(x, z, r, (f) => { const u = Math.atan2(f.z - me.z, f.x - me.x) - me.hd, q = hyp(f.x - x, f.z - z) - f.r + Math.abs(Math.atan2(Math.sin(u), Math.cos(u))) * 1.8 - (f.boss ? 1 : 0); if (q < m) { m = q; b = f } }); return b }
function fight(dt) {
  for (const a of troop) {
    if (a.lash > 0) a.lash -= dt; if (a.hop > 0) a.hop -= dt; if (a.beat > 0) a.beat -= dt
    const q = might(a); if (a.pulse > 0) a.pulse -= dt
    if (a.t === 4 && (a.rite -= dt * pace()) <= 0) { a.rite = nearest(a.x, a.z, 9) ? (has('rite') ? 5.1 : 8.5) : 0.5; if (a.rite > 1) RITE[a.k](a, q) }
    if (a.k === 'onibi') { a.cd -= dt * pace(); if (a.cd <= 0) { a.cd = 0.26; for (let i = 0; i < (a.t > 2 ? 3 : 1); i++) { const [x, z] = ghost(a, i); each(x, z, (a.t ? 0.95 : 0.5) * girth(a) * area(), (f) => hit(f, 5.2 * q * (a.t > 2 ? 0.45 : a.t ? 0.62 : 1), { by: a.k, fire: 1 })) } } }
    else { a.cd -= dt * pace(); if (a.cd <= 0 && a.age > 0.3) { const f = (VAN(a.k) ? ahead : nearest)(a.x, a.z, REACH[a.k] * (a.t ? 1.25 : 1) * (0.6 + 0.4 * area())); a.cd = f ? ACT[a.k](a, f, q) * rnd(1.08, 0.94) : 0.2; if (f && Math.abs(f.x - a.x) > 0.2) a.face = f.x > a.x ? 1 : 0 } }
    if (VAN(a.k)) { // shoulders the crowd aside
      a.bump = (a.bump || 0) - dt; const go = a.bump <= 0, c = Math.cos(me.hd), s = Math.sin(me.hd); if (go) a.bump = 0.35
      each(a.x, a.z, [0.32, 0.58, 0.72, 0.84, 0.96][a.t], (f) => { if (!f.boss) { const v = -(f.x - me.x) * s + (f.z - me.z) * c, d = v < 0 ? -1 : 1, k = (f.big ? 0.15 : f.k === 'nuri' ? 0.35 : 1) * [3, 6, 9, 13, 18][a.t] * dt; f.kx += (-s * d * 0.85 + c * 0.5) * k; f.kz += (c * d * 0.85 + s * 0.5) * k; f.slow = Math.max(f.slow, 0.12); f.slowK = [1, 0.92, 0.88, 0.82, 0.75][a.t] } if (go) hit(f, 2.4 * q * (a.t ? 0.7 : 1), { by: a.k }) })
    } else if (a.k !== 'onibi') each(a.x, a.z, a.t ? 0.6 : 0.3, (f) => { if (f.boss) return; const g = Math.atan2(f.z - a.z, f.x - a.x), k = (f.big ? 1.5 : 5) * dt; f.kx += Math.cos(g) * k * 4; f.kz += Math.sin(g) * k * 4; f.slow = Math.max(f.slow, 0.12); f.slowK = 0.55 })
  }
  me.ring -= dt * pace()
  if (me.ring <= 0) { me.ring = has('echo') ? 1.05 : 1.4; const b = lvl('bell'), r = (1.75 + 0.22 * b) * area(); fx(3, me.x, 0.1, me.z, 0.7, [1.5, 1.2, 0.6], 0.42, { grow: r * 4.4, p: 0.12 }); blast(me.x, me.z, r, 9 * (1 + 0.6 * b) * (1 + time / 400), { push: 3.4, by: 'bell' }); if (has('echo')) hush(r + 0.5); sfx('bell', 0.2, () => { tone(1480, 0.5, 0.022, 'sine'); tone(2230, 0.3, 0.012, 'sine') }) }
}

// ---- foes
const grow = (t) => { const m = t / 60, o = Math.max(0, t - 480) / 60; return (1 + m * 0.6 + m * m * 0.205) * 1.32 ** o }, scale = () => grow(time) * 1.22 ** run.deep, bite = () => 1.09 ** run.deep * (run.endless ? 1 + (time - run.e0) / 480 : 1)
function spot() { // just out of sight, and reachable
  for (let i = 0; i < 24; i++) { const a = rnd(TAU), x = me.x + Math.cos(a) * rnd(10, 8.6), z = me.z + (Math.sin(a) > 0 ? Math.sin(a) * 12.5 : Math.sin(a) * 15); if (TOWN.free(x, z, 0.35) && TOWN.far(x, z) < 60) return [x, z] }
  return null
}
function foe(k, x, z, big) {
  const y = YOKAI[k], s = scale(); foes.push({ k, x, z, big, hp: y.hp * s * (big ? 11 + Math.min(450, time) / 30 : 1), max: y.hp * s * (big ? 11 + Math.min(450, time) / 30 : 1), v: y.v * 1.04 * rnd(1.1, 0.92) * (1 + Math.min(time, 600) / 1500) * (big ? 0.85 : 1), d: y.d * Math.min(2, 0.78 + time / 285) * bite() * (big ? 1.6 : 1), r: big ? 0.75 : 0.32, fly: y.fly, t: rnd(4), age: 0, kx: 0, kz: 0, slow: 0, slowK: 1, stun: 0, burn: 0, flash: 0, dx: 0, dz: 0, think: rnd(0.1), cd: rnd(5, 2), face: 0 })
}
function spawn(dt) {
  if (dawn || frozen()) return
  if (run.endless) return endless(dt)
  let w = NIGHT[0]; for (const n of NIGHT) if (time >= n[0]) w = n
  const boss = run.bosses.some((b) => b.hp > 0), max = w[2] * (boss ? 0.7 : 1); run.bud += dt * w[3] * (boss ? 0.6 : 1) * (foes.length < max * 0.4 ? 1.7 : 1)
  arrive(w[1], max)
  while (run.ev < EVENTS.length && time >= EVENTS[run.ev][0]) {
    const [, what, k, n] = EVENTS[run.ev++]
    happen(what, k, n)
  }
}
function arrive(kinds, max) { while (run.bud > 1) { run.bud--; if (foes.length >= max) continue; const p = spot(); if (!p) continue; let r = rnd(Object.values(kinds).reduce((a, b) => a + b)), k; for (const [n, v] of Object.entries(kinds)) { k = n; if ((r -= v) < 0) break } foe(run.cast[k] || k, ...p) } }
function happen(what, k, n) {
    k = run.cast[k] || k
    if (what === 'elite') { const p = spot() || [me.x + 8, me.z]; foe(k, ...p, true); say(`<b>${nameOf(k, 1)}</b>がやって来る<small>倒せば、そのまま仲間にできる</small>`, 3.4); sfx('warn', 1, () => { drum(ac.currentTime, 0.4, 60); drum(ac.currentTime + 0.18, 0.4, 60) }) }
    if (what === 'ring') { say('囲まれた', 1.6); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, x = me.x + Math.cos(a) * 7.6, z = me.z + Math.sin(a) * 9; if (YOKAI[k].fly || TOWN.free(x, z, 0.35)) foe(k, x, z) } }
    if (what === 'boss') bossIn(k)
}
// After dawn is refused the night only thickens: one kind leads each spell, and lords come in turn.
const WATCH = 110
function endless(dt) {
  const t = time - run.e0, n = 1 + Math.floor(t / WATCH), kinds = bill(), lead = kinds[Math.floor(t / 24) % kinds.length], boss = run.bosses.some((b) => b.hp > 0)
  if (n > run.night) { run.night = n; say(`<b>第${kan(n)}夜</b><small>闇がまた一段、濃くなった</small>`, 3.6); sfx('warn', 1, () => { drum(ac.currentTime, 0.5, 52); drum(ac.currentTime + 0.3, 0.5, 52) }) }
  run.bud += dt * Math.min(24, 12 + t * 0.03) * (boss ? 0.6 : 1); arrive(Object.fromEntries(kinds.map((k) => [k, k === lead ? 7 : 1])), Math.min(250, 130 + t * 0.35) * (boss ? 0.7 : 1))
  if ((run.tE -= dt) < 0) { run.tE = Math.max(9, 25 - n * 2); happen('elite', kinds[(Math.random() * kinds.length) | 0]) }
  if ((run.tR -= dt) < 0) { run.tR = 38; happen('ring', kinds[(Math.random() * kinds.length) | 0], Math.min(44, 22 + n * 4)) }
  if ((run.tB -= dt) < 0) { run.tB = WATCH; run.boss = (run.boss || 0) + 1; for (const k of run.boss % 3 === 0 ? ['wheel', 'gasha'] : run.boss % 2 ? ['wheel'] : ['gasha']) happen('boss', k) }
}
function onward() { audio(); run.endless = 1; run.e0 = time; run.night = 1; run.tE = 10; run.tR = 24; run.tB = 70; run.dusk = 1; dawn = 0; me.inv = 3; me.hp = Math.min(me.max, me.hp + me.max * 0.5); run.bosses = []; stick.on = false; stick.x = stick.z = 0; hudKey = ''; show('play'); say('<b>終わらない夜</b><small>灯が消えるまで、どこまで歩けるか</small>', 4.5) }
function step(dt) {
  for (let i = 0; i < foes.length; i++) {
    const f = foes[i], y = YOKAI[f.k]; f.flash -= dt; if (frozen()) { f.age += dt; f.kx = f.kz = 0; continue } f.t += dt; f.age += dt; if (f.slow > 0) f.slow -= dt; if (f.stun > 0) f.stun -= dt; if (f.ice > 0) f.ice -= dt
    if (f.burn > 0) { f.burn -= dt; f.bt = (f.bt || 0) - dt; if (f.bt <= 0) { f.bt = 0.5; hit(f, f.burnD * 0.5, { by: 'ember' }); if (f.hp <= 0) continue } if (Math.random() < 0.12) fx(1, f.x + rnd(0.3, -0.3), rnd(1.2, 0.4), f.z, 0.3, [1.4, 0.6, 0.15], 0.4, { vy: 1.4 }) }
    let gx = me.x - f.x, gz = me.z - f.z, D = hyp(gx, gz) || 1
    if (D > 21) { const p = spot(); if (p) { f.x = p[0]; f.z = p[1]; f.age = 0 } continue }
    f.think -= dt
    if (f.think <= 0) {
      f.think = 0.14 + rnd(0.05); let ox = gx / D, oz = gz / D
      if (!f.fly && D > 0.9) { let clear = D < 9; for (let s = 0.5; clear && s < D; s += 0.5) if (TOWN.solid(f.x + ox * s, f.z + oz * s)) clear = false; if (!clear) { const l = TOWN.lead(f.x, f.z); if (l) { const m = hyp(...l) || 1; ox = l[0] / m; oz = l[1] / m } } }
      if (run.decoy) { const a = run.decoy.x - f.x, b = run.decoy.z - f.z, l = hyp(a, b); if (l < 10) { const k = l > 0.9 ? 1 / l : 0; ox = a * k; oz = b * k } }
      f.dx = ox; f.dz = oz
    }
    let v = f.v * (f.slow > 0 ? f.slowK : 1) * (f.stun > 0 ? 0 : 1)
    if (f.k === 'karakasa') v *= Math.max(0.15, Math.sin(f.t * 5.2)) * 1.75
    if (f.k === 'itachi' && !f.stun) { f.cd -= dt; if (f.cd < 0 && D < 5.5 && D > 1.6) { f.cd = rnd(6, 4); f.rush = 0.85; f.rx = gx / D; f.rz = gz / D } if (f.rush > 0) { f.rush -= dt; if (f.rush > 0.4) v = 0; else { f.dx = f.rx; f.dz = f.rz; v = f.v * 3.6; if (Math.random() < 0.4) fx(1, f.x, 0.4, f.z, 0.5, [0.5, 0.9, 0.9], 0.25) } } }
    if ((f.k === 'fox' || f.k === 'chochin' || f.k === 'azuki' || f.k === 'kotsu' || (time > 240 && (f.k === 'raiju' || f.k === 'kappa' || f.k === 'yukion'))) && time > 110 && !f.stun) { f.cd -= dt; if (f.cd < 0 && D < 8) { f.cd = rnd(11, 5.5) * (f.big ? 0.35 : 1); if (bolts.length < 24 + time / 25 || f.big) { const g = Math.atan2(gz, gx); for (let n = f.big ? -1 : 0; n <= (f.big ? 1 : 0); n++) bolt(f.x, f.z, g + n * 0.3, 3.1, f.d * 0.9, f.k === 'kotsu' ? { k: 'bone' } : {}) } } }
    if (f.big) { f.cd2 = (f.cd2 ?? 3) - dt; if (f.cd2 < 0 && D < 5) { f.cd2 = 4.5; slam(f.x + (gx / D) * Math.min(D, 2.4), f.z + (gz / D) * Math.min(D, 2.4), 1.9, 0.85, f.d * 1.2); f.stun = 0.9 } }
    let sx = 0, sz = 0, c = 0
    for (let k = head[cell(f.x, f.z)]; k >= 0 && c < 6; k = next[k]) { const o = foes[k]; if (!o || o === f) continue; const a = f.x - o.x, b = f.z - o.z, l = hyp(a, b) || 0.01, m = (f.r + o.r) * 1.05; if (l < m) { sx += (a / l) * (m - l); sz += (b / l) * (m - l); c++ } }
    const mx = f.dx * v * dt + f.kx * dt + sx * 0.25, mz = f.dz * v * dt + f.kz * dt + sz * 0.25; f.kx *= Math.exp(-dt * 7); f.kz *= Math.exp(-dt * 7)
    if (f.fly) { f.x += mx; f.z += mz } else TOWN.move(f, mx, mz, 0.26)
    if (Math.abs(gx) > 0.3) f.face = gx > 0 ? 1 : 0
    if (D < f.r + 0.34 && f.stun <= 0 && f.age > 0.4) wound(f.d, f.x, f.z)
  }
  foes = foes.filter((f) => f.hp > 0)
}
const bolt = (x, z, a, v, d, o = {}) => dawn || bolts.push({ x, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, d, t: 0, life: 4, r: 0.26, k: 'fire', s: 1.3, ...o })
function slam(x, z, r, delay, d, o = {}) { // red ring on the ground, then the blow
  if (dawn) return
  fx(2, x, 0.06, z, r * 2, [1.5, 0.18, 0.2], delay, { p: 0.12, q: 0.12, add: 0.35, tele: 1 })
  wait(delay, () => { if (dawn) return; if (o.end) o.end(); fx(3, x, 0.08, z, r, [1.6, 0.8, 0.5], 0.35, { grow: r * 5, p: 0.2 }); puff(x, 0.2, z, 14, [0.8, 0.6, 0.6], r * 2.4, 0.35); shake = Math.max(shake, 0.2); sfx('slam', 0.05, () => { tone(70, 0.3, 0.25, 'sine', 32); hiss(0.18, 0.14, 300) }); if (hyp(me.x - x, me.z - z) < r + 0.1) wound(d, x, z) }, 1)
}

// ---- bosses
function bossIn(k) {
  const b = BOSS[k], hp = (run.endless ? (k === 'wheel' ? 70000 : b.hp) * grow(time) / grow(420) : b.hp) * 1.22 ** run.deep; run.bosses.push({ boss: k, k: k === 'wheel' ? 'onibi' : 'hitotsu', x: me.x + (k === 'wheel' ? 7 : 0), z: me.z - (k === 'wheel' ? 5 : 9), hp, max: hp, v: b.v, d: b.d * bite(), r: b.r, t: 0, up: k === 'wheel', rise: 0, st: 'idle', cd: 2.4, flash: 0, slow: 0, stun: 0, kx: 0, kz: 0, n: 0, burn: 0 })
  say(`<b>${b.n}</b>${k === 'wheel' ? '<small>赤い帯が見えたら、横へよける</small>' : run.endless ? '<small>また、骨の鳴る音がする</small>' : '<small>夜明けまで、あとひと息</small>'}`, 4); $('boss').hidden = false; $('bn').textContent = b.n
  sfx('boss', 1, () => { for (let i = 0; i < 6; i++) drum(ac.currentTime + i * 0.16, 0.45, 60 + i * 4) }); shake = 0.6
}
function bosses(dt) {
  for (const b of run.bosses) {
    if (b.hp <= 0) continue
    b.flash -= dt; if (frozen()) continue
    b.t += dt; b.cd -= dt; const gx = me.x - b.x, gz = me.z - b.z, D = hyp(gx, gz) || 1, rage = b.hp < b.max * 0.5
    if (D > 24) { b.x = me.x + (gx / D) * 9; b.z = me.z + (gz / D) * 9 }
    if (b.boss === 'wheel') {
      if (b.st === 'idle') { b.x += (gx / D) * b.v * dt * (D > 3.2 ? 1 : -0.4); b.z += (gz / D) * b.v * dt * (D > 3.2 ? 1 : -0.4)
        if (b.cd < 0) { b.n++; if (b.n % 3 === 0) { for (let i = 0; i < (rage ? 20 : 14); i++) bolt(b.x, b.z, (i / (rage ? 20 : 14)) * TAU, 3, b.d * 0.7, { s: 1.6, r: 0.32 }); b.cd = 1.8; sfx('roar', 0.3, () => hiss(0.5, 0.2, 420)) } else { b.st = 'aim'; b.cd = rage ? 0.7 : 0.95; b.ang = Math.atan2(gz, gx); b.len = Math.max(9, D + 5); fx(4, b.x + Math.cos(b.ang) * b.len / 2, 0.06, b.z + Math.sin(b.ang) * b.len / 2, b.len, [1.5, 0.2, 0.2], b.cd, { h: 2.4, rot: -b.ang, p: 0.9, add: 0.35, a: 0.45, tele: 1 }) } } }
      else if (b.st === 'aim') { if (b.cd < 0) { b.st = 'roll'; b.cd = b.len / 12; b.trail = 0; sfx('roll', 0.2, () => hiss(0.7, 0.25, 260)) } }
      else { b.x += Math.cos(b.ang) * 12 * dt; b.z += Math.sin(b.ang) * 12 * dt; b.trail -= dt; shake = Math.max(shake, 0.12); if (b.trail < 0) { b.trail = 0.11; fires.push({ x: b.x, z: b.z, r: 0.85, t: 0, life: 4.5, d: b.d * 0.55 }) } if (b.cd < 0) { b.st = 'idle'; b.cd = rage ? 0.9 : 1.5 } }
      if (D < b.r * 0.8 + 0.25) wound(b.d, b.x, b.z)
    } else {
      b.rise = Math.min(1, b.rise + dt / 2.2); b.up = b.rise > 0.9; if (!b.up) { shake = Math.max(shake, 0.12); continue }
      b.x += clamp(gx, -1, 1) * b.v * dt; if (Math.abs(gz - 4.2) > 0.4) b.z += Math.sign(gz - 4.2) * b.v * dt
      if (b.cd < 0) {
        b.n++; const hand = (x, z, w, r) => { b.pose = w + 0.25; slam(x, z, r, w, b.d, { end: () => { b.pose = 0.2; for (let i = 0; i < (rage ? 8 : 5); i++) bolt(x, z, (i / (rage ? 8 : 5)) * TAU + rnd(1), 2.7, b.d * 0.55, { k: 'bone', s: 1.5 }) } }) }
        if (b.n % 4 === 0) { say('骨が降ってくる', 1.4); for (let i = 0; i < (rage ? 13 : 9); i++) wait(i * 0.14, () => { const x = me.x + rnd(4.4, -4.4) * (i ? 1 : 0), z = me.z + rnd(4.8, -4.8) * (i ? 1 : 0); slam(x, z, 1.15, 0.95, b.d * 0.8) }, 1); b.cd = 3.6 }
        else if (b.n % 4 === 2) { const n = rage ? 26 : 18; for (let j = 0; j < 2; j++) wait(j * 0.5, () => { const o = rnd(1); for (let i = 0; i < n; i++) if (i % 6 > (rage ? 0 : 1)) bolt(b.x, b.z + 0.6, (i / n) * TAU + o, 2.9, b.d * 0.6, { k: 'bone', s: 1.7, r: 0.3, life: 5 }) }, 1); b.cd = 2.8 }
        else { const n = rage ? 3 : 2; for (let i = 0; i < n; i++) wait(i * 0.62, () => hand(me.x + me.vx * 0.35, me.z + me.vz * 0.35, 0.8, 2.1), 1); b.cd = n * 0.62 + 1.9 }
      }
      if (b.pose > 0) b.pose -= dt
      if (D < 1.7) wound(b.d, b.x, b.z)
    }
  }
}
function fall(b) {
  $('boss').hidden = !run.bosses.some((o) => o.hp > 0); shake = 0.9; slowmo = 1.2; bolts = []; fires = []
  for (let i = 0; i < 6; i++) wait(i * 0.12, () => { puff(b.x + rnd(2, -2), rnd(3, 0.5), b.z + rnd(1, -1), 22, [1.6, 0.9, 0.4], 7, 0.45); fx(1, b.x + rnd(2, -2), rnd(3), b.z, 6, [1.4, 0.8, 0.4], 0.4) })
  sfx('fell', 1, () => { hiss(1.4, 0.35, 300); [0, 7, 12, 19].forEach((s, i) => tone(146.8 * 2 ** (s / 12), 1.2, 0.09, 'triangle', 0, ac.currentTime + i * 0.12)) })
  run.lords.push(b.boss)
  if (b.boss === 'gasha' && !run.endless) { dawn = 0.001; say('<b>夜が明ける</b>', 5); for (const f of foes) f.hp = 0; foes = []; wait(0, () => {}); return }
  for (let i = 0; i < 24; i++) souls.push({ x: b.x + rnd(3, -3), z: b.z + rnd(3, -3), v: 8, t: 0, s: 0 }); items.push({ k: 'dango', x: b.x, z: b.z, t: 0 }, { k: 'chest', x: b.x + 1.2, z: b.z + 0.6, t: 0 }); say(`<b>${BOSS[b.boss].n}</b>を倒した<small>つづらを開けてみよう</small>`, 4)
}

// ---- growth
const need = (l) => Math.round(4 + l * 3.2 + l * l * 0.52)
function gain(v) { if (has('tale')) v *= 1.2; me.xp += v; run.xp += v; while (me.xp >= me.need) { me.xp -= me.need; me.lv++; me.need = need(me.lv); run.ups++ } }
function hand(rare) {
  const out = [], pool = [], full = troop.length >= cap()
  for (const [id, f] of Object.entries(FUDA)) if (lvl(id) < f[3] && (id !== 'abyss' || run.endless)) pool.push([id, f[4]])
  const met = KEYS.filter((k) => save.book[k] !== undefined && (run.met.has(k) || troop.some((a) => a.k === k)))
  for (const k of met) { const n = troop.filter((a) => a.k === k && !a.t).length; const lord = troop.some((a) => a.k === k && a.t > 1); if (!full || n === 2 || lord) pool.push(['+' + k, lord ? 8 : n === 2 ? 11 : n === 1 ? 6 : 3.4]) }
  if (rare) for (const k of met) if (troop.filter((a) => a.k === k && a.t > 0).length || Math.random() < 0.5) pool.push(['*' + k, 14])
  while (out.length < 3 && pool.length) { let r = rnd(pool.reduce((s, p) => s + p[1], 0)), i = 0; while (i < pool.length - 1 && (r -= pool[i][1]) > 0) i++; out.push(pool.splice(i, 1)[0][0]) }
  while (out.length < 3) out.push('rest')
  return out
}
function choose(rare) {
  const h = hand(rare); run.hand = h; mode = 'choose'; $('reroll').hidden = !run.rolls; $('reroll').textContent = `引き直す（あと${run.rolls}回）`; $('reroll').onclick = () => { if (performance.now() < run.lock || !run.rolls) return; run.rolls--; choose(rare) }; document.body.dataset.mode = 'choose'; $('ch').textContent = rare ? 'つづらの中身' : 'お札を一枚'; $('cl').textContent = rare ? '強い一枚を選ぶ' : `${kan(me.lv)}の位`
  $('strips').replaceChildren(...h.map((id, i) => {
    const b = document.createElement('button'), y = /^[+*]/.test(id), k = id.slice(1), t = id[0] === '*' ? 1 : 0; b.className = 'strip' + (y ? (t ? ' rare' : ' call') : ''); b.style.setProperty('--i', i)
    const n = y ? nameOf(k, t) : id === 'rest' ? 'ひと休み' : FUDA[id][1], d = y ? (t || troop.filter((a) => a.k === k && a.t === 0).length === 2 ? YOKAI[k].act[1] : YOKAI[k].act[0]) : id === 'rest' ? '体力が40戻る' : FUDA[id][2], lord = y && troop.find((a) => a.k === k && a.t > 1), c = y ? (lord ? 0 : troop.filter((a) => a.k === k && a.t === t).length) : lvl(id)
    const up = lord && grade(lord.fed + WORTH[t]) > lord.t
    b.innerHTML = `<span class="top">${y ? '' : `<b class="seal">${id === 'rest' ? '茶' : FUDA[id][0]}</b>`}</span><strong>${n}</strong><small>${lord ? (up ? (lord.t === 2 ? HIGH[k][0] : `奥義「${HIGH[k][1]}」を使う`) : `${nameOf(k, lord.t)}に合体し、攻撃 +${Math.round((135 * WORTH[t]) / might(lord))}%`) : d}</small><em>${lord ? (up ? `合体して<br>${RANK[lord.t + 1]}になる` : `あと${nextAt(lord.fed) - lord.fed}体ぶんで<br>${lord.t < 4 ? RANK[lord.t + 1] : kan(dan(lord.fed) + 1) + '段'}`) : y ? (c === 2 && t < 2 ? `合体して<br>${nameOf(k, t + 1)}に` : `呼び寄せる<br>いま${c}体`) : id === 'rest' ? '' : c ? `${kan(c + 1)}枚目` : '初めて'}</em>`
    if ((c === 2 && y) || up) b.classList.add('merge'); if (y) b.querySelector('.top').append(portrait(k, lord ? lord.t + (up ? 1 : 0) : c === 2 ? t + 1 : t)); b.onclick = () => take(id); return b
  }))
  run.lock = performance.now() + 260; tone(660, 0.2, 0.06); tone(990, 0.3, 0.05, 'triangle', 0, ac ? ac.currentTime + 0.08 : 0)
}
function take(id) {
  if (mode !== 'choose' || performance.now() < run.lock) return
  audio(); mode = 'play'; document.body.dataset.mode = 'play'; stick.on = false; stick.x = stick.z = 0
  if (/^[+*]/.test(id)) { join(id.slice(1), id[0] === '*' ? 1 : 0, me.x + 0.8, me.z + 0.5); if (has('twin')) join(id.slice(1), id[0] === '*' ? 1 : 0, me.x - 0.8, me.z + 0.5) }
  else if (id === 'rest') me.hp = Math.min(me.max, me.hp + 40)
  else { run.f[id] = lvl(id) + 1; if (id === 'body') { me.max += 25; me.hp = Math.min(me.max, me.hp + 40) } fx(3, me.x, 0.08, me.z, 0.6, GOLD, 0.5, { grow: 7, p: 0.15 }) }
  me.inv = Math.max(me.inv, 0.8); sfx('take', 0.1, () => { hiss(0.12, 0.14, 2600); drum(ac.currentTime, 0.2, 120) }); tray()
}
const bill = () => [...new Set(Object.values(run.cast))]
function tonight(must) { const c = {}; for (const [s, two] of Object.entries(SLOT)) { const w = two.map((k) => (must.includes(k) ? 1e6 : save.book[k] === undefined ? 2.4 : 1)); let r = rnd(w.reduce((a, b) => a + b)), i = 0; while (i < w.length - 1 && (r -= w[i]) > 0) i++; c[s] = two[i] }
  if (c.karakasa !== 'koma' && c.hitotsu !== 'rokuro') { const free = [['karakasa', 'koma'], ['hitotsu', 'rokuro']].filter(([s]) => !must.includes(c[s])); if (free.length) { const [s, k] = free[(Math.random() * free.length) | 0]; c[s] = k } } // someone to break the way from early on
  return c }
const kan = (n) => { if (n > 99) return String(n); const d = '〇一二三四五六七八九'; return n < 10 ? d[n] : (n > 19 ? d[(n / 10) | 0] : '') + '十' + (n % 10 ? d[n % 10] : '') }

// ---- one tick
function tick(dt) {
  time += dt
  let ix = stick.x, iz = stick.z; if (keys.size) { ix = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0); iz = (keys.has('s') ? 1 : 0) - (keys.has('w') ? 1 : 0); const l = hyp(ix, iz) || 1; ix /= l; iz /= l }
  const v = 3.15 * (1 + 0.09 * lvl('feet') + 0.03 * up('shoe') + (who('tengu') ? 0.12 : 0)), ox = me.x, oz = me.z; TOWN.move(me, ix * v * dt, iz * v * dt, 0.24); me.vx = (me.x - ox) / dt; me.vz = (me.z - oz) / dt
  me.walk += hyp(me.vx, me.vz) * dt * 0.62; if (hyp(ix, iz) > 0.15) { me.dx = ix; me.dz = iz } me.inv -= dt; me.flash -= dt; me.hp = Math.min(me.max, me.hp + dt * 0.55 * lvl('bath'))
  run.ft = (run.ft || 0) - dt; if (run.ft <= 0) { run.ft = 0.22; TOWN.flow(me.x, me.z) }
  rehash(); spawn(dt); rehash(); own(dt); scatter(dt); march(dt); fight(dt); if (run.stop > 0) run.stop -= dt; if (run.rage > 0) run.rage -= dt; step(dt); bosses(dt); things(dt)
  for (let i = later.length - 1; i >= 0; i--) if (!(later[i][2] && frozen()) && (later[i][0] -= dt) <= 0) { const f = later.splice(i, 1)[0][1]; f() }
  if (run.dusk > 0) run.dusk -= dt / 3
  if (dawn) { dawn += dt / 3.4; if (dawn > 1.35 && mode === 'play') over(true) }
  if (run.ups > 0 && mode === 'play' && !dawn && slowmo <= 0) { run.ups--; choose() }
}
const TRAIL = { fire: [1.3, 0.5, 0.12], bfire: [0.25, 0.6, 1.4], bone: [0.9, 0.85, 0.6] }, SHINE = { fire: [1.2, 0.5, 0.1], bfire: [0.15, 0.55, 1.2], water: [0.15, 0.55, 1.2], bean: [1, 0.2, 0.2], bone: [1, 0.9, 0.55] }
function things(dt) {
  for (const s of shots) {
    s.t += dt; s.life -= dt
    if (s.home) { if (s.home.hp <= 0) s.home = nearest(s.x, s.z, 6) || null; if (s.home) { const a = Math.atan2(s.home.z - s.z, s.home.x - s.x), v = 4 + s.t * 7, k = 1 - Math.exp(-dt * (4 + s.t * 7)); s.vx += (Math.cos(a) * v - s.vx) * k; s.vz += (Math.sin(a) * v - s.vz) * k } }
    if (s.bounce) { if (TOWN.solid(s.x + s.vx * dt * 1.5, s.z)) { s.vx = -s.vx; s.bounce--; s.life = Math.max(s.life, 0.8) } if (TOWN.solid(s.x, s.z + s.vz * dt * 1.5)) { s.vz = -s.vz; s.bounce--; s.life = Math.max(s.life, 0.8) } }
    s.x += s.vx * dt; s.z += s.vz * dt
    if (s.whirl) { s.tick -= dt; const go = s.tick <= 0; if (go) s.tick = 0.22; each(s.x, s.z, s.whirl, (f) => { if (!f.boss && !f.big) { f.kx += (s.x - f.x) * dt * 26; f.kz += (s.z - f.z) * dt * 26 } if (go) hit(f, s.d, { by: s.by }) }); continue }
    if (TRAIL[s.kind] && Math.random() < 0.35) fx(1, s.x, s.y, s.z, 0.26 * s.s, TRAIL[s.kind], 0.25)
    each(s.x, s.z, s.r * (s.s > 1.4 ? 1.35 : 1), (f) => {
      if (s.seen?.has(f)) return; const l = hyp(s.vx, s.vz) || 1, o = { by: s.by, fire: s.fire, slow: s.slow }; if (s.push) { o.kx = (s.vx / l) * s.push; o.kz = (s.vz / l) * s.push }
      if (s.boom) { fx(1, s.x, 0.7, s.z, s.boom * 2.4, [1.2, 0.5, 0.12], 0.2, { a: 0.4 }); blast(s.x, s.z, s.boom, s.d, o); s.life = 0; return false }
      hit(f, s.d, o)
      if (s.bounce > 0) { s.bounce--; s.seen = new Set([f]); const n = nearest(s.x, s.z, 5.5, s.seen), v = hyp(s.vx, s.vz), g = n ? Math.atan2(n.z - s.z, n.x - s.x) : Math.atan2(s.vz, s.vx) + Math.PI + rnd(0.8, -0.8); s.vx = Math.cos(g) * v; s.vz = Math.sin(g) * v; s.life = 1; fx(3, s.x, 0.5, s.z, 0.4, [1.5, 1.4, 1.1], 0.16, { grow: 5, p: 0.3 }); sfx('clack', 0.06, () => tone(rnd(1500, 1100), 0.05, 0.04, 'square')); return false }
      if (s.pierce-- <= 0) { s.life = 0; puff(s.x, s.y, s.z, 3, s.kind === 'fire' ? [1.4, 0.6, 0.2] : [0.3, 0.8, 1.5], 2, 0.2); return false } (s.seen ??= new Set()).add(f)
    })
  }
  shots = shots.filter((s) => s.life > 0)
  const guard = troop.filter((a) => a.t && VAN(a.k))
  if (!frozen()) for (const b of bolts) { b.t += dt; b.x += b.vx * dt; b.z += b.vz * dt; if (hyp(b.x - me.x, b.z - me.z) < b.r + 0.24) { wound(b.d, b.x, b.z); b.t = 99 } else for (const a of guard) if (hyp(b.x - a.x, b.z - a.z) < b.r + (a.t ? 0.7 : 0.42)) { b.t = 99; puff(b.x, 0.7, b.z, 5, [1.3, 0.9, 0.5], 2.4, 0.2); sfx('block', 0.06, () => tone(300, 0.07, 0.05, 'square', 180)); break } } bolts = bolts.filter((b) => b.t < b.life)
  if (!frozen()) for (const f of fires) { f.t += dt; if (hyp(f.x - me.x, f.z - me.z) < f.r * 0.8) wound(f.d, f.x, f.z) } fires = fires.filter((f) => f.t < f.life)
  const reach = 1.7 * (has('eye') ? 1.5 : 1) * (1 + 0.4 * lvl('pull'))
  for (const s of souls) { s.t += dt; const a = me.x - s.x, b = me.z - s.z, d = hyp(a, b); if (s.s || d < reach || dawn) { s.s = Math.min(16, (s.s || -2.5) + dt * 26); if (d < Math.max(0.35, s.s * dt)) { s.t = 1e9; gain(s.v); sfx('soul', 0.045, () => tone(880 + Math.min(700, (run.comb = (time - (run.ct || 0) < 0.5 ? run.comb : 0) + 45) || 0), 0.07, 0.022, 'sine')); run.ct = time } else { s.x += (a / d) * s.s * dt; s.z += (b / d) * s.s * dt } } } souls = souls.filter((s) => s.t < 90)
  for (const i of items) { i.t += dt; if (hyp(i.x - me.x, i.z - me.z) < 0.9) { i.t = 1e9; if (i.k === 'chest') run.box = 1; else pick(i.k) } } items = items.filter((i) => i.t < (i.k === 'chest' ? 300 : 50) && (i.k === 'chest' || hyp(i.x - me.x, i.z - me.z) < 30))
  for (const d of dazed) { d.t += dt; run.met.add(d.k); if (hyp(d.x - me.x, d.z - me.z) < (d.big ? 1.15 : 0.85) && d.t > 0.35) { d.t = 1e9; join(d.k, d.big ? 1 : 0, d.x, d.z) } } dazed = dazed.filter((d) => d.t < d.life)
  if (run.box && mode === 'play' && slowmo <= 0) { run.box = 0; choose(true) }
}
function effects(dt) {
  for (const f of fxs) { if (f.tele && frozen()) continue; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.vy && f.mode === 1) f.vy -= dt * 4; f.w += f.grow * dt; if (f.grow) f.h = f.w } fxs = fxs.filter((f) => f.t < f.life)
  for (const n of nums) n.t += dt; nums = nums.filter((n) => n.t < 0.7)
  hurtFlash = Math.max(0, hurtFlash - dt * 2.4); shake = Math.max(0, shake - dt * 1.4); if (run.say > 0 && (run.say -= dt) <= 0) $('say').classList.remove('on')
}

// ---- drawing
const SKY = [
  [0, { fog: [0.075, 0.105, 0.23], amb: [0.23, 0.28, 0.5], moon: [0.38, 0.48, 0.85], warm: [1.6, 0.86, 0.36], deep: [0.02, 0.06, 0.14], tint: [1.02, 0.98, 1.04], wet: 1 }],
  [205, { fog: [0.12, 0.07, 0.24], amb: [0.28, 0.22, 0.46], moon: [0.52, 0.38, 0.82], warm: [1.7, 0.8, 0.36], deep: [0.05, 0.03, 0.14], tint: [1.05, 0.95, 1.06], wet: 1 }],
  [330, { fog: [0.05, 0.13, 0.2], amb: [0.19, 0.29, 0.43], moon: [0.32, 0.58, 0.76], warm: [1.65, 0.85, 0.36], deep: [0.01, 0.08, 0.12], tint: [0.98, 1.02, 1.04], wet: 1 }],
  [424, { fog: [0.21, 0.035, 0.08], amb: [0.34, 0.17, 0.27], moon: [0.95, 0.3, 0.32], warm: [1.7, 0.75, 0.35], deep: [0.12, 0.01, 0.04], tint: [1.1, 0.92, 0.96], wet: 1 }],
]
const MORN = { fog: [0.95, 0.62, 0.5], amb: [0.68, 0.55, 0.6], moon: [1.25, 0.88, 0.62], warm: [0.5, 0.3, 0.2], deep: [0.3, 0.3, 0.4], tint: [1.05, 1, 0.95], wet: 0.8 }
const STILL = { fog: [0.16, 0.26, 0.38], amb: [0.36, 0.46, 0.6], moon: [0.5, 0.72, 0.95], warm: [0.6, 0.6, 0.6], deep: [0.04, 0.12, 0.2], tint: [0.8, 0.98, 1.15], wet: 1 }
const mix = (a, b, k) => Object.fromEntries(Object.entries(a).map(([n, v]) => [n, Array.isArray(v) ? v.map((x, i) => x + (b[n][i] - x) * k) : v + (b[n] - v) * k]))
function sky() {
  if (run.endless) { const t = time - run.e0, n = Math.floor(t / WATCH), e = mix(SKY[(n + 3) % 4][1], SKY[n % 4][1], clamp((t % WATCH) / 6, 0, 1)); return run.dusk > 0 ? mix(e, MORN, run.dusk) : e }
  const t = mode === 'title' ? 0 : time; let i = 0; while (i < SKY.length - 1 && t >= SKY[i + 1][0]) i++; let e = SKY[i][1]; if (i) e = mix(SKY[i - 1][1], e, clamp((t - SKY[i][0]) / 6, 0, 1)); return dawn ? mix(e, MORN, clamp(dawn, 0, 1)) : e }
const cam = { x: 0, z: 0, y: -0.9 }
function paint(dt) {
  clock += dt; GFX.begin()
  const top = mode === 'title', k = 1 - Math.exp(-dt * 7); cam.x += (me.x - cam.x) * k; cam.z += (me.z - cam.z) * k; cam.y += ((run.bosses?.some((b) => b.boss === 'gasha' && b.hp > 0) ? -4.4 : -0.9) - cam.y) * (1 - Math.exp(-dt * 1.5))
  const sx = rnd(shake, -shake) * 0.4, sz = rnd(shake, -shake) * 0.4; GFX.camera(cam.x + sx - (top ? 2.4 : 0), cam.z + sz + (top ? 1.6 : cam.y))
  const lights = [{ x: me.x - 0.5, y: 1.3, z: me.z + 0.6, c: [1.5 + 0.12 * Math.sin(clock * 9), 0.9, 0.42] }], see = (x, z) => Math.abs(x - cam.x) < 11 && z - cam.z < 13 && cam.z - z < 24
  const lamp = (x, y, z, c, w) => lights.push({ x, y, z, c, w })
  // the lantern bearer
  const back = me.dz < -0.35 && Math.abs(me.dx) < 0.85, side = Math.abs(me.dx) > 0.6, moving = hyp(me.vx || 0, me.vz || 0) > 0.3, fr = moving ? Math.floor(me.walk * 4) & 3 : 0
  if (!(me.inv > 0 && me.flash <= 0 && mode === 'play' && Math.floor(clock * 14) % 2)) GFX.stand(HERO[run.hero][3] + (side ? 'S' : back ? 'B' : 'F') + fr, me.x, 0, me.z, { edge: [1.7, 1.5, 1.1], flip: side ? me.dx < 0 : me.dx < -0.2, flash: me.flash > 0 ? 0.8 : 0, light: TOWN.light(me.x, me.z), s: 1.05 })
  for (const a of troop) {
    let x = a.x, z = a.z, y = a.k === 'onibi' ? 0.35 : 0; if (a.hop > 0) { const u = 1 - a.hop / 0.55, w = Math.sin(Math.min(1, u) * Math.PI); x += (a.hx - x) * w; z += (a.hz - z) * w; y += w * (a.t ? 2.4 : 1.5) }
    if (!see(x, z)) continue
    const big = a.t > 0, pop = a.age < 0.35 ? 0.4 + Math.max(0, a.age) * 1.7 : 1, sq = a.beat > 0 ? 1 + Math.sin(a.beat * 21) * 0.13 : 1, kk = a.k + SKIN[a.t] + (Math.floor(a.walk * 3 + a.a) & 3)
    GFX.stand(kk, x, y, z, { s: [0.9, 0.95, 1.18, 1.22, 1.3][a.t] * (1 + Math.min(0.12, (a.fed || 0) * 0.003)) * pop * (a.pulse > 0 ? 1 + a.pulse * 0.6 : 1), sx: sq, sy: 2 - sq, edge: RIM[a.t] || GOLD, tint: a.t === 4 ? PALE : a.t === 3 ? DUSK : undefined, fade: big && a.k !== 'onibi' && z > me.z - 0.2 && z - me.z < 2.6 && Math.abs(x - me.x) < 1.5 ? 0.42 : 1.1, flip: a.face, light: TOWN.light(x, z), flash: a.age < 0.1 || a.pulse > 0.25 ? 0.7 : 0 })
    if (a.t > 2 && a.k === 'onibi') for (let i = 1; i < 3; i++) { const [gx, gz] = ghost(a, i); GFX.stand(kk, gx, y, gz, { s: 0.95, edge: RIM[a.t], tint: a.t === 4 ? PALE : DUSK, light: 8 }) }
    if (a.t === 4) GFX.spark(GFX.fx, 8, x, 2.6, z, 2.6, 7, [0.9, 0.75, 0.4], 0.05 + 0.02 * Math.sin(clock * 3), 1)
    if (a.t > 1) GFX.spark(GFX.fx, 3, x, 0.06, z, 2.2 + a.t * 0.3, 2.2 + a.t * 0.3, RIM[a.t], 0.25 + 0.1 * Math.sin(clock * 5), 1, 0, 0.12)
    if (a.k === 'onibi') { lamp(x, 1, z, big ? [0.6, 0.28, 0.08] : [0.1, 0.3, 0.7], 2); GFX.spark(GFX.fx, 1, x, 0.8, z, big ? 3 : 1.8, big ? 3 : 1.8, big ? [1.2, 0.5, 0.1] : [0.15, 0.45, 1.2], 0.2, 1) }
    if (a.k === 'chochin' && big) lamp(x, 1.3, z, [0.45, 0.22, 0.08], 1)
    if (a.k === 'fox' && big) lamp(x, 1.6, z, [0.4, 0.2, 0.07], 1)
  }
  for (const f of foes) {
    if (!see(f.x, f.z)) continue
    const hop = f.k === 'karakasa' ? Math.max(0, Math.sin(f.t * 5.2)) * 0.5 : f.fly ? 0.35 + Math.sin(f.t * 3) * 0.12 : 0, st = f.stun > 0, sh = f.rush > 0.4 ? Math.sin(clock * 60) * 0.06 : 0
    GFX.stand(f.k + (f.big ? 'B' : '') + (st ? 0 : Math.floor(f.t * (f.slow > 0 ? 2.5 : 5)) & 3), f.x + sh, hop, f.z, { s: f.big ? 1.12 : 0.9, edge: f.rush > 0.4 ? [1.8, 0.4, 0.3] : EVIL, tint: frozen() ? [0.5, 0.72, 0.95] : f.ice > 0 ? [0.5, 1, 1.5] : f.slow > 0.2 ? [0.55, 0.8, 1.15] : [0.78, 0.66, 0.92], flip: f.face, flash: f.flash > 0 ? 0.75 : 0, fade: Math.min(1.1, f.age * 2.2), light: TOWN.light(f.x, f.z) })
    if (f.ice > 0) { const z = f.big ? 2.6 : 1.55; GFX.icon(GFX.fx, 'ice', f.x, f.big ? 0.9 : 0.6, f.z + 0.15, z, Math.min(0.7, f.ice * 4), 0.35) }
    if (f.big) { GFX.spark(GFX.fx, 9, f.x, 0.02, f.z + 0.45, 1.6, 0.14, [0.05, 0.02, 0.06], 0.8, 0); GFX.spark(GFX.fx, 9, f.x - 0.78 * (1 - f.hp / f.max), 0.03, f.z + 0.46, 1.56 * (f.hp / f.max), 0.09, [1.3, 0.25, 0.3], 1, 0) }
  }
  for (const b of run.bosses || []) {
    if (b.hp <= 0) continue; const fl = b.flash > 0 ? 0.35 : 0
    if (b.boss === 'wheel') { const spin = b.st === 'roll' ? 26 : b.st === 'aim' ? 16 : 5; b.fr = (b.fr || 0) + dt * spin; GFX.stand('wheel' + (Math.floor(b.fr) & 3), b.x + (b.st === 'aim' ? Math.sin(clock * 70) * 0.07 : 0), 0, b.z, { s: 0.98, edge: EVIL, flash: fl, flip: me.x > b.x, light: TOWN.light(b.x, b.z) }); lamp(b.x, 1.8, b.z + 0.5, [2.6, 1.1, 0.3], 9) }
    else { GFX.stand('gasha' + (b.pose > 0.3 ? 2 : b.pose > 0 ? 0 : 1), b.x, (b.rise - 1) * 6.4 + Math.sin(clock * 1.6) * 0.08, b.z, { s: 1.32, edge: [0.7, 0.08, 0.2], flash: fl, light: 8.2, tint: b.hp < b.max * 0.5 ? [1.1, 0.85, 0.85] : [1, 1, 1] }); lamp(b.x, 3, b.z + 1.6, [1.7, 0.4, 0.6], 9) }
  }
  for (const d of dazed) {
    if (!see(d.x, d.z)) continue; const p = 0.5 + 0.5 * Math.sin(clock * 6), end = d.life - d.t < 3 && Math.floor(clock * 8) % 2
    if (!end) GFX.stand(d.k + (d.big ? 'B' : '') + '0', d.x, 0, d.z, { s: d.big ? 0.95 : 0.9, edge: [0.4 + p, 1.4 + p * 0.5, 1.7], rot: Math.sin(clock * 3 + d.x) * 0.16, light: TOWN.light(d.x, d.z) })
    GFX.spark(GFX.fx, 8, d.x, 1.9, d.z, d.big ? 1.9 : 1.2, 5.4, [0.2, 0.75, 1.0], 0.42, 1); GFX.spark(GFX.fx, 3, d.x, 0.05, d.z, d.big ? 2.3 : 1.6, d.big ? 2.3 : 1.6, CALM, 0.5 + p * 0.4, 1, 0, 0.13)
    for (let i = 0; i < 3; i++) { const a = clock * 4 + (i / 3) * TAU; GFX.icon(GFX.fx, 'soul1', d.x + Math.cos(a) * 0.5, (d.big ? 3.2 : 1.9), d.z + Math.sin(a) * 0.25, 0.75, 1, 0.3, 0, [1.3, 1.3, 0.6]) }
  }
  for (const f of fires) GFX.spark(GFX.fx, 6, f.x, 0.05, f.z, f.r * 2.6, f.r * 2.6, [1.4, 0.45, 0.08], Math.min(1, (f.life - f.t) * 2, f.t * 6), 0.85)
  if (fires.length) { const f = fires.at(-1); lamp(f.x, 0.6, f.z, [1.6, 0.6, 0.2], 3) }
  for (const s of souls) if (see(s.x, s.z)) { const n = s.v > 12 ? 2 : s.v > 3 ? 1 : 0; GFX.icon(GFX.fx, 'soul' + n, s.x, 0.35 + Math.sin(clock * 4 + s.x * 3) * 0.08, s.z, 0.85, 1, 0.35); GFX.spark(GFX.fx, 1, s.x, 0.3, s.z, 0.75, 0.75, [[0.2, 0.7, 1.1], [0.35, 1.1, 0.3], [1.2, 0.3, 0.5]][n], 0.4, 1) }
  for (const i of items) {
    if (i.k !== 'chest' && i.t > 44 && Math.floor(clock * 8) % 2) continue; const c = i.k === 'chest' ? GOLD : TOOL[i.k][3], y = 0.85 + Math.sin(clock * 3 + i.x) * 0.09
    GFX.spark(GFX.fx, 8, i.x, 1.9, i.z, 1.1, 5.2, c, 0.3, 1); GFX.spark(GFX.fx, 3, i.x, 0.05, i.z, 1.5, 1.5, c, 0.6, 1, 0, 0.16); GFX.spark(GFX.fx, 1, i.x, y, i.z, 1.8, 1.8, c, 0.35, 1); GFX.icon(GFX.fx, i.k, i.x, y, i.z, 1.75)
  }
  if (run.ward > 0) { const n = run.ward; GFX.spark(GFX.fx, 3, me.x, 0.07, me.z, 2.3, 2.3, [1.5, 0.55, 0.25], 0.8, 1, 0, 0.08); GFX.spark(GFX.fx, 2, me.x, 0.8, me.z, 2.1, 2.1, [1, 0.5, 0.3], 0.16, 1, 0, 0.3, 0.1); for (let j = 0; j < n; j++) { const a = clock * 2.2 + (j / n) * TAU; GFX.icon(GFX.fx, 'ofuda', me.x + Math.cos(a) * 1.05, 0.95 + Math.sin(clock * 3 + j) * 0.1, me.z + Math.sin(a) * 1.05, 0.95, 1, 0.15) } }
  for (const g of ghosts) GFX.stand(HERO[run.hero][3] + (Math.abs(me.rx) > 0.6 ? 'S' : me.rz < 0 ? 'B' : 'F') + '1', g.x, 0, g.z, { edge: [0.5, 1.3, 1.6], tint: [0.4, 0.9, 1.3], fade: 0.75 - g.t * 2, flip: me.rx < 0, light: 8, s: 1.05 })
  for (const o of zones) { const k = Math.min(1, o.t * 5, (o.life - o.t) * 2), p = 0.5 + 0.5 * Math.sin(clock * 5); GFX.stand('toro0' in ART.f ? 'toro0' : 'toro', o.x, 0, o.z, { s: 0.85, edge: GOLD, light: TOWN.light(o.x, o.z), fade: k * 1.1 }); GFX.spark(GFX.fx, 2, o.x, 0.05, o.z, o.r * 2 * k, o.r * 2 * k, [1.4, 0.75, 0.25], 0.42, 0.7, 0, 0.08, 0.35 + p * 0.15); lamp(o.x, 1.5, o.z + 0.5, [2, 1.1, 0.4], 8); GFX.spark(GFX.fx, 1, o.x, 1, o.z, 3, 3, [1.3, 0.7, 0.2], 0.4 * k, 1) }
  if (run.decoy) { const o = run.decoy, q = o.t < 1.2 ? Math.sin(clock * 40) * 0.05 : 0; GFX.stand('jizo', o.x + q, 0, o.z, { s: 1.15, edge: GOLD, light: TOWN.light(o.x, o.z), flash: o.t < 1.2 && Math.floor(clock * 10) % 2 ? 0.5 : 0 }); GFX.spark(GFX.fx, 3, o.x, 0.05, o.z, 1.8 + Math.sin(clock * 5) * 0.2, 1.8, GOLD, 0.7, 1, 0, 0.14) }
  if (who('yuki') && mode === 'play') GFX.spark(GFX.fx, 2, me.x, 0.04, me.z, 5, 5, [0.35, 0.8, 1.3], 0.13, 0.9, 0, 0.06, 0.4)
  for (const a of troop) if (a.lash > 0) { const u = 1 - a.lash / 0.24, r = [2.4, 3.4, 3.4, 3.8, 4.2][a.t], w = a.t ? 2.4 : 1.05; for (let i = 1; i < 9; i++) { const g = a.lg - w + 2 * w * u - (1 - i / 8) * 0.5, l = (r * i) / 8; GFX.spark(GFX.fx, 1, a.x + Math.cos(g) * l, 1.1, a.z + Math.sin(g) * l, 0.5, 0.5, [1.5, 1.05, 0.8], 0.9, 0.4) } }
  if (lvl('lamp') && mode === 'play') { const r = (1.5 + 0.2 * lvl('lamp')) * area() * 2; GFX.spark(GFX.fx, 2, me.x, 0.04, me.z, r, r, [1.3, 0.6, 0.15], 0.22 + 0.05 * Math.sin(clock * 7), 0.9, 0, 0.1, 0.4) }
  if (run.rush > 0) for (const a of troop) GFX.spark(GFX.fx, 3, a.x, 0.05, a.z, 1.5, 1.5, [1.6, 1, 0.3], 0.5 + 0.3 * Math.sin(clock * 16), 1, 0, 0.18)
  if (run.rage > 0) { GFX.spark(GFX.fx, 7, me.x, 0.06, me.z, 3.4, 3.4, [1.3, 0.35, 1], 0.5, 1, 0, -clock * 5); for (const a of troop) if (Math.random() < 0.09 && see(a.x, a.z)) fx(1, a.x + rnd(0.4, -0.4), rnd(1.2, 0.3), a.z, 0.34, [1.3, 0.3, 1.1], 0.45, { vy: 2 }) }
  for (const w of webs) { const k = Math.min(1, w.t * 6, (w.life - w.t) * 3); GFX.spark(GFX.fx, 7.35, w.x, 0.06, w.z, w.r * 2 * k, w.r * 2 * k, [1.15, 1.15, 1.35], 0.9 * k, 0.5, w.rot); GFX.spark(GFX.fx, 2, w.x, 0.05, w.z, w.r * 2 * k, w.r * 2 * k, [0.7, 0.6, 1.1], 0.22, 0.6, 0, 0.1, 0.5) }
  for (const o of drops) { const u = Math.min(1, o.t / 0.38); GFX.stand(o.k, o.x, 8.5 * (1 - u * u), o.z, { s: o.s, edge: GOLD, light: 8.3, rot: Math.sin(o.t * 30) * 0.08 }) }
  for (const s of shots) { if (!see(s.x, s.z)) continue; if (s.kind === 'lion') { GFX.stand('komaD' + (Math.floor(s.t * 14) & 3), s.x, 0, s.z, { s: 0.85, edge: [1.3, 1, 0.45], tint: [0.8, 0.95, 1.2], fade: Math.min(0.8, s.t * 6, s.life * 3), flip: s.vx > 0, light: 8.3 }); continue } if (s.kind === 'slab') { GFX.stand('slab', s.x, 0, s.z, { s: 0.95 * s.s, sy: Math.min(1, s.t * 9, s.life * 6), edge: [0.9, 0.75, 0.4], light: 8.3 }); continue } if (s.whirl) { for (let j = 0; j < 4; j++) GFX.spark(GFX.fx, 7, s.x, 0.15 + j * 0.45, s.z, s.whirl * (1.2 + j * 0.35), s.whirl * (1.2 + j * 0.35), [0.5, 1.3, 1.3], 0.55 * Math.min(1, s.life * 3), 0.7, 0, clock * 9 + j); continue } const a = -Math.atan2(s.vz, s.vx); GFX.icon(GFX.fx, s.kind, s.x, s.y, s.z, 1.25 * s.s, 1, 0.45, s.kind === 'water' ? a : clock * 6); GFX.spark(GFX.fx, 1, s.x, s.y, s.z, 1.1 * s.s, 1.1 * s.s, SHINE[s.kind], 0.2, 1) }
  for (const f of fxs) { if (f.seg) { const [x0, y0, x1, y1] = f.seg, sy = (y1 - y0) * 0.645, l = hyp(x1 - x0, sy); GFX.spark(GFX.fx, 9.5, (x0 + x1) / 2, (y0 + y1) / 2, f.z, 0.11, l + 0.05, f.c, 1 - f.t / f.life, 1, -Math.atan2(x1 - x0, sy)); continue } const u = f.t / f.life, a = f.tele ? 0.55 + 0.45 * u : (1 - u) * f.a; GFX.spark(GFX.fx, f.mode, f.x, f.y, f.z, f.w, f.h, f.c, f.tele ? a * f.a : a, f.add, f.rot, f.p, f.tele && f.mode === 2 ? 0.1 + 0.35 * u : f.q); if (f.tele && f.mode === 2) GFX.spark(GFX.fx, 2, f.x, f.y + 0.01, f.z, f.w * u, f.w * u, [1.6, 0.35, 0.2], 0.3, 0.5, 0, 0.1, 1) }
  // enemy fire always reads above everything else on the ground
  for (const b of bolts) { GFX.spark(GFX.over, 1, b.x, 0.7, b.z, 1.3 * b.s, 1.3 * b.s, [1.4, 0.12, 0.3], 0.75, 0.8); GFX.icon(GFX.over, b.k, b.x, 0.7, b.z, 1.35 * b.s, 1, 0.1, clock * 7, [1.3, 0.75, 0.9]) }
  for (const n of nums) { const s = String(n.v), z = n.crit ? 1.6 : 0.95, u = n.t / 0.7; for (let i = 0; i < s.length; i++) GFX.icon(GFX.over, 'd' + s[i], n.x + (i - (s.length - 1) / 2) * 0.24 * z, n.y + u * 0.9, n.z, z, Math.min(1, 3 - u * 3), 0, 0, n.crit ? [1.6, 1.1, 0.3] : [1, 1, 1]) }
  if (mode === 'play' && !dawn) { GFX.spark(GFX.over, 9, me.x, 0, me.z + 0.42, 1.36, 0.17, [0.04, 0.02, 0.06], 0.85, 0); const p = me.hp / me.max; GFX.spark(GFX.over, 9, me.x - 0.65 * (1 - p), 0, me.z + 0.42, 1.3 * p, 0.1, p < 0.3 ? [1.5, 0.25, 0.2] : [0.45, 1.25, 0.5], 1, 0) }
  petals(dt)
  let env = sky(); if (frozen()) env = mix(env, STILL, Math.min(1, run.stop * 2, (run.stopM - run.stop) * 6) * 0.75); env.time = clock; lights.sort((a, b) => (b.w ?? 99) - (a.w ?? 99)); GFX.render(env, TOWN.near(cam.x, cam.z), lights, [me.x, me.z], hurtFlash)
}
const leaf = Array.from({ length: 34 }, () => [rnd(14), rnd(8), rnd(26), rnd(TAU)])
function petals(dt) { for (const p of leaf) { p[0] += dt * (0.5 + Math.sin(clock + p[3]) * 0.4); p[1] -= dt * 0.5; if (p[1] < 0) p[1] += 8; const x = cam.x - 7 + ((((p[0] - cam.x) % 14) + 14) % 14), z = cam.z - 18 + ((((p[2] - cam.z) % 26) + 26) % 26); GFX.spark(GFX.fx, dawn || p[3] < 4.4 ? 9 : 1, x, p[1], z, p[3] < 4.4 ? 0.1 : 0.3, p[3] < 4.4 ? 0.06 : 0.3, p[3] < 4.4 ? [0.95, 0.62, 0.75] : [0.9, 1.1, 0.3], p[3] < 4.4 ? 0.85 : 0.5 + 0.5 * Math.sin(clock * 2 + p[3] * 9), p[3] < 4.4 ? 0 : 1, clock * 2 + p[3]) } }

// ---- page
function portrait(k, t) { const f = ART.f[k + SKIN[t] + '0'], c = document.createElement('canvas'); c.width = f[2]; c.height = f[3]; c.getContext('2d').drawImage(GFX.tex.colorImg, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); c.style.setProperty('--w', f[2]); return c }
let trayKey = ''
function tray() {
  const g = new Map(); for (const a of troop) g.set(a.k + a.t, (g.get(a.k + a.t) || 0) + 1)
  const key = [...g].join() + cap() + troop.map((a) => a.fed || 0).join(); if (key === trayKey) return; trayKey = key
  $('tray').replaceChildren(...[...g].sort((a, b) => b[0].at(-1) - a[0].at(-1)).map(([id, n]) => { const d = document.createElement('div'), t = +id.at(-1), k = id.slice(0, -1); d.className = 't' + t; d.append(portrait(k, t)); const p = document.createElement('span'); const e = t > 1 ? troop.find((a) => a.k === k && a.t === t).fed : 0, lo = e < KING ? 0 : e < GOD ? KING : nextAt(e) - LORE.STEP; p.innerHTML = t < 2 ? [0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('') : `${RANK[t]}${dan(e) > 1 ? kan(dan(e)) : ''}<u><s style="width:${((e - lo) / (nextAt(e) - lo)) * 100}%"></s></u>`; d.append(p); d.title = nameOf(k, t); return d }))
  $('count').textContent = `行列 ${troop.length}／${cap()}`
}
let hudKey = ''
function hud() {
  const left = run.endless ? -Math.floor(time) : Math.max(0, Math.ceil(420 - time)), b = (run.bosses || []).find((o) => o.hp > 0), key = [left, me.lv, Math.round((me.xp / me.need) * 200), b ? Math.round((b.hp / b.max) * 300) : '', run.kills, !!dawn].join()
  if (key === hudKey) return; hudKey = key
  $('xp').style.transform = `scaleX(${me.xp / me.need})`; $('lv').textContent = kan(me.lv) + 'の位'; $('left').textContent = run.endless ? `${(-left / 60) | 0}:${String(-left % 60).padStart(2, '0')}` : left ? `${(left / 60) | 0}:${String(left % 60).padStart(2, '0')}` : dawn ? '夜明け' : '丑三つ時'; $('lt').textContent = run.endless ? `終わらない夜　第${kan(run.night)}夜` : left ? '丑三つ時まで' : dawn ? '' : '夜明けは近い'; $('kills').textContent = `祓い ${run.kills}`; $('boss').hidden = !b; if (b) $('bh').style.transform = `scaleX(${b.hp / b.max})`
}
let buffKey = ''
function status() { // what is in force, and where things lie beyond the edge
  const on = []; if (run.stop > 0) on.push(['glass', run.stop / run.stopM]); if (run.rage > 0) on.push(['club', run.rage / run.rageM]); if (run.ward > 0) on.push(['ofuda', run.ward]); const key = on.map((o) => o[0] + (o[0] === 'ofuda' ? o[1] : '')).join()
  if (key !== buffKey) { buffKey = key; $('buffs').replaceChildren(...on.map(([k, v]) => { const d = document.createElement('div'); d.append(plain(k)); const s = document.createElement('span'); s.innerHTML = TOOL[k][4] + (k === 'ofuda' ? ` ${'●'.repeat(v)}` : '<u><s></s></u>'); d.append(s); return d })) }
  on.forEach(([k, v], i) => { const s = $('buffs').children[i]?.querySelector('s'); if (s) s.style.width = v * 100 + '%' })
  const c = clamp(run.cool / coolM(), 0, 1), ready = c <= 0; $('cast').style.setProperty('--c', (c * 360).toFixed(0) + 'deg'); if ($('cast').classList.contains('ready') !== ready) { $('cast').classList.toggle('ready', ready); $('cs').textContent = '' } if (!ready) { const s = String(Math.ceil(run.cool)); if ($('cs').textContent !== s) $('cs').textContent = s }
  const W = GFX.W, H = GFX.H, far = [...items.filter((i) => i.far || i.k === 'chest').map((i) => [i.k, i.x, i.z]), ...dazed.filter((d) => d.big).map((d) => [d.k + 'B0', d.x, d.z])].map(([k, x, z]) => [k, ...GFX.toScreen(x, 0.6, z)]).filter(([, x, y]) => x < 8 || x > W - 8 || y < 70 || y > H - 110).slice(0, 5), box = $('marks')
  while (box.children.length > far.length) box.lastChild.remove()
  far.forEach(([k, x, y], i) => { let d = box.children[i]; if (d?.dataset.k !== k) { const n = document.createElement('div'); n.dataset.k = k; n.append(plain(k), document.createElement('i')); d ? d.replaceWith(n) : box.append(n); d = n } const cx = clamp(x, 26, W - 26), cy = clamp(y, 118, H - 165); d.style.transform = `translate(${cx}px,${cy}px)`; d.lastChild.style.transform = `rotate(${Math.atan2(y - cy, x - cx)}rad)` })
}
const plain = (k) => { const f = ART.f[k], c = document.createElement('canvas'); c.width = f[2]; c.height = f[3]; c.getContext('2d').drawImage(GFX.tex.colorImg, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); return c }
function reset() {
  webs = []; drops = []; zones = []; ghosts = []; me.rush = 0; foes = []; dazed = []; troop = []; shots = []; bolts = []; souls = []; items = []; fires = []; fxs = []; nums = []; later = []; time = 0; dawn = 0; slowmo = 0; shake = 0; hurtFlash = 0
  Object.assign(me, { x: 3.5, z: 19.5, dx: 0, dz: 1, hd: Math.PI / 2, vx: 0, vz: 0, hp: 100, max: 100, lv: 1, xp: 0, need: need(1), inv: 0, flash: 0, walk: 0, ring: 0.6 }); trail = Array.from({ length: 60 }, (_, i) => [me.x, me.z - 9 + i * 0.15])
  run = { f: {}, kills: 0, hits: 0, bud: 0, ev: 0, bosses: [], since: 0, last: 0, xp: 0, ups: 0, by: {}, met: new Set(), fresh: [], long: 0, fused: 0, top: 0, stop: 0, stopM: 1, rage: 0, rageM: 1, ward: 0, drop: 0, lay: 14, used: {}, act: save.act, pas: save.pas, cool: 0, casts: 0, rush: 0, glow: 0, stood: 0, hero: save.hero, deep: save.deep, rolls: up('roll'), cast: tonight([save.mate, up('friend') ? save.friend : '', save.hero === 'neko' ? 'onibi' : '']), lords: [], paid: 0, night: 0, dusk: 0, decoy: null, taught: 0 }; trayKey = hudKey = ''; buffKey = '-'; $('marks').replaceChildren(); $('boss').hidden = true; $('say').classList.remove('on'); TOWN.flow(me.x, me.z)
}
const show = (m) => { mode = m; document.body.dataset.mode = m }
function start() { audio(); reset(); me.hp = me.max = 110 + 10 * up('oil') - (who('tengu') ? 15 : who('neko') ? 25 : 0); if (who('neko')) for (let i = 0; i < 2; i++) join('onibi', 0, me.x, me.z - 1, true); if (YOKAI[save.friend]) for (let i = 0; i < up('friend'); i++) join(save.friend, 0, me.x, me.z - 1, true); $('ck').textContent = ACTIVE[run.act][0]; $('cast').setAttribute('aria-label', `技：${ACTIVE[run.act][1]}`); if (has('pack')) for (const k of [run.cast.karakasa, run.cast.hitotsu]) join(k, 0, me.x, me.z - 1, true); cam.x = me.x; cam.z = me.z; join(YOKAI[save.mate] ? save.mate : 'chochin', 0, me.x, me.z - 1, true); tray(); hud(); show('play'); say(`指をすべらせて歩く<small>攻撃は行列がひとりでに行う。右下で「${ACTIVE[run.act][1]}」</small>`, 5.5) }
// what a night was worth; paid once at dawn and topped up if the walk goes on
const worth = () => Math.floor((run.kills / 60 + time / 10 + run.lords.reduce((s, k) => s + (k === 'wheel' ? 10 : 30), 0) + troop.reduce((s, a) => s + (a.t === 4 ? 12 : a.t === 3 ? 5 : 0), 0)) * (1 + 0.3 * run.deep) * (1 + 0.1 * up('luck')))
function over(won, left) {
  if (mode === 'end') return; const best = Math.round(Math.min(time, 600)); const first = best > save.best; save.best = Math.max(save.best, best); const deeper = won && run.deep === save.deepest && save.deepest < 9; if (won) save.wins++; if (deeper) save.deepest++
  const w = worth(), got = Math.max(0, w - run.paid); run.paid = Math.max(run.paid, w); save.virtue += got; const top = [...troop].sort((a, b) => b.t - a.t || b.fed - a.fed)[0]; if (top) save.friend = top.k
  const far = run.endless && time > save.far; if (far) save.far = Math.round(time); if (run.endless) save.nights = Math.max(save.nights, run.night); keep(); show('end'); stick.on = false
  $('ev').innerHTML = `徳を <b>${got}</b> 積んだ<small>いまの徳 ${save.virtue}</small>`; $('more').hidden = !won; $('again').classList.toggle('line', !!won); $('again').textContent = won ? 'もう一度はじめから' : 'もう一度歩く'; $('ed').textContent = deeper ? `深さ${kan(save.deepest)}の夜がひらいた` : ''
  $('et').textContent = won ? '夜明け' : left ? 'ここまで' : '灯が消えた'; $('es').innerHTML = [['歩いた時間', `${(time / 60) | 0}分${Math.floor(time % 60)}秒${first && !won ? '（最長）' : ''}`], ...(run.endless ? [['終わらない夜', `第${kan(run.night)}夜${far ? '（最長）' : ''}`]] : []), ['祓った妖怪', run.kills + '体'], ['いちばん長い行列', run.long + '体'], ['合体', run.fused + '回'], ...(run.top > 2 ? [['いちばん育った妖怪', (() => { const a = [...troop].sort((a, b) => b.fed - a.fed)[0]; return nameOf(a.k, a.t) + (dan(a.fed) > 1 ? kan(dan(a.fed)) + '段' : '') })()]] : [])].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')
  const g = new Map(); for (const a of troop) g.set(a.k + a.t, (g.get(a.k + a.t) || 0) + 1); $('walk').replaceChildren(...[...g].sort((a, b) => b[0].at(-1) - a[0].at(-1)).map(([id, n]) => { const d = document.createElement('figure'); d.append(portrait(id.slice(0, -1), +id.at(-1))); const c = document.createElement('figcaption'); c.textContent = '×' + n; d.append(c); return d }))
  $('eg').textContent = run.fresh.length ? '図鑑に加わった妖怪：' + run.fresh.join('、') : won ? 'ここで終えても、夜明けをこばんで歩き続けてもいい。' : bestHint()
  if (won) sfx('win', 1, () => [0, 5, 7, 12, 17, 19, 24].forEach((s, i) => tone(293.7 * 2 ** (s / 12), 0.9, 0.07, 'triangle', 0, ac.currentTime + i * 0.14))); else sfx('lose', 1, () => [12, 8, 7, 1, 0].forEach((s, i) => tone(146.8 * 2 ** (s / 12), 0.7, 0.08, 'triangle', 0, ac.currentTime + i * 0.2)))
}
const bestHint = () => (!run.fused ? '同じ妖怪が三体そろうと合体する。種類をしぼると早い。' : run.top < 3 && time > 240 ? '極になった妖怪は、同じ妖怪に触れるたびに育つ。ひとつの種類を集めて王をめざそう。' : time < 210 ? '行列の輪の中へ逃げこむと、妖怪たちが壁になってくれる。' : time < 420 ? '強敵は倒すとそのまま仲間になる。逃げずに引きつけよう。' : '赤い輪の外へ、早めに横へ歩こう。')
function title() {
  reset(); show('title'); me.x = 3.5; me.z = 3.5; cam.x = me.x; cam.z = me.z; trail = []; for (let i = 0; i < 90; i++) trail.push([3.5 - 13.5 + i * 0.15, 3.5])
  for (const [k, t] of [['fox', 4], ['hitotsu', 3], ['chochin', 0], ['kappa', 0], ['hitotsu', 0], ['karakasa', 1], ['itachi', 0], ['karakasa', 0], ['tanuki', 0], ['koma', 1], ['oni', 0], ['onibi', 0], ['onibi', 0], ['chochin', 0], ['fox', 0]]) troop.push({ k, t, x: me.x - rnd(8, 1), z: me.z, cd: 9, fed: 0, age: 1, hop: 0, a: rnd(TAU), face: 0 })
  $('intro').hidden = save.wins > 0; $('deep').hidden = !save.deepest; $('deep').innerHTML = `<span>夜の深さ　${save.deep ? kan(save.deep) : '浅い'}</span><small>${save.deep ? `敵が強く、徳 +${save.deep * 30}%` : '変える'}</small>`; $('shrine').textContent = `社（徳 ${save.virtue}）`
  $('rec').textContent = save.wins ? `夜明け ${save.wins}回${save.far ? `　終わらない夜 ${(save.far / 60) | 0}分${save.far % 60}秒（第${kan(save.nights)}夜）` : ''}` : save.best ? `最長 ${(save.best / 60) | 0}分${save.best % 60}秒` : ''; $('gt').textContent = `${HERO[save.hero][0]}／${ACTIVE[save.act][1]}／${PASSIVE[save.pas][1]}`; label()
}
function stroll(dt) { me.dx = 1; me.dz = 0; me.vx = 1.4; me.hd = 0; me.x += 1.4 * dt; me.walk += dt * 0.9; if (me.x > 131.5) { me.x -= 64; cam.x -= 64; for (const a of troop) a.x -= 64; for (const p of trail) p[0] -= 64; for (const f of fxs) f.x -= 64 } march(dt) }
function openGear() {
  show('gear'); $('gv').textContent = `徳 ${save.virtue}`
  const list = (box, all, key, bag) => $(box).replaceChildren(...Object.entries(all).map(([k, v]) => {
    const hero = key === 'hero', cost = hero ? v[2] : v[4] || 0, mine = !cost || save[bag].includes(k), b = document.createElement('button'); b.setAttribute('aria-pressed', save[key] === k); b.className = mine ? '' : 'lock'
    b.innerHTML = `${hero ? '<i></i>' : `<b class="seal">${v[0]}</b>`}<span><strong>${v[hero ? 0 : 1]}</strong>${v[hero ? 1 : 2]}${!hero && v[3] ? `<em>${v[3]}秒ごと</em>` : ''}${mine ? '' : `<em>${save.virtue >= cost ? `徳 ${cost} で迎える` : `徳 ${cost}（あと${cost - save.virtue}）`}</em>`}</span>`
    if (hero) b.querySelector('i').append(plain(v[3] + 'F0'))
    b.onclick = () => { audio(); if (!mine) { if (save.virtue < cost) return tone(180, 0.16, 0.06, 'square'); save.virtue -= cost; save[bag].push(k); [0, 4, 7, 12].forEach((s, i) => tone(523 * 2 ** (s / 12), 0.3, 0.06, 'triangle', ac ? ac.currentTime + i * 0.07 : 0)) } save[key] = k; keep(); tone(700, 0.15, 0.05); const y = $('gearp').scrollTop; openGear(); $('gearp').scrollTop = y }; return b
  }))
  $('mates').replaceChildren(...KEYS.map((k) => { const b = document.createElement('button'), met = save.book[k] !== undefined; b.append(portrait(k, 0)); b.disabled = !met; b.setAttribute('aria-pressed', save.mate === k); b.setAttribute('aria-label', met ? nameOf(k, 0) : 'まだ出会っていない'); b.onclick = () => { audio(); save.mate = k; keep(); tone(700, 0.15, 0.05); const y = $('gearp').scrollTop; openGear(); $('gearp').scrollTop = y }; return b })); $('mt').innerHTML = `<b>${nameOf(save.mate, 0)}</b>${YOKAI[save.mate].act[0]}`
  list('whos', HERO, 'hero', 'heroes'); list('acts', ACTIVE, 'act', 'own'); list('pass', PASSIVE, 'pas', 'own')
}
function openShrine() {
  show('shrine'); $('sv').textContent = `徳 ${save.virtue}`
  $('offers').replaceChildren(...Object.entries(SHRINE).map(([k, v]) => {
    const n = up(k), cost = v[3][n], b = document.createElement('button'); b.className = cost === undefined ? 'full' : ''; b.disabled = cost === undefined || save.virtue < cost
    b.innerHTML = `<b class="seal">${v[0]}</b><span><strong>${v[1]}</strong>${v[2]}${k === 'friend' && YOKAI[save.friend] ? `<br>いまは${nameOf(save.friend, 0)}` : ''}<em>${v[3].map((_, i) => (i < n ? '●' : '○')).join('')}　${cost === undefined ? 'すべて納めた' : `徳 ${cost}`}</em></span>`
    b.onclick = () => { audio(); save.virtue -= cost; save.up[k] = n + 1; keep(); sfx('bell2', 0.05, () => { tone(1320, 0.7, 0.05, 'sine'); tone(660, 0.9, 0.05, 'sine') }); const y = $('shrinep').scrollTop; openShrine(); $('shrinep').scrollTop = y }; return b
  }))
}
function openBook() {
  show('book'); let n = 0; $('pages').replaceChildren(...KEYS.map((k) => {
    const top = save.book[k] ?? -1, li = document.createElement('li'), row = document.createElement('div'), p = document.createElement('p')
    for (const t of [0, 1, 3, 4]) { const c = portrait(k, t); if (top >= t) n++; else c.className = 'no'; row.append(c) }
    p.innerHTML = top < 0 ? '<b>？</b>まだ出会っていない' : `<b>${nameOf(k, top)}</b>${top < 3 ? YOKAI[k].act[Math.min(1, top)] : top === 3 ? HIGH[k][0] : `奥義「${HIGH[k][1]}」：${HIGH[k][2]}`}`; li.append(row, p); return li
  })); $('bc').textContent = `${kan(KEYS.length * 4)}の姿のうち ${n}`
  $('tools').replaceChildren(...Object.entries(TOOL).map(([k, T]) => { const li = document.createElement('li'), has = save.tools.includes(k), c = plain(k), p = document.createElement('p'); if (!has) c.className = 'no'; p.innerHTML = has ? `<b>${T[0]}</b>${T[1]}` : `<b>？</b>${T[4]}の道具`; li.append(c, p); return li }))
}
const label = () => { document.querySelectorAll('.snd').forEach((b) => (b.textContent = '音 ' + (save.snd ? '入' : '切'))); document.querySelectorAll('.gfx').forEach((b) => (b.textContent = '画質 ' + ['軽', '中', '高'][GFX.quality])) }
document.querySelectorAll('.snd').forEach((b) => (b.onclick = () => { save.snd = save.snd ? 0 : 1; keep(); if (save.snd) audio(); else ac?.suspend(); label() }))
document.querySelectorAll('.gfx').forEach((b) => (b.onclick = () => { GFX.quality = (GFX.quality + 2) % 3; save.q = GFX.quality; keep(); fit(); label() }))
$('play').onclick = $('again').onclick = start; $('home').onclick = $('bb').onclick = $('gb').onclick = $('sb').onclick = title; $('quit').onclick = () => (time < 15 ? title() : over(false, true)); $('more').onclick = onward; $('shrine').onclick = $('toShrine').onclick = () => { audio(); openShrine() }; $('deep').onclick = () => { audio(); save.deep = (save.deep + 1) % (save.deepest + 1); keep(); tone(500 + save.deep * 60, 0.15, 0.05); title() }; $('gear').onclick = () => { audio(); openGear() }; $('cast').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); cast() }); $('cast').onclick = (e) => { if (!e.detail) cast() }; $('book').onclick = () => { audio(); openBook() }
const rest = () => { if (mode === 'play') { show('rest'); label(); $('tonight').replaceChildren(...bill().map((k) => { const d = document.createElement('figure'), c = portrait(k, 0), n = document.createElement('figcaption'); const met = run.met.has(k) || save.book[k] !== undefined; if (!met) c.className = 'no'; n.textContent = met ? nameOf(k, 0) : '？'; d.append(c, n); return d })); const l = Object.entries(run.f); $('own').textContent = `${HERO[run.hero][0]}　技「${ACTIVE[run.act][1]}」　心得「${PASSIVE[run.pas][1]}」${run.deep ? `　深さ${kan(run.deep)}` : ''}`; $('pl').innerHTML = l.length ? l.map(([k, v]) => `<li><b>${FUDA[k][0]}</b>${FUDA[k][1]} ×${v}</li>`).join('') : '<li>お札はまだない</li>' } else if (mode === 'rest') { show('play'); audio() } }
$('stop').onclick = $('cont').onclick = rest
const st = $('stage'), knob = $('knob'); let pid = null, px = 0, py = 0
st.addEventListener('pointerdown', (e) => { if (e.target.closest('button') || mode !== 'play') return; audio(); pid = e.pointerId; px = e.clientX; py = e.clientY; stick.on = true; stick.x = stick.z = 0; try { st.setPointerCapture(pid) } catch {} aim(e) })
const aim = (e) => { let a = e.clientX - px, b = e.clientY - py; const l = hyp(a, b), M = 44; if (l > M) { px += (a / l) * (l - M); py += (b / l) * (l - M); a = (a / l) * M; b = (b / l) * M } const m = hyp(a, b) / M, k = m < 0.16 ? 0 : Math.min(1, m * 1.5) / (m || 1); stick.x = (a / M) * k; stick.z = (b / M) * k; const r = st.getBoundingClientRect(); knob.style.transform = `translate(${px - r.left}px,${py - r.top}px)`; knob.firstElementChild.style.transform = `translate(${a}px,${b}px)`; knob.hidden = false }
st.addEventListener('pointermove', (e) => { if (e.pointerId === pid && stick.on) aim(e) })
const lift = (e) => { if (e.pointerId === pid) { pid = null; stick.on = false; stick.x = stick.z = 0; knob.hidden = true } }
st.addEventListener('pointerup', lift); st.addEventListener('pointercancel', lift); st.addEventListener('lostpointercapture', lift); st.addEventListener('contextmenu', (e) => e.preventDefault())
const MAP = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd', w: 'w', a: 'a', s: 's', d: 'd' }
addEventListener('keydown', (e) => { const k = MAP[e.key] || MAP[e.key.toLowerCase()]; if (k && mode === 'play') { keys.add(k); audio(); e.preventDefault() } if (e.key === ' ' && mode === 'play') { cast(); e.preventDefault() } if (e.key === 'Escape') rest(); if (mode === 'choose' && '123'.includes(e.key)) $('strips').children[e.key - 1]?.click() })
addEventListener('keyup', (e) => { const k = MAP[e.key] || MAP[e.key.toLowerCase()]; if (k) keys.delete(k) }); addEventListener('blur', () => { keys.clear(); if (mode === 'play') rest() })
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') rest(); ac?.suspend() } else if (save.snd) ac?.resume() })
const fit = () => { const r = st.getBoundingClientRect(); if (r.width && r.height) GFX.resize(r.width, r.height, devicePixelRatio || 1) }
let last = 0, slow = 0, seen = 0
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; if (document.hidden) return; const dt = Math.min(0.05, raw)
  if (raw < 0.2) { slow = slow * 0.97 + raw * 0.03; if (++seen > 150 && slow > 0.027 && GFX.quality > 0 && save.q === null) { GFX.quality--; fit(); label(); seen = 0; slow = 0.016 } }
  advance(dt); if (mode !== 'load') paint(dt); music()
}
function advance(dt) {
  if (mode === 'title') stroll(dt)
  if (mode === 'play' || (mode === 'end' && dawn)) { let g = dt; if (slowmo > 0) { slowmo -= dt; g *= 0.25 } if (mode === 'play') { const n = Math.ceil(g / 0.0175); for (let i = 0; i < n && mode === 'play'; i++) tick(g / n); hud(); status() } else march(dt) }
  if (mode !== 'rest' && mode !== 'choose') effects(dt)
}
if (window.TEST || ['localhost', '127.0.0.1'].includes(location.hostname)) window.proto = { me, stick, tick, paint, advance, cast, onward, openShrine, openGear, grow, scale, hush, pick, drop, wound, status, toolsOf: () => TOOL, start, title, hud, tray, join, choose, take, over, bossIn, foe, fit, openBook, lvl, cap, st: () => ({ mode, time, foes, dazed, troop, souls, items, bolts, fires, shots, fxs, run, dawn }), go(t) { time = t; run.ev = EVENTS.findIndex((e) => e[0] > t); if (run.ev < 0) run.ev = EVENTS.length }, save: () => save }
;(async () => {
  try { await GFX.init($('cv')) } catch (e) { $('load').textContent = e.message === 'webgl2' ? 'この端末では立体の描画（WebGL2）が使えないため、表示できません。' : '読み込みに失敗しました。ページを開き直してください。'; console.error(e); return }
  if (save.q !== null) GFX.quality = save.q
  TOWN.build(); fit(); new ResizeObserver(fit).observe(st); title(); if (!window.TEST) requestAnimationFrame((t) => { last = t; frame(t) })
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {})
})()
