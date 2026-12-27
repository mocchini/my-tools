// 戦闘のルール。画面には触れない。状態はそのままJSONで保存できる形だけを使う
import { CARDS, IDIOMS, IDIOM } from './data-cards.js'
import { RELIC } from './data-relics.js'
import { ENEMY } from './data-enemies.js'
import { int, pick, shuffle } from './rng.js'

const up = (n) => Math.max(0, Math.ceil(n - 1e-9))
const MAX_HITS = 99, MAX_STEPS = 200
export const HAND = 5, KEEP = 2, HAND_MAX = 10, SLOT_MAX = 8, SLOT_MIN = 2

const cache = new Map()
export const fxOf = (c) => { const k = c.c + (c.u || 0); if (!cache.has(k)) { const d = CARDS[c.c]; cache.set(k, c.u ? { ...d.fx, ...d.up[c.u - 1].f } : d.fx) } return cache.get(k) }

// ---- 効き続ける値の合計
export function agg(S) {
  const m = { firstAtk: S.up?.攻 || 0, grd: S.up?.守 || 0 }, put = (o) => { for (const k in o) m[k] = (m[k] || 0) + o[k] }
  for (const id of S.relics) if (RELIC[id].m) put(RELIC[id].m)
  for (const p of S.b?.pw || []) if (p.m) put(p.m)
  return m
}
const re = (S) => (S.b.m = agg(S))
export const slotCount = (S) => { const b = S.b; return Math.max(SLOT_MIN, Math.min(SLOT_MAX, S.slots + (b.m.slots || 0) + b.slotT) - b.eaten - b.locked) }
export const keepMax = (S) => Math.max(0, KEEP + (S.b.m.keep || 0) + S.b.keepT)
export const alive = (S) => S.b.en.filter((e) => e.hp > 0)
export const target = (S) => { const a = alive(S); return a.find((e) => e.i === S.b.tgt) || a[0] }

// ---- 始まり
export function spawn(S, k, boost = 1) {
  const d = ENEMY[k], b = S.b, hp = up(d.hp * S.scale.hp * boost), e = { i: ++b.uid, k, hp, mx: hp, g: d.tr?.gs ? up(d.tr.gs * S.scale.g) : 0, st: {}, str: S.scale.str || 0, am: S.scale.atk, mv: d.tr?.fix ? 0 : int(b, 'rng', d.mv.length), hitN: 0, big: 0 }
  if (d.tr?.sleep) e.sleep = d.tr.sleep
  if (d.tr?.doom) e.doom = d.tr.doom
  b.en.push(e); return e
}
export function startBattle(S, kinds, log = []) {
  S.b = { rng: S.rng.battle, uid: 0, en: [], hand: [], draw: [], disc: [], exh: [], wand: [], keep: [], g: 0, st: {}, th: 0, str: 0, enN: 0, nx: { draw: 0, slot: 0, en: 0 }, keepT: 0, slotT: 0, turn: 0, pw: [], cnt: {}, idm: 0, exhN: 0, keptN: 0, uses: {}, last: 0, lastG: 0, eaten: 0, locked: 0, forget: [], tgt: 0, rd: 0, ink: 0, m: {} }
  re(S); const b = S.b
  b.draw = shuffle(b, 'rng', S.deck.map((c) => ({ ...c, rust: 0 })))
  for (const k of kinds) spawn(S, k)
  startTurn(S, log); fire(S, log, 'start'); return log
}

function drawCards(S, n, log) {
  const b = S.b
  for (; n > 0 && b.hand.length < HAND_MAX; n--) {
    if (!b.draw.length) { if (!b.disc.length) break; b.draw = shuffle(b, 'rng', b.disc); b.disc = []; log.push({ t: 'shuffle' }); fire(S, log, 'shuffle') }
    b.hand.push(b.draw.pop())
  }
}

