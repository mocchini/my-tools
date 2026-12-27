// 使い方: node tests/sim.mjs [回数] [育ち 0〜2] [主人公] [難度]
import { run } from './bot.mjs'
import { fresh, cardPool, relicPool } from '../meta.js'
import { kotodama, ARCH } from '../run.js'
import { IDIOMS } from '../data-cards.js'
const [n = 200, lv = 1, who = '', diff = 0] = process.argv.slice(2), N = +n
if (process.env.ARCH) JSON.parse(process.env.ARCH).forEach((a, i) => (ARCH[i] = a)) // 倍率を変えて試す
const KNOWN = IDIOMS.filter((_, i) => lv > 0 && i % (lv > 1 ? 2 : 3) === 0).map((i) => i.k)
const UP = [{}, { 体: 3, 攻: 2, 守: 2, 癒: 1, 財: 2, 運: 1, 選: 1 }, { 体: 5, 攻: 3, 守: 3, 癒: 3, 財: 5, 運: 3, 選: 2, 備: 1 }][lv]
for (const hero of who ? [who] : ['ふみ', 'しゅか', 'くろう']) {
  const M = fresh(); M.runs = [0, 10, 30][lv]; M.runsBy[hero] = M.runs; M.unlockR = Math.min(80, 40 + M.runs * 4); const die = {}, deadBy = {}; let win = 0, pts = 0, turns = 0, stuck = 0, dl = 0; const use = {}, t0 = Date.now()
  for (let i = 0; i < N; i++) { const S = run({ hero, seed: 1000 + i, up: UP, diff: +diff, known: KNOWN, cards: cardPool(M, hero), relics: relicPool(M) }); const w = S.screen === 'clear'; win += w; if (S.stuck) { stuck++; console.log('止まり', S.stuck) } pts += kotodama(S); turns += S.turns; dl += S.deck.length; if (!w) { const k = S.arch + '-' + (S.row < 5 ? '序' : S.row < 14 ? '中' : 'ボス'); die[k] = (die[k] || 0) + 1; deadBy[S.killer] = (deadBy[S.killer] || 0) + 1 } for (const c of new Set(S.picked)) { use[c] ||= [0, 0]; use[c][0]++; use[c][1] += S.bosses } }
  console.log(hero, `勝率${(win / N * 100).toFixed(1)}% 言霊${(pts / N).toFixed(1)} ターン${(turns / N).toFixed(0)} 札${(dl / N).toFixed(1)} 止まり${stuck} ${((Date.now() - t0) / N).toFixed(0)}ms/回`, JSON.stringify(die))
  console.log('  倒した相手', Object.entries(deadBy).sort((a, b) => b[1] - a[1]).slice(0, 12).map((x) => x.join('')).join(' '))
  if (N >= 300) { const l = Object.entries(use).filter((x) => x[1][0] >= 12).map(([c, [a, b]]) => [c, b / a, a]).sort((a, b) => b[1] - a[1]), f = (x) => `${x[0]}${x[1].toFixed(2)}`; console.log('  強い', l.slice(0, 14).map(f).join(' '), '\n  弱い', l.slice(-14).map(f).join(' ')) }
}
