import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Saver, decode, snapshot, loadGame } from '../storage.js'
import { Game } from '../game.js'
import { simOf, prof } from './helpers.js'
const snap = (money) => { const g = new Game({ w: 200, h: 200, seed: 2, maxBalls: 50 }); g.sim.money = money; return snapshot(g) }
const mem = () => { const m = {}; return { m, get: async (k) => m[k], rotate: async (b) => { await new Promise((r) => setTimeout(r, 10)); if (m.current) m.previous = m.current; m.current = b }, replace: async (b) => { delete m.previous; m.current = b || undefined } } }
test('保存の途中で置き換えても、古い進行は戻らない', async () => {
  for (const wait of [0, 5, 12]) { const s = mem(), v = new Saver(s); v.save(() => snap(1)); if (wait) await new Promise((r) => setTimeout(r, wait)); const a = v.replace(null), b = v.save(() => snap(7)); await a; await b; assert.equal((await decode(s.m.current)).progress.money, 7); assert.equal(s.m.previous, undefined) }
})
test('保存中の保存要求は捨てず、最新の状態を書く', async () => { const s = mem(), v = new Saver(s); let n = 1; const a = v.save(() => snap(n)); await new Promise((r) => setTimeout(r, 3)); n = 2; const b = v.save(() => snap(n)); v.save(() => snap(n)); await a; await b; assert.equal((await decode(s.m.current)).progress.money, 2) })
test('失敗しても次の保存はできる', async () => { const s = mem(), v = new Saver(s), ok = s.rotate; s.rotate = async () => { throw Error('x') }; await assert.rejects(v.save(() => snap(1))); s.rotate = ok; await v.save(() => snap(3)); assert.ok(s.m.current) })
test('読み取り自体の失敗は「新規」にしない', async () => { assert.equal((await loadGame({ get: async () => { throw Error('一時的') } })).status, 'unreadable') })
test('ドリルの進化が弾みの強さを下げない', () => { const s = simOf(100, 100, () => 0), p = prof(['bouncy', 'bouncy', 'bouncy', 'drill'], 5); s.spawn(50, 50, 1, 0, 1, 99, p); s.boost[0] = 11; s.drillN[0] = 5; s.move(0); assert.ok(s.boost[0] >= 11); s.boost[0] = 13; s.bounce(0, 1, 1, -1, 1); assert.ok(s.boost[0] >= 13) })
test('空になった区画を探し直さない', () => { const s = simOf(100, 100, () => 1); s.cell[0] = 5; s.damage(50, 50, 200, 1e9); s.tiles[0] = 0; s.mat[7] = 1; assert.equal(s.cellIn(0), -1) })
test('新しいキャッシュはHTTPキャッシュを通さない', () => assert.match(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), /cache: 'reload'/))