export function startTurn(S, log) {
  const b = S.b, m = b.m; b.turn++
  const kept = b.g ? up(b.g * Math.min(100, m.guardKeep || 0) / 100) : 0; b.g = b.turn > 1 ? kept : 0
  b.th = 0; b.keepT = 0; b.slotT = b.nx.slot; b.enN = b.nx.en; b.ink = 0; b.rd = m.redraw || 0; b.keep = []; b.forget = []; b.wand = []
  b.splitDone = 0; b.locked = 0; b.vortex = 0; b.dark = []; b.fog = 0
  const n = HAND + (m.draw || 0) + b.nx.draw + (b.turn === 1 ? m.draw1 || 0 : 0) - (b.less || 0); b.less = 0; b.nx = { draw: 0, slot: 0, en: 0 }
  drawCards(S, Math.max(1, n), log)
  for (const e of alive(S)) {
    const t = ENEMY[e.k].tr || {}; e.hitN = 0; e.big = 0
    if (t.chain) b.locked = Math.max(b.locked, e.half ? 2 : 1)
    if (t.vortex && b.turn % 2 === 0) b.vortex = 1
    if (t.fog && b.turn % 2 === 1) b.fog = 1
    if (t.dark) { b.dark = e.half ? [1, 2, 3] : [1, 2] }
  }
  if (b.seal) { b.forget = shuffle(b, 'rng', b.hand.map((c) => c.id)).slice(0, b.seal); b.seal = 0 }
  if (b.turn > 1) fire(S, log, 'turn')
  else fire(S, log, 'turn', true)
  log.push({ t: 'turn', n: b.turn })
}

// ---- きっかけで動く効果
export function fire(S, log, when) {
  const b = S.b, run = (on, key) => {
    const f = on?.[when]; if (!f) return
    if (f.once && b.cnt[key]) return
    b.cnt[key] = (b.cnt[key] || 0) + 1; if (f.n && b.cnt[key] % f.n) return
    log.push({ t: 'trig', id: key }); effect(S, log, f, when === 'turn' || when === 'start')
  }
  for (const id of S.relics) run(RELIC[id].on, id)
  for (const p of [...b.pw]) run(p.on, p.c + p.id)
}
function effect(S, log, f, now) {
  const b = S.b
  if (f.g) guard(S, log, f.g)
  if (f.heal) heal(S, log, f.heal)
  if (f.str) { b.str += f.str; log.push({ t: 'str', n: f.str }) }
  if (f.th) b.th += f.th
  if (f.clean) { b.st = {}; log.push({ t: 'clean' }) }
  if (f.keep) b.keepT += f.keep
  if (f.gold) { S.gold += f.gold; log.push({ t: 'gold', n: f.gold }) }
  if (f.en) { if (now) b.enN += f.en; else b.nx.en += f.en }
  if (f.slot) { if (now) b.slotT += f.slot; else b.nx.slot += f.slot }
  if (f.draw) { if (now) drawCards(S, f.draw, log); else b.nx.draw += f.draw }
  if (f.self) lose(S, log, f.self)
  for (const k of ['bu', 'ch', 'we', 'bl']) if (f[k]) for (const e of alive(S)) status(S, log, e, k, f[k])
  if (f.dAll) for (const e of alive(S)) hit(S, log, e, f.dAll, {})
  if (f.dRnd) { const a = alive(S); if (a.length) hit(S, log, pick(b, 'rng', a), f.dRnd, {}) }
}
const guard = (S, log, n) => { n = up(n); if (n > 0) { S.b.g += n; log.push({ t: 'guard', n }) } }
export const heal = (S, log, n) => { n = Math.min(up(n), S.maxhp - S.hp); if (n > 0) { S.hp += n; log.push({ t: 'heal', n }) } }
function lose(S, log, n) { n = Math.min(n, S.hp - 1); if (n > 0) { S.hp -= n; log.push({ t: 'self', n }); fire(S, log, 'hurt') } }
function status(S, log, e, k, n) {
  const d = ENEMY[e.k].tr || {}; if (e.hp <= 0) return
  if (d.imm?.includes(k)) { log.push({ t: 'imm', i: e.i }); return }
  if (k === 'bu') n += S.b.m.burn || 0
  e.st[k] = (e.st[k] || 0) + n; log.push({ t: 'st', i: e.i, k, n })
}

