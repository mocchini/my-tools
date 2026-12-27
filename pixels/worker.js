import { TILE, MIN_BALLS, MAX_BALLS, STEP, BALL_R } from './config.js'
import { Game, newProgress } from './game.js'
import { Clock } from './clock.js'
import { openStore, loadGame, Saver, snapshot, encode, decode } from './storage.js'
import { compile, PART_IDS } from './parts.js'

let game, saver = null, clock = new Clock(), canSave = false, bench = false, avg = 0, slow = 0, saveT = 0, busy = false, colors = true
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0]
const send = (m, t = []) => postMessage(m, t)

async function init(o) {
  bench = o.bench
  if (bench) {
    game = new Game({ seed: 1 }); for (const id of PART_IDS) game.p.nodes[id] = 3; const s = game.sim
    for (const k of ['slot2', 'slot3', 'slot4', 'ball2', 'ball3', 'ball4', 'auto']) game.p.nodes[k] = 1
    const set = o.parts ? o.parts.split(',') : []
    s.setProfiles([compile(set, game.p.nodes)]); s.omni = true
    s.setLevels({ power: 20, count: 49, rate: 45, life: 24 }); s.auto = true
    if (o.dig) s.damage(2000, 1250, o.dig, 1e9)
    for (let i = 0; i < 20000; i++) { const a = i * 2.4, r = Math.random() * (o.dig || 50); s.spawn(2000 + Math.cos(a) * r, 1250 + Math.sin(a) * r, Math.cos(i), Math.sin(i), 16, 5 + Math.random() * 15, s.profiles[0]) }
    return send({ type: 'ready', status: 'new' })
  }
  let r = { snap: null, status: 'new' }
  try { const store = await openStore(); r = await loadGame(store); saver = new Saver(store) } catch { send({ type: 'error', message: '保存機能が使えません。このまま遊べますが、閉じると進行は消えます。' }) }
  if (r.status === 'broken' || r.status === 'unreadable') return send({ type: 'ready', status: r.status })
  start(r.snap); canSave = !!saver; send({ type: 'ready', status: r.status })
}
function start(snap) {
  game = new Game(snap ? { progress: merge(snap.progress), terrain: { mat: snap.mat, hp: snap.hp, remaining: 0 } } : { seed: seed() })
  saveT = 0
}
function merge(p) { const d = newProgress(); return { ...d, ...p, levels: { ...d.levels, ...p.levels }, total: { ...d.total, ...p.total }, map: { ...d.map, ...p.map } } }
async function save(notify) {
  if (!canSave || !game) return
  saveT = 0
  try { if ((await saver.save(() => snapshot(game))) && notify) send({ type: 'saved' }) } catch { send({ type: 'error', message: '保存に失敗しました。空き容量を確認してください。' }) }
}
// 1マス1バイト: 下位5ビット=材質、上位3ビット=残り耐久
function tilesOf(ids) {
  const s = game.sim, out = new Uint8Array(ids.length * TILE * TILE); let o = 0
  for (const id of ids) {
    const x0 = (id % s.TX) * TILE, y0 = ((id / s.TX) | 0) * TILE
    for (let j = 0; j < TILE; j++) { let q = (y0 + j) * s.w + x0; for (let i = 0; i < TILE; i++, q++, o++) { const m = s.mat[q]; if (m) out[o] = m | (s.hp[q] >> 5 << 5) } }
  }
  return out
}
function frame(m) {
  if (!game) return
  const s = game.sim, t0 = performance.now()
  if (m.aim) s.aim(m.aim.x, m.aim.y)
  s.setFiring(m.firing && !m.paused)
  const n = m.paused ? 0 : clock.advance(m.elapsed)
  for (let i = 0; i < n; i++) game.step()
  const simMs = performance.now() - t0
  if (n) { avg = avg * 0.95 + (simMs / n) * 0.05; slow++
    if (slow > 30) { slow = 0; if (avg > 9) s.maxBalls = Math.max(MIN_BALLS, Math.round(s.maxBalls * 0.85)); else if (avg < 5.5 && s.maxBalls < MAX_BALLS) s.maxBalls = Math.min(MAX_BALLS, Math.round(s.maxBalls * 1.06)) } }
  const ids = s.takeDirty(), tiles = tilesOf(ids)
  let extra = 0; for (const p of s.profiles) if (p.orbit) extra = 1
  const list = [], N = s.ballCount, balls = new Float32Array(N * 4)
  for (let i = 0; i < N; i++) { const p = s.prof[i]; balls[4 * i] = s.x[i]; balls[4 * i + 1] = s.y[i]; balls[4 * i + 2] = p.kind; balls[4 * i + 3] = Math.max(BALL_R, (p.radius + s.grow[i]) * (p.isChild ? 0.7 : 1)) }
  let sats = null
  if (extra) { let c = 0
    for (let i = 0; i < N && c < 3000; i++) { const p = s.prof[i]; if (!p.orbit) continue; const k = p.orbit.n, R = (9 + k) * p.area
      for (let q = 0; q < k; q++, c++) { const a = s.age[i] * 7 + (q * 6.2832) / k; list.push(s.x[i] + Math.cos(a) * R, s.y[i] + Math.sin(a) * R, p.kind, 1) } }
    sats = Float32Array.from(list) }
  const events = game.takeEvents(); if (events.some((e) => e.type === 'clear' || e.type === 'gold')) save(false)
  const { fx, lines } = s.takeFx(), F = Float32Array.from(fx), L = Float32Array.from(lines), p = game.p
  saveT += m.paused ? 0 : m.elapsed; if (saveT > 30) save(false)
  send({ type: 'frame', ids, tiles, balls, sats, ballCount: N, fx: F, lines: L, simMs: avg, density: Uint16Array.from(s.tiles), cannon: s.cannon, events,
    signal: s.signalT > 0, fever: s.feverT > 0, boost: game.boostT > 0, cool: { ...game.cool }, remaining: s.remaining, total: game.total, income: game.income, maxBalls: s.maxBalls,
    money: s.money, progress: { ...p } }, [tiles.buffer, balls.buffer, F.buffer, L.buffer])
}
onmessage = async ({ data: m }) => {
  if (m.type === 'init') return init(m)
  if (m.type === 'frame') return frame(m)
  if (m.type === 'reset') {
    try { if (saver) await saver.replace(null) } catch { send({ type: 'error', message: 'データを消せませんでした。今の進行はそのままです。' }); return send({ type: 'ready', status: game ? 'kept' : 'broken' }) }
    start(null); canSave = !!saver; save(false); return send({ type: 'ready', status: 'new' })
  }
  if (m.type === 'import') { try { const b = new Uint8Array(m.bytes), s = await decode(b); if (saver) await saver.replace(b); start(s); canSave = !!saver; send({ type: 'ready', status: 'imported' }) } catch { send({ type: 'error', message: 'このファイルは読み込めませんでした。今の進行はそのままです。' }) } return }
  if (!game) return
  if (m.type === 'buy') game.buy(m.key)
  else if (m.type === 'node') game.buyNode(m.id, m.ticket)
  else if (m.type === 'equip') game.equip(m.ball, m.slot, m.id)
  else if (m.type === 'mode') game.setMode(m.auto, m.omni)
  else if (m.type === 'use') { const r = game.use(m.id, m.x, m.y); send({ type: 'used', id: m.id, ok: !!r, result: typeof r === 'object' ? r : null, x: m.x, y: m.y }) }
  else if (m.type === 'full') game.sim.dirty.fill(1)
  else if (m.type === 'save') save(m.notify)
  else if (m.type === 'export') { const b = await encode(snapshot(game)); send({ type: 'export', bytes: b }, [b.buffer]) }
  else if (m.type === 'next') { if (game.nextMap(seed())) { send({ type: 'ready', status: 'next' }); save(false) } }
}
