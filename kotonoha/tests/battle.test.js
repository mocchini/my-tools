import test from 'node:test'
import assert from 'node:assert/strict'
import { newRun, fight, play } from '../run.js'
import { preview, cast, slotCount, duds, parse, place, toggleKeep, endTurn } from '../battle.js'
import { CARD_LIST, IDIOMS } from '../data-cards.js'
const make = (foes = ['虫'], o = {}) => { const S = newRun({ hero: 'ふみ', seed: 5, ...o }); S.relics = o.relics || []; fight(S, foes); S.b.en.forEach((e) => { e.hp = e.mx = o.hp || 500 }); return S }
const put = (S, s) => { S.b.wand = [...s].map((c, i) => ({ id: 900 + i, c, u: 0 })); return S }
const dealt = (s, o, foes) => preview(put(make(foes, o), s)).dealt
test('設計書の計算例', () => {
  assert.equal(dealt('炎裂強'), 21); assert.equal(dealt('炎強裂'), 15)
  const P = preview(put(make(), '炎裂氷強')); assert.deepEqual(P.spells.map((s) => s.p * s.h), [9, 9])
  const G = preview(put(make(), '盾裂')); assert.equal(G.guard, 12)
})
test('変の札は前に攻・守がなければ不発', () => { const w = (s) => [...s].map((c) => ({ c })); assert.deepEqual(duds(w('強炎')), [0]); assert.deepEqual(duds(w('炎強')), []); assert.equal(dealt('強炎'), 6) })
test('助の札はつながりを切らない', () => assert.equal(dealt('炎引強'), 10))
test('熟語は順番どおり隣り合うときだけ、長いものを優先', () => {
  const w = (s) => parse([...s].map((c) => ({ c }))).map((t) => t.idi || t.c.c)
  assert.deepEqual(w('雷雨強'), ['雷雨', '強']); assert.deepEqual(w('雨雷'), ['雨', '雷']); assert.deepEqual(w('雷強雨'), ['雷', '強', '雨']); assert.deepEqual(w('電光石火'), ['電光石火']); assert.deepEqual(w('花火花'), ['花火', '花'])
})
test('々は直前の札をくり返す', () => { assert.equal(dealt('炎々'), 12); assert.equal(dealt('炎強々'), 14); const P = preview(put(make(), '突破々')); assert.equal(P.spells.length, 2) })
test('軽減と貫通', () => { assert.equal(dealt('矢', {}, ['岩']), 0); assert.equal(dealt('突', {}, ['岩']), 6) })
test('予測と実際の発動が一致する', () => {
  for (const s of ['風散強', '炎裂群', '電光石火', '嵐々強', '林山盾反']) { const S = put(make(['虫', '紙']), s), p = preview(S); cast(S); assert.equal(S.b.last, p.dealt); assert.equal(S.b.g, p.guard); assert.deepEqual(S.b.en.map((e) => e.hp), p.en.map((e) => e.hp)) }
})
test('札は2枚まで残せて、次も5枚引く', () => {
  const S = make(); const ids = S.b.hand.map((c) => c.id); assert.ok(toggleKeep(S, ids[0])); assert.ok(toggleKeep(S, ids[1])); assert.equal(toggleKeep(S, ids[2]), false)
  endTurn(S); assert.equal(S.b.hand.length, 7); assert.ok(S.b.hand.some((c) => c.id === ids[0]))
})
test('マスの数を超えて置けない', () => { const S = make(); for (const c of [...S.b.hand]) place(S, c.id); assert.equal(S.b.wand.length, slotCount(S)) })
test('連鎖は上限で必ず止まる', () => { const S = make(['虫', '虫', '虫'], { hp: 1e9 }); S.slots = 8; put(S, '矢散散散散々々々'); cast(S); assert.ok(S.b.last > 0) })
test('すべての札と熟語が、強化も含めて動く', () => {
  for (const c of CARD_LIST) for (const u of [0, 1, 2]) { const S = make(['虫', '岩']); S.slots = 8; S.b.wand = [{ id: 1, c: '炎', u: 0 }, { id: 2, c: c.id, u }, { id: 3, c: '盾', u: 0 }]; const L = cast(S); assert.ok(L.length && Number.isFinite(S.b.last) && Number.isFinite(S.b.g) && Number.isFinite(S.hp), c.id) }
  for (const i of IDIOMS) { const S = put(make(['虫', '岩']), i.k); S.slots = 8; const L = cast(S); assert.ok(L.some((l) => l.t === 'idiom' && l.k === i.k && l.isNew), i.k); assert.ok(S.found.includes(i.k)) }
})
test('保存して読み直しても同じ結果になる', () => { const S = put(make(['群', '虫']), '風散強'), T = JSON.parse(JSON.stringify(S)); play(S); play(T); assert.deepEqual(JSON.parse(JSON.stringify(S)), JSON.parse(JSON.stringify(T))) })
