// データから説明文を作る。動きと説明がずれないよう、効果の文はすべてここを通す
import { CARDS, IDIOM } from './data-cards.js'
import { fxOf } from './battle.js'
export const STATUS = { bu: ['燃え', 'ターンの終わりに、その数だけダメージ。そのあと1減る'], ch: ['凍え', '攻撃が25%弱まる。ターンごとに1減る'], we: ['濡れ', '天の攻撃が1.5倍で当たる。ターンごとに1減る'], bl: ['にじみ', '受けるダメージが25%増える。ターンごとに1減る'] }
const CNT = { grd: '今の守り', grdq: '今の守り4', empty: '空きマス', len: '並べた札', idx: '左にあるマス', lost: '減った体力5', idm: 'この戦闘で使った熟語', exh: 'この戦闘で消した札', kept: '前から残した札', thin: '戦闘中の札が16枚より少ない分', tburn: '敵の燃え', cast: 'この戦闘で同じ文字を使った回数', spell: '左にある呪文', turn: '過ぎたターン', foes: '敵の数', same: '並べた同じ系統の札' }
const COND = { wet: '濡れた敵には', chill: '凍えた敵には', burn: '燃えている敵には', blur: 'にじんだ敵には', low: '体力が半分より少ない敵には', solo: '呪文がこれ1つなら', first: '最初の呪文なら', short: '札が3枚以下なら', hurt: '自分の体力が半分以下なら' }
const pct = (n) => (n === 1 ? '同じ威力' : n === 0.5 ? '半分の威力' : `${Math.round(n * 100)}%の威力`)
const st = (f, who) => ['bu', 'ch', 'we', 'bl'].filter((k) => f[k]).map((k) => `${who}${STATUS[k][0]}${f[k]}`)
function common(f) {
  const o = []
  if (f.g) o.push(`守り${f.g}`)
  if (f.heal) o.push(`体力を${f.heal}回復`)
  if (f.cost) o.push(`体力を${f.cost}払う`)
  if (f.drain) o.push(`与えたダメージの${f.drain}%を回復`)
  if (f.th) o.push(`このターン、攻撃されるたび${f.th}返す`)
  if (f.str) o.push(`この戦闘中、攻の威力+${f.str}`)
  if (f.en) o.push(`次のターン、最初の攻の威力+${f.en}`)
  if (f.draw) o.push(`次のターン、${f.draw}枚多く引く`)
  if (f.keep) o.push(`このターン、残せる札+${f.keep}`)
  if (f.slot) o.push(`次のターン、マス+${f.slot}`)
  if (f.exh) o.push(`残りの手札を左から${f.exh}枚消す`)
  if (f.clean) o.push('自分の悪い状態を消す')
  if (f.gold) o.push(`しおり+${f.gold}`)
  if (f.stun) o.push('敵を1回休ませる（ボスには効かない）')
  return o
}
const scale = (s) => `${CNT[s[0]]}${/[0-9]$/.test(CNT[s[0]]) ? 'ごと' : s[0] === 'grd' || s[0] === 'tburn' || s[0] === 'foes' || s[0] === 'thin' || s[0] === 'cast' ? '1' : '1つ'}につき威力+${s[1]}`.replace('ごとにつき', 'につき')
export const MOD = {
  firstAtk: (n) => `最初の攻の威力${sg(n)}`, atk: (n) => `攻の威力${sg(n)}`, grd: (n) => `守の守り${sg(n)}`, idmPct: (n) => `熟語の威力+${n}%`, burn: (n) => `与える燃え+${n}`, burnKeep: () => '敵の燃えが減らなくなる',
  chillAtk: (n) => `凍えの弱まりが${sg(n)}%`, wetMul: (n) => `濡れた敵への天の攻撃がさらに+${n * 100}%`, blurMul: (n) => `にじんだ敵へのダメージがさらに+${n * 100}%`, thorn: (n) => `攻撃されるたび${n}返す`, guardKeep: (n) => (n >= 100 ? '守りが次のターンも残る' : `守りの${n}%が次のターンも残る`),
  draw: (n) => `毎ターン引く札${sg(n)}`, draw1: (n) => `最初のターンに${n}枚多く引く`, keep: (n) => `次のターンに残せる札${sg(n)}`, slots: (n) => `杖のマス${sg(n)}`, lastSp: (n) => `最後の呪文の威力${sg(n)}`, len5: (n) => `札を5枚以上並べると、呪文の威力+${n}`, empty: (n) => `空きマス1つにつき、呪文の威力+${n}`,
  addUp: (n) => `「強」など威力を足す札の効果+${n}`, hitsUp: (n) => `「裂」など発数を増やす札の発数+${n}`, repUp: (n) => `「々」のくり返し+${n}回`, bounceUp: (n) => `「跳」の跳ねる回数+${n}`, splitTwice: () => '毎ターン、最初の「裂」が2回働く', pierceFirst: () => '最初の攻が、軽減と守りを無視する',
  thinUp: (n) => `札の少なさを数えるとき+${n * 3}`, lowAtk: (n) => `体力が半分以下のとき、攻の威力+${n}`, dmgPct: (n) => `与えるダメージ+${n}%`, takePct: (n) => `受けるダメージ+${n}%`, maxhp: (n) => `最大体力${sg(n)}`, restPlus: (n) => `休憩の回復+${n}`, restPct: () => '休憩しても回復しない',
  goldPct: (n) => `もらうしおり+${n}%`, shopPct: (n) => `店の値段-${n}%`, choice: (n) => `報酬の札の候補+${n}`, noCard: () => '戦闘のあとに札が出なくなる', revive: () => '倒れたとき一度だけ、体力40%で立ち上がる（使うとなくなる）', redraw: (n) => `毎ターン${n}回、手札1枚を引き直せる`, bloodInk: () => '毎ターン、体力3を払って最初の攻の威力+7にできる',
  e火: (n) => `火の札と熟語の威力+${n}`, e水: (n) => `水の札と熟語の威力+${n}`, e天: (n) => `天の札と熟語の威力+${n}`, e地: (n) => `地の札と熟語の威力+${n}`, e刃: (n) => `刃の札と熟語の威力+${n}`, e墨: (n) => `墨の札と熟語の威力+${n}`,
}
const sg = (n) => (n < 0 ? `${n}` : `+${n}`)
const WHEN = { start: '戦闘の始めに', turn: '毎ターンの始めに', end: '毎ターンの終わりに', idiom: '熟語を使うたび', atk: '攻の呪文を使うたび', def: '守の呪文を使うたび', full: 'マスを全部うめて発動すると', kill: '敵を倒すたび', hurt: '体力が減るたび', exh: '札を消すたび', shuffle: '山札を混ぜ直すたび', cast: '発動するたび', win: '戦闘に勝つたび' }
const NTH = { turn: (n) => `${n}ターンに1回`, atk: (n) => `攻の呪文${n}回ごとに`, def: (n) => `守の呪文${n}回ごとに`, hurt: (n) => `体力が${n}回減るごとに`, cast: (n) => `${n}回発動するごとに` }
function trig(w, f) {
  const now = w === 'turn' || w === 'start', o = []
  if (f.g) o.push(`守り${f.g}`)
  if (f.heal) o.push(`体力を${f.heal}回復`)
  if (f.str) o.push(`攻の威力+${f.str}（戦闘中）`)
  if (f.en) o.push(`${now ? 'このターン' : '次のターン'}、最初の攻の威力+${f.en}`)
  if (f.draw) o.push(now ? `札を${f.draw}枚引く` : `次のターン、${f.draw}枚多く引く`)
  if (f.slot) o.push(`${now ? 'このターン' : '次のターン'}、マス+${f.slot}`)
  if (f.self) o.push(`体力が${f.self}減る`)
  if (f.clean) o.push('自分の悪い状態を消す')
  o.push(...st(f, '敵全体に'))
  if (f.dAll) o.push(`敵全体に${f.dAll}ダメージ`)
  if (f.dRnd) o.push(`敵1体に${f.dRnd}ダメージ`)
  return (f.once ? '戦闘ごとに一度だけ、体力が減ると' : f.n > 1 ? NTH[w](f.n) : WHEN[w]) + '、' + o.join('、')
}
export const passive = (x) => [...Object.entries(x.m || {}).map(([k, n]) => MOD[k](n)), ...Object.entries(x.on || {}).map(([w, f]) => trig(w, f))]
export const relicText = (r) => passive(r).join('。') + '。'

