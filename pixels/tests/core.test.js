import test from 'node:test'
import assert from 'node:assert/strict'
import { generateMap, MAP_TYPES } from '../terrain.js'
import { stats, newLevels, cost, formatNumber } from '../economy.js'
import { UPGRADES } from '../config.js'
import { Clock } from '../clock.js'

const a = generateMap(7), b = generateMap(7), c = generateMap(8)
const same = (p, q) => Buffer.compare(p.mat, q.mat) === 0
test('同じ種なら同じ地形、違う種なら違う地形', () => { assert.ok(same(a, b)); assert.ok(!same(a, c)); assert.equal(a.mat.length, 1e7) })
for (let type = 0; type < MAP_TYPES.length; type++) test(`地形${type + 1}の中身`, () => {
  const m = type ? generateMap(7, 4000, 2500, type) : a, n = new Array(18).fill(0)
  let bad = 0; m.mat.forEach((v, i) => { n[v]++; if (m.hp[i] !== (v ? 255 : 0)) bad++ })
  assert.equal(bad, 0); assert.equal(m.mat[1250 * 4000 + 2000], 0); assert.equal(m.remaining, 1e7 - n[0])
  assert.equal(n[16], 1); assert.equal(m.mat[m.goldIndex], 16); assert.equal(n[17], 12)
  for (let i = 1; i <= 5; i++) assert.ok(n[i] > 0, `層${i}`)
  const v = (n[9] + n[10] + n[11] + n[12] + n[13]) / m.remaining; assert.ok(v > .005 && v < .015)
})
test('小さい地形も作れる', () => assert.ok(generateMap(3, 300, 180).remaining > 0))
test('基本強化', () => {
  assert.deepEqual(stats(newLevels()), { power: 1, count: 1, interval: .5, life: 25 })
  const s = stats({ power: 2, count: 49, rate: 45, life: 24 })
  assert.ok(Math.abs(s.power - 1.3225) < 1e-9); assert.equal(s.count, 50); assert.equal(s.interval, .05); assert.equal(s.life, 61)
  assert.equal(cost('power', 0), UPGRADES.power.base); assert.ok(cost('power', 1) > cost('power', 0)); assert.equal(cost('count', 49), Infinity)
})
test('数の表示', () => assert.deepEqual([0, 999, 1000, 12400, 3.2e6, 1e9, 1e12, 1e15].map(formatNumber), ['0', '999', '1.0K', '12.4K', '3.2M', '1.0B', '1.0T', '1.0e15']))
test('時間の刻み', () => {
  for (const hz of [60, 144, 240]) { const k = new Clock(); let n = 0; for (let i = 0; i < hz; i++) n += k.advance(1 / hz); assert.ok(Math.abs(n - 60) <= 1) }
  const k = new Clock(); assert.equal(k.advance(3600), 3); assert.ok(k.advance(1 / 60) <= 1); assert.equal(k.advance(NaN), 0); assert.equal(k.advance(-1), 0)
})
