import test from 'node:test'
import assert from 'node:assert/strict'
import * as R from '../run.js'
import * as M from '../meta.js'
import { run, turn } from './bot.mjs'
import { hash } from '../rng.js'
import { TALKS, ENDINGS, PROLOGUE, TRUE_END, HERO } from '../data-story.js'
import { CARDS, IDIOM } from '../data-cards.js'

test('地図：どの道もボスに着き、決まった段に宝・店・休憩がある', () => {
  for (let s = 0; s < 300; s++) {
    const m = R.makeMap({ map: hash('m' + s) }); assert.equal(m.length, 15)
    m.forEach((row, r) => { assert.ok(row.length >= 1 && row.length <= 4); for (const n of row) { if (r < 14) { assert.ok(n.to.length); for (const t of n.to) assert.ok(m[r + 1].some((q) => q.x === t)) } if (r) assert.ok(m[r - 1].some((q) => q.to.includes(n.x)), '入れない部屋'); if (r < 5) assert.notEqual(n.type, '難') } })
    for (const [r, t] of [[0, '戦'], [7, '宝'], [10, '店'], [13, '憩'], [14, '主']]) assert.ok(m[r].every((n) => n.type === t))
  }
})
test('通しで遊べる：状態はいつでも保存でき、読み直しても結果が同じ', () => {
  const S = R.newRun({ hero: 'ふみ', seed: 5 }); R.enter(S, R.choices(S)[0]); const T = JSON.parse(JSON.stringify(S)); assert.deepEqual(T, S)
  for (let i = 0; i < 3 && S.screen === 'battle'; i++) { assert.deepEqual(turn(S), turn(T)); assert.deepEqual(JSON.parse(JSON.stringify(S)), JSON.parse(JSON.stringify(T))) }
})
test('同じ種なら同じ挑戦、難度10でも進行が止まらない', () => {
  const a = run({ hero: 'しゅか', seed: 9, diff: 10 }), b = run({ hero: 'しゅか', seed: 9, diff: 10 }); assert.equal(a.rooms, b.rooms); assert.equal(a.killer, b.killer); assert.ok(!a.stuck)
})
test('言霊：負けてももらえ、割り振りは無料で戻せる', () => {
  const m = M.fresh(), S = M.begin(m, 'ふみ', 0, 'x'); R.enter(S, R.choices(S)[0]); const o = M.finish(m, S, false); assert.ok(o.pts >= 1); assert.equal(m.runs, 1); assert.equal(o.talk, 1); assert.ok(o.unlocked.length)
  m.pts = 100; assert.ok(M.raise(m, '体')); assert.equal(M.left(m), 100 - M.cost('体', 1)); assert.ok(M.lower(m, '体')); assert.equal(M.left(m), 100); assert.ok(!M.lower(m, '体')); m.pts = 0; assert.ok(!M.raise(m, '体'))
})
test('解放：ボスで主人公、勝つと次の難度と結末', () => {
  const m = M.fresh(), S = M.begin(m, 'ふみ', 0, 'x'); S.bosses = 3; const o = M.finish(m, S, true); assert.deepEqual(o.heroes, ['しゅか', 'くろう']); assert.equal(o.ending, 'ふみ'); assert.equal(M.maxDiff(m, 'ふみ'), 1); assert.equal(M.maxDiff(m, 'しゅか'), 0)
})
test('日替わり：同じ日は全員同じ。難度や物語は進まない', () => {
  const a = M.fresh(), b = M.fresh(); b.runs = 30; b.up = { 体: 5 }; const x = M.beginDaily(a, '2026-12-27'), y = M.beginDaily(b, '2026-12-27'); assert.deepEqual(x.map, y.map); assert.equal(x.hero, y.hero); assert.equal(x.maxhp, y.maxhp); assert.deepEqual(x.cardPool, y.cardPool)
  M.finish(a, x, true); assert.deepEqual(a.wins, {}); assert.deepEqual(a.story, {})
})
test('保存：壊れたデータは捨て、書き出しは読み戻せる', () => {
  const d = {}, ls = { getItem: (k) => d[k] ?? null, setItem: (k, v) => (d[k] = v), removeItem: (k) => delete d[k] }, s = M.store(ls), m = M.fresh(); m.pts = 77; m.known = ['火山'].filter((k) => IDIOM[k]); s.saveMeta(m); assert.deepEqual(s.loadMeta(), m); assert.deepEqual(M.importSave(M.exportSave(m)), m)
  d['kotonoha-run'] = '{こわれた'; assert.equal(s.loadRun(), null); assert.equal(s.loadMeta().pts, 77); d['kotonoha-save'] = '[]'; assert.equal(s.loadMeta().pts, 0); assert.equal(M.importSave('KOTONOHA1.あ'), null); assert.equal(M.importSave(''), null)
  const full = M.store({ getItem: () => null, setItem() { throw new Error('quota') }, removeItem() {} }); assert.equal(full.saveMeta(m), false)
})
test('物語：全員に15話と結末がある', () => { for (const h of M.HEROES) { assert.equal(TALKS[h].length, 15); assert.ok(ENDINGS[h].length && HERO[h].text) } assert.ok(PROLOGUE.length && TRUE_END.length); assert.ok(Object.keys(CARDS).length === 160) })
