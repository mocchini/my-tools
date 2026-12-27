// 自動対戦の遊び手。並べ方を探し、札選びは単純な点数で決める
import * as R from '../run.js'
import { preview, slotCount, alive, place, redraw, toggleKeep, keepMax, fork } from '../battle.js'
import { CARDS } from '../data-cards.js'
const W = 7
function score(S, p) {
  let s = 0
  for (const e of p.en) { const was = S.b.en.find((x) => x.i === e.i)?.hp ?? e.mx; s += was - e.hp; if (e.hp <= 0 && was > 0) s += 14; else s += Math.min(e.st.bu || 0, 12) * 1.6 + Math.min(e.st.bl || 0, 3) * 1.5 + Math.min(e.st.we || 0, 3) * 0.6 }
  const hurt = Math.max(0, p.inc - p.guard); s -= hurt * (S.hp < 25 ? 2.2 : 1.35); if (hurt >= p.hp) s -= 500
  s += (p.hp - S.hp) * 1.3 + Math.min(p.P.b.nx.draw, 3) * 3 + p.P.b.nx.slot * 3 + p.P.b.nx.en * 0.7 + (p.P.b.str - S.b.str) * 5 + (p.P.b.pw.length - S.b.pw.length) * (S.b.turn < 4 ? 11 : 3)
  if (!p.en.some((e) => e.hp > 0)) s += 200
  return s
}
function search(S) {
  let beam = [{ w: [], s: score(S, preview(S)) }], best = beam[0]; const n = slotCount(S)
  for (let d = 0; d < n; d++) {
    const nextB = [], seen = new Set()
    for (const q of beam) for (const c of S.b.hand) {
      if (q.w.includes(c.id) || S.b.forget.includes(c.id)) continue
      const w = [...q.w, c.id], cards = w.map((i) => S.b.hand.find((x) => x.id === i)), key = cards.map((x) => x.c + x.u).join(); if (seen.has(key)) continue; seen.add(key)
      const F = fork(S); F.b.wand = cards.map((x) => ({ ...x })); F.b.hand = F.b.hand.filter((x) => !w.includes(x.id)); nextB.push({ w, s: score(S, preview(F)) })
    }
    if (!nextB.length) break; nextB.sort((a, b) => b.s - a.s); beam = nextB.slice(0, W); if (beam[0].s > best.s) best = beam[0]
  }
  return best
}
export function plan(S) {
  S.b.tgt = alive(S).sort((a, b) => a.hp - b.hp)[0]?.i || 0
  let best = search(S)
  while (S.b.rd) { const c = S.b.hand.find((x) => !best.w.includes(x.id)); if (!c || !redraw(S, c.id)) break; best = search(S) }
  if (S.b.m.bloodInk && S.hp > 12) { S.b.ink = 1; const q = search(S); if (q.s > best.s + 2) best = q; else S.b.ink = 0 }
  for (const id of best.w) place(S, id)
  const rest = S.b.hand.slice().sort((a, b) => CARDS[b.c].rar - CARDS[a.c].rar); for (const c of rest.slice(0, keepMax(S))) if (CARDS[c.c].rar || CARDS[c.c].r === '変') toggleKeep(S, c.id)
}
export const turn = (S) => { plan(S); return R.play(S) }
export const value = (S, c) => { const d = CARDS[c], same = S.deck.filter((x) => CARDS[x.c].type === d.type).length, roles = S.deck.filter((x) => CARDS[x.c].r === d.r).length / S.deck.length; return d.rar * 2 + Math.min(same, 4) * 0.7 + R.partners(S, c).length * 2.5 + ({ 攻: roles < 0.45 ? 1.5 : -1, 守: roles < 0.28 ? 1.5 : -1.5, 変: roles < 0.25 ? 1.2 : -2, 助: roles < 0.1 ? 0.5 : -2, 続: roles < 0.12 ? 1.5 : -1.5 })[d.r] }
export function pickAll(S) {
  while (S.picks.length) {
    const w = S.picks[0], l = R.pickable(S, w); if (!l.length) { S.picks.shift(); continue }
    const v = (c) => (['炎', '盾'].includes(c.c) ? -3 : value(S, c.c)); l.sort((a, b) => v(b) - v(a)); R.choose(S, (w === 'rm' || w === 'trans' ? l.at(-1) : l[0]).id, 1 + (S.turns % 2))
  }
}
export function run(o, limit = 1) {
  const S = R.newRun(o); let guard = 0; const picks = []
  while (guard++ < 3000) {
    pickAll(S)
    if (S.screen === 'over' || S.screen === 'clear') break
    if (S.screen === 'map') { const c = R.choices(S), row = S.map[S.row + 1]; const v = (x) => { const t = row.find((n) => n.x === x).type; return { 難: S.hp > S.maxhp * 0.65 ? 5 : -5, 憩: S.hp < S.maxhp * 0.6 ? 6 : 3, 宝: 5, 店: S.gold > 90 ? 4 : 1, '？': 3, 戦: S.hp > S.maxhp * 0.4 ? 3.5 : 1, 主: 0 }[t] }; R.enter(S, c.slice().sort((a, b) => v(b) - v(a))[0]) }
    else if (S.screen === 'battle') { turn(S); if (S.b && S.b.turn > 60) { S.stuck = S.b.en.map((e) => e.k + e.hp).join() + ' ' + S.deck.map((c) => c.c).join(''); break } }
    else if (S.screen === 'reward') { const r = S.reward; if (r.cards) { const b = r.cards.slice().sort((x, y) => value(S, y) - value(S, x))[0]; if (b && (S.deck.length < 14 || value(S, b) > 3)) { picks.push(b); R.takeCard(S, b) } else R.skipCard(S) } while (r.relics?.length && !(r.cursed && S.hp < S.maxhp / 2)) R.takeRelic(S, r.relics[0]); R.leaveReward(S) }
    else if (S.screen === 'shop') { R.buyRemove(S); pickAll(S); S.shop.relics.forEach((_, i) => R.buyRelic(S, i)); S.shop.cards.forEach((x, i) => value(S, x.c) > 4 && R.buyCard(S, i)); R.leave(S) }
    else if (S.screen === 'rest') { if (S.hp < S.maxhp * 0.62) R.rest(S); else { R.study(S); if (S.screen === 'rest') R.rest(S) } }
    else if (S.screen === 'event') { const n = [2, 0, 1].find((i) => R.answer(S, i)); pickAll(S); R.leaveEvent(S) }
  }
  S.picked = picks; S.steps = guard; return S
}