// ---- 1発を当てる。返り値は体力に届いた量
function hit(S, log, e, pow, o) {
  const b = S.b, d = ENEMY[e.k], t = d.tr || {}, m = b.m; if (e.hp <= 0) return 0
  let p = pow
  for (const [c, x] of o.x || []) if ((c === 'wet' && e.st.we) || (c === 'chill' && e.st.ch) || (c === 'burn' && e.st.bu) || (c === 'blur' && e.st.bl) || (c === 'low' && e.hp < e.mx / 2)) p *= x
  if (o.e === '天' && e.st.we) p *= 1.5 + (m.wetMul || 0)
  if (e.st.bl) p *= 1.25 + (m.blurMul || 0)
  if (b.st.ch && o.e) p *= 0.75
  if (m.dmgPct) p *= 1 + m.dmgPct / 100
  if (o.e && t.res?.[o.e] !== undefined) p *= t.res[o.e]
  if (o.idi && t.dis) p *= 0.5
  p = up(p)
  if (t.dodge && e.hitN < t.dodge) { e.hitN++; log.push({ t: 'miss', i: e.i }); return 0 }
  e.hitN++
  if (t.ar && !o.pr) p = Math.max(0, p - t.ar)
  if (t.cap) p = Math.min(p, up(t.cap * S.scale.hp))
  e.big = Math.max(e.big, p)
  let block = 0; if (e.g && !o.pr) { block = Math.min(e.g, p); e.g -= block; p -= block }
  const dealt = Math.min(p, e.hp); e.hp -= dealt; b.dealt = (b.dealt || 0) + dealt
  log.push({ t: 'hit', i: e.i, d: p, block, e: o.e, idi: o.idi, dead: e.hp <= 0 })
  if (e.hp <= 0) died(S, log, e)
  else if (d.p2 && !e.half && e.hp <= e.mx / 2) { e.half = 1; e.mv = 0; log.push({ t: 'half', i: e.i }) }
  return dealt
}
function died(S, log, e) {
  const t = ENEMY[e.k].tr || {}
  if (t.split && alive(S).length < 3) for (let i = 0; i < 2 && alive(S).length < 3; i++) { const n = spawn(S, t.split); n.fresh = 1; log.push({ t: 'spawn', i: n.i }) }
  if (t.bomb) hurt(S, log, up(t.bomb * e.am), e)
  fire(S, log, 'kill')
}

// ---- 主人公が受けるダメージ
export const foeDamage = (S, e, a) => { let p = (up(a * e.am) + e.str); if (e.st.ch) p *= 1 - (25 + (S.b.m.chillAtk || 0)) / 100; if (S.b.st.bl) p *= 1.25; return up(p * (1 + (S.b.m.takePct || 0) / 100) * (S.curse ? 1.25 : 1)) }
function hurt(S, log, p, e) {
  const b = S.b, block = Math.min(b.g, p); b.g -= block; const d = Math.min(p - block, S.hp); S.hp -= d
  log.push({ t: 'php', d, block, i: e?.i })
  if (S.hp <= 0 && S.relics.includes('辞世の句')) { S.relics = S.relics.filter((r) => r !== '辞世の句'); S.hp = up(S.maxhp * 0.4); re(S); log.push({ t: 'revive' }) }
  if (d > 0 && S.hp > 0) fire(S, log, 'hurt')
  return d
}

