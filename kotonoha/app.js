// 画面。状態を読んで描き、押されたら run.js / battle.js の操作を呼ぶ
import { CARDS, CARD_LIST, IDIOMS, IDIOM, ROLES, ELEMENTS } from './data-cards.js'
import { RELICS, RELIC } from './data-relics.js'
import { ENEMIES, ENEMY } from './data-enemies.js'
import { EVENT } from './data-events.js'
import { HERO, PROLOGUE, TALKS, ENDINGS, TRUE_END, DOWN } from './data-story.js'
import * as R from './run.js'
import * as B from './battle.js'
import * as M from './meta.js'
import { cardText, cardName, cardNum, relicText, idiomText, traitText, moveText, STATUS } from './text.js'
import { FONT, glyphURL, glyph, canvas, clearGlyphs } from './glyph.js'
import { drawEnemy } from './sprites.js'
import { heroURL } from './heroes.js'
import { Scene } from './scene.js'
import { Sound } from './audio.js'

const $ = (q, e = document) => e.querySelector(q), app = $('#app'), top_ = $('#top'), view = $('#view'), layer = $('#layer'), foesEl = $('#foes'), sayEl = $('#say')
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
let ls; try { ls = window.localStorage; ls.getItem('x') } catch { const m = {}; ls = { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v }, removeItem: (k) => { delete m[k] } } }
const db = M.store(ls), snd = new Sound(), scene = new Scene($('#scene'))
let meta = db.loadMeta(), S = db.loadRun(), opt = { vol: 0.6, mus: 0.4, fast: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, ...db.loadOpt() }
let page = 'title', heroSel = S?.hero && meta.heroes.includes(S.hero) ? S.hero : 'ふみ', diffSel = 0, info = '', lastCard = null, modeRd = false, tab = '熟語', busy = false, hpv = {}, me = null, result = null, layers = [], lit = [], warned = false
const setOpt = () => { snd.volume = opt.vol; snd.music = opt.mus; snd.apply(); scene.fast = opt.fast ? 2.2 : 1; scene.calm = opt.calm; db.saveOpt(opt) }
function save() { const ok = (!S || db.saveRun(S)) && db.saveMeta(meta); if (!ok && !warned) { warned = true; flash('この端末に保存できません。閉じると続きが消えます') } }

// ---- 部品
const img = (ch, n = 20, r = '', o) => `<img src="${glyphURL(ch, n, r, o)}" alt="" draggable="false">`
const tag = (c) => `${CARDS[c].r}${CARDS[c].e ? `・${CARDS[c].e}` : ''}`
const RARITY = ['並', '珍', '秘']
const card = (c, { a = '', cls = '', el = 'button', extra = '' } = {}) => `<${el} class="card e${CARDS[c.c].e || '無'} ${c.u ? 'u' : ''} ${cls}" ${a ? `data-a="${a}"` : ''} data-id="${c.id ?? ''}" data-c="${c.c}" data-u="${c.u || 0}" aria-label="${cardName(c)} ${CARDS[c.c].r} ${esc(cardText(c))}" ${extra}><i>${CARDS[c.c].r}</i>${img(c.c, 20, CARDS[c.c].e)}<em>${cardNum(c)}</em></${el}>`
const RR = ['w', 'y', 'r', 'c'], relIcon = (id) => `<span class="rel">${img([...id][0], 20, RR[RELIC[id].rar])}</span>`
const relRow = (id, a, p = '', dis = false) => `<button class="row" data-a="${a}" ${dis ? 'disabled' : ''}>${relIcon(id)}<div><span class="t">${id}</span>${p ? ` <span class="p">${p}</span>` : ''}<br>${relicText(RELIC[id])}</div></button>`
function cardRow(c, a, { p = '', dis = false } = {}) { const w = S ? R.partners(S, c.c) : []; return `<button class="row ${w.length ? 'hint' : ''}" data-a="${a}" ${dis ? 'disabled' : ''}>${card(c, { el: 'span' })}<div><span class="t">${cardName(c)}</span> <span class="sub">${tag(c.c)}・${RARITY[CARDS[c.c].rar]}</span>${p ? ` <span class="p">${p}</span>` : ''}<br>${cardText(c)}${w.length ? `<br><span class="gold">持っている札と「${w.join('」「')}」になる</span>` : ''}</div></button>` }
const enemyURL = (k, n = 46) => { const c = canvas(84, 84), g = c.getContext('2d'); drawEnemy(g, ENEMY[k], 42, 76, n, 1, { still: 1 }); return c.toDataURL() }
const placeName = () => (S.arch > 3 ? `無限書庫 ${S.arch}` : `第${'一二三'[S.arch - 1]}書庫`)
const topBar = () => `<span>${placeName()}　${Math.max(0, S.row + 1)}/15</span><span class="sp">体力 <b>${S.hp}/${S.maxhp}</b></span><span>しおり <b>${S.gold}</b></span><button data-a="menu" aria-label="メニュー">三</button>`
let sayT; function flash(t) { sayEl.innerHTML = `<span>${esc(t)}</span>`; clearTimeout(sayT); sayT = setTimeout(() => (sayEl.innerHTML = ''), 1600); if (app.classList.contains('full')) toast(t) }
function toast(t) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:20;background:#0c1430;box-shadow:inset 0 0 0 2px #e2b04a;padding:8px 16px;font-size:14px;width:max-content;max-width:90vw'; d.textContent = t; d.setAttribute('role', 'status'); document.body.append(d); setTimeout(() => d.remove(), 1700) }

// ---- 重ねる窓
function box(html, o = {}) { layers.push({ html, focus: document.activeElement, ...o }); drawLayer() }
function drawLayer() { const l = layers.at(-1); layer.innerHTML = l ? l.raw || `<div class="box" role="dialog" aria-modal="true">${l.html}${l.close === false ? '' : '<button class="btn" data-a="close">閉じる</button>'}</div>` : ''; if (l) $('button,[tabindex]', layer)?.focus({ preventScroll: true }) }
function close() { const l = layers.pop(); drawLayer(); l?.after?.() }
let talkQ = null
function talk(lines, after) { talkQ = { lines, i: 0, after }; layers.push({ raw: ' ', talk: 1 }); showTalk() }
function showTalk() {
  const [n, t] = talkQ.lines[talkQ.i], spr = ['ふみ', 'しゅか', 'くろう', '館長', '猫'].includes(n); layer.innerHTML = `${spr ? `<img class="stand" src="${heroURL(n)}" alt="">` : ''}<button class="talk" data-a="talk"><div class="n">${n}</div><p></p><div class="more">${talkQ.i + 1 < talkQ.lines.length ? 'つづく' : 'とじる'}（${talkQ.i + 1}/${talkQ.lines.length}）</div></button>`
  const p = $('p', layer); let k = 0; clearInterval(talkQ.tm); talkQ.full = false; const all = [...t]; talkQ.show = () => { clearInterval(talkQ.tm); p.textContent = t; talkQ.full = true }; if (opt.calm) talkQ.show(); else talkQ.tm = setInterval(() => { p.textContent = all.slice(0, ++k).join(''); if (k % 2) snd.se('word', k); if (k >= all.length) talkQ.show() }, 34); $('.talk', layer).focus({ preventScroll: true })
}
function nextTalk() { if (!talkQ.full) return talkQ.show(); if (++talkQ.i < talkQ.lines.length) return showTalk(); const f = talkQ.after; talkQ = null; layers.pop(); drawLayer(); f?.() }

