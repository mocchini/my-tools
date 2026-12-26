import { Sim } from '../sim.js'
import { compile } from '../parts.js'
export function simOf(w, h, fn, opt = {}) {
  const mat = new Uint8Array(w * h), hp = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { mat[y * w + x] = fn(x, y); hp[y * w + x] = mat[y * w + x] ? 255 : 0 }
  return new Sim({ map: { mat, hp, remaining: 0 }, w, h, maxBalls: 500, ...opt })
}
export const prof = (parts, lv = 1) => compile(parts, Object.fromEntries(parts.map((p) => [p, lv])))
export const run = (s, n) => { for (let i = 0; i < n; i++) s.step() }