// ---- 並びを読む。長い熟語を優先し、左から区切る
export function parse(cards) {
  const out = []
  for (let i = 0; i < cards.length;) {
    const w = IDIOMS.find((x) => { const c = [...x.k]; return c.length <= cards.length - i && c.every((ch, j) => cards[i + j].c === ch) })
    if (w) { const n = [...w.k].length; out.push({ idi: w.k, at: i, n, cards: cards.slice(i, i + n) }); i += n } else { out.push({ c: cards[i], at: i, n: 1, cards: [cards[i]] }); i++ }
  }
  // IDIOMS は四字→三字→二字の順に並んでいる
  return out
}
const roleOf = (t) => (t.idi ? IDIOM[t.idi].r : CARDS[t.c.c].r)
const elOf = (t) => (t.idi ? IDIOM[t.idi].e : CARDS[t.c.c].e)
const tokFx = (t) => (t.idi ? IDIOM[t.idi].fx : fxOf(t.c))

// 使えない並び（不発）の番号
export function duds(cards) {
  const r = []; let base = false
  for (const t of parse(cards)) { const role = roleOf(t); if (role === '攻' || role === '守') base = true; else if (t.c?.c === '々') { if (t.at === 0) r.push(t.at) } else if (role === '変' && !base) r.push(t.at) }
  return r
}

const SELF = { solo: (x) => x.bases === 1, first: (x) => x.gi === 0, short: (x) => x.len <= 3, hurt: (x) => x.S.hp <= x.S.maxhp / 2 }
function count(S, what, x) {
  const b = S.b, t = target(S)
  switch (what) {
    case 'grd': return b.g
    case 'grdq': return Math.floor(b.g / 4)
    case 'empty': return Math.max(0, slotCount(S) - x.len)
    case 'len': return x.len
    case 'idx': return x.at
    case 'lost': return Math.floor((S.maxhp - S.hp) / 5)
    case 'idm': return b.idm
    case 'exh': return b.exhN
    case 'kept': return b.keptN
    case 'thin': return Math.max(0, 16 - (b.draw.length + b.disc.length + b.hand.length + b.wand.length)) * 1 + (b.m.thinUp || 0) * 3
    case 'tburn': return t?.st.bu || 0
    case 'cast': return x.uses
    case 'spell': return x.gi
    case 'turn': return b.turn
    case 'foes': return alive(S).length
    case 'same': return x.same
  }
  return 0
}

// ---- 発動
export function cast(S, log = []) {
  const b = S.b; let cards = b.wand; b.dealt = 0; b.gained = b.g; b.steps = 0
  if (!cards.length) { b.last = 0; b.lastG = 0; return log }
  if (b.vortex && cards.length > 1) { cards = [cards.at(-1), ...cards.slice(0, -1)]; b.wand = cards; log.push({ t: 'vortex' }) }
  fire(S, log, 'cast')
  if (cards.length >= slotCount(S)) fire(S, log, 'full')
  if (b.ink && b.m.bloodInk) { lose(S, log, 3); b.enN += 7 }
  // まとまりに分ける
  const groups = []; let cur = null, prev = null
  const push = (t, echo) => {
    const role = roleOf(t)
    if (role === '攻' || role === '守') { cur = { t, role, mods: [], echo }; groups.push(cur) }
    else if (role === '変') { if (cur) cur.mods.push(t) }
    else groups.push({ t, role, mods: [], echo })
  }
  for (const t of parse(cards)) {
    if (t.c?.c === '々') { const n = fxOf(t.c).again + (b.m.repUp || 0); if (prev && roleOf(prev) !== '続') for (let i = 0; i < n; i++) push({ ...prev, at: t.at }, true); else if (!prev) log.push({ t: 'dud', at: t.at }) } else { if (roleOf(t) === '変' && !cur) log.push({ t: 'dud', at: t.at }); push(t); prev = t }
  }
  const bases = groups.filter((g) => g.role === '攻' || g.role === '守'), len = cards.length
  let gi = 0, firstAtk = true
  for (const g of groups) {
    if (++b.steps > MAX_STEPS || S.hp <= 0) break
    if (g.role === '助' || g.role === '続') { side(S, log, g); continue }
    const last = g === bases.at(-1); spell(S, log, g, { S, gi, bases: bases.length, len, last, firstAtk: g.role === '攻' && firstAtk, cards }); gi++
    if (g.role === '攻') firstAtk = false
  }
  // 使った札の行き先
  const nul = alive(S).some((e) => ENEMY[e.k].tr?.nul) ? 2 : 0, rust = alive(S).some((e) => ENEMY[e.k].tr?.rust); let gone = 0
  for (const t of parse(cards)) for (const c of t.cards) {
    const one = t.idi ? tokFx(t).k === '消' : fxOf(c).k === '消'
    if (one || roleOf(t) === '続' || gone < nul) { if (!one && roleOf(t) !== '続') { gone++; log.push({ t: 'erase', c: c.c }) } b.exh.push(c); if (roleOf(t) !== '続') { b.exhN++; fire(S, log, 'exh') } } else { if (rust) c.rust = (c.rust || 0) + 2; b.disc.push(c) }
  }
  b.wand = []; b.last = b.dealt; b.lastG = Math.max(0, b.g - b.gained); return log
}