// ---- 画面の切りかえ
function render() {
  const where = S && page === 'run' ? S.screen : page; app.className = busy ? 'busy' : ''
  if (page === 'run' && S.picks.length && S.screen !== 'battle') { full(); return deckPick() }
  if (where === 'title') return title(); if (where === 'battle') return battle()
  full(); ({ map, reward, shop, rest, event, clear: cleared, result: results, book, power, over: () => {} })[where]?.()
}
function full() { app.className = 'full'; scene.stop(); foesEl.innerHTML = ''; top_.innerHTML = page === 'run' ? topBar() : '' }
const music = () => snd.play(page !== 'run' ? 'title' : S.screen === 'battle' ? (S.kind === '主' ? 'boss' : 'battle') : 'map')

function title() {
  app.className = 'title'; top_.innerHTML = ''; foesEl.innerHTML = `<div class="logo" role="img" aria-label="ことのは">${[...'ことのは'].map((c) => img(c, 34, 'y')).join('')}</div><div class="tag">消えた言葉を、つないで取り戻す</div>`
  const h = HERO[heroSel], mx = M.maxDiff(meta, heroSel); diffSel = Math.min(diffSel, mx); scene.arch = 0; scene.who = heroSel; scene.pose = ''; scene.foes = []; scene.guard = 0
  const today = day()
  view.innerHTML = `<div class="home"><div class="heroes">${M.HEROES.map((n) => (meta.heroes.includes(n) ? `<button class="hero ${n === heroSel ? 'on' : ''}" data-a="hero:${n}" aria-pressed="${n === heroSel}">${n}<small>${HERO[n].job}</small></button>` : `<button class="hero" disabled>？？？<small>${n === 'しゅか' ? '第一書庫のボスを倒す' : '第二書庫のボスを倒す'}</small></button>`)).join('')}</div>
  <div class="say">${h.text}</div>${mx > 0 ? `<div class="diff"><button class="btn" data-a="diff:-1" ${diffSel ? '' : 'disabled'} aria-label="難度を下げる">−</button><span>難度 ${diffSel}<br><span class="sub">${diffSel ? `${R.DIFF[diffSel]}${diffSel > 1 ? '（ここまでの条件すべて）' : ''}` : '条件なし'}</span></span><button class="btn" data-a="diff:1" ${diffSel < mx ? '' : 'disabled'} aria-label="難度を上げる">＋</button></div>` : ''}
  ${S ? `<button class="btn go" data-a="resume">続きから（${S.hero}・${placeName()} ${Math.max(0, S.row + 1)}/15）</button><button class="btn" data-a="new">新しく始める</button>` : `<button class="btn go" data-a="new">書庫へ入る</button>`}
  <div class="two"><button class="btn" data-a="power">強さ ${M.left(meta)}</button><button class="btn" data-a="book">図鑑</button><button class="btn" data-a="daily">日替わり</button><button class="btn" data-a="settings">設定</button></div>${meta.daily[today] ? `<div class="sub">今日の日替わり書庫：${meta.daily[today]}部屋まで</div>` : ''}</div>`
  scene.resize(); scene.start(); music()
}
const day = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }

// ---- 地図
function map() {
  const H = 72, W = 340, y = (r) => 90 + (14 - r) * H + (r === 14 ? -26 : 0), x = (n, r) => (r === 14 ? W / 2 : 44 + n.x * 84 + ((r * 37 + n.x * 53) % 17) - 8), can = R.choices(S), T = 90 + 14 * H + 50; let lines = ''
  S.map.forEach((row, r) => row.forEach((n) => n.to.forEach((t) => { const q = S.map[r + 1].find((z) => z.x === t), on = S.trail[r] === n.x && S.trail[r + 1] === t, go = r === S.row && n.x === S.at; lines += `<line x1="${x(n, r)}" y1="${y(r)}" x2="${x(q, r + 1)}" y2="${y(r + 1)}" stroke="${on || go ? (go ? '#e2b04a' : '#aebcf5') : '#4d619a'}" stroke-width="${on || go ? 4 : 2}" ${on || go ? '' : 'stroke-dasharray="4 6"'} shape-rendering="crispEdges"/>` })))
  const col = { 戦: 'w', 難: 'r', 店: 'y', 憩: 'g', '？': 'p', 宝: 'y' }
  view.innerHTML = `<div class="scroll" id="ms"><div class="map" style="height:${T}px"><svg width="${W}" height="${T}">${lines}</svg>${S.map.map((row, r) => row.map((n) => { const c = r === S.row + 1 && can.includes(n.x), here = r === S.row && n.x === S.at; return `<button class="nd ${n.type === '主' ? 'boss' : ''} ${here ? 'here' : r <= S.row ? 'past' : ''} ${c ? 'can' : ''}" style="left:${x(n, r)}px;top:${y(r)}px" data-a="${c ? `enter:${n.x}` : n.type === '主' ? `foe:${S.boss}` : ''}" ${c || n.type === '主' ? '' : 'disabled'} aria-label="${r + 1}段目 ${R.ROOM[n.type]}${c ? ' 進める' : ''}">${n.type === '主' ? `<img src="${enemyURL(S.boss, 60)}" alt="" style="width:116px;height:116px">` : img(n.type, 16, here ? 'k' : col[n.type], here ? { outline: '' } : {})}</button>` }).join('')).join('')}</div></div>
  <div class="legend">${S.curse ? `<span class="bad">呪い あと${S.curse}戦</span>` : ''}${Object.entries(R.ROOM).map(([k, v]) => `<span><b>${k}</b> ${v}</span>`).join('')}</div><div class="foot"><button class="btn" data-a="deck">山札 ${S.deck.length}枚</button><button class="btn" data-a="relics">文具 ${S.relics.length}個</button></div>`
  const ms = $('#ms'); ms.scrollTop = y(S.row + 1) - ms.clientHeight * 0.6; music()
}