export function fxText(r, f) {
  const o = []
  if (r === '攻' || r === '守') {
    const h = f.h > 1 ? `×${f.h}発` : ''
    if (r === '攻') o.push(`${f.all ? '敵全体に' : f.rnd ? 'ばらばらの敵に' : ''}${f.d || 0}${h}ダメージ${f.pr ? '（軽減と守りを無視）' : ''}`)
    else o.push(`守り${f.d}`)
    if (f.s) o.push(scale(f.s))
    if (f.hd) o.push(`頭：最初のマスなら威力+${f.hd}`)
    if (f.tl) o.push(`結：最後に置くと威力+${f.tl}`)
    if (f.x) o.push(`${COND[f.x[0]]}${f.x[1]}倍`)
    o.push(...st(f, f.all ? '全体に' : ''))
  } else if (r === '変') {
    if (f.again) o.push(`直前の札を${f.again > 1 ? `${f.again}回` : 'もう一度'}働かせる`)
    if (f.merge) o.push('全部の弾を1発にまとめる')
    if (f.mul) o.push(`威力${f.mul}倍`)
    if (f.split) o.push(`${pct(f.split[1])}で${f.split[0]}発にする`)
    if (f.hits) o.push(`発数+${f.hits}`)
    if (f.add) o.push(`1発ごとに+${f.add}`)
    if (f.s) o.push(scale(f.s))
    if (f.x) o.push(`${COND[f.x[0]]}${f.x[1]}倍`)
    if (f.all) o.push('全体に当たる')
    if (f.rnd) o.push('ばらばらの敵に当たる')
    if (f.pr) o.push('軽減と守りを無視')
    if (f.bounce) o.push(`別の敵へ半分の威力で${f.bounce > 1 ? `${f.bounce}回` : ''}跳ねる`)
    if (f.rep) o.push(`呪文を${f.rep > 1 ? `あと${f.rep}回` : 'もう一度'}くり返す`)
    o.push(...st(f, ''))
  } else if (r === '続') return passive(f).join('。') + '。'
  else o.push(...st(f, f.all ? '敵全体に' : '敵に'))
  o.push(...common(f))
  return o.join('。') + '。'
}
export const cardText = (c) => { const d = CARDS[c.c], f = fxOf(c); return fxText(d.r, f) + (f.k === '留' ? '留：使わなくても手札に残る。' : f.k === '消' ? '消：使うとこの戦闘中はなくなる。' : '') }
export const cardName = (c) => (c.u ? CARDS[c.c].up[c.u - 1].n : c.c)
export const idiomText = (k) => { const i = IDIOM[k]; return fxText(i.r, i.fx) + (i.fx.k ? '使うと材料の札はこの戦闘中なくなる。' : '') }
// 札の下に出す短い数字
export function cardNum(c) {
  const d = CARDS[c.c], f = fxOf(c), n = (x) => Math.max(0, x - (c.rust || 0))
  if (d.r === '攻') return f.h > 1 ? `${n(f.d)}×${f.h}` : `${n(f.d)}${f.s || f.tl || f.hd || f.x ? '+' : ''}`
  if (d.r === '守') return `守${n(f.d)}${f.s || f.tl || f.hd || f.x ? '+' : ''}`
  if (f.again) return 'もう一度'
  if (f.split) return `${f.split[0]}発に`
  if (f.merge) return '1発に'
  if (f.rep) return `${f.rep + 1}回`
  if (f.mul) return `×${f.mul}`
  if (f.x) return `×${f.x[1]}`
  if (d.r === '続') return 'ずっと'
  if (f.pr) return '貫通'
  if (f.all) return '全体'
  if (f.hits) return `+${f.hits}発`
  if (f.bounce) return '跳ねる'
  if (f.add) return `+${f.add}`
  if (f.s) return `+${f.s[1]}〜`
  if (f.drain) return '回復'
  if (f.draw) return `引く${f.draw}`
  if (f.heal) return `癒${f.heal}`
  if (f.exh) return `消す${f.exh}`
  if (f.keep) return `残す${f.keep}`
  if (f.slot) return `マス+${f.slot}`
  if (f.str) return `力${f.str}`
  if (f.en) return `次+${f.en}`
  return ''
}
export function moveText(v, dmg) {
  const o = []
  if (v.a || v.copy) o.push(`攻撃 ${dmg}${v.h > 1 ? `×${v.h}` : ''}`)
  if (v.copy) o.push('まねる')
  if (v.g || v.gA) o.push('守る')
  if (v.st) o.push(Object.keys(v.st).map((k) => STATUS[k][0]).join('・'))
  if (v.str || v.strA) o.push('力をためる')
  if (v.heal) o.push('回復')
  if (v.sum) o.push('呼ぶ')
  if (v.eat) o.push('マスを食べる')
  if (v.forget) o.push(`札を${v.forget}枚忘れさせる`)
  if (v.less) o.push(`引く札-${v.less}`)
  if (v.steal) o.push('盗む')
  if (v.die) o.push('自爆')
  return o.join('＋')
}
const TR = {
  ar: (n) => `1発ごとに${n}軽くする`, grow: (n) => `${n}ターンごとに増える`, refl: () => 'ターン中に受けた一番強い1発を、跳ね返す', dodge: (n) => `毎ターン、最初の${n}発をよける`, cap: (n, S) => `1発で${Math.ceil(n * S)}までしか受けない`, rage: (n) => `ターンごとに力+${n}`, split: (n) => `倒すと「${n}」に分かれる`, bomb: (n) => `倒すと爆発する（${n}ほど）`, imm: (n) => `${n.map((k) => STATUS[k][0]).join('・')}が効かない`, regen: (n) => `ターンごとに${n}ほど回復`, gs: () => '守りを固めて始まる', dis: () => '熟語のダメージが半分', sleep: () => '眠りから覚めると、強い攻撃をする',
  res: (o) => Object.entries(o).map(([e, x]) => (x === 0 ? `${e}が効かない` : x < 1 ? `${e}に強い` : `${e}に弱い`)).join('。'),
  fog: () => '1ターンおきに、次の行動が見えない', rust: () => '使った札が錆びて、この戦闘中は使うたび威力が2ずつ下がる', dark: () => '杖の一部のマスと、結果の予測が見えない', vortex: () => '2ターンに1回、右端の札が左端に回ってから発動する', chain: () => '毎ターン、マスを1つ縛る（体力が半分になると2つ）', nul: () => '発動した札を左から2枚、この戦闘から消す', doom: (n) => `${n}ターン後に大きな一撃。そのあとは3ターンごと`,
}
export const traitText = (d, S = 1) => Object.entries(d.tr).filter(([k]) => TR[k]).map(([k, n]) => TR[k](n, S))
