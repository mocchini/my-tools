import test from 'node:test'
import assert from 'node:assert/strict'
import { CARD_LIST, CARDS, IDIOMS, LOCKED } from '../data-cards.js'
import { RELICS } from '../data-relics.js'
import { ENEMIES, PACKS, ENEMY } from '../data-enemies.js'
import { EVENTS } from '../data-events.js'
import { cardText, cardNum, cardName, relicText, idiomText, traitText, moveText } from '../text.js'
const n = (l, f) => l.filter(f).length, bad = /undefined|NaN|null|\[object/
test('量が設計書どおり', () => {
  assert.equal(CARD_LIST.length, 160); assert.equal(Object.keys(CARDS).length, 160)
  assert.deepEqual([...'攻守変助続'].map((r) => n(CARD_LIST, (c) => c.r === r)), [56, 28, 40, 18, 18]); assert.deepEqual([0, 1, 2].map((r) => n(CARD_LIST, (c) => c.rar === r)), [76, 54, 30])
  assert.deepEqual(['', 'ふみ', 'しゅか', 'くろう'].map((o) => n(CARD_LIST, (c) => c.own === o)), [85, 25, 25, 25])
  assert.deepEqual([4, 3, 2].map((l) => n(IDIOMS, (i) => [...i.k].length === l)), [8, 6, 46]); assert.deepEqual([0, 1, 2, 3].map((r) => n(RELICS, (x) => x.rar === r)), [40, 24, 16, 3])
  assert.deepEqual(['normal', 'elite', 'boss'].map((k) => n(ENEMIES, (e) => e.kind === k)), [48, 12, 9]); assert.equal(EVENTS.length, 40)
  assert.ok(n(EVENTS, (e) => e.opts.some((o) => o.need && !o.need.gold)) >= 20)
})
test('熟語は1人の主人公が集められる札だけでできている', () => { for (const i of IDIOMS) { const own = new Set([...i.k].map((c) => CARDS[c].own).filter(Boolean)); assert.ok(own.size <= 1, i.k) } assert.ok(n(IDIOMS, (i) => [...i.k].length === 2 && [...i.k].every((c) => !CARDS[c].own)) >= 30) })
test('最初は出ない札の数', () => { assert.equal(LOCKED[''].length, 30); for (const h of ['ふみ', 'しゅか', 'くろう']) { assert.equal(LOCKED[h].length, 10); for (const c of LOCKED[h]) assert.equal(CARDS[c].own, h) } for (const c of LOCKED['']) assert.equal(CARDS[c].own, '') })
test('敵の組は実在し、全員に出番がある', () => { for (const a in PACKS) { const s = new Set([...PACKS[a].easy, ...PACKS[a].hard].flat()); for (const k of s) assert.ok(ENEMY[k], k); for (const e of ENEMIES) if (e.arch == a && e.kind === 'normal') assert.ok(s.has(e.k), e.k) } })
test('説明文がすべて作れる', () => {
  for (const c of CARD_LIST) for (const u of [0, 1, 2]) { const o = { c: c.id, u }; for (const t of [cardText(o), cardName(o)]) assert.ok(t.length && !bad.test(t), c.id + t); assert.ok(cardNum(o) && !bad.test(cardNum(o)), c.id) }
  for (const r of RELICS) assert.ok(!bad.test(relicText(r)), r.id); for (const i of IDIOMS) assert.ok(!bad.test(idiomText(i.k)))
  for (const e of ENEMIES) { assert.ok(!bad.test(traitText(e).join())); for (const v of [...e.mv, ...(e.p2 || [])]) assert.ok(moveText(v, 5).length && !bad.test(moveText(v, 5)), e.k) }
})