// ---- 戦闘
function battle() {
  const b = S.b; app.className = busy ? 'busy' : ''; if (!busy) top_.innerHTML = topBar(); if (!busy) { hpv = {}; for (const e of b.en) hpv[e.i] = { hp: e.hp, g: e.g, st: { ...e.st } }; me = { hp: S.hp, g: b.g } }
  const slots = busy ? Math.max(4, b.wand.length) : B.slotCount(S), n = b.hand.length, W = Math.min(480, innerWidth) - 16, w = Math.max(40, Math.min(58, Math.floor(W / Math.max(5, Math.min(8, n))) - 3)), dark = b.dark || [], P = busy ? null : B.preview(S), duds = b.wand.length ? B.duds(b.vortex && b.wand.length > 1 ? [b.wand.at(-1), ...b.wand.slice(0, -1)] : b.wand) : []
  const mix = new Set(); for (const t of B.parse(b.wand)) if (t.idi) for (let i = 0; i < t.n; i++) mix.add(t.at + i)
  const have = [...b.hand, ...b.wand].map((c) => c.c), can = S.known.filter((k) => { const l = [...have]; return [...k].every((c) => { const i = l.indexOf(c); return i >= 0 && l.splice(i, 1) }) }), glow = new Set(can.flatMap((k) => [...k]))
  view.innerHTML = `<div class="panel"><div class="wand" style="--cols:${slots > 6 ? 4 : slots};--w:${Math.min(58, Math.floor((W - 7 * ((slots > 6 ? 4 : slots) - 1)) / (slots > 6 ? 4 : slots)))}px">${Array.from({ length: slots }, (_, i) => { const c = b.wand[i]; return c ? (dark.includes(i) && !busy ? `<button class="card" data-a="back:${c.id}" data-id="${c.id}"><img src="${glyphURL('闇', 20, 'p')}" alt="見えない札"><em>？</em></button>` : card(c, { a: `back:${c.id}`, cls: `${mix.has(i) ? 'mix' : ''} ${duds.includes(i) && !b.vortex ? 'dud' : ''} ${lit.includes(i) ? 'lit' : ''}` })) : `<div class="slot">${i + 1}</div>` }).join('')}</div>
  <div class="fore" id="fore">${busy ? '' : forecast(P, duds, dark)}</div><div class="info" id="info">${info || hintText(can)}</div>
  <div class="hand" style="--w:${w}px">${b.hand.map((c) => `<div class="hc">${card(c, { a: `put:${c.id}`, cls: `${b.forget.includes(c.id) ? 'off' : ''} ${glow.has(c.c) ? 'hint' : ''}`, extra: b.forget.includes(c.id) ? 'aria-disabled="true"' : '' })}<button class="keep ${b.keep.includes(c.id) ? 'on' : ''}" data-a="keep:${c.id}" aria-pressed="${b.keep.includes(c.id)}">${B.fxOf(c).k === '留' ? '留' : '残す'}</button></div>`).join('')}</div>
  <div class="me"><div class="who"><div>体力 <span id="mhp">${me.hp}</span>/${S.maxhp}　<span class="gd">守り <span id="mg">${me.g}</span></span>${stat(b.st)}${b.str || b.m.atk ? `　攻+${b.str + (b.m.atk || 0)}` : ''}</div><div class="bar"><u id="mbar" style="width:${(me.hp / S.maxhp) * 100}%"></u></div><div>${b.m.redraw ? `<button class="tool ${modeRd ? 'on' : ''}" data-a="redraw" ${b.rd ? '' : 'disabled'}>引き直し${b.rd}</button>` : ''}${b.m.bloodInk ? `<button class="tool ${b.ink ? 'on' : ''}" data-a="ink" aria-pressed="${!!b.ink}">血の墨${b.ink ? '：使う' : ''}</button>` : ''}<button data-a="piles">山${b.draw.length} 捨${b.disc.length}</button><button data-a="relics">文具${S.relics.length}</button></div></div><button class="btn go cast" data-a="cast" ${busy ? 'disabled' : ''}>${b.wand.length ? '発動' : '見送る'}</button></div></div>`
  scene.guard = b.g; scene.tgt = B.target(S)?.i; if (!scene.on || !scene.foes.length || scene.who !== S.hero) scene.battle(S); else { if (!busy) scene.sync(S); scene.resize(); scene.place() }
  foeBoxes(P); music()
}
const stat = (st) => ['bu', 'ch', 'we', 'bl'].filter((k) => st[k]).map((k) => ` <span class="${k}">${STATUS[k][0]}${st[k]}</span>`).join('')
function hintText(can) { const b = S.b; if (b.vortex) return '渦：発動すると、右端の札が左端に回ります。'; if (can.length) return `そろっている熟語：<b>${can.slice(0, 4).join('　')}</b>`; if (!b.wand.length) return '札を押すと杖に入り、左から順に働きます。長く押すと説明が出ます。'; return '' }
function forecast(P, duds, dark) {
  const b = S.b; if (dark.length && b.wand.length) return '闇で、結果が見えない'
  const inc = Math.max(0, P.inc - P.guard), fog = b.fog, tail = fog ? '霧で、敵の動きが見えない' : `受ける <strong class="${inc ? 'bad' : 'good'}">${inc}</strong>`; if (!b.wand.length) return tail
  if (P.unknown) return '<strong>？</strong> 知らない言葉の気配がする'
  const a = P.spells.filter((s) => s.r === '攻'), t = a.length === 1 && a[0].h > 1 && !a[0].all && !a[0].rep ? `${a[0].p}×${a[0].h}発　` : ''
  return `${t}${a.length || P.dealt ? `与える <strong>${P.dealt}</strong>　` : ''}${P.guard ? `守り <strong class="good">${P.guard}</strong>　` : ''}${tail}`
}
function foeBoxes(P) {
  const b = S.b; foesEl.innerHTML = scene.foes.filter((f) => !f.gone).map((f) => { const e = f.e, v = hpv[f.i] || (hpv[f.i] = { hp: e.hp, g: e.g, st: { ...e.st } }), m = B.moveOf(S, e), after = P && !P.unknown && !(b.dark || []).length ? P.en.find((q) => q.i === f.i)?.hp : undefined, dmg = m.copy ? (P ? B.foeDamage(S, e, Math.min(Math.ceil((P.P.b.last * m.copy) / e.am - 1e-9), 26)) : '?') : m.a ? B.foeDamage(S, e, m.a) : 0, n = scene.foes.length
    const next = busy ? '　' : e.sleep ? `眠り あと${e.sleep}` : e.stun ? '動けない' : b.fog ? '？？？' : moveText(m, dmg)
    return `<button class="foe" style="left:${f.tx * 2}px;--fw:${n === 1 ? 190 : n === 2 ? 126 : 86}px" data-a="foe:${f.i}" data-i="${f.i}" aria-label="${ENEMY[f.k].yomi} 体力${v.hp} 次は${next}"><span class="next ${m.a && !e.sleep && !b.fog ? 'atk' : ''}" style="${busy ? 'visibility:hidden' : ''}">${next}${e.doom ? `<br>終わりまで${e.doom}` : ''}</span><span class="low"><span class="st">${v.g ? `<span class="gd">守り${v.g}</span>` : ''}${stat(v.st)}${e.str > 0 ? `<span class="bad">力${e.str}</span>` : ''}</span><span class="bar" style="display:block"><s style="width:${(Math.max(0, v.hp) / e.mx) * 100}%"></s><u style="width:${(Math.max(0, after ?? v.hp) / e.mx) * 100}%"></u></span><span class="hp">${n < 3 ? `${f.k}　` : ''}${Math.max(0, v.hp)}${after !== undefined && after < v.hp ? ` → ${Math.max(0, after)}` : `/${e.mx}`}</span></span></button>` }).join('')
}
const upd = () => { const m = $('#mhp'); if (m) { m.textContent = Math.max(0, me.hp); $('#mg').textContent = Math.max(0, me.g); $('#mbar').style.width = `${(Math.max(0, me.hp) / S.maxhp) * 100}%` } if (S.b) foeBoxes(null); else for (const el of foesEl.querySelectorAll('.foe')) { const v = hpv[el.dataset.i]; if (!v || v.hp <= 0) el.remove() } }
async function cast() {
  if (busy) return; busy = true; info = ''; modeRd = false; lastCard = null; const pre = S.b, wand = pre.wand.slice(), hand = pre.hand.slice(); snd.se('tap'); lit = []
  const log = R.play(S); save(); const keepB = S.b
  // 見せる間は、発動した並びを杖に残しておく
  const shown = { ...(keepB || pre), wand, hand, keep: hand.filter((c) => pre.keep.includes(c.id)).map((c) => c.id), en: pre.en, dark: [] }; S.b = shown; battle(); S.b = keepB
  let foePhase = false, combo = 0; const cards = view.querySelectorAll('.wand .card')
  const on = (l) => {
    const v = hpv[l.i]
    if (l.t === 'spell') { combo = 0; cards.forEach((c, i) => c.classList.toggle('lit', (i >= l.at && i < l.at + (l.n || 1)) || l.mods?.includes(i))) }
    else if (l.t === 'idiom') { $('#info').innerHTML = `<b>${l.k}</b>　${idiomText(l.k)}`; snd.se('idiom', [...l.k].length); if (l.isNew) { setTimeout(() => snd.se('new'), 700 / scene.fast); flash(`新しい熟語「${l.k}」を見つけた`) } }
    else if (l.t === 'hit') { if (v) { v.hp -= l.d; v.g = Math.max(0, v.g - l.block) } snd.se('hit', l); if (l.dead) snd.se('dead') } else if (l.t === 'burn') { if (v) v.hp -= l.d; snd.se('hit', { e: '火', d: l.d }); if (l.dead) snd.se('dead') }
    else if (l.t === 'st') { if (v) v.st[l.k] = (v.st[l.k] || 0) + l.n; snd.se('st') } else if (l.t === 'eheal') { if (v) v.hp += l.n } else if (l.t === 'spawn') { const e = pre.en.find((q) => q.i === l.i); if (e) hpv[l.i] = { hp: e.mx, g: 0, st: {} } }
    else if (l.t === 'guard') { me.g += l.n; snd.se('guard') } else if (l.t === 'heal') { me.hp = Math.min(S.maxhp, me.hp + l.n); snd.se('heal') } else if (l.t === 'self') { me.hp -= l.n; snd.se('hurt') } else if (l.t === 'php') { me.hp -= l.d; me.g = Math.max(0, me.g - l.block); snd.se(l.d ? 'hurt' : 'guard') }
    else if (l.t === 'emove') { if (!foePhase) { foePhase = true; cards.forEach((c) => c.classList.remove('lit')) } if (v) v.g = pre.en.find((q) => q.i === l.i)?.g || 0 } else if (l.t === 'vortex') flash('並びが回った') ; else if (l.t === 'erase') flash(`「${l.c}」が消された`); else if (l.t === 'eat') flash('杖のマスを1つ食べられた'); else if (l.t === 'steal' && l.n) flash(`しおりを${l.n}盗まれた`); else if (l.t === 'half') flash('様子が変わった'); else if (l.t === 'refl') flash('跳ね返してきた'); else if (l.t === 'revive') { me.hp = S.hp; flash('辞世の句が、命をつないだ') } else if (l.t === 'win') snd.se('win'); else if (l.t === 'over') { snd.play(''); snd.se('over') }
    const keep = S.b; if (l.t !== 'turn') { S.b = keepB && { ...keepB, en: pre.en }; upd(); S.b = keep }
  }
  try { await scene.play(log, S, on) } catch (e) { console.error(e) }
  busy = false; if (S.screen === 'over') { await new Promise((r) => setTimeout(r, 500)); return end(S.endless) }
  if (S.screen !== 'battle') { await new Promise((r) => setTimeout(r, 450)); scene.foes = [] }
  render()
}

