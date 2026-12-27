// 挑戦をまたいで残るもの。言霊、強さ、図鑑、解放、保存
import { CARD_LIST, LOCKED, IDIOM } from './data-cards.js'
import { RELICS } from './data-relics.js'
import { kotodama, newRun } from './run.js'
import { hash } from './rng.js'
export const HEROES = ['ふみ', 'しゅか', 'くろう']
export const UPS = [
  ['体', '最大体力+4', 5, 14], ['攻', '毎ターン最初の攻の威力+1', 3, 22], ['守', '守の札の効果+1', 3, 18], ['癒', '休憩の回復量+5%', 3, 14],
  ['財', '最初のしおり+15', 5, 9], ['運', '珍しい札と文具が出やすい', 3, 14], ['選', '書庫ごとに、報酬の札を1回引き直せる', 2, 27], ['備', '最初に文具を3つから1つ選べる', 1, 70],
]
export const fresh = () => ({ v: 1, pts: 0, total: 0, up: {}, known: [], met: [], cards: [], relics: [], runs: 0, runsBy: {}, wins: {}, story: {}, heroes: ['ふみ'], unlockR: 40, endless: 0, best: 0, bestWord: '', daily: {}, tut: 0, ends: [] })
export const cost = (k, n) => { const u = UPS.find((x) => x[0] === k); return u[3] * n }
export const spent = (M) => UPS.reduce((s, [k]) => { for (let i = 1; i <= (M.up[k] || 0); i++) s += cost(k, i); return s }, 0)
export const left = (M) => M.pts - spent(M)
export function raise(M, k) { const u = UPS.find((x) => x[0] === k), n = (M.up[k] || 0) + 1; if (n > u[2] || left(M) < cost(k, n)) return false; M.up[k] = n; return true }
export function lower(M, k) { if (!M.up[k]) return false; M.up[k]--; return true }

// 解放の順番。文具は珍しさが混ざるように並べる
const relicOrder = (() => { const l = RELICS.filter((r) => r.rar < 3), a = [0, 1, 2].map((q) => l.filter((r) => r.rar === q).map((r) => r.id)); return [...a[0].slice(0, 24), ...a[1].slice(0, 10), ...a[2].slice(0, 6), ...Array.from({ length: 16 }, (_, i) => [a[0][24 + i], a[1][10 + i], a[2][6 + i]]).flat().filter(Boolean)] })()
export const relicPool = (M) => relicOrder.slice(0, M.unlockR)
export function cardPool(M, hero) {
  const lock = new Set([...LOCKED[''].slice(M.runs * 3), ...LOCKED[hero].slice((M.runsBy[hero] || 0) * 2)])
  return CARD_LIST.filter((c) => (!c.own || c.own === hero) && !lock.has(c.id)).map((c) => c.id)
}
export const maxDiff = (M, hero) => Math.min(10, M.wins[hero] === undefined ? 0 : M.wins[hero] + 1)
export const begin = (M, hero, diff = 0, seed = Date.now() + '' + Math.random()) => newRun({ hero, diff, seed: hash(seed), up: M.up, known: M.known, cards: cardPool(M, hero), relics: relicPool(M) })
// 日替わりは、条件をそろえるため強さと解放の差をなくす
export const beginDaily = (M, day) => newRun({ hero: HEROES[hash(day + 'hero') % 3], seed: hash('daily' + day), daily: day, known: M.known, up: { 体: 2, 攻: 1, 守: 1 } })

// 挑戦の終わり。結果画面に出す内容を返す
export function finish(M, S, cleared) {
  const pts = kotodama(S), before = { cards: cardPool(M, S.hero), relics: relicPool(M) }, out = { pts, cleared, unlocked: [], heroes: [], found: [...S.found] }
  M.pts += pts; M.total += pts; M.runs++; M.runsBy[S.hero] = (M.runsBy[S.hero] || 0) + 1; M.unlockR = Math.min(80, M.unlockR + 4)
  const mix = (k, l) => (M[k] = [...new Set([...M[k], ...l])]); mix('known', S.known); mix('met', S.met); mix('cards', S.deck.map((c) => c.c)); mix('relics', S.seenR)
  if (S.bosses >= 1 && !M.heroes.includes('しゅか')) { M.heroes.push('しゅか'); out.heroes.push('しゅか') }
  if (S.bosses >= 2 && !M.heroes.includes('くろう')) { M.heroes.push('くろう'); out.heroes.push('くろう') }
  if (cleared && !S.daily) { M.wins[S.hero] = Math.max(M.wins[S.hero] ?? -1, S.diff); if (!M.ends.includes(S.hero)) { M.ends.push(S.hero); out.ending = S.hero } }
  if (S.best > M.best) { M.best = S.best; M.bestWord = S.bestWord }
  if (S.endless) M.endless = Math.max(M.endless, S.rooms)
  if (S.daily) { const d = M.daily[S.daily]; M.daily = { [S.daily]: Math.max(d || 0, S.rooms) } }
  if (!S.daily) { M.story[S.hero] = Math.min(15, (M.story[S.hero] || 0) + 1); out.talk = M.story[S.hero] }
  out.unlocked = cardPool(M, S.hero).filter((c) => !before.cards.includes(c)); out.newRelics = relicPool(M).filter((r) => !before.relics.includes(r))
  return out
}

// ---- 保存。挑戦が壊れていても、残るものは守る
const KEY = 'kotonoha-save', RUN = 'kotonoha-run', OPT = 'kotonoha-settings'
const okMeta = (m) => m && m.v === 1 && Number.isFinite(m.pts) && Array.isArray(m.known) && Array.isArray(m.heroes)
export function clean(m) { const f = fresh(), o = { ...f, ...m }; o.known = o.known.filter((k) => IDIOM[k]); o.heroes = HEROES.filter((h) => h === 'ふみ' || o.heroes.includes(h)); if (left(o) < 0) o.up = {}; return o }
export function store(ls) {
  const get = (k) => { try { return JSON.parse(ls.getItem(k)) } catch { return null } }, put = (k, v) => { try { ls.setItem(k, JSON.stringify(v)); return true } catch { return false } }
  return {
    loadMeta: () => { const m = get(KEY); return okMeta(m) ? clean(m) : fresh() }, saveMeta: (m) => put(KEY, m),
    loadRun: () => { const r = get(RUN); return r && r.v === 1 && Array.isArray(r.deck) && r.screen && r.map ? r : null }, saveRun: (r) => put(RUN, r), dropRun: () => { try { ls.removeItem(RUN) } catch { /* 使えない環境 */ } },
    loadOpt: () => get(OPT) || {}, saveOpt: (o) => put(OPT, o), wipe: () => { for (const k of [KEY, RUN]) try { ls.removeItem(k) } catch { /* 使えない環境 */ } },
  }
}
export const exportSave = (M) => 'KOTONOHA1.' + btoa(unescape(encodeURIComponent(JSON.stringify(M))))
export function importSave(t) { try { const s = t.trim(); if (!s.startsWith('KOTONOHA1.')) return null; const m = JSON.parse(decodeURIComponent(escape(atob(s.slice(10))))); return okMeta(m) ? clean(m) : null } catch { return null } }
