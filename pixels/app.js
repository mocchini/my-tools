import { UPGRADES, mapHardness, W, H, CAVITY } from './config.js'
import { cost, stats, formatNumber as fmt } from './economy.js'
import { PARTS, PART_IDS, GROUPS, COMBOS, COMBO_POWER, EVO_LEVEL, MAX_LEVEL, partValue, compile } from './parts.js'
import { NODES, NODE_IDS, nodeCost, visible, TOOLS } from './tree.js'
import { slotCount, ballKinds, ACHIEVEMENTS, ACH_BONUS } from './game.js'
import { MAP_TYPES, mapType } from './terrain.js'
import { Camera, MAX_ZOOM } from './camera.js'
import { Renderer, BALL_COLORS } from './renderer.js'
import { Sound } from './audio.js'
import { Sim } from './sim.js'

const $ = (i) => document.getElementById(i), h = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); if (props.style) e.style.cssText = props.style; e.append(...kids.filter((k) => k != null)); return e }
const SIDE = 272, view = $('view'), cam = new Camera(), snd = new Sound(), color = (g) => GROUPS[g]?.color || (g === 'tool' ? '#7fe0d0' : '#c9d2ee')
const query = new URLSearchParams(location.search), bench = query.has('bench')
const opt = { volume: 0.5, music: 0.35, shake: true, light: 0.8 }
try { Object.assign(opt, JSON.parse(localStorage.getItem('pixels-settings') || '{}')) } catch { /* 初期値で続ける */ }
let gfx, worker, last = null, busy = false, prev = performance.now(), firing = false, paused = false, page = null, bulk = 1, armed = null, lockAim = false, aim = { x: W / 2, y: 0 }, mouse = { x: 0, y: 0 }
let selNode = 'blast', selBall = 0, selSlot = 0, near = null, radarT = 0, uiT = 0, dug = 0, sounded = 0, booted = false, clearShown = false, autoCam = true, fps = { n: 0, t: 0, v: 0 }, sig = ''
const post = (m) => worker.postMessage(m), P = () => last.progress
const applyOpt = () => { snd.volume = opt.volume; snd.music = opt.music; snd.apply(); if (gfx) { gfx.shakeOn = opt.shake ? 1 : 0; gfx.light = opt.light } try { localStorage.setItem('pixels-settings', JSON.stringify(opt)) } catch { /* 設定を保存できなくても遊べる */ } }

function toast(text, cls = '') { const e = h('div', { className: `toast ${cls}`, textContent: text }); $('toasts').append(e); setTimeout(() => e.remove(), cls === 'err' ? 9000 : 4200); while ($('toasts').children.length > 6) $('toasts').firstChild.remove() }
function cover(text, buttons = []) { $('cover').hidden = false; $('coverText').textContent = text; $('coverButtons').replaceChildren(...buttons.map(([t, f]) => h('button', { textContent: t, onclick: f }))) }