// ---- 報酬・店・休憩・出来事
function reward() {
  const r = S.reward
  view.innerHTML = `<div class="scroll pad"><h1>${r.title}</h1>${r.gold ? `<div class="sub">しおり <span class="gold">+${r.gold}</span></div>` : ''}${r.slot ? '<div class="gold">杖のマスが1つ増えた。体力も戻った。</div>' : ''}${r.cursed ? '<div>黒い箱だ。開けると文具が2つ手に入るが、次の3戦は受けるダメージが25%増える。</div>' : ''}
  ${r.cursed && r.relics.length ? r.relics.map((x) => `<div class="row">${relIcon(x)}<div><span class="t">${x}</span><br>${relicText(RELIC[x])}</div></div>`).join('') + `<button class="btn go" data-a="trel:${r.relics[0]}">呪いを受けて、開ける</button>` : r.relics?.length ? `<h2>${r.boss || r.start ? '文具を1つ選ぶ' : '文具'}</h2>${r.relics.map((x) => relRow(x, `trel:${x}`)).join('')}` : ''}
  ${r.cards ? `<h2>山札に加える札を1枚選ぶ</h2>${r.cards.map((c) => cardRow({ c, u: 0 }, `tcard:${c}`)).join('')}<button class="btn" data-a="skip">選ばずに しおり+10</button>${S.rr ? `<button class="btn" data-a="reroll">札を引き直す（あと${S.rr}回）</button>` : ''}` : ''}</div>
  <div class="foot"><button class="btn" data-a="deck">山札 ${S.deck.length}枚</button><button class="btn ${r.cards || r.relics?.length ? '' : 'go'}" data-a="leaver">${r.cursed && r.relics.length ? '開けずに進む' : r.relics?.length && !r.start ? '文具を取らずに進む' : '先へ進む'}</button></div>`; music()
}
function shop() {
  const s = S.shop, p = R.rmPrice(S)
  view.innerHTML = `<div class="scroll pad"><div class="head"><h1>夜だけの古本屋</h1></div><div class="sub">「いらっしゃい。灯りは、持ちこみで」</div><h2>札</h2>${s.cards.map((x, i) => cardRow({ c: x.c, u: 0 }, `bcard:${i}`, { p: x.sold ? '売り切れ' : `しおり${x.p}`, dis: x.sold || S.gold < x.p })).join('')}<h2>文具</h2>${s.relics.map((x, i) => relRow(x.r, `brel:${i}`, x.sold ? '売り切れ' : `しおり${x.p}`, x.sold || S.gold < x.p)).join('')}<h2>片づけ</h2><button class="opt" data-a="brm" ${s.rm || S.gold < p ? 'disabled' : ''}>札を1枚、山札からなくす<small>${s.rm ? '今日はここまで' : `しおり${p}。山札が薄いほど、狙いの札が早くそろう`}</small></button></div><div class="foot"><button class="btn" data-a="deck">山札 ${S.deck.length}枚</button><button class="btn go" data-a="leave">店を出る</button></div>`; music()
}
function rest() { const n = R.restHeal(S); view.innerHTML = `<div class="scroll pad"><div class="art">${img('憩', 44, 'g')}</div><h1>休憩</h1><div class="prose">小さな灯りと、ひざ掛けがある。</div><button class="opt" data-a="rest">休む<small>体力を${n}回復する（いま ${S.hp}/${S.maxhp}）</small></button><button class="opt" data-a="study" ${S.deck.some((c) => !c.u) ? '' : 'disabled'}>札に送り仮名をふる<small>札を1枚、2つの形のどちらかに強くする</small></button></div><div class="foot"><button class="btn" data-a="deck">山札 ${S.deck.length}枚</button></div>`; music() }
const needText = (n) => (n.c ? `「${n.c}」の札` : n.e ? `${n.e}の札が3枚` : n.r ? `文具「${n.r}」` : n.gold ? `しおり${n.gold}` : n.hero || `知っている熟語${n.idm}`)
function event() {
  const e = EVENT[S.event.id], d = S.event.done
  view.innerHTML = `<div class="scroll pad"><div class="art">${img(e.art, 44, 'p')}</div><h1>${e.title}</h1><div class="prose">${d ? d.res : e.text}</div>${d ? `<div class="gold">${d.got.map(esc).join('<br>')}</div>` : e.opts.map((o, i) => { const ok = R.meets(S, o.need); return `<button class="opt" data-a="answer:${i}" ${ok ? '' : 'disabled'}>${ok || o.need?.gold ? o.t : '？？？'}${o.need ? `<small class="${ok ? 'gold' : ''}">${needText(o.need)}${ok ? 'を持っている' : 'が必要'}</small>` : ''}<small>${ok || o.need?.gold ? fxHint(o.fx) : ''}</small></button>` }).join('')}</div>${d ? `<div class="foot"><button class="btn go" data-a="levent">${S.after ? '戦う' : '先へ進む'}</button></div>` : ''}`; music()
}
function fxHint(f) { if (f.odds) return '運しだい'; const o = []; if (f.gold) o.push(`しおり${f.gold > 0 ? '+' : ''}${f.gold}`); if (f.hp) o.push(`体力${f.hp > 0 ? '+' : ''}${f.hp}`); if (f.hpPct) o.push(`体力を${f.hpPct}%回復`); if (f.maxhp) o.push(`最大体力${f.maxhp > 0 ? '+' : ''}${f.maxhp}`); if (f.card !== undefined) o.push(`${RARITY[f.card]}の札${f.card2 !== undefined ? '2枚' : ''}`); if (f.add) o.push(`札「${f.add}」`); if (f.relic !== undefined) o.push(['文具', '珍しい文具'][f.relic]); if (f.pick) o.push({ rm: `札を${f.pick2 ? 2 : 1}枚なくす`, up: '選んだ札を強くする', dup: '選んだ札をもう1枚', trans: '選んだ札を別の札に変える' }[f.pick]); if (f.up) o.push(`どれかの札${f.up}枚が強くなる`); if (f.known) o.push(`熟語を${f.known}つ知る`); if (f.pts) o.push(`言霊+${f.pts}`); if (f.curse) o.push(`呪い${f.curse}戦`); if (f.fight) o.push('戦闘'); return o.join('、') }
const PICK = { rm: 'なくす札を選ぶ', up: '強くする札を選ぶ', dup: '写す札を選ぶ', trans: '別の札に変える札を選ぶ' }
function deckPick() { const w = S.picks[0], l = R.pickable(S, w); if (!l.length) { S.picks.shift(); return render() } view.innerHTML = `<div class="scroll pad"><h1>${PICK[w]}</h1><div class="grid">${sorted(l).map((c) => card(c, { a: `pick:${c.id}` })).join('')}</div></div>` }
const sorted = (l) => l.slice().sort((a, b) => '攻守変助続'.indexOf(CARDS[a.c].r) - '攻守変助続'.indexOf(CARDS[b.c].r) || a.c.localeCompare(b.c))
function pickBox(id) {
  const c = S.deck.find((x) => x.id === id), w = S.picks[0]; if (!c) return
  if (w === 'up') box(`<h2>「${c.c}」に送り仮名をふる</h2><div class="sub">いま：${cardText(c)}</div>${[1, 2].map((u) => `<button class="row" data-a="choose:${id}:${u}">${card({ c: c.c, u }, { el: 'span' })}<div><span class="t gold">${cardName({ c: c.c, u })}</span><br>${cardText({ c: c.c, u })}</div></button>`).join('')}`)
  else box(`<h2>${PICK[w].replace('札を選ぶ', '札')}</h2>${cardInfo(c)}<button class="btn go" data-a="choose:${id}:1">${{ rm: 'この札をなくす', dup: 'この札を写す', trans: 'この札を変える' }[w]}</button>`)
}

