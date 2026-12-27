// 1回の挑戦の進行。地図、報酬、店、休憩、出来事。画面には触れない
import { CARDS, CARD_LIST, IDIOM, IDIOMS, START, LOCKED } from './data-cards.js'
import { RELICS, RELIC, OWN_RELIC } from './data-relics.js'
import { ENEMY, ENEMIES, BOSSES, PACKS } from './data-enemies.js'
import { EVENTS, EVENT } from './data-events.js'
import { startBattle, cast, endTurn, agg, alive } from './battle.js'
import { hash, next, int, pick, shuffle, sample } from './rng.js'

export const ROWS = 15, LANES = 4
export const ROOM = { 戦: '戦闘', 難: '強敵', 店: '店', 憩: '休憩', '？': '出来事', 宝: '宝', 主: 'ボス' }
export const DIFF = ['', '敵の体力+10%', '敵の攻撃+10%', '休憩の回復が2割に減る', 'しおりが2割減る', '強敵の体力と攻撃+15%', '最大体力-8', 'ボスの体力+15%', '珍しい札が出にくい', '敵が力を1ためて現れる', '敵の体力と攻撃がさらに+10%']

export function newRun(o) {
  const seed = o.seed ?? 1, S = {
    v: 1, seed, hero: o.hero, diff: o.diff || 0, daily: o.daily || '', up: { ...(o.up || {}) }, known: [...(o.known || [])], found: [], hp: 60, maxhp: 60, gold: 50, slots: 4, deck: [], relics: [], uid: 0,
    rng: { map: hash(seed + 'map'), rew: hash(seed + 'rew'), battle: hash(seed + 'battle'), ev: hash(seed + 'ev') }, arch: 0, row: -1, at: 0, trail: [], screen: 'map', cardPool: o.cards || CARD_LIST.filter((c) => !c.own || c.own === o.hero).map((c) => c.id), relicPool: o.relics || RELICS.filter((r) => r.rar < 3).map((r) => r.id),
    seenR: [], seenE: [], met: [], rooms: 0, elites: 0, bosses: 0, curse: 0, rmCost: 60, rr: 0, picks: [], endless: false, turns: 0, best: 0, bestWord: '', b: null, reward: null, shop: null, event: null,
  }
  S.maxhp += 4 * (S.up.体 || 0) - (S.diff >= 6 ? 8 : 0); S.hp = S.maxhp; S.gold += 15 * (S.up.財 || 0)
  for (const c of START[S.hero]) addCard(S, c)
  gainRelic(S, OWN_RELIC[S.hero])
  nextArchive(S)
  if (S.up.備) { S.reward = { title: '最初の文具を選ぶ', relics: rollRelics(S, 3, 0), start: 1 }; S.screen = 'reward' }
  return S
}
export const addCard = (S, c, u = 0) => { const o = { id: ++S.uid, c, u }; S.deck.push(o); return o }
export function gainRelic(S, id) { const m = RELIC[id].m || {}; S.relics.push(id); S.seenR.push(id); if (m.maxhp) { S.maxhp = Math.max(10, S.maxhp + m.maxhp); S.hp = Math.max(1, Math.min(S.maxhp, S.hp + Math.max(0, m.maxhp))) } }

function setScale(S, kind) {
  const loop = Math.floor((S.arch - 1) / 3), d = S.diff, deep = S.arch > 3 ? S.arch - 3 : 0; let hp = 1, atk = 1
  if (d >= 1) hp += 0.1; if (d >= 2) atk += 0.1; if (d >= 10) { hp += 0.1; atk += 0.1 }
  if (kind === '難' && d >= 5) { hp += 0.15; atk += 0.15 } if (kind === '主' && d >= 7) hp += 0.15
  const k = ARCH[(S.arch - 1) % 3]; hp *= k[0]; atk *= k[1]
  if (deep) { hp *= 1 + loop * 1.4 + deep * 0.25; atk *= 1 + loop * 0.5 + deep * 0.08 }
  S.scale = { hp, atk, g: Math.sqrt(hp) * Math.sqrt(atk), str: d >= 9 ? 1 : 0 }
}
// 書庫ごとの敵の体力と攻撃の倍率（自動対戦で合わせる）
export const ARCH = [[1.15, 1.15], [1.35, 1.25], [1.6, 1.4]]

