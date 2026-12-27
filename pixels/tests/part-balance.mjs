// パーツの強さ比較: 素の弾を1としたときの「与えた破壊量」と「お金」。node tests/part-balance.mjs
import { simOf, prof } from './helpers.js'
import { PART_IDS, PARTS } from '../parts.js'
import { HARDNESS } from '../config.js'
function go(parts, lv, radius, fires = 24) {
  let d = 0, m = 0, ms = 0
  for (const seed of [1, 2, 3]) {
    const s = simOf(900, 700, (x, y) => (Math.hypot(x - 450, y - 350) < radius ? 0 : ((x >> 4) * 7 + (y >> 4) * 13) % 97 === 0 ? 11 : 3), { seed, maxBalls: 3000 })
    s.setLevels({ power: 12, count: 0, rate: 0, life: 0 }); s.setProfiles([prof(parts, lv)]); s.omni = true
    const t = performance.now()
    for (let k = 0; k < 3000; k++) { if (k % 100 === 0 && k / 100 < fires) s.fire(); s.step() }
    ms += performance.now() - t; m += s.money
    for (let i = 0; i < s.mat.length; i++) { const x = i % 900, y = (i / 900) | 0; if (Math.hypot(x - 450, y - 350) >= radius) d += (255 - s.hp[i]) }
  }
  return { d, m, ms: ms / 9000 }
}
const table = (radius) => { const b = go([], 1, radius); return PART_IDS.map((id) => {
  const f = (p, l) => { const r = go(p, l, radius); return [r.d / b.d, r.m / Math.max(1, b.m), r.ms] }
  const a = f([id], 1), c = f([id], 5), e = f([id, id, id, id], 5)
  return { id, L1: a[0], L5: c[0], 'L5x4': e[0], 金L1: a[1], 金L5: c[1], 金L5x4: e[1], ms: e[2] } }) }
for (const r of [80, 300]) { console.log('空洞半径', r); for (const t of table(r)) console.log(PARTS[t.id].name.padEnd(7, '　'), Object.entries(t).slice(1).map(([k, v]) => `${k} ${v.toFixed(k === 'ms' ? 2 : 1)}`.padEnd(13)).join('')) }
