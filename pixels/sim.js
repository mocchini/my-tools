// 弾・破壊・パーツ効果の計算。画面には依存しない
import { W, H, TILE, STEP, SPEED, PACE, DIRECT, MAX_SPEED, MAX_BALLS, MAX_SITES, HARDNESS, VALUE, VEIN, GOLD, CHEST } from './config.js'
import { createRng } from './rng.js'
import { compile } from './parts.js'
import { stats, newLevels } from './economy.js'

export const FX = { BLAST: 0, ICE: 1, SHATTER: 2, FIRE: 3, POISON: 4, MINE: 5, GRAVITY: 6, WARP: 7, GOLD: 8, CHEST: 9, BOMB: 10, REVIVE: 11, DEBRIS: 20 }
const POISON = 0, FIRE = 1, ICE = 2, MINE = 3, CELL = 16
const FX_CAP = 260, LINE_CAP = 160, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [.7071, .7071], [-.7071, .7071], [.7071, -.7071], [-.7071, -.7071]]

export class Sim {
  constructor({ map, w = W, h = H, levels = newLevels(), money = 0, seed = 1, maxBalls = MAX_BALLS, hardness = 1, value = 1, profiles = null }) {
    Object.assign(this, { w, h, mat: map.mat, hp: map.hp, remaining: map.remaining, money, maxBalls, value, hardness })
    this.capacity = maxBalls
    this.rnd = createRng(seed)
    this.TX = Math.ceil(w / TILE); this.TY = Math.ceil(h / TILE)
    const T = this.TX * this.TY
    this.tiles = new Uint32Array(T); this.dirty = new Uint8Array(T).fill(1)
    this.vn = new Uint32Array(T); this.vx_ = new Float64Array(T); this.vy_ = new Float64Array(T)
    this.near = new Int32Array(T).fill(-1); this.nearVein = new Int32Array(T).fill(-1); this.cell = new Int32Array(T).fill(-1)
    this.gx = new Float32Array(T); this.gy = new Float32Array(T); this.gn = new Float32Array(T)
    this.recount()
    const F = () => new Float32Array(maxBalls)
    for (const k of ['x', 'y', 'vx', 'vy', 'power', 'life', 'age', 'boost', 'timer', 'cool', 'grow', 'laserT']) this[k] = F()
    this.pierceN = new Int16Array(maxBalls); this.drillN = new Int16Array(maxBalls); this.flags = new Uint8Array(maxBalls)
    this.prof = new Array(maxBalls).fill(null)
    this.ballCount = 0; this.overflow = 0
    this.sites = []; this.bw = Math.ceil(w / CELL); this.bucket = [0, 1, 2].map(() => new Map())
    this.fx = []; this.lines = []
    this.scale = new Float64Array(18); this.pay = new Float64Array(18)
    this.bonus = 1; this.setMap(hardness, value)
    this.cannon = { x: w / 2, y: h / 2 }; this.target = { x: w / 2, y: 0 }
    this.firing = false; this.auto = false; this.omni = false; this.fireT = 0; this.nextKind = 0
    this.signalT = 0; this.feverT = 0; this.tick = 0
    this.goldFound = 0; this.chests = 0; this.jackpots = 0; this.dug = [0, 0, 0, 0]; this.earned = 0; this.fired = 0
    this.setLevels(levels); this.setProfiles(profiles || [compile([], {})])
  }
  get cleared() { return this.remaining === 0 }
  setLevels(l) { this.levels = l; this.st = stats(l) }
  setProfiles(p) { this.profiles = p; this.needVein = p.some((q) => q.homing) }
  setBonus(b) { this.bonus = b; this.setMap(this.hardness, this.value) }
  setMap(hard, val) {
    this.hardness = hard; this.value = val
    for (let i = 1; i < 18; i++) { this.scale[i] = 255 / (HARDNESS[i] * hard); this.pay[i] = VALUE[i] * val * this.bonus }
  }
  recount() {
    this.tiles.fill(0); this.vn.fill(0); this.vx_.fill(0); this.vy_.fill(0)
    let n = 0
    for (let y = 0, o = 0; y < this.h; y++) for (let x = 0; x < this.w; x++, o++) {
      const m = this.mat[o]; if (!m) continue
      const t = (y / TILE | 0) * this.TX + (x / TILE | 0); this.tiles[t]++; n++
      if (m > VEIN && m < GOLD) { this.vn[t]++; this.vx_[t] += x; this.vy_[t] += y }
    }
    this.remaining = n
  }
  aim(x, y) { if (Number.isFinite(x) && Number.isFinite(y)) this.target = { x, y } }
  setFiring(on) { this.firing = on }
  solid(i, j) { return i < 0 || j < 0 || i >= this.w || j >= this.h || this.mat[j * this.w + i] > 0 }
  tileAt(x, y) { return Math.max(0, Math.min(this.TY - 1, y / TILE | 0)) * this.TX + Math.max(0, Math.min(this.TX - 1, x / TILE | 0)) }
  addFx(type, x, y, r, c = 0) { if (this.fx.length < FX_CAP * 5) this.fx.push(type, x, y, r, c) }