// ---- 起動 ----
function boot() {
  try { gfx = new Renderer(view, () => post({ type: 'full' })) } catch { return cover('WebGL2 が使えないため、このブラウザでは遊べません。Chrome か Edge の最新版で開いてください。') }
  applyOpt(); resize(); worker = new Worker('./worker.js', { type: 'module' })
  worker.onerror = () => cover('ゲームの読み込みに失敗しました。', [['再読み込み', () => location.reload()]])
  worker.onmessage = ({ data: m }) => handlers[m.type]?.(m)
  post({ type: 'init', bench, parts: query.get('parts') || '', dig: +query.get('dig') || 0 }); booted = true; requestAnimationFrame(loop)
}
const handlers = {
  ready(m) {
    busy = false; if (window.pixelsDebug) window.pixelsDebug.ready = (window.pixelsDebug.ready || 0) + 1
    if (m.status === 'unreadable') return cover('保存データを読み取れませんでした。データはそのまま残っています。', [['もう一度読み込む', () => location.reload()]])
    if (m.status === 'broken') return cover('保存データを読み込めませんでした。データは消さずに残してあります。', [['もう一度読み込む', () => location.reload()], ['バックアップから復元', pickFile], ['最初から遊ぶ（データは消えます）', () => { if (confirm('壊れた保存データを消して、最初から始めますか？')) post({ type: 'reset' }) }]])
    if (m.status === 'recovered') toast('最新の保存が壊れていたため、1つ前の保存から再開しました', 'err')
    if (m.status === 'imported') toast('バックアップを読み込みました', 'gold')
    clearShown = false; near = null; sig = ''; closePage(); post({ type: 'full' })
    if (bench || m.status === 'next' || snd.ctx) { $('cover').hidden = true; return }
    cover(m.status === 'new' ? '1,000万ピクセルを、最後の1粒まで掘り尽くそう' : 'おかえりなさい', [[m.status === 'new' ? '発掘をはじめる' : '続きから', () => { $('cover').hidden = true; snd.start() }]])
  },
  frame(m) {
    busy = false; const first = !last || last.progress.mapNo !== m.progress.mapNo; const before = last?.remaining ?? m.remaining; last = m
    if (first) { autoCam = true; cam.zoom = 5 }
    if (first) gfx.setPalette(MAP_TYPES[mapType(m.progress.mapNo)].colors)
    gfx.update(m); dug += Math.max(0, before - m.remaining)
    for (const e of m.events) event(e)
    for (let i = 0; i < m.fx.length; i += 5) if (m.fx[i] === 10) snd.bomb()
    m.tiles = m.balls = m.sats = m.fx = m.lines = null
    if (window.pixelsDebug) window.pixelsDebug.last = m
    if (m.progress.cleared && !clearShown) { clearShown = true; finale() }
  },
  saved() { toast('保存しました') }, error(m) { toast(m.message, 'err') },
  export(m) { const a = h('a', { href: URL.createObjectURL(new Blob([m.bytes])), download: `ピクセル発掘団_マップ${P().mapNo}.save` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) },
  used(m) {
    if (!m.ok) { if (m.id === 'cannon') toast('砲台は、掘って空いた場所にだけ置けます'); return }
    snd.get()
    if (m.id === 'radar' && m.result) { radarT = 5; near = m.result.nearest; const p = m.result.points; for (let i = 0; i < p.length; i += 2) for (let k = 0; k < 4; k++) gfx.add(p[i], p[i + 1], 0, 0, 1.1, 14 / cam.zoom, 1, 10, k * 1.2) }
    if (m.id === 'jump' && m.result?.nearest) { const n = m.result.nearest; autoCam = false; cam.zoom = Math.max(cam.zoom, 12); cam.x = n.x; cam.y = n.y; for (let k = 0; k < 3; k++) gfx.add(n.x, n.y, 0, 0, 0.9, 22, 1, 10, k * 0.4) }
  },
}
function event(e) {
  if (e.type === 'gold') { snd.gold(); toast('✨ 金のピクセル発見！ パーツ強化券を1枚もらった', 'gold') }
  else if (e.type === 'chest') { snd.get(); toast(`🎁 宝箱！ +${fmt(e.money)}、20秒間お金2倍`, 'gold') }
  else if (e.type === 'combo') { snd.get(); toast(`💡 コンボ発見「${e.name}」 威力×${COMBO_POWER}`, 'gold') }
  else if (e.type === 'achievement') { snd.get(); toast(`🏆 実績「${e.name}」 お金+${ACH_BONUS * 100}%`, 'gold') }
}
function finale() {
  snd.clear(); autoCam = false; cam.zoom = cam.fit; cam.x = W / 2; cam.y = H / 2
  for (let k = 0; k < 16; k++) setTimeout(() => { gfx.burst(400 + Math.random() * 3200, 300 + Math.random() * 1800, 160, Math.floor(Math.random() * 11), 700, 2, 14); snd.boom(0.4, 0.2, 1200) }, k * 260)
  setTimeout(() => { if (P().cleared && clearShown) openPage('clear') }, 2600)
}

// ---- 毎フレーム ----
function resize() { const d = devicePixelRatio || 1; view.width = Math.round(innerWidth * d); view.height = Math.round(innerHeight * d); cam.resize(view.width, view.height, SIDE * d) }
function loop(now) {
  const dt = Math.min(1, (now - prev) / 1000); prev = now; fps.n++; if (now - fps.t > 1000) { fps.v = (fps.n * 1000) / (now - fps.t); fps.n = 0; fps.t = now; if (window.pixelsDebug) window.pixelsDebug.fps = fps.v }
  if (!busy) { busy = true; if (!lockAim) aim = cam.toWorld(mouse.x, mouse.y); post({ type: 'frame', elapsed: loop.rest + dt, aim, firing, paused: paused || !$('cover').hidden }); loop.rest = 0 } else loop.rest = Math.min(1, loop.rest + dt)
  if (radarT > 0) radarT -= dt; gfx.radar = Math.max(0, Math.min(1, radarT))
  follow(); gfx.draw(cam); trialStep()
  if (last && now - uiT > 100) { uiT = now; hud() }
  if (now - sounded > 90) { sounded = now; snd.dig(dug); dug = 0 }
  arrow(); requestAnimationFrame(loop)
}
loop.rest = 0
// 掘った広さに合わせて、少しずつ引いていく
function follow() {
  if (!autoCam || !last || !$('cover').hidden) return
  const r = Math.sqrt((last.total - last.remaining) / Math.PI + CAVITY ** 2) * 1.15 + 10, z = Math.max(cam.fit, Math.min(8, (cam.h * 0.42) / r)), k = 0.03
  cam.zoom += (z - cam.zoom) * k; if (z === cam.fit && cam.zoom < cam.fit * 1.01) { cam.zoom = cam.fit; cam.x = W / 2; cam.y = H / 2 } else { cam.x += (last.cannon.x - cam.x) * k; cam.y += (last.cannon.y - cam.y) * k }
}
function arrow() {
  const e = $('arrow'); if (!near || radarT <= 0) { e.hidden = true; return }
  const d = devicePixelRatio || 1, s = cam.toScreen(near.x, near.y), x = s.x / d, y = s.y / d, X = innerWidth - SIDE
  const inside = x > 30 && y > 60 && x < X - 30 && y < innerHeight - 90, cx = X / 2, cy = innerHeight / 2, a = inside ? Math.PI / 2 : Math.atan2(y - cy, x - cx), px = inside ? x : Math.max(40, Math.min(X - 60, x)), py = inside ? y - 46 : Math.max(90, Math.min(innerHeight - 130, y))
  e.hidden = false; e.style.left = `${px - 20}px`; e.style.top = `${py - 32}px`; e.style.transform = `rotate(${a}rad)`
}
const bulkCost = (key, lv, money) => { let c = 0, n = 0; while (n < bulk) { const k = cost(key, lv + n); if (k === Infinity || (n && c + k > money)) break; c += k; n++; if (c > money) break } return { c: n ? c : Infinity, n } }
const valText = (k, l) => { const s = stats(l); return { power: `×${fmt1(s.power)}`, count: `${s.count}発`, rate: `${(1 / s.interval).toFixed(1)}回/秒`, life: `${s.life.toFixed(1)}秒` }[k] }
const fmt1 = (v) => (v < 100 ? v.toFixed(2) : fmt(v))
function hud() {
  const p = P(), m = last
  $('money').textContent = fmt(m.money); $('income').textContent = `+${fmt(m.income)}/秒`; $('mapName').textContent = `マップ${p.mapNo} ${MAP_TYPES[mapType(p.mapNo)].name}`
  $('zoomVal').textContent = `×${cam.zoom < 10 ? cam.zoom.toFixed(1) : Math.round(cam.zoom)}`; $('zoomIn').disabled = cam.zoom >= MAX_ZOOM; $('zoomOut').disabled = cam.zoom <= cam.fit * 1.001
  $('ballCount').textContent = m.ballCount.toLocaleString()
  const r = m.remaining / m.total; $('bar').style.width = `${(1 - r) * 100}%`; $('left').textContent = `残り ${m.remaining.toLocaleString()}（${r > 0 && r < 0.0001 ? '0.01%未満' : (Math.ceil(r * 1e4) / 100).toFixed(2) + '%'}）`
  const buffs = [m.fever && '🎉 フィーバー', m.boost && '🎁 お金2倍', m.signal && '🧲 誘導中', paused && '⏸ 一時停止中（P）'].filter(Boolean).join('|')
  if ($('buffs').dataset.s !== buffs) { $('buffs').dataset.s = buffs; $('buffs').replaceChildren(...(buffs ? buffs.split('|') : []).map((t) => h('span', { textContent: t }))) }
  for (const k of Object.keys(UPGRADES)) {
    const e = ups[k], lv = p.levels[k], b = bulkCost(k, lv, m.money), max = cost(k, lv) === Infinity, nx = { ...p.levels, [k]: lv + Math.max(1, b.n) }
    e.lv.textContent = ` Lv${lv}`; e.val.textContent = max ? valText(k, p.levels) : `${valText(k, p.levels)} → ${valText(k, nx)}`; e.cost.textContent = max ? '最大' : `${fmt(b.c)}${b.n > 1 ? `（+${b.n}）` : ''}`; e.btn.disabled = max || b.c > m.money; e.btn.classList.toggle('can', !e.btn.disabled)
  }
  $('openTree').querySelector('.dot').hidden = !NODE_IDS.some((id) => visible(id, p.nodes) && nodeCost(id, p.nodes[id] || 0) <= m.money)
  for (const id in toolBtn) { const lv = p.nodes[id], c = m.cool[id] || 0, b = toolBtn[id]; b.disabled = c > 0; b.bar.style.width = lv && c > 0 ? `${(100 * c) / TOOLS[id].cd[lv - 1]}%` : '0'; b.classList.toggle('arm', armed === id) }
  const s = JSON.stringify([p.nodes, p.balls, p.auto, p.omni, p.tickets, lockAim, p.combos, p.achievements]); if (s !== sig) { sig = s; structure() }
  if (!$('mini').hidden) mini()
  if (page === 'tree') treeAfford(); hint()
}
function hint() {
  const p = P(), n = Object.keys(p.nodes).length, up = Object.values(p.levels).reduce((a, b) => a + b); let t = ''
  if (armed) t = `${TOOLS[armed].icon} 使う場所をクリック（右クリックで取り消し）`
  else if (p.mapNo === 1 && !page) t = p.total.fired < 4 ? '画面を長押しすると、カーソルの方向へ弾を撃ちます' : up === 0 ? (last.money >= cost('power', 0) ? '右の「威力」を強化してみよう' : 'どんどん掘ってお金を貯めよう') : n === 0 ? (NODE_IDS.some((id) => visible(id, {}) && nodeCost(id, 0) <= last.money) ? '🌳 ツリーで最初のパーツを手に入れよう（T）' : '') : n === 1 && p.total.time < 900 ? '🔧 ボール工房でパーツを差し替えられます（B） / ホイールで拡大縮小' : ''
  if ($('hint').textContent !== t) $('hint').textContent = t
}
const mctx = $('mini').getContext('2d')
function mini() {
  const d = last.density, c = MAP_TYPES[mapType(P().mapNo)].colors[2]; mctx.fillStyle = '#05060b'; mctx.fillRect(0, 0, 240, 150); mctx.fillStyle = last.remaining < last.total * 0.02 ? '#ffd65c' : c
  for (let i = 0; i < d.length; i++) if (d[i]) { mctx.globalAlpha = Math.max(0.45, d[i] / 1e4); mctx.fillRect((i % 40) * 6, ((i / 40) | 0) * 6, 6, 6) }
  mctx.globalAlpha = 1; const a = cam.toWorld(0, 0), z = cam.toWorld(cam.w - SIDE * (devicePixelRatio || 1), cam.h); mctx.strokeStyle = '#fff'; mctx.strokeRect(a.x * 0.06, a.y * 0.06, (z.x - a.x) * 0.06, (z.y - a.y) * 0.06); mctx.fillStyle = '#fff'; mctx.fillRect(last.cannon.x * 0.06 - 2, last.cannon.y * 0.06 - 2, 4, 4)
}
// ---- 固定の操作欄 ----
const ups = {}, toolBtn = {}
const UP_ABOUT = { power: '1発の破壊力。硬さを超えた分は削る範囲に変わる', count: '一度に撃つ弾の数', rate: '撃つ間隔が短くなる', life: '弾が消えるまでの時間' }
for (const k of Object.keys(UPGRADES)) {
  const lv = h('span', { className: 'lv' }), val = h('span', { className: 'val' }), c = h('span', { className: 'cost' })
  const btn = h('button', { className: 'up', title: UP_ABOUT[k], onclick: () => { const b = bulkCost(k, P().levels[k], last.money); for (let i = 0; i < b.n; i++) post({ type: 'buy', key: k }); snd.buy(); btn.blur() } }, h('div', {}, h('b', { textContent: UPGRADES[k].name }), lv), c, val)
  ups[k] = { btn, lv, val, cost: c }; $('ups').append(btn)
}
$('bulk').onclick = (e) => { const n = +e.target.dataset?.n; if (n) { bulk = n; for (const b of $('bulk').children) b.classList.toggle('on', b === e.target) } }
function structure() {
  const p = P(), own = Object.keys(TOOLS).filter((k) => p.nodes[k])
  $('mini').hidden = !p.nodes.minimap; const list = own.filter((k) => k !== 'minimap'); $('toolHead').hidden = !list.length; $('modes').hidden = !p.nodes.auto
  for (const k in toolBtn) delete toolBtn[k]
  $('tools').replaceChildren(...list.map((k) => { const bar = h('i'), b = h('button', { className: 'tool', title: TOOLS[k].about, onclick: () => { useTool(k, true); b.blur() } }, `${TOOLS[k].icon} ${TOOLS[k].name}`, h('kbd', { textContent: TOOLS[k].key }), bar); b.bar = bar; toolBtn[k] = b; return b }))
  $('auto').classList.toggle('on', p.auto); $('omni').classList.toggle('on', p.omni); $('lock').classList.toggle('on', lockAim)
  $('balls').replaceChildren(...p.balls.slice(0, ballKinds(p)).map((b, i) => h('button', { className: 'ball', title: 'クリックで工房を開く', style: `--c:${BALL_COLORS[i]}`, onclick: () => { selBall = i; selSlot = 0; openPage('shop') } }, h('span', { className: 'orb' }), ...b.slice(0, slotCount(p)).map((id) => (id ? h('span', { textContent: PARTS[id].icon }) : h('span', { className: 'slot0' }))))))
  if (page && page !== 'clear') render()
}
const AIMED = new Set(['sniper', 'bomb', 'cannon'])
function useTool(id, click) {
  if (!last || page === 'clear' || P().cleared || !P().nodes[id] || id === 'minimap' || (last.cool[id] || 0) > 0) return
  if (AIMED.has(id)) { if (click) { armed = armed === id ? null : id; if (page) closePage() } else { const w = cam.toWorld(mouse.x, mouse.y); post({ type: 'use', id, x: w.x, y: w.y }) } } else { const w = cam.toWorld(cam.cx, cam.h / 2); if (page) closePage(); post({ type: 'use', id, x: w.x, y: w.y }) }
}
// ---- 画面（ツリー・工房・記録・クリア） ----
function openPage(n) { if (!last || (n !== 'clear' && clearShown)) return; page = n; armed = null; firing = false; $('overlay').hidden = false; $('close').hidden = n === 'clear'; render() }
function closePage() { page = null; trial = null; $('overlay').hidden = true }
function render() { const c = $('content'), keep = c.firstChild?.scrollTop || 0; ({ tree: treePage, shop: shopPage, menu: menuPage, clear: clearPage })[page](c); if (c.firstChild) c.firstChild.scrollTop = keep }
let nodeEls = {}
const posX = (x) => ((x + 4.4) / 9.8) * 100, posY = (y) => ((y + 4.2) / 10.8) * 100
function treePage(c) {
  const p = P(), map = h('div', { className: 'tmap' }), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); map.append(svg); nodeEls = {}
  svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none')
  for (const id of NODE_IDS) {
    const n = NODES[id]; if (!visible(id, p.nodes)) continue; const from = n.req ? NODES[n.req] : { x: 0, y: 0 }, l = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    for (const [k, v] of Object.entries({ x1: posX(from.x), y1: posY(from.y), x2: posX(n.x), y2: posY(n.y), stroke: p.nodes[id] ? color(n.group) : '#39425f', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' })) l.setAttribute(k, v); svg.append(l)
    const lv = p.nodes[id] || 0, e = h('button', { className: `node ${lv ? '' : 'none'} ${lv >= n.max ? 'full' : ''} ${selNode === id ? 'sel' : ''}`, title: n.name, style: `--g:${color(n.group)};left:${posX(n.x)}%;top:${posY(n.y)}%`, onclick: () => { selNode = id; render() }, ondblclick: () => post({ type: 'node', id }) }, n.icon, h('span', { textContent: n.name }), h('span', { textContent: n.kind === 'sys' ? (lv ? '解放済み' : fmt(n.cost && nodeCost(id, 0))) : lv >= n.max ? 'Lv最大' : lv ? `Lv${lv}` : fmt(nodeCost(id, 0)) }))
    nodeEls[id] = e; map.append(e)
  }
  map.append(h('div', { style: `position:absolute;left:${posX(0)}%;top:${posY(0)}%;transform:translate(-50%,-50%);width:26px;height:26px;background:var(--gold);box-shadow:0 0 22px var(--gold)` }))
  if (!visible(selNode, p.nodes)) selNode = 'blast'
  const n = NODES[selNode], lv = p.nodes[selNode] || 0, max = lv >= n.max, d = h('div', { className: 'detail' }, h('h3', { textContent: `${n.icon} ${n.name}` }), h('small', { textContent: `${GROUPS[n.group]?.name || (n.kind === 'tool' ? 'お助け道具' : '拡張')} ${n.max > 1 ? `Lv${lv} / ${n.max}` : lv ? '解放済み' : ''}` }), h('p', { textContent: n.about }))
  if (n.kind === 'part') { const q = PARTS[selNode]; if (lv) d.append(h('div', { className: 'stat', textContent: `今: ${q.text(partValue(selNode, lv))}` })); if (!max) d.append(h('div', { className: 'stat next', textContent: `Lv${lv + 1}: ${q.text(partValue(selNode, lv + 1))}` })); d.append(h('p', { className: 'evo', textContent: `${lv >= EVO_LEVEL ? '✅ 進化' : `Lv${EVO_LEVEL}で進化`}: ${q.evo}` }), h('small', { textContent: '同じパーツを複数差すと、さらに強くなります' })) }
  if (n.kind === 'tool' && n.cd.length > 1) d.append(h('div', { className: 'stat', textContent: `待ち時間 ${n.cd.map((x, i) => (i === lv - 1 ? `【${x}秒】` : `${x}秒`)).join(' → ')}` }))
  if (max) d.append(h('b', { className: 'gold', textContent: n.kind === 'sys' ? '解放済みです' : '最大まで強化しました' })); else { const b = h('button', { className: 'buy', onclick: () => { post({ type: 'node', id: selNode }); snd.buy() } }, `${lv ? '強化' : '手に入れる'} `, h('span', { className: 'gold', textContent: fmt(nodeCost(selNode, lv)) })); d.append(b); nodeEls.buy = b }
  if (p.tickets) d.append(h('button', { textContent: `🎫 強化券で上げる（${p.tickets}枚）`, disabled: max || n.kind !== 'part' || !lv, onclick: () => post({ type: 'node', id: selNode, ticket: true }) }))
  if (n.kind === 'part' && lv) d.append(h('button', { textContent: '🔧 工房で差す', onclick: () => openPage('shop') }))
  c.replaceChildren(h('div', { className: 'tree' }, map, d)); treeAfford()
}
function treeAfford() { const p = P(); for (const id in nodeEls) if (id !== 'buy') nodeEls[id].classList.toggle('can', nodeCost(id, p.nodes[id] || 0) <= last.money); if (nodeEls.buy) nodeEls.buy.disabled = nodeCost(selNode, p.nodes[selNode] || 0) > last.money }
function shopPage(c) {
  const p = P(), slots = slotCount(p), kinds = ballKinds(p); selBall = Math.min(selBall, kinds - 1); selSlot = Math.min(selSlot, slots - 1)
  const left = h('div', {}, h('h2', { textContent: '🔧 ボール工房' }), h('small', { textContent: '差し込み口を選んでから、下のパーツをクリック。右クリックで外せます。差し替えは何度でも無料です。' }))
  p.balls.slice(0, kinds).forEach((b, i) => left.append(h('div', { className: `bset ${i === selBall ? 'cur' : ''}`, style: `--c:${BALL_COLORS[i]}`, onclick: (e) => { if (e.target.closest('button')) return; selBall = i; render() } }, h('span', { className: 'orb' }), h('b', { textContent: `ボール${'ABCD'[i]}`, style: 'width:64px' }), ...b.slice(0, slots).map((id, s) => h('button', { className: `slot ${id ? 'has' : ''} ${i === selBall && s === selSlot ? 'sel' : ''}`, title: id ? `${PARTS[id].name} Lv${p.nodes[id]}` : '空き', style: id ? `--g:${color(PARTS[id].group)}` : '', textContent: id ? PARTS[id].icon : '＋', onclick: () => { selBall = i; selSlot = s; render() }, oncontextmenu: (e) => { e.preventDefault(); post({ type: 'equip', ball: i, slot: s, id: null }) } })))))
  const own = PART_IDS.filter((id) => p.nodes[id]), cur = p.balls[selBall].slice(0, slots)
  left.append(h('div', { className: 'parts' }, ...own.map((id) => h('button', { className: `pt ${cur.includes(id) ? 'on' : ''}`, style: `--g:${color(PARTS[id].group)}`, title: `${PARTS[id].about}\n${p.nodes[id] >= EVO_LEVEL ? '進化: ' + PARTS[id].evo : ''}`, onclick: () => { post({ type: 'equip', ball: selBall, slot: selSlot, id }); const e = cur.findIndex((v, i) => !v && i !== selSlot); if (e >= 0) selSlot = e; snd.buy() } }, h('em', { textContent: PARTS[id].icon }), h('span', {}, h('b', { textContent: PARTS[id].name }), h('small', { textContent: `Lv${p.nodes[id]}` }))))))
  if (!own.length) left.append(h('p', { textContent: 'まだパーツがありません。ツリーで手に入れましょう。' }), h('button', { textContent: '🌳 ツリーを開く', onclick: () => openPage('tree') }))
  const right = h('div', {}, h('h2', { textContent: `試し撃ち: ボール${'ABCD'[selBall]}` }), h('canvas', { id: 'trial', width: 320, height: 220 }))
  const n = {}; for (const id of cur) if (id) n[id] = (n[id] || 0) + 1
  for (const id in n) right.append(h('div', { style: 'margin-top:7px' }, h('b', { textContent: `${PARTS[id].icon} ${PARTS[id].name}${n[id] > 1 ? ` ×${n[id]}` : ''} ` }), h('small', { textContent: PARTS[id].text(partValue(id, p.nodes[id], n[id])) }), p.nodes[id] >= EVO_LEVEL ? h('small', { className: 'evo', style: 'display:block', textContent: `進化: ${PARTS[id].evo}` }) : null))
  const prof = compile(cur, p.nodes, selBall); right.append(h('div', { style: 'margin-top:9px' }, ...prof.combos.map((id) => h('span', { className: 'combo', textContent: `💡 ${COMBOS.find((q) => q.id === id).name}（威力×${COMBO_POWER}）` }))))
  c.replaceChildren(h('div', { className: 'shop' }, left, right)); startTrial(prof)
}
let trial = null
function startTrial(prof) {
  const w = 320, hh = 220, mat = new Uint8Array(w * hh), hp = new Uint8Array(w * hh)
  for (let i = 0; i < mat.length; i++) { const x = i % w, y = (i / w) | 0; if (Math.hypot(x - 160, y - 110) > 42) { mat[i] = ((x >> 3) * 5 + (y >> 3) * 11) % 53 === 0 ? 10 : 2; hp[i] = 255 } }
  const s = new Sim({ map: { mat, hp, remaining: 0 }, w, h: hh, maxBalls: 400, seed: 3, hardness: 0.6 }); s.setProfiles([prof]); s.auto = s.omni = true
  const ctx = $('trial').getContext('2d'); trial = { s, ctx, img: ctx.createImageData(w, hh), prof, total: s.remaining, t: 0 }
}
function trialStep() {
  if (!trial || page !== 'shop' || !last) return; const { s, ctx, img } = trial, d = img.data; s.step(); trial.t++
  if (s.remaining < trial.total * 0.12 || trial.t > 1500) return startTrial(trial.prof)
  const pal = MAP_TYPES[mapType(P().mapNo)].colors.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)))
  for (let i = 0, o = 0; i < s.mat.length; i++, o += 4) { const m = s.mat[i], c = m > 8 ? [180, 255, 240] : m ? pal[1] : [10, 12, 20], k = m ? 0.5 + s.hp[i] / 510 : 1; d[o] = c[0] * k; d[o + 1] = c[1] * k; d[o + 2] = c[2] * k; d[o + 3] = 255 }
  ctx.putImageData(img, 0, 0); ctx.globalCompositeOperation = 'lighter'
  const { fx, lines } = s.takeFx(), FC = ['#ff9a40', '#8ce6ff', '#8ce6ff', '#ff6020', '#8f5', '#ff5030', '#96f', '#96f', '#fe8', '#fe8', '#fa5', '#8f5']
  for (let i = 0; i < fx.length; i += 5) if (fx[i] < 20) { ctx.strokeStyle = FC[fx[i]]; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(fx[i + 1], fx[i + 2], fx[i + 3], 0, 7); ctx.stroke() }
  ctx.globalAlpha = 0.8; for (let i = 0; i < lines.length; i += 5) { ctx.strokeStyle = ['#cbf', '#f57', '#fc6', '#ffc'][lines[i + 4]]; ctx.beginPath(); ctx.moveTo(lines[i], lines[i + 1]); ctx.lineTo(lines[i + 2], lines[i + 3]); ctx.stroke() }
  ctx.globalAlpha = 1; ctx.fillStyle = BALL_COLORS[trial.prof.kind]; for (let i = 0; i < s.ballCount; i++) { const r = Math.max(0.8, s.prof[i].radius); ctx.beginPath(); ctx.arc(s.x[i], s.y[i], r, 0, 7); ctx.fill(); const q = s.prof[i].orbit; if (q) for (let k = 0; k < q.n; k++) { const a = s.age[i] * 7 + (k * 6.2832) / q.n, R = (9 + q.n) * s.prof[i].area; ctx.fillRect(s.x[i] + Math.cos(a) * R - 1, s.y[i] + Math.sin(a) * R - 1, 2, 2) } }
  ctx.globalCompositeOperation = 'source-over'
}
const time = (s) => `${s >= 3600 ? Math.floor(s / 3600) + '時間' : ''}${Math.floor((s % 3600) / 60)}分${Math.floor(s % 60)}秒`
function menuPage(c) {
  const p = P(), t = p.total, card = (a, b, cls = '') => h('div', { className: `card ${cls}` }, h('b', { textContent: a }), h('small', { textContent: b }))
  const range = (name, key, max = 1) => h('div', { className: 'set' }, h('label', { textContent: name }), h('input', { type: 'range', min: 0, max, step: 0.05, value: opt[key], oninput: (e) => { opt[key] = +e.target.value; applyOpt() } }))
  c.replaceChildren(h('div', { className: 'rec' }, h('h2', { textContent: '設定' }), range('効果音', 'volume'), range('音楽', 'music'), range('光の強さ', 'light', 1.5), h('div', { className: 'set' }, h('label', { textContent: '画面の揺れ' }), h('button', { textContent: opt.shake ? 'あり' : 'なし', onclick: () => { opt.shake = !opt.shake; applyOpt(); render() } })),
    h('div', { className: 'set', style: 'margin-bottom:18px' }, h('label', { textContent: 'データ' }), h('button', { textContent: '今すぐ保存', onclick: () => post({ type: 'save', notify: true }) }), h('button', { textContent: 'バックアップを書き出す', onclick: () => post({ type: 'export' }) }), h('button', { textContent: 'バックアップを読み込む', onclick: pickFile }), h('button', { className: 'danger', textContent: '最初からやり直す', onclick: () => { if (confirm('今までの進行をすべて消して、最初からやり直しますか？\nこの操作は取り消せません。')) { cover('地形をつくっています…'); post({ type: 'reset' }) } } }), h('small', { textContent: '30秒ごとに自動保存します' })),
    h('h2', { textContent: '記録' }), h('div', { className: 'grid' }, card(time(t.time), '遊んだ時間'), card(t.dug.toLocaleString(), '掘ったマス'), card(fmt(t.earned), '稼いだお金'), card(t.maxBalls.toLocaleString(), '同時に出した最大の弾数'), card(fmt(t.fired), '撃った弾'), card(`${t.gold} / ${t.chests}`, '金のピクセル / 宝箱')),
    h('h2', { textContent: `コンボ図鑑 ${Object.keys(p.combos).length} / ${COMBOS.length}` }), h('small', { textContent: '相性のいい2つを同じボールに差すと見つかり、威力が上がります' }), h('div', { className: 'grid', style: 'margin-top:8px' }, ...COMBOS.map((q) => (p.combos[q.id] ? card(`💡 ${q.name}`, `${PARTS[q.a].icon}${PARTS[q.a].name} ＋ ${PARTS[q.b].icon}${PARTS[q.b].name}`, 'ok') : card('？？？', `ヒント: ${GROUPS[PARTS[q.a].group].name} ＋ ${GROUPS[PARTS[q.b].group].name}`, 'no')))),
    h('h2', { textContent: `実績 ${Object.keys(p.achievements).length} / ${Object.keys(ACHIEVEMENTS).length}（1つにつきお金+${ACH_BONUS * 100}%）` }), h('div', { className: 'grid' }, ...Object.entries(ACHIEVEMENTS).map(([id, [n, d]]) => card(`${p.achievements[id] ? '🏆 ' : ''}${n}`, d, p.achievements[id] ? 'ok' : 'no'))),
    h('h2', { textContent: '操作' }), h('p', { textContent: '左長押し: 発射 / 右ドラッグ: 移動 / ホイールか ＋／−: 拡大縮小 / Z: カーソルの場所を大きく拡大 / Space: 自動発射 / O: 全方位 / L: 狙い固定 / T: ツリー / B: 工房 / P: 一時停止 / F: 自動カメラと全体表示の切り替え / 1〜7: お助け道具（カーソルの場所へ）' })))
}
function clearPage(c) {
  const p = P(), m = p.map, best = m.dug.indexOf(Math.max(...m.dug)), next = p.mapNo + 1
  c.replaceChildren(h('div', { className: 'clear' }, h('h1', { textContent: `マップ${p.mapNo} 完全制覇！` }), h('p', { textContent: `${last.total.toLocaleString()} ピクセルを、最後の1粒まで掘り尽くしました` }), h('div', { className: 'grid', style: 'width:640px;grid-template-columns:repeat(3,1fr)' }, ...[[time(m.time), 'かかった時間'], [m.maxBalls.toLocaleString(), '同時に出した最大の弾数'], [`ボール${'ABCD'[best]} ${p.balls[best].slice(0, slotCount(p)).filter(Boolean).map((i) => PARTS[i].icon).join('')}`, '一番掘ったボール']].map(([a, b]) => h('div', { className: 'card ok' }, h('b', { textContent: a }), h('small', { textContent: b })))),
    next === 7 ? h('p', { className: 'gold', textContent: '🎊 全6種類の世界を掘り尽くしました！ ここから先は、終わりのない発掘です' }) : null,
    h('button', { className: 'big', textContent: `マップ${next}「${MAP_TYPES[mapType(next)].name}」へ ➜`, onclick: () => { cover('次の地形をつくっています…'); post({ type: 'next' }) } }), h('small', { textContent: `お金・ツリー・パーツは持ち越し。次の地形の硬さは${fmt(mapHardness(next) / mapHardness(p.mapNo))}倍です` })))
}
function pickFile() { const i = h('input', { type: 'file', accept: '.save' }); i.onchange = async () => { const f = i.files[0]; if (f && confirm('今の進行を、選んだバックアップで置き換えますか？')) { const bytes = await f.arrayBuffer(); worker.postMessage({ type: 'import', bytes }, [bytes]) } }; i.click() }