function side(S, log, g) {
  const b = S.b, c = g.t.c, f = fxOf(c); log.push({ t: 'spell', at: g.t.at, n: 1, r: g.role, e: CARDS[c.c].e, c: c.c })
  if (g.role === '続') { b.pw.push({ c: c.c, u: c.u || 0, id: b.pw.length, m: f.m, on: f.on }); re(S); return }
  if (f.cost) lose(S, log, f.cost)
  if (f.exh) exhaust(S, log, f.exh)
  effect(S, log, { ...f, bu: 0, ch: 0, we: 0, bl: 0 })
  for (const k of ['bu', 'ch', 'we', 'bl']) if (f[k]) for (const e of f.all ? alive(S) : [target(S)].filter(Boolean)) status(S, log, e, k, f[k])
}
function exhaust(S, log, n) {
  const b = S.b
  for (const c of b.hand.filter((x) => !b.keep.includes(x.id) && !b.forget.includes(x.id)).slice(0, n)) { b.hand = b.hand.filter((x) => x !== c); b.exh.push(c); b.exhN++; log.push({ t: 'exh', c: c.c }); fire(S, log, 'exh') }
}

function spell(S, log, g, x) {
  const b = S.b, m = b.m, t = g.t, f = tokFx(t), atk = g.role === '攻', e = elOf(t), key = t.idi || t.c.c
  x.at = t.at; x.uses = b.uses[key] || 0; b.uses[key] = x.uses + 1
  x.same = x.cards.filter((c) => CARDS[c.c].e === e && e).length - (t.idi ? 0 : 1)
  if (t.idi) {
    b.idm++; const isNew = !S.known.includes(t.idi); if (isNew) { S.known = [...S.known, t.idi]; S.found = [...S.found, t.idi] }
    log.push({ t: 'idiom', k: t.idi, isNew }); fire(S, log, 'idiom')
  }
  if (f.cost) lose(S, log, f.cost)
  if (f.exh) exhaust(S, log, f.exh)
  // 元の威力
  let p = f.d || 0
  if (f.s) p += f.s[1] * count(S, f.s[0], x)
  if (f.hd && t.at === 0) p += f.hd
  if (f.tl && t.at + t.n === x.len) p += f.tl
  if (!t.idi && t.c.rust) p = Math.max(1, p - t.c.rust)
  if (t.idi) p *= 1 + 0.25 * t.cards.filter((c) => c.u).length + (m.idmPct || 0) / 100
  p += (m['e' + e] || 0) + (x.last ? m.lastSp || 0 : 0) + (x.len >= 5 ? m.len5 || 0 : 0) + (m.empty || 0) * count(S, 'empty', x)
  if (atk) { p += b.str + (m.atk || 0) + (S.hp <= S.maxhp / 2 ? m.lowAtk || 0 : 0); if (x.firstAtk) { p += (m.firstAtk || 0) + b.enN; b.enN = 0 } } else p += m.grd || 0
  p = Math.max(p, 1)
  const o = { e, idi: t.idi, all: f.all, rnd: f.rnd, pr: f.pr || (x.firstAtk && m.pierceFirst), drain: f.drain || 0, x: [], st: { bu: f.bu || 0, ch: f.ch || 0, we: f.we || 0, bl: f.bl || 0 }, bounce: 0, rep: 0, stun: f.stun }
  let h = f.h || 1; const extra = { g: f.g || 0, heal: f.heal || 0, draw: f.draw || 0, keep: f.keep || 0, en: f.en || 0, th: f.th || 0, str: f.str || 0, slot: f.slot || 0, clean: f.clean, gold: f.gold || 0 }
  const cond = (c) => { if (SELF[c[0]]) { if (SELF[c[0]](x)) p = up(p * c[1]) } else o.x.push(c) }
  if (f.x) cond(f.x)
  p = up(p)
  let splitUsed = false
  // 後ろにつないだ変の札を左から順に
  for (const mt of g.mods) {
    const v = fxOf(mt.c); x.at = mt.at
    if (v.cost) lose(S, log, v.cost)
    if (v.exh) exhaust(S, log, v.exh)
    if (v.merge) { p *= h; h = 1 }
    if (v.mul) p = up(p * v.mul)
    if (v.split) { for (let i = m.splitTwice && !b.splitDone && mt.c.c === '裂' ? 2 : 1; i > 0; i--) { h *= v.split[0]; p = Math.max(1, up(p * v.split[1])) } if (mt.c.c === '裂') splitUsed = true; h += m.hitsUp || 0 }
    if (v.hits) h += v.hits + (m.hitsUp || 0)
    if (v.add) p += v.add + (m.addUp || 0)
    if (v.s) p += up(v.s[1] * count(S, v.s[0], x))
    if (v.x) cond(v.x)
    if (v.all) o.all = 1
    if (v.rnd) o.rnd = 1
    if (v.pr) o.pr = 1
    if (v.bounce) o.bounce += v.bounce + (m.bounceUp || 0)
    if (v.rep) o.rep += v.rep
    if (v.drain) o.drain += v.drain
    for (const k of ['bu', 'ch', 'we', 'bl']) o.st[k] += v[k] || 0
    for (const k of ['g', 'draw', 'keep', 'th', 'heal', 'slot', 'en']) extra[k] += v[k] || 0
    if (mt.c.rust) p = Math.max(1, p - mt.c.rust)
  }
  if (splitUsed) b.splitDone = 1
  h = Math.min(MAX_HITS, Math.max(1, h)); p = Math.max(1, up(p))
  log.push({ t: 'spell', at: t.at, n: t.n, mods: g.mods.map((q) => q.at), r: g.role, e, c: key, p, h, all: o.all, rep: o.rep, echo: g.echo })
  for (let r = 0; r <= Math.min(o.rep, 9); r++) {
    if (!atk) { guard(S, log, p * h); continue }
    let total = 0
    for (let i = 0; i < h; i++) {
      const a = alive(S); if (!a.length || S.hp <= 0) break
      if (++b.steps > MAX_STEPS * 3) break
      const list = o.all ? a : [o.rnd ? pick(b, 'rng', a) : target(S)]
      for (const q of list) {
        total += hit(S, log, q, p, o)
        let bp = p; for (let j = 0; j < o.bounce; j++) { const others = alive(S).filter((z) => z !== q); if (!others.length) break; bp = Math.max(1, up(bp / 2)); total += hit(S, log, pick(b, 'rng', others), bp, o) }
      }
    }
    if (o.drain && total) heal(S, log, Math.min(20, up(total * Math.min(100, o.drain) / 100)))
  }
  const who = o.all || (o.rnd && atk) ? alive(S) : [target(S)].filter(Boolean)
  for (const k of ['bu', 'ch', 'we', 'bl']) if (o.st[k]) for (const q of who) status(S, log, q, k, o.st[k])
  if (o.stun) for (const q of o.all ? alive(S) : who) if (!ENEMY[q.k].boss) { q.stun = 1; log.push({ t: 'stun', i: q.i }) }
  effect(S, log, extra); fire(S, log, atk ? 'atk' : 'def')
}