// ---- 地図
export function nextArchive(S) {
  S.arch++; S.row = -1; S.at = 0; S.trail = []; S.rr = (S.up.選 || 0); S.map = makeMap(S.rng); S.boss = pick(S.rng, 'map', BOSSES[(S.arch - 1) % 3]); S.screen = 'map'
}
export function makeMap(R) {
  const rows = Array.from({ length: ROWS }, () => Array(LANES).fill(null)), N = (r, x) => (rows[r][x] ||= { x, to: [] })
  const starts = shuffle(R, 'map', [0, 1, 2, 3])
  for (let p = 0; p < 5; p++) {
    let x = starts[p % (p < 2 ? 4 : 4)]; N(0, x)
    for (let r = 0; r < ROWS - 2; r++) {
      const opt = [x - 1, x, x + 1].filter((n) => n >= 0 && n < LANES && !(n !== x && rows[r][n]?.to.includes(x))); const to = pick(R, 'map', opt)
      const a = N(r, x); if (!a.to.includes(to)) a.to.push(to); N(r + 1, to); x = to
    }
  }
  const types = [['戦', 48], ['？', 22], ['難', 14], ['憩', 8], ['店', 6], ['宝', 2]]
  for (let r = 0; r < ROWS - 1; r++) for (const n of rows[r]) if (n) {
    const from = r ? rows[r - 1].filter((q) => q?.to.includes(n.x)).map((q) => q.type) : []
    if (r === 0) n.type = '戦'; else if (r === 7) n.type = '宝'; else if (r === 13) n.type = '憩'; else if (r === 10) n.type = '店'
    else {
      const ok = types.filter(([t]) => !(t === '難' && r < 5) && !(t === '憩' && (r < 4 || r === 12)) && !(t === '店' && (r === 9 || r === 11)) && !(['難', '憩', '店', '宝'].includes(t) && from.includes(t)))
      let k = next(R, 'map') * ok.reduce((s, t) => s + t[1], 0); n.type = ok.find(([, w]) => (k -= w) < 0)?.[0] || '戦'
    }
  }
  for (const n of rows[13]) if (n) n.to = [0]
  rows[14] = [{ x: 0, to: [], type: '主' }, null, null, null]
  return rows.map((r) => r.filter(Boolean))
}
export const choices = (S) => (S.screen !== 'map' ? [] : S.row < 0 ? S.map[0].map((n) => n.x) : S.row >= ROWS - 1 ? [] : S.map[S.row].find((n) => n.x === S.at).to)
export const node = (S) => S.map[S.row]?.find((n) => n.x === S.at)

export function enter(S, x) {
  if (!choices(S).includes(x)) return null
  S.row++; S.at = x; S.trail.push(x); S.rooms++; const t = node(S).type; S.log = []
  if (t === '戦' || t === '難' || t === '主') fight(S, packFor(S, t), t)
  else if (t === '宝') { S.reward = next(S.rng, 'rew') < 0.2 ? { title: '呪われた宝', cursed: 1, relics: rollRelics(S, 2, 1) } : { title: '宝箱', relics: rollRelics(S, 1), chest: 1 }; S.screen = 'reward' }
  else if (t === '店') { S.shop = makeShop(S); S.screen = 'shop' } else if (t === '憩') S.screen = 'rest'
  else { const left = EVENTS.filter((e) => !S.seenE.includes(e.id)); const e = pick(S.rng, 'ev', left.length ? left : EVENTS); S.seenE.push(e.id); S.event = { id: e.id, done: null }; S.screen = 'event' }
  return t
}
function packFor(S, t) {
  const a = ((S.arch - 1) % 3) + 1
  if (t === '主') return [S.boss]
  if (t === '難') return [pick(S.rng, 'rew', ENEMIES.filter((e) => e.arch === a && e.kind === 'elite' && e.k !== S.lastElite))].map((e) => (S.lastElite = e.k))
  const p = PACKS[a], l = (S.row < 3 ? p.easy : p.hard).filter((q) => q.join() !== S.lastPack), g = pick(S.rng, 'rew', l); S.lastPack = g.join(); return g
}
export function fight(S, kinds, type = '戦') {
  setScale(S, type); S.kind = type; for (const k of kinds) if (!S.met.includes(k)) S.met.push(k)
  S.screen = 'battle'; startBattle(S, kinds, S.log = []); S.rng.battle = hash(S.rng.battle + 'n')
}