// ---- くわしい説明
const cardInfo = (c) => { const d = CARDS[c.c], l = IDIOMS.filter((i) => i.k.includes(c.c) && (S ? S.known : meta.known).includes(i.k)); return `<div class="head">${card(c, { el: 'span' })}<div><h2>${cardName(c)}</h2><span class="sub">${d.yomi}・${tag(c.c)}・${RARITY[d.rar]}${d.own ? `・${d.own}専用` : ''}</span></div></div><div>${cardText(c)}</div>${c.rust ? `<div class="bad">錆びて威力-${c.rust}</div>` : ''}<div class="sub">${d.r}：${ROLES[d.r]}${d.e ? `<br>${d.e}：${ELEMENTS[d.e]}` : ''}</div>${c.u ? '' : `<div class="sub">強化　${d.up.map((u, i) => `${u.n}：${cardText({ c: c.c, u: i + 1 })}`).join('<br>強化　')}</div>`}${l.length ? `<div class="gold">熟語　${l.map((i) => i.k).join('　')}</div>` : ''}` }
function foeInfo(k, e) { const d = ENEMY[k], hs = S?.scale?.hp || 1; box(`<div class="head"><img src="${enemyURL(k)}" alt="" style="width:112px"><div><h2>${k}<span class="sub">（${d.yomi}）</span></h2>${e ? `<span class="sub">体力 ${e.hp}/${e.mx}</span>` : ''}</div></div><div>${d.note}</div>${traitText(d, hs).map((t) => `<div class="gold">${t}</div>`).join('')}${e ? ['bu', 'ch', 'we', 'bl'].filter((x) => e.st[x]).map((x) => `<div class="sub"><span class="${x}">${STATUS[x][0]}${e.st[x]}</span>　${STATUS[x][1]}</div>`).join('') : ''}<div class="sub">行動　${d.mv.map((v) => moveText(v, v.copy ? '？' : v.a ? Math.ceil(v.a * (e?.am || 1)) : 0)).join('　／　')}</div>`) }
const deckBox = (l, t) => box(`<h2>${t}（${l.length}枚）</h2><div class="grid">${sorted(l).map((c) => card(c, { a: `see:${c.c}:${c.u || 0}` })).join('') || '<span class="sub">空っぽ</span>'}</div>`)

// ---- 終わりと結果
function end(clearedRun) {
  const s = S, out = M.finish(meta, s, clearedRun); result = { ...out, hero: s.hero, killer: s.killer, rooms: s.rooms, best: s.best, bestWord: s.bestWord, arch: s.arch, row: s.row, diff: s.diff, endless: s.endless, line: DOWN[(s.turns + s.rooms) % DOWN.length], daily: s.daily }
  S = null; db.dropRun(); db.saveMeta(meta); page = 'result'
  const all = meta.ends.length === 3 && out.ending; if (out.ending) talk(ENDINGS[out.ending], () => (all ? talk(TRUE_END, render) : render())); else render()
}
function cleared() { view.innerHTML = `<div class="scroll pad"><div class="art">${img('結', 44, 'y')}</div><h1>最後の頁に、たどり着いた</h1><div class="prose">机の灯りが、待っている。書き手のもとへ、言葉を返しにいこう。</div><button class="btn go" data-a="finish">言葉を返して、帰る</button><button class="opt" data-a="endless">まだ先へ進む<small>無限書庫。敵は強くなり続ける。倒れるまでの部屋数を記録する</small></button></div>`; music() }
function results() {
  const r = result, t = TALKS[r.hero][Math.min(15, r.talk) - 1]
  view.innerHTML = `<div class="scroll pad"><div class="art"><img src="${heroURL(r.hero, { pose: r.cleared ? 'cast' : 'down' })}" alt="" style="width:240px"></div><div class="big">${r.cleared ? '言葉を、取り戻した' : r.line}</div>${r.cleared || !r.killer ? '' : `<div class="sub" style="text-align:center">「${r.killer}」に倒された。${ENEMY[r.killer].note}</div>`}
  <div class="stats"><span>進んだ部屋</span><span>${r.rooms}</span><span>一番大きな一手</span><span>${r.best}${r.bestWord ? `（${r.bestWord}）` : ''}</span><span>見つけた熟語</span><span>${r.found.length}</span><span>もらった言霊</span><span>+${r.pts}</span></div>
  ${r.found.length ? `<div class="gold">${r.found.join('　')}</div>` : ''}${r.heroes.map((h) => `<div class="row hint"><img src="${heroURL(h)}" alt="" style="width:120px"><div><span class="t">${h}が仲間になった</span><br>${HERO[h].text}</div></div>`).join('')}
  ${r.unlocked.length ? `<h2>新しく出るようになった札</h2><div class="grid">${r.unlocked.map((c) => card({ c, u: 0 }, { a: `see:${c}:0` })).join('')}</div>` : ''}${r.newRelics.length ? `<h2>新しく出るようになった文具</h2><div class="sub">${r.newRelics.join('、')}</div>` : ''}</div><div class="foot"><button class="btn" data-a="power">強さを割り振る</button><button class="btn go" data-a="home">戻る</button></div>`; music()
  if (!r.told && t) { r.told = 1; const n = meta.story[r.hero]; if (!r.ending && (n < 15 || !meta['told' + r.hero])) { if (n >= 15) meta['told' + r.hero] = 1; setTimeout(() => page === 'result' && !layers.length && talk(t), 900) } }
}

