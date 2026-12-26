import { W, H, CAVITY, LAYER, VEIN, GOLD, CHEST, CHESTS } from './config.js'
import { createRng } from './rng.js'

export const MAP_TYPES = [
  { name: 'はじまりの地層', colors: ['#4fc3b0', '#4386d6', '#7a5bd0', '#cc4f93', '#f08a48'] },
  { name: 'しましま渓谷', colors: ['#f0d27a', '#e39a55', '#c9604f', '#8a3f5e', '#4f3566'] },
  { name: '殻の群島', colors: ['#2f7d95', '#3fa796', '#9bd17a', '#f2e58c', '#e8703f'] },
  { name: '巨人の迷路', colors: ['#6f7f9e', '#6aa386', '#a9c275', '#d99a5b', '#e6e3dc'] },
  { name: 'まだら宇宙', colors: ['#34408f', '#6b48b8', '#b54fc0', '#f06fa0', '#ffc46b'] },
  { name: 'ドット絵の国', colors: ['#5b6fd8', '#58b8e8', '#ffd84d', '#ff7a7a', '#fff3e2'] },
]
export const mapType = (n) => (n - 1) % MAP_TYPES.length

const SPRITES = [ // 数字は層。猫・ハート・宇宙船・魚
  ['4........4', '44......44', '4444444444', '4544444454', '4514444154', '4444334444', '5444444445', '.44444444.', '.44.44.44.'],
  ['.44...44.', '455444444', '454444444', '444444444', '.4444444.', '..44444..', '...444...', '....4....'],
  ['....55....', '...5555...', '..551155..', '..551155..', '..555555..', '.45555554.', '4455555544', '4..5555..4', '...3333...', '....33....'],
  ['...3333....', '.33333333.4', '33513333344', '33333333344', '.33333333.4', '...3333....'],
]

function noise(rng) { // なめらかな2次元ノイズ 0〜1
  const g = Float32Array.from({ length: 4096 }, rng)
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y)
    let u = x - i, v = y - j
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
    const a = (j & 63) << 6, b = ((j + 1) & 63) << 6, c = i & 63, d = (i + 1) & 63
    return (g[a | c] * (1 - u) + g[a | d] * u) * (1 - v) + (g[b | c] * (1 - u) + g[b | d] * u) * v
  }
}

function layerFn(type, rng, w, h) {
  const n = noise(rng), p = rng() * 6.28, q = rng() * 6.28, cx = w / 2, cy = h / 2
  if (type === 0) return (x, y) => {
    const d = Math.hypot(x - cx, y - cy) + 60 * Math.sin(x * 0.011 + p + Math.sin(y * 0.007) * 2) + 50 * Math.sin(y * 0.013 + q)
    return 1 + Math.floor(d / LAYER)
  }
  if (type === 1) return (x, y) => {
    const band = Math.floor((y - cy + 70 * Math.sin(x * 0.004 + p) + 50 * n(x / 90, y / 90) + 5000) / 95)
    const far = Math.abs(band * 95 + 47 - 5000) / cy // 帯ごとに決め、境目を波に沿わせる
    return 1 + ((band * 7) % 3) + (far > 0.35) + (far > 0.7)
  }
  if (type === 2) {
    const isl = Array.from({ length: 34 }, () => ({ x: rng() * w, y: rng() * h, r: 90 + rng() * 190 }))
    return (x, y) => {
      for (const s of isl) {
        const dx = x - s.x, dy = y - s.y
        if (Math.abs(dx) > s.r + 40 || Math.abs(dy) > s.r + 40) continue
        const d = Math.hypot(dx, dy) + 50 * n(x / 40, y / 40) - 25
        if (d < s.r) return d > s.r - 34 ? 5 : d > s.r * 0.5 ? 3 : 4
      }
      return n(x / 200, y / 200) > 0.5 ? 2 : 1
    }
  }
  if (type === 3) {
    const S = 200, gap = new Uint8Array(4096).map(() => (rng() < 0.42 ? 1 : 0))
    return (x, y) => {
      const X = x + 10 * Math.sin(y * 0.02), Y = y + 10 * Math.sin(x * 0.02)
      const i = Math.floor(X / S), j = Math.floor(Y / S), u = X - i * S, v = Y - j * S
      const wall = (u < 38 && !gap[((j * 31 + i) & 2047)]) || (v < 38 && !gap[2048 + ((j * 31 + i) & 2047)])
      if (wall) return Math.hypot(x - cx, y - cy) < 500 ? 4 : 5
      return 1 + Math.floor(n(i * 0.7 + 3, j * 0.7) * 2.99)
    }
  }
  if (type === 4) return (x, y) => {
    const v = 0.65 * n(x / 130, y / 130) + 0.35 * n(x / 37 + 9, y / 37)
    return 1 + Math.floor(Math.max(0, Math.min(0.999, (v - 0.22) / 0.56)) * 5)
  }
  const S = 40, art = new Uint8Array(Math.ceil(w / S) * Math.ceil(h / S)), aw = Math.ceil(w / S), ah = Math.ceil(h / S)
  for (let gy = 0; gy * 15 < ah; gy++) for (let gx = 0; gx * 16 < aw; gx++) {
    const s = SPRITES[Math.floor(rng() * SPRITES.length)], ox = gx * 16 + 2 + Math.floor(rng() * 3), oy = gy * 15 + 2 + Math.floor(rng() * 3)
    s.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.' && ox + i < aw && oy + j < ah) art[(oy + j) * aw + ox + i] = +c }))
  }
  return (x, y) => art[Math.floor(y / S) * aw + Math.floor(x / S)] || (((x / S) ^ (y / S)) & 1 ? 1 : 2)
}

export function generateMap(seed, w = W, h = H, type = 0) {
  const rng = createRng(seed), mat = new Uint8Array(w * h), hp = new Uint8Array(w * h).fill(255)
  const f = layerFn(type, rng, w, h), cav = Math.min(CAVITY, w / 5, h / 5)
  let remaining = w * h
  for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o++) {
    const v = f(x, y)
    mat[o] = v < 1 ? 1 : v > 5 ? 5 : v
  }
  const cx = w / 2, cy = h / 2
  let veins = 0
  while (veins < w * h * 0.01) { // 鉱脈
    const x = rng() * w, y = rng() * h, r = 4 + rng() * 6
    for (let j = Math.max(0, Math.ceil(y - r)); j <= Math.min(h - 1, y + r); j++)
      for (let i = Math.max(0, Math.ceil(x - r)); i <= Math.min(w - 1, x + r); i++) {
        const o = j * w + i
        if (mat[o] <= 5 && Math.hypot(i - x, j - y) <= r) { mat[o] |= VEIN; veins++ }
      }
  }
  for (let j = Math.floor(cy - cav); j <= cy + cav; j++) for (let i = Math.floor(cx - cav); i <= cx + cav; i++)
    if (Math.hypot(i - cx, j - cy) < cav) { const o = j * w + i; if (mat[o]) { mat[o] = 0; hp[o] = 0; remaining-- } }
  const place = (minD, v) => {
    for (;;) {
      const x = Math.floor(rng() * w), y = Math.floor(rng() * h), o = y * w + x
      if (mat[o] && mat[o] < GOLD && Math.hypot(x - cx, y - cy) >= minD) { mat[o] = v; return o }
    }
  }
  const goldIndex = place(Math.min(1000, Math.min(w, h) / 4), GOLD)
  for (let i = 0; i < CHESTS; i++) place(Math.min(150, Math.min(w, h) / 5), CHEST)
  return { mat, hp, remaining, goldIndex }
}