// 発動して、敵の番まで進める
export function play(S) {
  const log = []; S.turns++; const words = S.b.wand.map((c) => c.c).join(''); cast(S, log)
  if (S.b.last > S.best) { S.best = S.b.last; S.bestWord = words }
  if (alive(S).length && S.hp > 0) endTurn(S, log)
  for (const e of S.b.en) if (!S.met.includes(e.k)) S.met.push(e.k)
  if (S.hp <= 0) over(S, log); else if (!alive(S).length) won(S, log)
  return log
}
function over(S, log) { S.screen = 'over'; S.killer = S.b.en.filter((e) => e.hp > 0).map((e) => e.k)[0] || S.b.en[0].k; log.push({ t: 'over' }) }
function won(S, log) {
  const t = S.kind, m = agg(S), loot = S.b.en.reduce((s, e) => s + (e.loot || 0), 0); let g = t === '戦' ? 10 + int(S.rng, 'rew', 11) : t === '難' ? 25 + int(S.rng, 'rew', 11) : 60
  g = Math.round(g * (1 + (m.goldPct || 0) / 100) * (S.diff >= 4 ? 0.8 : 1)) + loot; S.gold += g; log.push({ t: 'win' })
  for (const r of S.relics) { const w = RELIC[r].on?.win; if (w?.heal) S.hp = Math.min(S.maxhp, S.hp + w.heal) }
  if (S.curse) S.curse--
  if (t === '難') S.elites++
  const ev = S.after; S.after = null; S.b = null
  if (ev) { S.reward = { title: '戦いに勝った', gold: g, relics: ev.relic !== undefined ? rollRelics(S, 1, ev.relic) : [], cards: m.noCard ? null : rollCards(S, 3 + (m.choice || 0)) }; S.screen = 'reward'; return }
  if (t === '主') {
    S.bosses++; S.hp = Math.min(S.maxhp, S.hp + Math.ceil((S.maxhp - S.hp) * 0.7)); if (S.arch <= 2) S.slots++
    S.reward = { title: 'ボスを倒した', gold: g, boss: 1, slot: S.arch <= 2, relics: rollRelics(S, 3, 2), cards: m.noCard ? null : rollCards(S, 3 + (m.choice || 0), 1), last: S.arch % 3 === 0 }
  } else S.reward = { title: t === '難' ? '強敵を倒した' : '言葉を取り戻した', gold: g, relics: t === '難' ? rollRelics(S, 1) : [], cards: m.noCard ? null : rollCards(S, 3 + (m.choice || 0), t === '難' ? 0.35 : 0) }
  S.screen = 'reward'
}

// ---- 抽選
export function rollCards(S, n, fine = 0) {
  const out = [], L = 2 * (S.up.運 || 0), p2 = (7 + L) * (S.diff >= 8 ? 0.5 : 1), p1 = 33 + L
  for (let i = 0; i < n * 8 && out.length < n; i++) {
    const r = next(S.rng, 'rew') * 100; let rar = r < p2 ? 2 : r < p2 + p1 ? 1 : 0; if (fine && rar < 1 && next(S.rng, 'rew') < fine) rar = next(S.rng, 'rew') < 0.4 ? 2 : 1
    const own = next(S.rng, 'rew') < 0.42, l = S.cardPool.filter((c) => CARDS[c].rar === rar && !out.includes(c) && !!CARDS[c].own === own); if (l.length) out.push(pick(S.rng, 'rew', l))
  }
  return out
}
export function rollRelics(S, n, rar) {
  const out = []
  for (let i = 0; i < n; i++) {
    let r = rar ?? (next(S.rng, 'rew') * 100 < 30 + 2 * (S.up.運 || 0) ? 1 : 0); const l = (q) => S.relicPool.filter((x) => RELIC[x].rar === q && !S.relics.includes(x) && !out.includes(x))
    const a = l(r).length ? l(r) : l(0).length ? l(0) : l(1); if (a.length) out.push(pick(S.rng, 'rew', a))
  }
  return out
}
// この札を足すと作れるようになる、知っている熟語
export const partners = (S, c) => S.known.filter((k) => k.includes(c) && [...k].every((x) => x === c || S.deck.some((d) => d.c === x)))
export const kotodama = (S) => S.rooms + 3 * S.elites + 10 * S.bosses + S.found.length + (S.bonus || 0)