// ---- 強さと図鑑
function power() {
  const L = M.left(meta), y = $('.scroll', view)?.scrollTop || 0
  view.innerHTML = `<div class="pad" style="padding-bottom:4px"><div class="head"><h1>強さ</h1><span style="margin-left:auto">残りの言霊 <span class="gold" style="font-size:22px">${L}</span></span></div><div class="sub">挑戦するたびに言霊がたまる。何度でも無料で振り直せる。${S ? '<br>今の変更は、次の挑戦から効く。' : ''}</div></div><div class="scroll pad" style="padding-top:0;gap:0">${M.UPS.map(([k, t, mx]) => { const n = meta.up[k] || 0, c = M.cost(k, n + 1); return `<div class="up">${img(k, 20, n ? 'y' : 'k')}<div>${t}<br><span class="pip" aria-label="${n}/${mx}">${'●'.repeat(n)}${'○'.repeat(mx - n)}</span></div><button class="btn" data-a="low:${k}" ${n ? '' : 'disabled'} aria-label="${k}を戻す">−</button><button class="btn" data-a="raise:${k}" ${n < mx && L >= c ? '' : 'disabled'} aria-label="${k}を上げる">${n < mx ? `＋${c}` : '最大'}</button></div>` }).join('')}</div><div class="foot"><button class="btn go" data-a="home">戻る</button></div>`; $('.scroll', view).scrollTop = y; music()
}
function book() {
  const K = new Set(meta.known), C = new Set(meta.cards), RL = new Set(meta.relics), E = new Set(meta.met), hide = (n) => `<span class="sub">${n}</span>`; let h = '', cnt = ''
  if (tab === '熟語') { cnt = `${K.size}/${IDIOMS.length}`; h = IDIOMS.slice().sort((a, b) => a.k.length - b.k.length).map((i) => { const lock = [...i.k].some((c) => ![...M.HEROES].some((q) => meta.heroes.includes(q) && M.cardPool(meta, q).includes(c))); return K.has(i.k) ? `<div class="row"><div><span class="t gold">${i.k}</span> <span class="sub">${i.yomi}・${i.r}・${i.e}</span><br>${idiomText(i.k)}<br><span class="sub">${i.note}</span></div></div>` : `<div class="row"><div>${'？'.repeat([...i.k].length)}<br>${hide(lock ? 'まだ出ない札が必要' : `「${[...i.k][0]}」で始まる`)}</div></div>` }).join('') }
  if (tab === '札') { cnt = `${C.size}/${CARD_LIST.length}`; h = `<div class="grid">${CARD_LIST.map((c) => (C.has(c.id) ? card({ c: c.id, u: 0 }, { a: `see:${c.id}:0` }) : '<div class="card"><em style="padding-bottom:24px">？</em></div>')).join('')}</div>` }
  if (tab === '文具') { cnt = `${RL.size}/${RELICS.length}`; h = RELICS.map((r) => (RL.has(r.id) ? `<div class="row">${relIcon(r.id)}<div><span class="t">${r.id}</span> <span class="sub">${['普通', '珍しい', 'ボス', '専用'][r.rar]}</span><br>${relicText(r)}<br><span class="sub">${r.note}</span></div></div>` : `<div class="row"><div>${hide('？？？')}</div></div>`)).join('') }
  if (tab === '敵') { cnt = `${E.size}/${ENEMIES.length}`; h = `<div class="grid">${ENEMIES.map((e) => (E.has(e.k) ? `<button class="card" style="--w:76px;height:76px;padding:0" data-a="foek:${e.k}" aria-label="${e.yomi}"><img src="${enemyURL(e.k)}" alt="" style="width:74px;height:74px;margin:0"></button>` : '<div class="card" style="--w:76px;height:76px"><em style="padding-bottom:26px">？</em></div>')).join('')}</div>` }
  if (tab === '物語') { cnt = ''; h = `<button class="opt" data-a="story:p">はじまり</button>${M.HEROES.map((q) => { const n = meta.story[q] || 0; return `<h2>${meta.heroes.includes(q) ? q : '？？？'} ${n}/15</h2>${Array.from({ length: n }, (_, i) => `<button class="opt" data-a="story:${q}:${i}">第${i + 1}話<small>${esc(TALKS[q][i][0][1].slice(0, 18))}…</small></button>`).join('')}${meta.ends.includes(q) ? `<button class="opt" data-a="story:${q}:e">結末</button>` : ''}` }).join('')}${meta.ends.length === 3 ? '<button class="opt" data-a="story:t">ことのは</button>' : ''}<div class="stats"><span>挑戦した回数</span><span>${meta.runs}</span><span>一番大きな一手</span><span>${meta.best}${meta.bestWord ? `（${meta.bestWord}）` : ''}</span><span>無限書庫の記録</span><span>${meta.endless}部屋</span></div>` }
  view.innerHTML = `<div class="tabs" role="tablist">${['熟語', '札', '文具', '敵', '物語'].map((t) => `<button role="tab" aria-selected="${t === tab}" class="${t === tab ? 'on' : ''}" data-a="tab:${t}">${t}</button>`).join('')}</div><div class="scroll pad">${cnt ? `<div class="sub">見つけた数 ${cnt}</div>` : ''}${h}</div><div class="foot"><button class="btn go" data-a="home">戻る</button></div>`; music()
}
const settings = () => `<h2>設定</h2><label>効果音<input type="range" min="0" max="1" step="0.05" value="${opt.vol}" data-o="vol"></label><label>曲<input type="range" min="0" max="1" step="0.05" value="${opt.mus}" data-o="mus"></label><label class="check"><input type="checkbox" data-o="fast" ${opt.fast ? 'checked' : ''}>戦闘を早送りにする</label><label class="check"><input type="checkbox" data-o="calm" ${opt.calm ? 'checked' : ''}>揺れと光をおさえる</label><button class="btn" data-a="howto">遊び方</button>${page === 'run' ? '' : '<button class="btn" data-a="export">データの書き出しと読み込み</button><button class="btn" data-a="wipe">データをすべて消す</button>'}`
const HOW = [['札をつなぐ', '札を押すと、杖のマスに入ります。<b class="gold">左から順に</b>働きます。もう一度押すと手札に戻り、横に引っぱると並べ替えられます。', ['炎', '裂', '強']], ['並べ順で変わる', '「攻」「守」が呪文を始め、「変」がその前の呪文を変えます。<br>炎→裂→強は <b class="gold">7×3発＝21</b>。<br>炎→強→裂は <b class="gold">5×3発＝15</b>。', ['炎', '強', '裂']], ['敵の動きを読む', '敵の上に、次の行動が出ています。「受ける」の数字を見て、攻めるか守るかを決めましょう。使わない札は、2枚まで「残す」で次のターンに持ちこせます。', ['盾', '壁']], ['熟語をさがす', '決まった文字が隣り合うと、<b class="gold">熟語</b>という強い呪文に化けます。どの文字がつながるかは、並べて発動するまでわかりません。知っている言葉を、ためしてみてください。', ['火', '山']]]
function howto(i = 0) { const [t, d, c] = HOW[i]; layers = layers.filter((l) => !l.how); box(`<div class="sub">遊び方 ${i + 1}/${HOW.length}</div><h2>${t}</h2><div class="grid">${c.map((x) => card({ c: x, u: 0 }, { el: 'span' })).join('')}</div><div>${d}</div><button class="btn go" data-a="${i + 1 < HOW.length ? `how:${i + 1}` : 'close'}">${i + 1 < HOW.length ? '次へ' : 'はじめる'}</button>${i + 1 < HOW.length ? '<button class="btn" data-a="close">とばす</button>' : ''}`, { close: false, how: 1 }) }

