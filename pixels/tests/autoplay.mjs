// 自動プレイで所要時間を測る。node tests/autoplay.mjs <seed> <maps> <maxBalls> <方針> 
// 環境変数 SAVE=ファイル でクリア時の進行を保存、LOAD=ファイル で次のマップから再開
import { Game, ballKinds, slotCount } from '../game.js'
import { NODES, NODE_IDS, nodeCost, visible } from '../tree.js'
import { cost, formatNumber } from '../economy.js'
import { PART_IDS } from '../parts.js'
import { createRng } from '../rng.js'
import { readFileSync, writeFileSync } from 'node:fs'
const [seed = 1, maps = 1, maxBalls = 1500, style = 'random', limit = 5] = process.argv.slice(2)
const saved = process.env.LOAD && JSON.parse(readFileSync(process.env.LOAD, 'utf8'))
const rnd = createRng(+seed * 77), g = new Game({ progress: saved, seed: +seed, maxBalls: +maxBalls }), log = (...a) => console.log(`[${seed}/${style}]`, ...a)
const FAV = { fire: ['fire', 'mine', 'blast', 'clone'], speed: ['speed', 'pierce', 'bouncy', 'heavy'], swarm: ['split', 'clone', 'orbit', 'chorus'] }[style] || []
let t = 0, marks = [.99, .9, .75, .5, .25, .1, .05, .01, .001, 1e-4], purchases = 0, start = Date.now(), firstBuys = []
function shop() {
  for (let k = 0; k < 40; k++) {
    const m = g.sim.money, opts = []
    for (const u of ['power', 'count', 'rate', 'life']) opts.push([cost(u, g.p.levels[u]) * (u === 'power' ? .8 : u === 'life' ? 2 : 1), () => g.buy(u), u, cost(u, g.p.levels[u])])
    for (const id of NODE_IDS) if (visible(id, g.p.nodes)) { const lv = g.p.nodes[id] || 0, c = nodeCost(id, lv); if (c < Infinity) opts.push([c * (lv ? (g.p.balls.flat().includes(id) ? .8 : 5) : .45) * (NODES[id].kind === 'tool' && lv ? 3 : 1), () => g.buyNode(id), id, c]) }
    if (g.p.tickets) { const id = PART_IDS.find((i) => g.p.nodes[i] && g.p.nodes[i] < 5); if (id) g.buyNode(id, true) }
    opts.sort((a, b) => a[0] - b[0])
    if (!opts.length || opts[0][3] > m || !opts[0][1]()) return
    purchases++; if (firstBuys.length < 14) firstBuys.push(`${opts[0][2]}@${t.toFixed(0)}s`)
    if (NODES[opts[0][2]]) { const own = PART_IDS.filter((i) => g.p.nodes[i])
      for (let b = 0; b < ballKinds(g.p); b++) for (let s = 0; s < slotCount(g.p); s++) { const f = FAV.filter((i) => own.includes(i)); g.equip(b, s, f.length && (rnd() < .7) ? f[(b + s) % f.length] : own.length ? own[Math.floor(rnd() * own.length)] : null) } }
  }
}
for (let m = g.p.mapNo, end = m + +maps; m < end; m++) {
  let mt = 0, mk = 0, lastBuyT = 0
  while (!g.p.cleared && mt < +limit * 3600) {
    g.sim.setFiring(!g.p.nodes.auto)
    for (let i = 0; i < 60 && !g.p.cleared; i++) g.step()
    t++; mt++
    if (t % 2 === 0) { const a = rnd() * 6.28; g.sim.aim(g.sim.cannon.x + Math.cos(a) * 100, g.sim.cannon.y + Math.sin(a) * 100) }
    if (g.p.nodes.auto) g.setMode(true, true)
    const n0 = purchases; if (t % 3 === 0) shop(); if (purchases > n0) lastBuyT = mt
    if (t % 5 === 0) {
      const f = g.sim.fullTiles, q = f && f.length ? f[Math.floor(rnd() * f.length)] : -1, c = q >= 0 ? g.sim.cellIn(q) : -1
      if (c >= 0) { const x = c % 4000, y = c / 4000 | 0; g.use('bomb', x, y); g.use('sniper', x, y); g.use('fever'); if (g.sim.remaining < g.total * .1) g.use('signal')
        if (g.sim.remaining < g.total * .6 && t % 60 === 0) for (let k = 1; k < 20; k++) if (g.use('cannon', x - k * 5, y)) break }
    }
    if (t % 5 !== 0 && g.sim.remaining < 2000) { const n = g.sim.nearest(2000, 1250); if (n) g.use('sniper', n.x, n.y) }
    while (mk < marks.length && g.sim.remaining <= g.total * marks[mk]) { log(`map${m} 残${marks[mk] * 100}% ${(mt / 60).toFixed(1)}分 金${formatNumber(g.sim.money)} 収入${formatNumber(g.income)}/s 威力Lv${g.p.levels.power} 弾${g.p.levels.count + 1} 連${g.p.levels.rate} パーツ${PART_IDS.filter((i) => g.p.nodes[i]).length} 計Lv${PART_IDS.reduce((a, i) => a + (g.p.nodes[i] || 0), 0)} 玉${ballKinds(g.p)}穴${slotCount(g.p)} 発${g.sim.ballCount} 実${((Date.now() - start) / 1000).toFixed(0)}s`); mk++ }
  }
  log(`map${m} ${g.p.cleared ? 'クリア' : '時間切れ 残' + g.sim.remaining} ${(mt / 60).toFixed(1)}分 購入${purchases} 実${((Date.now() - start) / 1000).toFixed(0)}s`)
  if (m === 1) log('最初の購入', firstBuys.join(' '))
  if (!g.p.cleared) break
  g.nextMap(+seed * 100 + m)
  if (process.env.SAVE) writeFileSync(process.env.SAVE, JSON.stringify({ ...g.p, mapTotal: 0 }))
}
