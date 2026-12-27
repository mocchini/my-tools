import test from 'node:test'
import assert from 'node:assert/strict'
import { simOf, prof, run } from './helpers.js'
import { HARDNESS, VALUE } from '../config.js'
import { PART_IDS, compile, COMBOS } from '../parts.js'

const count = (s) => s.mat.reduce((n, v) => n + (v > 0), 0)
test('硬さと お金', () => {
  const s = simOf(3, 1, (x) => [1, 2, 9][x]); assert.equal(s.damage(0, 0, 0, 1), 1); assert.equal(s.money, 1)
  let n = 0; while (s.mat[1]) { s.damage(1, 0, 0, 1); n++ } const near = (h) => assert.ok(n >= h && n <= h + 1, `${n}回`)
  near(HARDNESS[2]); assert.equal(s.money, 1 + VALUE[2])
  n = 0; while (s.mat[2]) { s.damage(2, 0, 0, 1); n++ } near(HARDNESS[9]); assert.equal(s.money, 1 + VALUE[2] + 20)
})
test('金と宝箱は一撃', () => { const s = simOf(3, 1, (x) => [16, 17, 1][x], { hardness: 1e6 }); s.damage(0, 0, 0, 1); s.damage(1, 0, 0, 1); assert.equal(s.goldFound, 1); assert.equal(s.chests, 1) })
test('弱くてもいつか壊れ、巨大な威力でもあふれない', () => {
  const s = simOf(2, 1, () => 5); let n = 0; while (s.mat[0] && n++ < 1e6) s.damage(0, 0, 0, .01); assert.equal(s.mat[0], 0); s.damage(1, 0, 0, 1e30); assert.equal(s.mat[1], 0)
})
test('跳ね返り、外へ出ない', () => {
  const s = simOf(100, 100, () => 0); for (let i = 0; i < 100; i++) s.spawn(50, 50, Math.cos(i), Math.sin(i), 1, 99)
  run(s, 600); assert.equal(s.ballCount, 100)
  for (let i = 0; i < 100; i++) assert.ok(s.x[i] >= 0 && s.x[i] < 100 && s.y[i] >= 0 && s.y[i] < 100)
})
test('最高速でも薄い壁を抜けない', () => {
  const s = simOf(300, 100, (x) => (x === 150 ? 5 : 0), { hardness: 1e9 }), p = prof(['speed', 'speed', 'speed', 'speed'], 5)
  for (let i = 0; i < 50; i++) s.spawn(50, 50, 1, i / 40 - .6, 1, 99, p)
  run(s, 300); for (let i = 0; i < 50; i++) assert.ok(s.x[i] < 150)
})
test('寿命25秒', () => { const s = simOf(100, 100, () => 0); s.fire(); run(s, 1498); assert.equal(s.ballCount, 1); run(s, 4); assert.equal(s.ballCount, 0) })
test('通常のボールは1マスだけ削る。強くなると広がる', () => {
  const dig = (pw) => { const s = simOf(100, 100, (x) => (x > 60 ? 1 : 0)); s.spawn(55, 50, 1, 0, pw, 99); while (!s.earned) s.step(); return 3900 - s.remaining }
  assert.equal(compile([], {}).radius * 2, 1); assert.equal(dig(1), 1); assert.ok(dig(100) > 9)
})
test('通常は秒速120マス、加速パーツではっきり速くなる', () => {
  const far = (p) => { const s = simOf(2000, 10, () => 0); s.spawn(5, 5, 1, 0, 1, 99, p); run(s, 60); return s.x[0] - 5 }
  assert.ok(Math.abs(far() - 120) < 1); assert.ok(Math.abs(far(prof(['speed'])) - 240) < 2); assert.ok(far(prof(['speed'], 5)) > 380)
})
test('砲台の真上を狙うと上へ', () => { const s = simOf(100, 100, () => 0); s.aim(50, 50); s.fire(); assert.equal(s.vx[0], 0); assert.equal(s.vy[0], -1); s.aim(NaN, 1); s.fire(); assert.equal(s.vy[1], -1) })
test('押している間だけ0.5秒ごと', () => { const s = simOf(100, 100, () => 0); s.setFiring(true); run(s, 59); assert.equal(s.ballCount, 2); s.setFiring(false); run(s, 60); assert.equal(s.ballCount, 2) })
test('上限を超えた威力は足される', () => {
  const s = simOf(100, 100, () => 0, { maxBalls: 2 }); for (let i = 0; i < 3; i++) s.spawn(50, 50, 1, 0, 1, 99)
  s.step(); assert.equal(s.ballCount, 2); assert.ok(Math.abs(s.power[0] + s.power[1] - 3) < 1e-6)
})
test('クリアは残り0だけ', () => { const s = simOf(2, 1, () => 1); s.damage(0, 0, 0, 9); assert.equal(s.cleared, false); s.damage(1, 0, 0, 9); assert.equal(s.cleared, true) })
test('変化した区画だけ返す', () => { const s = simOf(300, 100, () => 1); s.takeDirty(); s.damage(150, 50, 1, 9); assert.deepEqual(s.takeDirty(), [1]); assert.deepEqual(s.takeDirty(), []) })
test('残り1マスを各道具が見つける', () => {
  const s = simOf(400, 300, (x, y) => (x === 371 && y === 222 ? 1 : 0))
  assert.deepEqual(s.nearest(3, 3), { x: 371, y: 222 }); assert.deepEqual(s.sample(), [371, 222])
  assert.equal([...s.tiles].filter(Boolean).length, 1)
  s.signalT = 10; for (let i = 0; i < 20; i++) s.spawn(200, 150, Math.cos(i), Math.sin(i), 1, 30); run(s, 600); assert.ok(s.cleared, '誘導信号で消える')
})
const measure = (...a) => { const r = [5, 6, 7].map((seed) => once(seed, ...a)); return { dug: r.reduce((n, q) => n + q.dug, 0), money: r.reduce((n, q) => n + q.money, 0) } }
const once = (seed, parts, lv, hardness = 10) => { // 弱い効果も測れるよう、マス数ではなく削った耐久の合計で比べる
  const s = simOf(300, 300, (x, y) => (Math.hypot(x - 150, y - 150) < 40 ? 0 : 2 + (x % 40 === 0) * 7), { seed, hardness }), p = prof(parts, lv)
  s.setProfiles([p]); const n0 = count(s); s.omni = true
  for (let k = 0; k < 10; k++) s.fire()
  run(s, 2000)
  assert.equal(s.remaining, count(s)); assert.equal(s.tiles.reduce((a, b) => a + b, 0), s.remaining); assert.ok(Number.isFinite(s.money))
  assert.ok(s.vn.reduce((a, b) => a + b, 0) === s.mat.reduce((n, v) => n + (v > 8 && v < 16), 0))
  return { dug: 255 * n0 - s.hp.reduce((a, b) => a + b, 0), money: s.money }
}
const plain = { dug: measure([], 1).dug, money: measure([], 1, 1).money }
for (const id of PART_IDS) test(`${id}は効果があり、Lvと重ねで強くなる`, () => {
  const k = id === 'luck' ? 'money' : 'dug', hd = id === 'luck' ? 1 : 10, one = measure([id], 1, hd)[k], up = measure([id], 5, hd)[k], three = measure([id, id, id], 1, hd)[k]
  assert.ok(one > plain[k] * 1.05, `Lv1 ${one} / 素 ${plain[k]}`); assert.ok(up > one * 1.05, `Lv5 ${up} / Lv1 ${one}`); assert.ok(three > one * 1.02, `3枚 ${three}`)
})
test('差す順番は結果に影響しない', () => { const l = { blast: 3, split: 3, fire: 2 }; const n = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort()) : v)); assert.equal(n(compile(['blast', 'split', 'fire'], l)), n(compile(['fire', 'blast', 'split'], l))) })
test('小弾は増殖系を受け継がない', () => { const p = prof(['split', 'clone', 'revive', 'blast'], 1); assert.ok(p.child.blast); assert.ok(!p.child.split && !p.child.clone && !p.child.revive); const e = prof(['split'], 5); assert.ok(e.child.child && !e.child.child.split) })
test('コンボ', () => { for (const c of COMBOS) assert.deepEqual(prof([c.a, c.b]).combos.includes(c.id), true) })