// ---- 入力 ----
const at = (e) => { const d = devicePixelRatio || 1; mouse = { x: e.clientX * d, y: e.clientY * d } }
view.onpointerdown = (e) => { at(e); snd.start(); if (e.button === 2 && armed) { armed = null; return } if (e.button === 0) { if (armed) { const w = cam.toWorld(mouse.x, mouse.y); post({ type: 'use', id: armed, x: w.x, y: w.y }); armed = null; return } firing = true } view.setPointerCapture(e.pointerId) }
addEventListener('pointermove', (e) => { at(e); if (firing && !(e.buttons & 1)) firing = false; else if (!firing && !armed && e.target === view && e.button === 0 && e.buttons & 1) firing = true; if (e.target === view && e.buttons & 6) { autoCam = false; const d = (devicePixelRatio || 1) / cam.zoom; cam.pan(-e.movementX * d, -e.movementY * d) } })
const stop = () => { firing = false }
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, (e) => { if (n !== 'pointerup' || !(e.buttons & 1)) stop() })
view.oncontextmenu = (e) => e.preventDefault()
view.addEventListener('wheel', (e) => { e.preventDefault(); at(e); autoCam = false; cam.zoomAt(mouse.x, mouse.y, Math.exp(-e.deltaY * 0.0015)) }, { passive: false })
// 拡大の中心: ボタンは画面中央、キーはカーソルの場所
const zoomBy = (f, x = cam.cx, y = cam.h / 2) => { autoCam = false; cam.zoomAt(x, y, f) }
$('zoomIn').onclick = () => zoomBy(1.6); $('zoomOut').onclick = () => zoomBy(1 / 1.6); $('zoomMax').onclick = () => zoomBy(32 / cam.zoom)
const miniMove = (e) => { if (!e.buttons) return; autoCam = false; const r = $('mini').getBoundingClientRect(); if (cam.zoom <= cam.fit * 1.001) cam.zoom = cam.fit * 4; cam.x = ((e.clientX - r.left) / r.width) * W; cam.y = ((e.clientY - r.top) / r.height) * H }
$('mini').onpointerdown = $('mini').onpointermove = miniMove
const mode = (a, o) => post({ type: 'mode', auto: a, omni: o }), toggle = (n) => (page === n ? closePage() : openPage(n))
$('openTree').onclick = () => toggle('tree'); $('openShop').onclick = () => toggle('shop'); $('menu').onclick = () => toggle('menu'); $('close').onclick = closePage
$('auto').onclick = (e) => { mode(!P().auto, P().omni); e.currentTarget.blur() }; $('omni').onclick = (e) => { mode(P().auto, !P().omni); e.currentTarget.blur() }; $('lock').onclick = (e) => { lockAim = !lockAim; e.currentTarget.blur() }
$('overlay').onpointerdown = (e) => { if (e.target === $('overlay') && page !== 'clear') closePage() }
addEventListener('keydown', (e) => {
  if (!last || !$('cover').hidden || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return; const k = e.key.toLowerCase()
  if (page === 'clear') return
  if (k === 'escape') armed ? (armed = null) : page ? closePage() : openPage('menu'); else if (k === 't') toggle('tree'); else if (k === 'b') toggle('shop'); else if (k === 'p') paused = !paused
  else if (k === ' ' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); mode(!P().auto, P().omni) } else if (k === 'o') mode(P().auto, !P().omni); else if (k === 'l' && P().nodes.auto) lockAim = !lockAim; else if (k === 'f') { autoCam = !autoCam; if (!autoCam) cam.zoom = cam.fit; if (!autoCam) { cam.x = W / 2; cam.y = H / 2 } }
  else if (!page && (k === '+' || k === ';' || k === '=')) zoomBy(1.6, mouse.x, mouse.y); else if (!page && k === '-') zoomBy(1 / 1.6, mouse.x, mouse.y); else if (!page && k === 'z') zoomBy(32 / cam.zoom, mouse.x, mouse.y)
  else if (!page) { const t = Object.keys(TOOLS).find((i) => TOOLS[i].key === k && k); if (t) useTool(t, false) }
})
// 押したボタンに焦点を残さない（Spaceで再び押されるのを防ぐ）
addEventListener('click', (e) => e.target.closest?.('button')?.blur())
addEventListener('resize', () => gfx && resize())
document.addEventListener('visibilitychange', () => { if (document.hidden && booted && last) { stop(); post({ type: 'save' }) } })
addEventListener('pagehide', () => { if (booted && last) post({ type: 'save' }) })

if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') window.pixelsDebug = { cam, post: (m) => post(m), load: (b64) => post({ type: 'import', bytes: Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer }) }
if (bench || !navigator.locks) boot()
else navigator.locks.request('pixels-game', { ifAvailable: true }, (lock) => { if (!lock) { cover('このゲームは別のタブで開いています。進行を守るため、遊べるのは1つのタブだけです。', [['再読み込み', () => location.reload()]]); return } boot(); return new Promise(() => {}) })
if ('serviceWorker' in navigator && !bench && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {})
