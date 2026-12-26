import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, slotCount, ballKinds, ACHIEVEMENTS } from '../game.js'
import { NODES, NODE_IDS, visible } from '../tree.js'
import { snapshot, encode, decode, saveGame, loadGame } from '../storage.js'
import { Camera } from '../camera.js'
const mk = (o = {}) => new Game({ w: 400, h: 300, maxBalls: 300, seed: 9, ...o })
const rich = () => { const g = mk(); g.sim.money = 1e30; return g }
test('ツリーは全部取り切れ、前提は存在する', () => {
  const g = rich(); for (const id of NODE_IDS) assert.ok(!NODES[id].req || NODES[NODES[id].req], id)
  for (let k = 0; k < 40; k++) for (const id of NODE_IDS) g.buyNode(id)
  for (const id of NODE_IDS) assert.equal(g.p.nodes[id], NODES[id].max, id); assert.equal(slotCount(g.p), 4); assert.equal(ballKinds(g.p), 4)
})
test('節の配置は重ならない', () => { for (const a of NODE_IDS) for (const b of NODE_IDS) if (a < b) assert.ok(Math.hypot(NODES[a].x - NODES[b].x, NODES[a].y - NODES[b].y) > .85, `${a} ${b}`) })
test('お金が足りない・見えない・未所持の操作は断る', () => {
  const g = mk(); assert.equal(g.buyNode('blast'), false); assert.equal(g.buy('power'), false); g.sim.money = 1e30; assert.equal(g.buyNode('giant'), false); assert.ok(!visible('giant', g.p.nodes))
  assert.equal(g.equip(0, 0, 'blast'), false); assert.ok(g.buyNode('blast')); assert.equal(g.p.balls[0][0], 'blast'); assert.equal(g.equip(0, 1, 'blast'), false); assert.ok(g.equip(0, 0, null)); assert.ok(!g.sim.profiles[0].blast)
  assert.equal(g.buyNode('blast', true), false); g.p.tickets = 1; assert.ok(g.buyNode('blast', true)); assert.equal(g.p.nodes.blast, 2); assert.equal(g.p.tickets, 0)
})
test('道具: 待ち時間、範囲外、壁の中の砲台', () => {
  const g = rich(); for (const id of ['auto', 'minimap', 'sniper', 'cannon', 'bomb', 'jump', 'radar', 'signal', 'fever']) assert.ok(g.buyNode(id), id)
  assert.equal(g.use('sniper', -5, 0), false); assert.ok(g.use('sniper', 20, 20)); assert.equal(g.sim.mat[20 * 400 + 20], 0); assert.equal(g.use('sniper', 20, 20), false)
  assert.equal(g.use('cannon', 390, 290), false); assert.ok(g.use('cannon', 205, 150)); assert.ok(g.use('radar').points.length > 0); assert.ok(g.use('jump').nearest); assert.ok(g.use('signal')); assert.ok(g.use('fever'))
})
test('最後の1マスを消すとクリアし、強さを持って次へ', () => {
  const g = rich(); g.buyNode('blast'); g.buy('power'); assert.equal(g.nextMap(1), false)
  g.sim.damage(200, 150, 600, 1e30); assert.equal(g.sim.remaining, 0); g.step(); assert.ok(g.p.cleared); assert.equal(g.p.tickets, 1); assert.ok(g.p.total.dug > 1e5); assert.ok(g.p.achievements.clear1)
  const m = g.sim.money; assert.ok(g.nextMap(5)); assert.equal(g.p.mapNo, 2); assert.equal(g.sim.money, m); assert.equal(g.p.nodes.blast, 1); assert.equal(g.p.levels.power, 1); assert.ok(g.sim.remaining > 0); assert.ok(!g.p.cleared)
})
test('6マップの後も続く', () => { const g = mk(); for (let i = 0; i < 8; i++) { g.sim.damage(200, 150, 600, 1e30); g.step(); assert.ok(g.nextMap(i)) } assert.equal(g.p.mapNo, 9); assert.ok(Number.isFinite(g.sim.hardness)) })
const memory = () => { const m = new Map(); return { m, get: async (k) => m.get(k), rotate: async (b) => { if (m.has('current')) m.set('previous', m.get('current')); m.set('current', b) } } }
test('保存して戻すと同じで、続きから遊べる', async () => {
  const g = rich(); g.buyNode('blast'); for (let i = 0; i < 300; i++) { g.sim.setFiring(true); g.step() } const s = snapshot(g), d = await decode(await encode(s)); assert.deepEqual(d, s)
  const h = new Game({ w: 400, h: 300, progress: d.progress, terrain: { mat: d.mat, hp: d.hp } }); assert.equal(h.sim.remaining, g.sim.remaining); assert.equal(h.total, g.total); assert.equal(h.sim.money, g.sim.money); h.step(); assert.equal(h.p.total.dug, g.p.total.dug)
})
test('壊れた保存は1つ前、両方だめなら消さずに知らせる', async () => {
  const st = memory(), g = mk(); assert.equal((await loadGame(st)).status, 'new'); g.sim.money = 5; await saveGame(st, snapshot(g)); g.sim.money = 9; await saveGame(st, snapshot(g))
  assert.equal((await loadGame(st)).snap.progress.money, 9); const c = st.m.get('current'); st.m.set('current', c.slice(0, c.length / 2)); const r = await loadGame(st); assert.equal(r.status, 'recovered'); assert.equal(r.snap.progress.money, 5)
  st.m.set('previous', new Uint8Array([1, 2, 3])); assert.equal((await loadGame(st)).status, 'broken'); assert.equal(st.m.size, 2)
})
test('食い違うデータは拒否', async () => { const s = snapshot(mk()); s.progress.remaining--; await assert.rejects(async () => decode(await encode(s))); const t = snapshot(mk()); t.progress.money = -1; await assert.rejects(async () => decode(await encode(t))) })
test('カメラ', () => {
  const c = new Camera(); c.resize(1900, 980, 300); const a = c.toWorld(300, 200); c.zoomAt(300, 200, 3); const b = c.toWorld(300, 200); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1e-6)
  const q = c.toScreen(b.x, b.y); assert.ok(Math.abs(q.x - 300) < 1e-6); c.zoomAt(5, 5, 1e4); assert.equal(c.zoom, 24); c.pan(1e6, 1e6); assert.ok(c.x <= 4000 && c.y <= 2500); c.zoomAt(5, 5, 1e-6); assert.equal(c.zoom, c.fit)
})
test('実績はすべて判定できる', () => { const g = mk(); for (const [n, d, f] of Object.values(ACHIEVEMENTS)) { assert.ok(n && d); assert.equal(typeof f(g.p), 'boolean') } })