// ---- 報酬の受け取り
export function takeCard(S, c) { const r = S.reward; if (!r?.cards?.includes(c)) return false; addCard(S, c); r.cards = null; return true }
export function skipCard(S) { if (!S.reward?.cards) return false; S.gold += 10; S.reward.cards = null; return true }
export function rerollCards(S) { const r = S.reward; if (!r?.cards || !S.rr) return false; S.rr--; r.cards = rollCards(S, 3 + (agg(S).choice || 0), r.boss ? 1 : 0); return true }
export function takeRelic(S, id) { const r = S.reward; if (!r?.relics?.includes(id)) return false; gainRelic(S, id); if (r.cursed) { S.curse += 3; const rest = r.relics.filter((x) => x !== id); for (const x of rest) gainRelic(S, x); r.relics = []; r.taken = 1 } else if (r.boss || r.start) r.relics = []; else r.relics = r.relics.filter((x) => x !== id); return true }
export function leaveReward(S) {
  const r = S.reward; if (!r) return; if (r.cards) skipCard(S)
  S.reward = null
  if (r.last && !S.endless) { S.screen = 'clear'; return }
  if (r.boss) nextArchive(S); else S.screen = 'map'
}
export function goEndless(S) { if (S.screen !== 'clear') return; S.endless = true; nextArchive(S) }

// ---- 店と休憩
const price = (S, n) => Math.max(1, Math.round(n * (1 - (agg(S).shopPct || 0) / 100)))
function makeShop(S) {
  const j = (n) => Math.round(n * (0.9 + next(S.rng, 'rew') * 0.2))
  return { cards: rollCards(S, 5, 0.15).map((c) => ({ c, p: price(S, j([45, 75, 130][CARDS[c].rar])) })), relics: rollRelics(S, 3).map((r) => ({ r, p: price(S, j([125, 200, 260][RELIC[r].rar])) })), rm: 0 }
}
export function buyCard(S, i) { const x = S.shop?.cards[i]; if (!x || x.sold || S.gold < x.p) return false; S.gold -= x.p; x.sold = 1; addCard(S, x.c); return true }
export function buyRelic(S, i) { const x = S.shop?.relics[i]; if (!x || x.sold || S.gold < x.p) return false; S.gold -= x.p; x.sold = 1; gainRelic(S, x.r); return true }
export const rmPrice = (S) => price(S, S.rmCost)
export function buyRemove(S) { const p = rmPrice(S); if (!S.shop || S.shop.rm || S.gold < p || S.deck.length < 2) return false; S.gold -= p; S.shop.rm = 1; S.rmCost += 25; S.picks.push('rm'); return true }
export const leave = (S) => { S.shop = S.event = null; S.screen = 'map' }
export function restHeal(S) { const m = agg(S); return m.restPct ? 0 : Math.min(S.maxhp - S.hp, Math.ceil(S.maxhp * ((S.diff >= 3 ? 0.2 : 0.3) + 0.05 * (S.up.癒 || 0))) + (m.restPlus || 0)) }
export function rest(S) { if (S.screen !== 'rest') return; S.hp += restHeal(S); S.screen = 'map' }
export function study(S) { if (S.screen !== 'rest' || !S.deck.some((c) => !c.u)) return; S.picks.push('up'); S.screen = 'map' }