// ---- ターンの終わりと敵の行動
export const moveOf = (S, e) => { const d = ENEMY[e.k], l = e.half && d.p2 ? d.p2 : d.mv; return l[e.mv % l.length] }
export function endTurn(S, log = []) {
  const b = S.b
  if (!alive(S).length) return log
  const max = keepMax(S), keep = b.keep.slice(0, max), stay = b.hand.filter((c) => keep.includes(c.id) || fxOf(c).k === '留')
  b.disc.push(...b.hand.filter((c) => !stay.includes(c))); b.hand = stay; b.keptN = stay.length
  fire(S, log, 'end')
  for (const e of alive(S)) {
    if (S.hp <= 0) break
    e.g = 0
    if (e.fresh) { e.fresh = 0; continue }
    if (e.stun) { e.stun = 0; log.push({ t: 'rest', i: e.i }); continue }
    if (e.sleep) { e.sleep--; log.push({ t: 'sleep', i: e.i, n: e.sleep }); continue }
    act(S, log, e)
  }
  if (S.hp > 0) tick(S, log)
  if (S.hp > 0 && alive(S).length) startTurn(S, log)
  return log
}
function act(S, log, e) {
  const b = S.b, d = ENEMY[e.k], t = d.tr || {}, v = moveOf(S, e)
  log.push({ t: 'emove', i: e.i, v })
  if (t.refl && e.big) { log.push({ t: 'refl', i: e.i }); hurt(S, log, e.big, e) }
  let a = v.a
  if (v.copy) { a = Math.min(up(b.last * v.copy / e.am), 26); if (b.lastG) e.g += up(b.lastG / 2) }
  if (a) for (let i = 0; i < (v.h || 1) && S.hp > 0 && e.hp > 0; i++) {
    const got = hurt(S, log, foeDamage(S, e, a), e); if (v.drain && got) { e.hp = Math.min(e.mx, e.hp + got); log.push({ t: 'eheal', i: e.i, n: got }) }
    const th = b.th + (b.m.thorn || 0); if (th && e.hp > 0) hit(S, log, e, th, {})
  }
  if (e.hp <= 0 || S.hp <= 0) return
  if (v.g) e.g += up(v.g * S.scale.g)
  if (v.gA) for (const q of alive(S)) q.g += up(v.gA * S.scale.g)
  if (v.st) for (const k in v.st) { b.st[k] = (b.st[k] || 0) + v.st[k] + (k === 'bu' ? 0 : 1); log.push({ t: 'pst', k, n: v.st[k] }) }
  if (v.str) e.str += v.str
  if (v.strA) for (const q of alive(S)) q.str += v.strA
  if (v.heal) for (const q of v.healA ? alive(S) : [e]) { q.hp = Math.min(q.mx, q.hp + up(v.heal * S.scale.hp)); log.push({ t: 'eheal', i: q.i, n: v.heal }) }
  if (v.sum && alive(S).length < 3) { const n = spawn(S, v.sum); log.push({ t: 'spawn', i: n.i }) ; n.fresh = 0 }
  if (v.eat && S.slots + (b.m.slots || 0) - b.eaten > SLOT_MIN) { b.eaten++; log.push({ t: 'eat' }) }
  if (v.forget) b.seal = (b.seal || 0) + v.forget
  if (v.less) b.less = (b.less || 0) + v.less
  if (v.steal) { const n = Math.min(S.gold, v.steal); S.gold -= n; e.loot = (e.loot || 0) + n; log.push({ t: 'steal', n }) }
  if (v.die) { e.hp = 0; log.push({ t: 'hit', i: e.i, d: 0, block: 0, dead: true }) }
  if (t.doom && --e.doom <= 0) { e.doom = 3; hurt(S, log, foeDamage(S, e, 45), e) }
  e.mv++
}
function tick(S, log) {
  const b = S.b, keep = b.m.burnKeep
  for (const e of alive(S)) {
    const t = ENEMY[e.k].tr || {}
    if (e.st.bu) { const n = Math.min(e.st.bu, e.hp); e.hp -= n; log.push({ t: 'burn', i: e.i, d: n, dead: e.hp <= 0 }); if (!keep) e.st.bu--; if (e.hp <= 0) { died(S, log, e); continue } if (ENEMY[e.k].p2 && !e.half && e.hp <= e.mx / 2) { e.half = 1; e.mv = 0; log.push({ t: 'half', i: e.i }) } }
    for (const k of ['ch', 'we', 'bl']) if (e.st[k]) e.st[k]--
    if (t.regen) { const n = Math.min(up(t.regen * S.scale.hp), e.mx - e.hp); if (n) { e.hp += n; log.push({ t: 'eheal', i: e.i, n }) } }
    if (t.rage) e.str += t.rage
    if (b.turn >= 12) e.str += 1 // 長引くと、敵はみな力をためる
    if (t.grow && b.turn % t.grow === 0 && alive(S).length < 3) { const n = spawn(S, e.k); n.hp = n.mx = Math.max(1, up(e.hp * 0.7)); log.push({ t: 'spawn', i: n.i }) }
  }
  if (b.st.bu) { const n = Math.min(b.st.bu, S.hp); S.hp -= n; log.push({ t: 'php', d: n, block: 0, burn: 1 }); b.st.bu-- }
  for (const k of ['ch', 'we', 'bl']) if (b.st[k]) b.st[k]--
}