// ---- 操作
const relicsBox = () => box(`<h2>持っている文具</h2>${S.relics.map((r) => `<div class="row">${relIcon(r)}<div><span class="t">${r}</span><br>${relicText(RELIC[r])}</div></div>`).join('')}`)
function startRun(daily) { const go = () => { S = daily ? M.beginDaily(meta, day()) : M.begin(meta, heroSel, diffSel); page = 'run'; snd.se('step'); save(); render(); if (!meta.runs && !meta.tut) { meta.tut = 1; save(); howto() } }; if (!meta.runs && !meta.pro) { meta.pro = 1; talk(PROLOGUE, go) } else go() }
const A = {
  close, talk: nextTalk, home() { page = 'title'; render() }, hero(n) { heroSel = n; snd.se('get'); render() }, diff(d) { diffSel += +d; render() }, resume() { page = 'run'; snd.se('step'); render() },
  new() { if (S) box(`<h2>新しく始めますか</h2><div>いまの挑戦は終わりになります。ここまでの言霊 ${R.kotodama(S)} は受け取れます。</div><button class="btn go" data-a="giveup">終わりにする</button>`); else startRun() },
  giveup() { layers = []; drawLayer(); end(S.endless || S.screen === 'clear') }, daily() { const d = day(); if (S) return box('<h2>日替わり書庫</h2><div>続きの挑戦が残っています。先に終わらせてください。</div>'); box(`<h2>日替わり書庫</h2><div>今日だけの書庫です。主人公も地図も報酬も、日付で決まります。強さの割り振りは使わず、全員が同じ条件で始めます。</div>${meta.daily[d] ? `<div class="gold">今日の記録　${meta.daily[d]}部屋</div>` : ''}<button class="btn go" data-a="godaily">入る</button>`) }, godaily() { close(); startRun(true) },
  power() { page = 'power'; render() }, book() { page = 'book'; render() }, tab(t) { tab = t; snd.se('tap'); render() }, settings() { box(settings()) }, howto: () => howto(), how: (i) => howto(+i),
  menu() { box(`<h2>ひと休み</h2><div class="sub">1手ごとに保存しています。このまま閉じても、続きから遊べます。</div><button class="btn" data-a="deck">山札を見る</button><button class="btn" data-a="relics">文具を見る</button><button class="btn" data-a="words">知っている熟語</button><button class="btn" data-a="settings">設定</button><button class="btn" data-a="totitle">表題へ戻る</button><button class="btn" data-a="askgive">この挑戦をあきらめる</button>`) }, totitle() { if (busy) return; layers = []; drawLayer(); page = 'title'; render() }, askgive() { if (busy) return; box(`<h2>あきらめますか</h2><div>ここまでの言霊 ${R.kotodama(S)} を受け取って終わります。</div><button class="btn go" data-a="giveup">あきらめる</button>`) },
  words() { const l = IDIOMS.filter((i) => S.known.includes(i.k)); box(`<h2>知っている熟語（${l.length}）</h2>${l.map((i) => `<div><span class="gold">${i.k}</span>　<span class="sub">${idiomText(i.k)}</span></div>`).join('') || '<div class="sub">まだ見つけていません。文字を隣り合わせて、ためしてみましょう。</div>'}`) },
  deck() { deckBox(S.deck, '山札') }, relics: relicsBox, piles() { const b = S.b; box(`<h2>山札（${b.draw.length}枚・順番は秘密）</h2><div class="grid">${sorted(b.draw).map((c) => card(c, { a: `see:${c.c}:${c.u || 0}` })).join('')}</div><h2>捨て札（${b.disc.length}枚）</h2><div class="grid">${sorted(b.disc).map((c) => card(c, { a: `see:${c.c}:${c.u || 0}` })).join('')}</div>${b.exh.length ? `<h2>この戦闘で消えた札（${b.exh.length}枚）</h2><div class="grid">${sorted(b.exh).map((c) => card(c, { a: `see:${c.c}:${c.u || 0}` })).join('')}</div>` : ''}`) },
  see(c, u) { box(cardInfo({ c, u: +u })) }, foek: (k) => foeInfo(k), foe(i) { if (busy) return; if (!S.b) return foeInfo(i); const e = S.b.en.find((q) => q.i === +i); if (!e) return; if (B.target(S)?.i !== e.i) { S.b.tgt = e.i; snd.se('tap'); save(); render() } else foeInfo(e.k, e) },
  enter(x) { snd.se('step'); const t = R.enter(S, +x); if (!t) return; info = ''; scene.foes = []; save(); render(); if (t === '主') flash(`${ENEMY[S.boss].k}（${ENEMY[S.boss].yomi}）があらわれた`) },
  put(id) { if (busy) return; id = +id; const b = S.b, c = b.hand.find((q) => q.id === id); if (!c) return; if (modeRd) { modeRd = false; B.redraw(S, id); snd.se('put', 5); info = '1枚、引き直した。' } else if (B.place(S, id)) { snd.se('put', b.wand.length - 1); info = `<b>${cardName(c)}</b>　${cardText(c)}`; const w = B.parse(b.wand).find((t) => t.idi && t.cards.includes(c)); if (w && !(b.dark || []).length) { info = S.known.includes(w.idi) ? `<b>${w.idi}</b>　${idiomText(w.idi)}` : '<b>マスが光った。</b>　発動すると、正体がわかる。'; snd.se('get') } } else { snd.se('no'); info = b.forget.includes(id) ? 'この札は、このターン思い出せない。' : 'マスがいっぱいです。杖の札を押すと戻せます。' } save(); render() },
  back(id) { if (busy || dragged) return; B.unplace(S, +id); snd.se('back'); info = ''; save(); render() }, keep(id) { if (busy) return; if (B.toggleKeep(S, +id)) snd.se('tap'); else { snd.se('no'); info = `残せるのは${B.keepMax(S)}枚までです。` } save(); render() },
  redraw() { modeRd = !modeRd; info = modeRd ? '引き直す札を、手札から選んでください。' : ''; render() }, ink() { S.b.ink = S.b.ink ? 0 : 1; snd.se('st'); save(); render() }, cast,
  tcard(c) { R.takeCard(S, c); snd.se('get'); save(); render() }, skip() { R.skipCard(S); snd.se('coin'); save(); render() }, reroll() { R.rerollCards(S); snd.se('tap'); save(); render() }, trel(r) { R.takeRelic(S, r); snd.se('new'); save(); render() },
  leaver() { R.leaveReward(S); snd.se('step'); save(); render() }, bcard(i) { if (R.buyCard(S, +i)) snd.se('coin'); save(); keepScroll() }, brel(i) { if (R.buyRelic(S, +i)) snd.se('new'); save(); keepScroll() }, brm() { R.buyRemove(S); snd.se('coin'); save(); render() }, leave() { R.leave(S); snd.se('step'); save(); render() },
  rest() { R.rest(S); snd.se('heal'); save(); render() }, study() { R.study(S); save(); render() }, answer(i) { if (R.answer(S, +i)) snd.se('get'); save(); render() }, levent() { R.leaveEvent(S); snd.se('step'); scene.foes = []; info = ''; save(); render() },
  pick: (id) => pickBox(+id), choose(id, u) { const w = S.picks[0], c = S.deck.find((x) => x.id === +id), was = c.c, o = R.choose(S, +id, +u); layers.pop(); drawLayer(); snd.se('new'); save(); render(); if (o) toast(w === 'rm' ? `「${was}」をなくした` : w === 'up' ? `「${cardName(o)}」になった` : w === 'dup' ? `「${cardName(o)}」がもう1枚` : `「${was}」が「${o.c}」になった`) },
  finish() { end(true) }, endless() { R.goEndless(S); snd.se('step'); save(); render() }, raise(k) { if (M.raise(meta, k)) snd.se('get'); save(); render() }, low(k) { M.lower(meta, k); snd.se('back'); save(); render() },
  story(q, i) { talk(q === 'p' ? PROLOGUE : q === 't' ? TRUE_END : i === 'e' ? ENDINGS[q] : TALKS[q][+i]) },
  export() { box(`<h2>データの書き出しと読み込み</h2><div class="sub">下の文字を保存しておくと、別の端末やブラウザで続きから遊べます。途中の挑戦は含まれません。</div><textarea id="ex" aria-label="データの文字">${M.exportSave(meta)}</textarea><button class="btn" data-a="copy">コピーする</button><button class="btn" data-a="import">この文字を読み込む</button>`) },
  copy() { const t = $('#ex'); t.select(); (navigator.clipboard?.writeText(t.value) || Promise.reject()).then(() => toast('コピーした'), () => toast('文字を選んで、手でコピーしてください')) }, import() { const m = M.importSave($('#ex').value); if (!m) return toast('読み込めない文字です。全部コピーできているか確かめてください'); meta = m; layers = []; drawLayer(); save(); toast('読み込んだ'); render() },
  wipe() { box('<h2>データをすべて消しますか</h2><div>言霊、図鑑、解放した札、途中の挑戦が消えます。元に戻せません。</div><button class="btn" data-a="wipe2">すべて消す</button>') }, wipe2() { db.wipe(); meta = M.fresh(); S = null; heroSel = 'ふみ'; layers = []; drawLayer(); page = 'title'; render(); toast('すべて消した') },
}
function keepScroll() { const y = $('.scroll', view)?.scrollTop; render(); const s = $('.scroll', view); if (s) s.scrollTop = y }
let held = false, dragged = false, press = null
document.addEventListener('click', (e) => { snd.start(); if (held) { held = false; return } const t = e.target.closest('[data-a]'); if (!t) { if (e.target === layer && layers.length && !layers.at(-1).talk && layers.at(-1).close !== false) close(); else if (busy) scene.fast = 3; return } if (t.disabled) return; const [a, ...r] = t.dataset.a.split(':'); if (a) A[a]?.(...r) })
document.addEventListener('pointerdown', (e) => { held = false; dragged = false; const c = e.target.closest('.card[data-c]'); if (!c || busy) return; const wand = c.closest('.wand'); press = { c, x: e.clientX, y: e.clientY, wand, id: +c.dataset.id, t: setTimeout(() => { if (press && !dragged) { held = true; const o = S?.b && [...S.b.hand, ...S.b.wand].find((q) => q.id === press.id); box(cardInfo(o || { c: c.dataset.c, u: +c.dataset.u })); press = null } }, 480) } })
document.addEventListener('pointermove', (e) => { if (!press) return; const dx = e.clientX - press.x, dy = e.clientY - press.y; if (Math.hypot(dx, dy) > 9) { clearTimeout(press.t); if (press.wand) { dragged = true; press.c.classList.add('drag'); press.c.style.transform = `translate(${dx}px,${dy}px)` } else if (!dragged) press = null } })
const drop = (e) => { if (!press) return; clearTimeout(press.t); if (dragged && press.wand) { const l = [...press.wand.children], to = l.map((q, i) => { const r = q.getBoundingClientRect(), own = q === press.c; return [Math.hypot((own ? press.x : r.x + r.width / 2) - e.clientX, (own ? press.y : r.y + r.height / 2) - e.clientY), i] }).sort((a, b) => a[0] - b[0])[0][1]; if (e.type === 'pointerup') { B.move(S, press.id, to); snd.se('put', to) } save(); render(); held = true; setTimeout(() => (held = false), 60) } press = null }
document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop); document.addEventListener('contextmenu', (e) => { if (e.target.closest('.card')) e.preventDefault() })
document.addEventListener('input', (e) => { const k = e.target.dataset.o; if (!k) return; opt[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; setOpt() })
document.addEventListener('keydown', (e) => {
  if (e.target.matches('textarea,input')) return; if (layers.length) { if (e.key === 'Escape' && !layers.at(-1).talk) close(); return }
  if (page !== 'run' || S.screen !== 'battle' || busy) return; const n = '1234567890'.indexOf(e.key); if (n >= 0 && S.b.hand[n]) A.put(S.b.hand[n].id); else if (e.key === 'Backspace' && S.b.wand.length) A.back(S.b.wand.at(-1).id); else if (e.key === 'Enter' && !e.target.closest('button')) cast()
})
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (page === 'title' || (page === 'run' && S.screen === 'battle' && !busy)) render() }, 120) })
document.addEventListener('visibilitychange', () => snd.hush(document.hidden))
const oldPlay = scene.play.bind(scene); scene.play = async (...a) => { try { return await oldPlay(...a) } finally { scene.fast = opt.fast ? 2.2 : 1 } }

setOpt()
try { await Promise.race([Promise.all([document.fonts.load(`700 40px "Shippori Mincho Kotonoha"`, '言葉'), document.fonts.load('16px "Dot Kotonoha"', '言葉')]), new Promise((r) => setTimeout(r, 4000))]) } catch { /* 端末の書体で続ける */ }
document.fonts.addEventListener?.('loadingdone', () => { clearGlyphs(); if (!busy && !layers.length) render() }, { once: true })
render()
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {})
