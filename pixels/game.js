// 進行状況（お金・ツリー・ボール・実績・マップ）と Sim をつなぐ
import { mapHardness, mapValue, W, H, MAX_BALLS } from './config.js'
import { newLevels, cost, stats } from './economy.js'
import { compile, PARTS, COMBOS } from './parts.js'
import { NODES, NODE_IDS, nodeCost, visible, TOOLS } from './tree.js'
import { generateMap, mapType } from './terrain.js'
import { Sim, FX } from './sim.js'

export const newProgress = () => ({
  money: 0, tickets: 0, levels: newLevels(), nodes: {}, balls: [[null, null, null, null], [null, null, null, null], [null, null, null, null], [null, null, null, null]],
  achievements: {}, combos: {}, mapNo: 1, seed: 0, auto: false, omni: false, cannon: null,
  total: { dug: 0, earned: 0, fired: 0, time: 0, gold: 0, chests: 0, jackpots: 0, maxBalls: 0, bombs: 0 },
  map: { time: 0, maxBalls: 0, dug: [0, 0, 0, 0] },
})
export const slotCount = (p) => 1 + ['slot2', 'slot3', 'slot4'].filter((k) => p.nodes[k]).length
export const ballKinds = (p) => 1 + ['ball2', 'ball3', 'ball4'].filter((k) => p.nodes[k]).length

const nParts = (p) => NODE_IDS.filter((k) => NODES[k].kind === 'part' && p.nodes[k]).length
export const ACHIEVEMENTS = {
  dug1: ['はじめの一歩', '1,000マス掘る', (p) => p.total.dug >= 1e3], dug2: ['穴掘り名人', '10万マス掘る', (p) => p.total.dug >= 1e5],
  dug3: ['山が動いた', '100万マス掘る', (p) => p.total.dug >= 1e6], dug4: ['星を掘る者', '5,000万マス掘る', (p) => p.total.dug >= 5e7],
  balls1: ['にぎやか', '同時に100発', (p) => p.total.maxBalls >= 100], balls2: ['弾幕', '同時に2,000発', (p) => p.total.maxBalls >= 2000], balls3: ['銀河', '同時に15,000発', (p) => p.total.maxBalls >= 15000],
  part5: ['見習い職人', 'パーツを5種類そろえる', (p) => nParts(p) >= 5], part12: ['熟練職人', 'パーツを12種類そろえる', (p) => nParts(p) >= 12], part24: ['伝説の職人', '全24種類をそろえる', (p) => nParts(p) >= 24],
  evo: ['進化のとき', 'パーツをLv3にする', (p) => NODE_IDS.some((k) => NODES[k].kind === 'part' && p.nodes[k] >= 3)], max: ['極めし者', 'パーツをLv5にする', (p) => NODE_IDS.some((k) => NODES[k].kind === 'part' && p.nodes[k] >= 5)],
  gold: ['見つけた！', '金のピクセルを見つける', (p) => p.total.gold >= 1], chest: ['お宝ハンター', '宝箱を10個見つける', (p) => p.total.chests >= 10],
  combo1: ['ひらめき', 'コンボを1つ発見', (p) => Object.keys(p.combos).length >= 1], combo2: ['コンボ博士', 'コンボを7つ発見', (p) => Object.keys(p.combos).length >= 7], combo3: ['全部見つけた', 'コンボをすべて発見', (p) => Object.keys(p.combos).length >= COMBOS.length],
  bomb: ['爆弾魔', '大爆弾を30回使う', (p) => p.total.bombs >= 30],
  clear1: ['最後の1粒', 'マップ1をクリア', (p) => p.mapNo > 1 || p.cleared], clear3: ['世界を巡る', 'マップ3をクリア', (p) => p.mapNo > 3 || (p.mapNo === 3 && p.cleared)], clear6: ['すべてを掘った者', 'マップ6をクリア', (p) => p.mapNo > 6 || (p.mapNo === 6 && p.cleared)],
}
export const ACH_BONUS = 0.05