// ---- 画面と自動対戦が使う操作
export function place(S, id, at) { const b = S.b, i = b.hand.findIndex((c) => c.id === id); if (i < 0 || b.wand.length >= slotCount(S) || b.forget.includes(id)) return false; const [c] = b.hand.splice(i, 1); b.keep = b.keep.filter((k) => k !== id); b.wand.splice(at ?? b.wand.length, 0, c); return true }
export function unplace(S, id) { const b = S.b, i = b.wand.findIndex((c) => c.id === id); if (i < 0) return false; b.hand.push(...b.wand.splice(i, 1)); return true }
export function move(S, id, to) { const b = S.b, i = b.wand.findIndex((c) => c.id === id); if (i < 0) return false; const [c] = b.wand.splice(i, 1); b.wand.splice(Math.max(0, Math.min(to, b.wand.length)), 0, c); return true }
export function toggleKeep(S, id) { const b = S.b; if (b.keep.includes(id)) b.keep = b.keep.filter((k) => k !== id); else if (b.keep.length < keepMax(S)) b.keep.push(id); else return false; return true }
export function redraw(S, id, log = []) { const b = S.b, i = b.hand.findIndex((c) => c.id === id); if (!b.rd || i < 0) return false; b.rd--; b.disc.push(...b.hand.splice(i, 1)); b.keep = b.keep.filter((k) => k !== id); drawCards(S, 1, log); return true }

const copy = (o) => JSON.parse(JSON.stringify(o))
export const fork = (S) => ({ ...S, b: copy(S.b) })
// 発動した場合の結果。実際の発動と同じ計算を通す
export function preview(S) {
  const P = fork(S), log = []; cast(P, log)
  const unknown = log.some((l) => l.t === 'idiom' && l.isNew)
  let inc = 0; for (const e of alive(P)) { if (e.stun || e.sleep || e.fresh) continue; const v = moveOf(P, e); let a = v.a; if (v.copy) a = Math.min(up(P.b.last * v.copy / e.am), 26); if (a) inc += foeDamage(P, e, a) * (v.h || 1); if (ENEMY[e.k].tr?.refl) inc += e.big; if (e.doom === 1) inc += foeDamage(P, e, 45) }
  return { unknown, log, dealt: P.b.last, guard: P.b.g, hp: P.hp, en: P.b.en, inc, spells: log.filter((l) => l.t === 'spell' && l.p), P }
}