  // 円を削る。戻り値は消したマス数
  damage(cx, cy, r, power, prof = null) {
    const { w, h, mat, hp, scale, pay, TX } = this
    cx = Math.floor(cx); cy = Math.floor(cy)
    const R = Math.floor(r), rr = (r + 0.3) * (r + 0.3), rnd = this.rnd()
    const vein = prof && prof.homing ? prof.homing.vein * (prof.evo.homing ? 2 : 1) : 1
    let money = 0, total = 0, last = 0
    const y0 = Math.max(0, cy - R), y1 = Math.min(h - 1, cy + R)
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, half = Math.floor(Math.sqrt(rr - dy * dy)), o = y * w
      let x = Math.max(0, cx - half); const x1 = Math.min(w - 1, cx + half), ty = (y / TILE | 0) * TX
      while (x <= x1) {
        const tx = x / TILE | 0, t = ty + tx, end = Math.min(x1, tx * TILE + TILE - 1)
        if (!this.tiles[t]) { x = end + 1; continue }
        let n = 0, touched = false
        for (; x <= end; x++) {
          const i = o + x, m = mat[i]; if (!m) continue
          touched = true
          const isVein = m > VEIN && m < GOLD, a = power * scale[m] * (isVein ? vein : 1) + rnd, v = hp[i]
          if (a < v) { hp[i] = v - (a | 0); continue }
          mat[i] = 0; hp[i] = 0; n++; last = m; money += pay[m]
          if (isVein) { this.vn[t]--; this.vx_[t] -= x; this.vy_[t] -= y }
          else if (m === GOLD) { this.goldFound++; this.addFx(FX.GOLD, x, y, 200) }
          else if (m === CHEST) { this.chests++; this.addFx(FX.CHEST, x, y, 60) }
        }
        if (n) { this.tiles[t] -= n; total += n }
        if (touched) this.dirty[t] = 1
      }
    }
    if (total) {
      this.remaining -= total
      if (prof) {
        money *= prof.gold
        if (prof.evo.luck && this.rnd() < 0.01) { money *= 50; this.jackpots++; this.addFx(FX.CHEST, cx, cy, 24) }
        this.dug[prof.kind] += total
      }
      this.money += money; this.earned += money
      this.addFx(FX.DEBRIS, cx, cy, Math.min(12, total), last)
    }
    return total
  }
  line(x, y, dx, dy, len, power, prof, color) {
    for (let d = 0; d < len; d += 3) {
      const px = x + dx * d, py = y + dy * d
      if (px < 0 || py < 0 || px >= this.w || py >= this.h) { len = d; break }
      this.damage(px, py, 1, power, prof)
    }
    if (this.lines.length < LINE_CAP * 5) this.lines.push(x, y, x + dx * len, y + dy * len, color)
  }
  addSite(type, x, y, r, power, prof, extra) {
    if (type < 3) {
      const key = (y / CELL | 0) * this.bw + (x / CELL | 0), s = this.bucket[type].get(key)
      if (s) { s.pool += power; s.r = Math.max(s.r, r); s.age = Math.min(s.age, 0.6); s.prof = prof; return s }
      if (this.sites.length >= MAX_SITES) { this.damage(x, y, r * 0.6, power * 0.5, prof); return null }
      const n = { type, x, y, r, pool: power, prof, age: 0, key, gen: extra || 0, dead: false }
      this.bucket[type].set(key, n); this.sites.push(n); return n
    }
    if (this.sites.length >= MAX_SITES) { this.damage(x, y, r, power, prof); return null }
    const n = { type, x, y, r, pool: power, prof, age: 0, key: -1, gen: extra || 0, dead: false }
    this.sites.push(n); return n
  }
  killSite(s) { s.dead = true; if (s.key >= 0) this.bucket[s.type].delete(s.key) }
  stepSites() {
    const S = this.sites, rnd = this.rnd
    let k = 0; const count = S.length
    for (let i = 0; i < count; i++) {
      const s = S[i]
      if (!s.dead) {
        s.age += STEP
        if (s.type === MINE) {
          if (s.age > (s.gen ? 0.25 : 0.7)) {
            this.damage(s.x, s.y, s.r, s.pool, s.prof); this.addFx(FX.MINE, s.x, s.y, s.r); s.dead = true
            if (!s.gen && s.prof && s.prof.evo.mine) for (let q = 0; q < 4; q++) {
              const a = q * 1.5708 + rnd(); this.addSite(MINE, s.x + Math.cos(a) * s.r * 0.9, s.y + Math.sin(a) * s.r * 0.9, s.r * 0.55, s.pool * 0.5, s.prof, 1)
            }
          }
        } else if (s.type === ICE) { if (s.age > 6) this.killSite(s) } else if ((this.tick + i) % 6 === 0) {
          const fire = s.type === FIRE, part = s.pool * (fire ? 0.22 : 0.09), r = fire ? s.r : Math.min(s.r, 3 + s.age * 5)
          this.damage(s.x, s.y, r, part, s.prof); s.pool -= part
          this.addFx(fire ? FX.FIRE : FX.POISON, s.x, s.y, r)
          if (s.age > (fire ? 1.4 : 3)) {
            this.killSite(s)
            const id = fire ? 'fire' : 'poison'
            if (s.prof && s.prof.evo[id] && s.gen < 3) {
              const a = rnd() * 6.2832, x = s.x + Math.cos(a) * r * 1.4, y = s.y + Math.sin(a) * r * 1.4
              if (x >= 0 && y >= 0 && x < this.w && y < this.h && this.solid(Math.floor(x), Math.floor(y))) this.addSite(s.type, x, y, s.r, s.prof[id].p * s.prof.lastPower * 0.6, s.prof, s.gen + 1)
            }
          }
        }
      }
      if (!s.dead) S[k++] = s
    }
    for (let i = count; i < S.length; i++) S[k++] = S[i]
    S.length = k
  }

  spawn(x, y, dx, dy, power, life, prof = this.profiles[0]) {
    if (this.ballCount >= this.maxBalls) { this.overflow += power; return -1 }
    const l = Math.hypot(dx, dy); if (l > 1e-6) { dx /= l; dy /= l } else { dx = 0; dy = -1 }
    const i = this.ballCount++
    this.x[i] = x; this.y[i] = y; this.vx[i] = dx; this.vy[i] = dy; this.power[i] = power; this.life[i] = life
    this.age[i] = 0; this.boost[i] = 1; this.timer[i] = 0; this.cool[i] = 0; this.grow[i] = 0; this.laserT[i] = this.rnd() * 2.4
    this.pierceN[i] = prof.pierce ? prof.pierce.n : 0; this.drillN[i] = 0; this.flags[i] = 0; this.prof[i] = prof
    return i
  }
  kill(i) {
    const j = --this.ballCount
    if (i !== j) {
      for (const a of [this.x, this.y, this.vx, this.vy, this.power, this.life, this.age, this.boost, this.timer, this.cool, this.grow, this.laserT, this.pierceN, this.drillN, this.flags]) a[i] = a[j]
      this.prof[i] = this.prof[j]
    }
    this.prof[j] = null
  }
  fire() {
    const p = this.profiles[this.nextKind++ % this.profiles.length], { x, y } = this.cannon
    let n = this.st.count
    if (p.clone) { const e = n * p.clone.m; n += Math.max(1, Math.floor(e) + (this.rnd() < e % 1 ? 1 : 0)); if (p.evo.clone && this.rnd() < 0.1) n *= 2 }
    let dx = this.target.x - x, dy = this.target.y - y
    if (dx * dx + dy * dy < 1) { dx = 0; dy = -1 }
    const a = Math.atan2(dy, dx), fan = Math.min(Math.PI / 3, (n - 1) * 0.0524), straight = n === 1 && !this.omni
    p.lastPower = this.st.power * p.base
    for (let k = 0; k < n; k++) {
      const t = this.omni ? this.rnd() * 6.2832 : a + (n > 1 ? (k / (n - 1) - 0.5) * fan : 0)
      this.spawn(x, y, straight ? dx : Math.cos(t), straight ? dy : Math.sin(t), this.st.power * p.base, this.st.life, p)
    }
    this.fired += n
  }

  // 命中時の効果。s は威力の倍率（衛星などは小さい）
  hit(i, ix, iy, s, main) {
    const p = this.prof[i], rnd = this.rnd
    let pw = this.power[i] * s * this.boost[i]
    if (p.chorus) pw *= 1 + p.chorus.k * Math.log2(1 + this.ballCount / 30)
    if (p.evo.heavy && rnd() < 0.1) pw *= 5
    if (p.evo.pierce && main && this.pierceN[i] > 0) pw *= 1.5
    if (p.evo.gravity && (this.flags[i] & 2)) pw *= 1.5
    p.lastPower = pw
    // 威力が硬さを超えた分は、削る範囲に変わる
    const over = Math.max(1, (pw * this.scale[this.mat[iy * this.w + ix]]) / 255 || 1)
    const A = p.area * Math.min(2.5, over ** 0.12)
    // 直撃は狭いぶん威力が濃い。威力が余ると広がる
    if (main) { const r = Math.max(over >= 2 ? 1 : 0, Math.min(36, (p.radius + 0.7 + this.grow[i]) * over ** 0.25 - 0.7)); this.damage(ix, iy, r, pw * (r < 1 ? DIRECT : Math.min(DIRECT, ((r + 1) / (r + 0.3)) ** 2)), p) } else this.damage(ix, iy, 1.5 * A, pw, p)
    if (p.evo.giant && main) this.grow[i] = Math.min(8, this.grow[i] + 0.12)
    if (p.blast) {
      const r = p.blast.r * A; this.damage(ix, iy, r, pw * p.blast.p, p); this.addFx(FX.BLAST, ix, iy, r)
      if (p.evo.blast && rnd() < 0.2) this.addSite(MINE, ix, iy, r * 1.3, pw * p.blast.p, p, 1)
    }
    if (p.cross) for (let q = 0; q < (p.evo.cross ? 8 : 4); q++) this.line(ix, iy, DIRS[q][0], DIRS[q][1], p.cross.len * A, pw * p.cross.p, p, 2)
    if (p.gravity) { const r = p.gravity.r * A; this.damage(ix, iy, r, pw * p.gravity.p, p); this.addFx(FX.GRAVITY, ix, iy, r) }
    if (p.fire) this.addSite(FIRE, ix, iy, p.fire.r * A, pw * p.fire.p, p)
    if (p.poison) this.addSite(POISON, ix, iy, p.poison.r * A, pw * p.poison.p, p)
    if (p.ice) {
      const key = (iy / CELL | 0) * this.bw + (ix / CELL | 0), f = this.bucket[ICE].get(key), r = p.ice.r * A
      if (f && f.age > 0.05) {
        this.killSite(f); this.damage(ix, iy, Math.max(r, f.r), pw * p.ice.p + f.pool, p); this.addFx(FX.SHATTER, ix, iy, r)
        if (p.evo.ice) for (let q = 0; q < 3; q++) {
          const a = rnd() * 6.2832, x = ix + Math.cos(a) * r * 1.5, y = iy + Math.sin(a) * r * 1.5
          if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.addSite(ICE, x, y, r, 0, p)
        }
      } else if (!f) { this.addSite(ICE, ix, iy, r, 0, p); this.addFx(FX.ICE, ix, iy, r) }
    }
    if (p.bolt) {
      let x = ix, y = iy
      for (let q = 0; q < p.bolt.n; q++) {
        let nx = -1, ny = -1
        if (p.evo.bolt) { const t = this.tileAt(x, y); if (this.vn[t] > 3 && rnd() < 0.5) { const vx = this.vx_[t] / this.vn[t], vy = this.vy_[t] / this.vn[t]; if (Math.hypot(vx - x, vy - y) < 70) { nx = vx + rnd() * 8 - 4; ny = vy + rnd() * 8 - 4; if (!this.mat[Math.floor(ny) * this.w + Math.floor(nx)]) nx = -1 } } }
        for (let g = 0; g < 4 && nx < 0; g++) {
          const a = rnd() * 6.2832, d = (8 + rnd() * 26) * A, tx = x + Math.cos(a) * d, ty = y + Math.sin(a) * d
          if (tx >= 0 && ty >= 0 && tx < this.w && ty < this.h && this.mat[(ty | 0) * this.w + (tx | 0)]) { nx = tx; ny = ty }
        }
        if (nx < 0) break
        this.damage(nx, ny, p.bolt.r * A, pw * p.bolt.p, p)
        if (this.lines.length < LINE_CAP * 5) this.lines.push(x, y, nx, ny, 0)
        x = nx; y = ny
      }
    }
    if (p.mine && this.cool[i] <= 0) { this.cool[i] = p.mine.cd; this.addSite(MINE, ix, iy, p.mine.r * A, pw * p.mine.p, p) }
    if (main && p.split && p.child && !(this.flags[i] & 1)) {
      this.flags[i] |= 1
      const a = Math.atan2(-this.vy[i], -this.vx[i])
      for (let q = 0; q < p.split.n; q++) {
        const t = a + (rnd() - 0.5) * 2.4
        this.spawn(this.x[i], this.y[i], Math.cos(t), Math.sin(t), (this.power[i] / p.base) * p.child.base * p.split.p, Math.min(4 / PACE, this.life[i]), p.child)
      }
    }
  }
  refreshTargets() {
    const { TX, TY, tiles, vn } = this, full = [], veins = []
    for (let t = 0; t < tiles.length; t++) { if (tiles[t]) full.push(t); if (vn[t]) veins.push(t) }
    this.fullTiles = full
    const nearest = (list, out) => {
      for (let y = 0, t = 0; y < TY; y++) for (let x = 0; x < TX; x++, t++) {
        let b = -1, bd = 1e9
        for (const q of list) { const dx = q % TX - x, dy = (q / TX | 0) - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = q } }
        out[t] = b
      }
    }
    if (this.signalT > 0) nearest(full, this.near)
    if (this.needVein) nearest(veins, this.nearVein)
  }
  // 区画内の残り1マスを返す（見つけた場所は覚えておく）
  cellIn(t) {
    if (!this.tiles[t]) return -1
    const { w, h, TX } = this
    let c = this.cell[t]
    if (c >= 0 && this.mat[c]) return c
    const x0 = (t % TX) * TILE, y0 = (t / TX | 0) * TILE
    for (let y = y0; y < Math.min(h, y0 + TILE); y++) for (let x = x0; x < Math.min(w, x0 + TILE); x++) if (this.mat[y * w + x]) return (this.cell[t] = y * w + x)
    return (this.cell[t] = -1)
  }
  nearest(x = this.w / 2, y = this.h / 2) {
    const { TX, w } = this, list = []
    for (let t = 0; t < this.tiles.length; t++) if (this.tiles[t]) {
      const x0 = (t % TX) * TILE, y0 = (t / TX | 0) * TILE
      list.push([Math.hypot(Math.max(x0 - x, 0, x - x0 - TILE), Math.max(y0 - y, 0, y - y0 - TILE)), t])
    }
    list.sort((a, b) => a[0] - b[0])
    let best = null, bd = Infinity
    for (const [d, t] of list) {
      if (d >= bd) break
      const x0 = (t % TX) * TILE, y0 = (t / TX | 0) * TILE
      for (let j = y0; j < Math.min(this.h, y0 + TILE); j++) for (let i = x0; i < Math.min(w, x0 + TILE); i++)
        if (this.mat[j * w + i]) { const e = Math.hypot(i - x, j - y); if (e < bd) { bd = e; best = { x: i, y: j } } }
    }
    return best
  }
  // 残りを端から集める（レーダー用）
  sample(max = 400) {
    const out = [], full = []
    for (let t = 0; t < this.tiles.length; t++) if (this.tiles[t]) full.push(t)
    const per = Math.max(1, Math.ceil(max / Math.max(1, full.length)))
    for (const t of full) {
      const x0 = (t % this.TX) * TILE, y0 = (t / this.TX | 0) * TILE, skip = Math.max(1, Math.floor(this.tiles[t] / per))
      let n = 0
      for (let j = y0; j < Math.min(this.h, y0 + TILE); j++) for (let i = x0; i < Math.min(this.w, x0 + TILE); i++) if (this.mat[j * this.w + i] && n++ % skip === 0) out.push(i, j)
    }
    return out
  }
  steer(i, tx, ty, rate) {
    const dx = tx - this.x[i], dy = ty - this.y[i], l = Math.hypot(dx, dy); if (l < 1) return
    const vx = this.vx[i] + (dx / l) * rate, vy = this.vy[i] + (dy / l) * rate, m = Math.hypot(vx, vy); if (m < 1e-3) return
    this.vx[i] = vx / m; this.vy[i] = vy / m
  }
  warp(i) {
    const f = this.fullTiles; if (!f || !f.length) return
    const { w, h, TX, rnd } = this
    for (let g = 0; g < 10; g++) {
      const t = f[Math.floor(rnd() * f.length)], x0 = (t % TX) * TILE, y0 = (t / TX | 0) * TILE
      if (this.tiles[t] === TILE * TILE) continue
      let c = -1
      if (this.tiles[t] < 200) c = this.cellIn(t)
      const y = c >= 0 ? (c / w | 0) : y0 + Math.floor(rnd() * TILE), from = c >= 0 ? Math.max(1, c % w) : Math.max(1, x0), to = c >= 0 ? from : Math.min(w - 1, x0 + TILE)
      if (y >= h) continue
      for (let x = from; x <= to && x < w; x++) {
        const a = this.mat[y * w + x - 1] > 0, b = this.mat[y * w + x] > 0
        if (a === b) continue
        const ex = b ? x - 1 : x, dir = b ? 1 : -1
        this.addFx(FX.WARP, this.x[i], this.y[i], 8)
        this.x[i] = ex + 0.5; this.y[i] = y + 0.5; this.vx[i] = dir; this.vy[i] = 0
        this.addFx(FX.WARP, ex, y, 12)
        const p = this.prof[i]
        if (p.evo.warp) { const r = 7 * p.area; this.damage(ex, y, r, this.power[i] * this.boost[i] * 0.4, p); this.addFx(FX.BLAST, ex, y, r) }
        return
      }
    }
  }
  bounce(i, px, py, ix, iy) {
    const ox = Math.floor(px), oy = Math.floor(py), hx = this.solid(ix, oy), hy = this.solid(ox, iy), p = this.prof[i]
    let vx = this.vx[i], vy = this.vy[i]
    if (hx || !hy) vx = -vx
    if (hy || !hx) vy = -vy
    const t = (this.rnd() - 0.5) * 0.3, c = Math.cos(t), e = Math.sin(t)
    this.vx[i] = vx * c - vy * e; this.vy[i] = vx * e + vy * c
    if (p.pierce) this.pierceN[i] = p.pierce.n
    if (p.bouncy) {
      this.boost[i] = Math.max(this.boost[i], Math.min(p.bouncy.cap, this.boost[i] * 1.12))
      if (p.evo.bouncy && this.age[i] < 30 / PACE) this.life[i] += 0.12 / PACE
    }
  }

  move(i) {
    const p = this.prof[i], { mat, w, h, tiles, TX } = this
    if (this.drillN[i] > 0) { // 食い込み中
      this.drillN[i]--
      if (this.drillN[i] % 4 === 0) {
        const x = this.x[i] + this.vx[i] * 2, y = this.y[i] + this.vy[i] * 2, ix = Math.floor(x), iy = Math.floor(y)
        if (p.evo.drill) this.boost[i] = Math.max(this.boost[i], Math.min(8, this.boost[i] * 1.05))
        if (this.solid(ix, iy)) {
          this.hit(i, ix, iy, 0.4, true)
        } else { this.x[i] = x; this.y[i] = y }
        if (this.drillN[i] === 0) this.bounce(i, this.x[i], this.y[i], Math.floor(this.x[i] + this.vx[i]), Math.floor(this.y[i] + this.vy[i]))
      }
      return
    }
    let sp = SPEED * p.velocity * (p.bouncy ? Math.min(3, Math.sqrt(this.boost[i])) : 1)
    if (p.evo.chorus) sp *= 1 + 0.1 * Math.log2(1 + this.ballCount / 60)
    if (this.signalT > 0) sp = Math.max(400, sp) // 誘導信号の間は急いで集まる
    let left = Math.min(MAX_SPEED, sp) * STEP, hits = 0
    let px = this.x[i], py = this.y[i]
    while (left > 1e-4) {
      const vx = this.vx[i], vy = this.vy[i]
      let s = Math.min(1, left)
      const tx = px / TILE | 0, ty = py / TILE | 0
      if (!tiles[ty * TX + tx]) { // 空の区画は一気に進む
        const ex = vx > 0 ? (tx * TILE + TILE - px) / vx : vx < 0 ? (tx * TILE - px) / vx : 1e9
        const ey = vy > 0 ? (ty * TILE + TILE - py) / vy : vy < 0 ? (ty * TILE - py) / vy : 1e9
        s = Math.min(left, Math.max(s, Math.min(ex, ey) - 1))
      }
      const nx = px + vx * s, ny = py + vy * s, ix = Math.floor(nx), iy = Math.floor(ny)
      left -= s
      const out = ix < 0 || iy < 0 || ix >= w || iy >= h
      if (out) { this.x[i] = px; this.y[i] = py; this.bounce(i, px, py, ix, iy); if (++hits > 3) break; continue }
      if (mat[iy * w + ix]) {
        this.x[i] = px; this.y[i] = py
        this.hit(i, ix, iy, 1, true)
        if (this.pierceN[i] > 0) { this.pierceN[i]--; px = nx; py = ny; if (++hits > 3) break; continue }
        if (p.drill) { this.drillN[i] = Math.max(1, Math.round(p.drill.t * 60)); break }
        this.bounce(i, px, py, ix, iy)
        if (++hits > 3) break
        continue
      }
      px = nx; py = ny
    }
    this.x[i] = px; this.y[i] = py
  }

  step() {
    this.tick++
    const { rnd, TX } = this
    if (this.signalT > 0) this.signalT -= STEP
    if (this.feverT > 0) this.feverT -= STEP
    this.fireT -= STEP
    if (this.firing || this.auto) {
      const gap = this.st.interval / (this.feverT > 0 ? 3 : 1)
      let g = 0; while (this.fireT <= 1e-9 && g++ < 4) { this.fire(); this.fireT = Math.max(this.fireT, -gap) + gap }
    }
    if (this.fireT < 0) this.fireT = 0
    if (this.tick % 30 === 1) this.refreshTargets()
    let anyG = false
    if (this.gravityOn) { this.gx.fill(0); this.gy.fill(0); this.gn.fill(0) }
    for (let i = 0; i < this.ballCount; i++) if (this.prof[i].gravity) {
      const t = this.tileAt(this.x[i], this.y[i]); this.gx[t] += this.x[i]; this.gy[t] += this.y[i]; this.gn[t]++; anyG = true
    }
    this.gravityOn = anyG
    for (let i = this.ballCount - 1; i >= 0; i--) {
      const p = this.prof[i]
      this.age[i] += STEP; this.life[i] -= STEP
      if (this.life[i] <= 0) {
        if (p.revive && rnd() < p.revive.c) { this.life[i] = 5 / PACE; if (p.evo.revive) this.power[i] *= 1.4; this.addFx(FX.REVIVE, this.x[i], this.y[i], 10) } else { this.kill(i); continue }
      }
      if (this.cool[i] > 0) this.cool[i] -= STEP
      if (p.spin) { const a = 4.5 * PACE * STEP / (0.6 + ((this.age[i] * PACE) % 2)), c = Math.cos(a), s = Math.sin(a), vx = this.vx[i]; this.vx[i] = vx * c - this.vy[i] * s; this.vy[i] = vx * s + this.vy[i] * c }
      if (((i + this.tick) & 3) === 0) {
        const t = this.tileAt(this.x[i], this.y[i])
        if (this.signalT > 0) {
          const n = this.tiles[t] ? t : this.near[t]
          if (n >= 0) { const c = this.cellIn(n); if (c >= 0) this.steer(i, c % this.w + 0.5, (c / this.w | 0) + 0.5, 0.45) }
        } else if (p.homing) {
          const n = this.vn[t] ? t : this.nearVein[t]
          if (n >= 0 && this.vn[n]) this.steer(i, this.vx_[n] / this.vn[n], this.vy_[n] / this.vn[n], p.homing.turn * 0.067 * PACE)
        }
        if (anyG) {
          let gx = 0, gy = 0, gn = 0
          const cx = t % TX, cy = t / TX | 0
          for (let y = Math.max(0, cy - 1); y <= Math.min(this.TY - 1, cy + 1); y++) for (let x = Math.max(0, cx - 1); x <= Math.min(TX - 1, cx + 1); x++) { const q = y * TX + x; gx += this.gx[q]; gy += this.gy[q]; gn += this.gn[q] }
          if (gn > 1) { this.steer(i, gx / gn, gy / gn, 0.06 * PACE); this.flags[i] |= 2 } else this.flags[i] &= ~2
        }
        if (p.evo.spin && ((i + this.tick) & 63) === 0) this.damage(this.x[i], this.y[i], 8 * p.area, this.power[i] * this.boost[i] * 0.3, p)
      }
      if (p.warp) { this.timer[i] += STEP; if (this.timer[i] > p.warp.t) { this.timer[i] = 0; this.warp(i) } }
      if (p.laser && !p.isChild || p.laser && ((i & 3) === 0)) {
        this.laserT[i] += STEP
        if (this.laserT[i] > p.laser.t) {
          this.laserT[i] = 0; const pw = this.power[i] * this.boost[i] * p.laser.p, vx = this.vx[i], vy = this.vy[i], L = p.laser.len * p.area
          this.line(this.x[i], this.y[i], vx, vy, L, pw, p, 1)
          if (p.evo.laser) { this.line(this.x[i], this.y[i], -vx, -vy, L, pw, p, 1); this.line(this.x[i], this.y[i], -vy, vx, L, pw, p, 1); this.line(this.x[i], this.y[i], vy, -vx, L, pw, p, 1) }
        }
      }
      if (p.orbit && ((i + this.tick) % 10) === 0) {
        const n = p.orbit.n, R = (9 + n) * p.area
        for (let q = 0; q < n; q++) {
          const a = this.age[i] * 7 + (q * 6.2832) / n, x = Math.floor(this.x[i] + Math.cos(a) * R), y = Math.floor(this.y[i] + Math.sin(a) * R)
          if (x < 0 || y < 0 || x >= this.w || y >= this.h || !this.mat[y * this.w + x]) continue
          if (p.evo.orbit && rnd() < 0.12) this.hit(i, x, y, p.orbit.p, false)
          else this.damage(x, y, 1.5 * p.area, this.power[i] * this.boost[i] * p.orbit.p, p)
        }
      }
      this.move(i)
    }
    this.stepSites()
    if (this.overflow > 0 && this.ballCount) { const a = this.overflow / this.ballCount; for (let i = 0; i < this.ballCount; i++) this.power[i] += a; this.overflow = 0 }
  }
  takeDirty() { const out = []; for (let i = 0; i < this.dirty.length; i++) if (this.dirty[i]) { out.push(i); this.dirty[i] = 0 } return out }
  takeFx() { const r = { fx: this.fx, lines: this.lines }; this.fx = []; this.lines = []; return r }
}