export class Game {
  constructor({ progress = null, terrain = null, w = W, h = H, seed = 1, maxBalls = MAX_BALLS } = {}) {
    this.p = progress || { ...newProgress(), seed }
    this.opt = { w, h, maxBalls }
    this.cool = {}; this.events = []; this.income = 0; this.lastEarned = 0; this.boostT = 0; this.sec = 0
    this.load(terrain)
  }
  load(terrain) {
    const { w, h, maxBalls } = this.opt, p = this.p
    if (!terrain) { terrain = generateMap(p.seed, w, h, mapType(p.mapNo)); this.total = terrain.remaining }
    this.sim = new Sim({ map: terrain, w, h, maxBalls, seed: p.seed ^ 0x5bd1, levels: p.levels, money: p.money, hardness: mapHardness(p.mapNo), value: mapValue(p.mapNo) })
    this.total = p.mapTotal || (p.mapTotal = this.sim.remaining)
    if (p.cannon) this.sim.cannon = { ...p.cannon }
    this.seen = { gold: 0, chests: 0, jackpots: 0, dug: [0, 0, 0, 0], earned: 0, fired: 0 }; this.lastEarned = 0
    this.sim.auto = p.auto; this.sim.omni = p.omni
    p.cleared = this.sim.cleared
    this.applyBonus(); this.applyBalls()
  }
  applyBonus() { this.sim.setBonus((1 + ACH_BONUS * Object.keys(this.p.achievements).length) * (this.boostT > 0 ? 2 : 1) * (this.sim.feverT > 0 ? 2 : 1)) }
  applyBalls() {
    const p = this.p, slots = slotCount(p)
    const list = p.balls.slice(0, ballKinds(p)).map((b, i) => compile(b.slice(0, slots), p.nodes, i))
    this.sim.setProfiles(list)
    for (const q of list) for (const id of q.combos) if (!p.combos[id]) { p.combos[id] = 1; this.events.push({ type: 'combo', name: COMBOS.find((c) => c.id === id).name }) }
  }
  pay(c) { if (!(this.sim.money >= c)) return false; this.sim.money -= c; return true }
  buy(key) {
    if (!this.pay(cost(key, this.p.levels[key]))) return false
    this.p.levels[key]++; this.sim.setLevels(this.p.levels); return true
  }
  buyNode(id, ticket = false) {
    const n = NODES[id], lv = this.p.nodes[id] || 0
    if (!n || lv >= n.max || !visible(id, this.p.nodes)) return false
    if (ticket) { if (!(n.kind === 'part' && lv > 0 && this.p.tickets > 0)) return false; this.p.tickets-- } else if (!this.pay(nodeCost(id, lv))) return false
    this.p.nodes[id] = lv + 1
    if (n.kind === 'part' && lv === 0) { // 空きがあれば自動で差す
      for (let b = 0; b < ballKinds(this.p); b++) { const s = this.p.balls[b].slice(0, slotCount(this.p)).indexOf(null); if (s >= 0) { this.p.balls[b][s] = id; break } }
    }
    if (id === 'auto') { this.p.auto = true; this.sim.auto = true }
    this.applyBalls(); return true
  }
  equip(ball, slot, id) {
    if (!(ball >= 0 && ball < ballKinds(this.p) && slot >= 0 && slot < slotCount(this.p))) return false
    if (id !== null && !(PARTS[id] && this.p.nodes[id])) return false
    this.p.balls[ball][slot] = id; this.applyBalls(); return true
  }
  setMode(auto, omni) { if (!this.p.nodes.auto) return; this.p.auto = this.sim.auto = !!auto; this.p.omni = this.sim.omni = !!omni }
  use(id, x, y) {
    const lv = this.p.nodes[id], s = this.sim
    if (!lv || this.cool[id] > 0 || !TOOLS[id]) return false
    const inside = x >= 0 && y >= 0 && x < s.w && y < s.h, pow = s.st.power
    let r = true
    if (id === 'sniper') { if (!inside) return false; s.damage(x, y, 8 + 4 * lv, pow * 80 * lv, null); s.lines.push(s.cannon.x, s.cannon.y, x, y, 3); s.addFx(FX.MINE, x, y, 8 + 4 * lv) }
    else if (id === 'bomb') { if (!inside) return false; const R = 70 + 25 * lv + 60 * (1 - s.remaining / this.total); s.damage(x, y, R, pow * 60 * lv, null); s.addFx(FX.BOMB, x, y, R); this.p.total.bombs++ }
    else if (id === 'signal') { s.signalT = 10; s.refreshTargets() }
    else if (id === 'fever') { s.feverT = 10; this.applyBonus() }
    else if (id === 'cannon') { if (!inside || s.solid(Math.floor(x), Math.floor(y))) return false; s.cannon = { x, y }; this.p.cannon = { x, y } }
    else if (id === 'radar') r = { points: s.sample(), nearest: s.nearest(x, y) }
    else if (id === 'jump') r = { nearest: s.nearest(x, y) }
    else return false
    this.cool[id] = TOOLS[id].cd[lv - 1]; return r
  }
  step() {
    const s = this.sim, p = this.p
    if (p.cleared) return
    s.step(); const dt = 1 / 60
    for (const k in this.cool) if (this.cool[k] > 0) this.cool[k] -= dt
    p.total.time += dt; p.map.time += dt; this.sec += dt
    if (s.ballCount > p.map.maxBalls) p.map.maxBalls = s.ballCount
    if (s.goldFound > this.seen.gold) { this.seen.gold = s.goldFound; p.total.gold++; p.tickets++; this.events.push({ type: 'gold' }) }
    if (s.chests > this.seen.chests) {
      p.total.chests += s.chests - this.seen.chests; this.seen.chests = s.chests
      const m = Math.max(200 * mapValue(p.mapNo), this.income * 45); s.money += m; this.boostT = 20; this.events.push({ type: 'chest', money: m }); this.applyBonus()
    }
    if (this.boostT > 0) this.boostT -= dt
    if (this.sec >= 0.5 || s.cleared) this.slow(this.sec)
  }
  slow(dt) {
    const s = this.sim, p = this.p, v = this.seen; this.sec = 0
    this.income = this.income * 0.8 + ((s.earned - this.lastEarned) / Math.max(dt, 0.02)) * 0.2; this.lastEarned = s.earned
    let d = 0; for (let i = 0; i < 4; i++) { const n = s.dug[i] - v.dug[i]; p.map.dug[i] += n; v.dug[i] = s.dug[i] }
    d = this.total - s.remaining - (p.map.count || 0); p.map.count = this.total - s.remaining; p.total.dug += d
    p.total.earned += s.earned - v.earned; v.earned = s.earned; p.total.fired += s.fired - v.fired; v.fired = s.fired
    p.total.jackpots += s.jackpots - v.jackpots; v.jackpots = s.jackpots
    p.total.maxBalls = Math.max(p.total.maxBalls, p.map.maxBalls); p.money = s.money
    if (s.cleared && !p.cleared) { p.cleared = true; this.events.push({ type: 'clear' }) }
    for (const [id, [name, , ok]] of Object.entries(ACHIEVEMENTS)) if (!p.achievements[id] && ok(p)) { p.achievements[id] = 1; this.events.push({ type: 'achievement', name }) }
    this.applyBonus()
  }
  nextMap(seed) {
    const p = this.p; if (!p.cleared) return false
    p.money = this.sim.money; p.mapNo++; p.seed = seed >>> 0; p.cannon = null; p.cleared = false; p.mapTotal = 0
    p.map = { time: 0, maxBalls: 0, dug: [0, 0, 0, 0] }; this.cool = {}; this.boostT = 0; this.load(null); return true
  }
  state() { const s = this.sim; this.p.money = s.money; return { ...this.p, money: s.money, remaining: s.remaining, mapTotal: this.total } }
  takeEvents() { const e = this.events; this.events = []; return e }
}
export { stats }