// ---- 札を選ぶ（picks に残っている間は、画面がこちらを先に出す）
export const pickable = (S, w) => S.deck.filter((c) => (w === 'up' ? !c.u : true))
export function choose(S, id, u = 1) {
  const w = S.picks[0], c = S.deck.find((x) => x.id === id); if (!w || !c) return null; let out = c
  if (w === 'rm') { if (S.deck.length < 2) { S.picks.shift(); return null } S.deck = S.deck.filter((x) => x !== c) } else if (w === 'up') { if (c.u) return null; c.u = u } else if (w === 'dup') out = addCard(S, c.c, c.u)
  else if (w === 'trans') { const l = S.cardPool.filter((x) => CARDS[x].rar === CARDS[c.c].rar && x !== c.c); c.c = pick(S.rng, 'ev', l); c.u = 0 }
  S.picks.shift(); return out
}

// ---- 出来事
export function meets(S, n) {
  if (!n) return true
  if (n.c) return S.deck.some((c) => c.c === n.c); if (n.e) return S.deck.filter((c) => CARDS[c.c].e === n.e).length >= 3
  if (n.r) return S.relics.includes(n.r); if (n.gold) return S.gold >= n.gold; if (n.hero) return S.hero === n.hero; if (n.idm) return S.known.length >= n.idm
  return true
}
export function answer(S, i) {
  const o = EVENT[S.event?.id]?.opts[i]; if (!o || S.event.done || !meets(S, o.need)) return null
  const got = []; grant(S, o.fx, got); S.event.done = { i, res: o.res, got }
  if (S.hp <= 0) S.hp = 1
  return S.event.done
}
function grant(S, f, got) {
  const R = S.rng
  if (f.odds) { const [p, a, b] = f.odds, ok = next(R, 'ev') < p; grant(S, ok ? a : b, got); return }
  if (f.gold) { const n = Math.max(-S.gold, f.gold); S.gold += n; got.push(`しおり${n > 0 ? '+' : ''}${n}`) }
  if (f.maxhp) { S.maxhp = Math.max(10, S.maxhp + f.maxhp); S.hp = Math.min(S.maxhp, S.hp + Math.max(0, f.maxhp)); got.push(`最大体力${f.maxhp > 0 ? '+' : ''}${f.maxhp}`) }
  if (f.hp) { const n = f.hp > 0 ? Math.min(f.hp, S.maxhp - S.hp) : -Math.min(-f.hp, S.hp - 1); S.hp += n; got.push(`体力${n >= 0 ? '+' : ''}${n}`) }
  if (f.hpPct) { const n = Math.min(S.maxhp - S.hp, Math.ceil(S.maxhp * f.hpPct / 100)); S.hp += n; got.push(`体力+${n}`) }
  for (const k of ['card', 'card2']) if (f[k] !== undefined) { const l = S.cardPool.filter((c) => CARDS[c].rar === f[k]), c = pick(R, 'ev', l); addCard(S, c); got.push(`札「${c}」を手に入れた`) }
  if (f.add) { addCard(S, f.add); got.push(`札「${f.add}」を手に入れた`) }
  if (f.up) for (const c of sample(R, 'ev', S.deck.filter((x) => !x.u), f.up)) { c.u = 1 + int(R, 'ev', 2); got.push(`「${CARDS[c.c].up[c.u - 1].n}」に強化した`) }
  if (f.known) for (const k of sample(R, 'ev', IDIOMS.filter((x) => !S.known.includes(x.k) && [...x.k].every((c) => S.cardPool.includes(c))), f.known)) { S.known.push(k.k); S.found.push(k.k); got.push(`熟語「${k.k}」を知った`) }
  if (f.pts) { S.bonus = (S.bonus || 0) + f.pts; got.push(`言霊+${f.pts}`) }
  if (f.curse) { S.curse += f.curse; got.push(`呪い：あと${S.curse}戦、受けるダメージ+25%`) }
  for (const k of ['pick', 'pick2']) if (f[k]) S.picks.push(f[k])
  if (f.fight) { S.after = f; got.push('戦闘になった') } else if (f.relic !== undefined) for (const r of rollRelics(S, 1, f.relic)) { gainRelic(S, r); got.push(`文具「${r}」を手に入れた`) }
}
export function leaveEvent(S) { if (!S.event?.done) return; S.event = null; if (S.after) { fight(S, S.after.fight); return } S.screen = 'map' }
