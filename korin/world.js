// The night garden: height-field blocks with baked occlusion, moon shadows and lantern light.
window.WORLD = (() => {
  const LEN = 16, HALF = 14, MOON = [-0.52, 0.74, 0.42]
  const rand = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 | 0), ((s ^ (s >>> 13)) >>> 0) / 4294967296)
  function build(theme, seed) {
    const R = rand(seed * 7919 + 13), h = new Map(), top = new Map(), key = (x, z) => x + ',' + z
    const boxes = [], cards = [], lamps = []
    const river = (z) => Math.sin((z / LEN) * Math.PI * 2) * 1.3
    const get = (x, z) => h.get(key(x, z)) ?? (z < 0 || z >= LEN ? h.get(key(x, (z + LEN) % LEN)) ?? -3 : -3)
    for (let z = 0; z < LEN; z++) for (let x = -HALF; x < HALF; x++) {
      const m = x + 0.5 - river(z + 0.5), a = Math.abs(m), edge = z < 1 || z > LEN - 2
      let y = -3, t = 'grass' + (R() < 0.4 ? 1 : 0)
      if (theme === 'garden') {
        if (a > 3.6) { y = 0; if (a > 5 && a < 7.2 && m > 0) t = 'pave' + ((R() * 3) | 0); if (a > 8.4) y = 1; if (a > 10.6) y = 2 + (R() < 0.3 ? 1 : 0) }
        else if (a > 2.9 && R() < 0.35) { y = -0; t = 'pave2' }
      } else if (theme === 'ruin') {
        if (a > 2.6) { y = 0; t = 'pave' + ((R() * 3) | 0) }
        if (a > 6.4) { y = 1; if (a > 8) y = 3 + (R() < 0.35 ? 1 : 0) - (R() < 0.12 ? 2 : 0); t = R() < 0.3 ? 'grass0' : 'pave2' }
        if (!edge && a > 2.6 && a < 6 && R() < 0.07) y = -3
        if (!edge && a > 4 && a < 5.2 && z % 5 === 2) { y = 2 + ((R() * 3) | 0); t = 'pave1' }
      } else {
        if (a > 10.5) { y = 0; if (a > 12) y = 1 }
        if (!edge && a > 5.5 && R() < 0.035) { y = 0; t = 'pave2' }
      }
      h.set(key(x, z), y); top.set(key(x, z), t)
    }
    const at = (x, z) => Math.max(-0.3, get(Math.floor(x), Math.floor(z)))
    const card = (f, x, z, s = 1, y = at(x, z), flatOn = false) => cards.push({ f, x, y, z, s, flat: flatOn })
    const lamp = (x, y, z, p = 1) => lamps.push([x, y, z, p])
    const toro = (x, z) => { const y = at(x, z); card('toro', x, z, 0.82, y); lamp(x, y + 1.7, z + 0.5) }
    const box = (x, y, z, w, hh, d, t) => boxes.push([x, y, z, w, hh, d, t])
    function torii(z, w = 3.9, hh = 5, base = -1) {
      const c = river(z)
      for (const s of [-1, 1]) { box(c + s * w - 0.28, base, z, 0.56, hh - base, 0.56, 'wood'); box(c + s * w - 0.42, base, z - 0.14, 0.84, 0.9 - base * 0.4, 0.84, 'brick0') }
      box(c - w - 1.3, hh, z - 0.12, w * 2 + 2.6, 0.5, 0.8, 'roof'); box(c - w - 1, hh - 0.35, z, w * 2 + 2, 0.36, 0.56, 'wood'); box(c - w - 0.5, hh - 1.35, z + 0.08, w * 2 + 1, 0.4, 0.4, 'wood')
      box(c - 0.3, hh - 1, z + 0.02, 0.6, 0.7, 0.5, 'wood')
    }
    function bridge(z) {
      for (let i = -5; i < 5; i++) { const y = 0.55 + 0.75 * Math.cos(((i + 0.5) / 5) * 1.35); box(i, y - 0.2, z, 1, 0.24, 2.4, 'plank'); for (const s of [0, 2.2]) { box(i, y + 0.55, z + s, 1, 0.16, 0.2, 'wood'); if (i % 2) box(i + 0.4, y, z + s, 0.2, 0.75, 0.2, 'wood') } }
    }
    const treeAt = (x, z) => card(theme === 'ruin' ? (R() < 0.5 ? 'maple' : 'pine') : R() < 0.68 ? 'sakura' + ((R() * 2) | 0) : 'pine', x, z, 0.95 + R() * 0.4)
    if (theme === 'garden') {
      for (let z = 1; z < LEN; z += 2.6) { treeAt(-6.5 - R() * 5, z + R()); if (R() < 0.8) treeAt(8.6 + R() * 3.5, z + R()) }
      toro(river(3) + 4.6, 3); toro(river(11) + 4.6, 11); toro(river(7) - 4.6, 7.4)
      for (let i = 0; i < 5; i++) { const z = R() * LEN; card('reed', river(z) + (R() < 0.5 ? -3.6 : 3.4) , z, 0.8, -0.3) }
      for (let i = 0; i < 9; i++) { const z = R() * LEN; card('pad' + (R() < 0.4 ? 1 : 0), river(z) + (R() - 0.5) * 5, z, 0.55 + R() * 0.3, -0.26, true) }
      if (seed % 3 === 1) bridge(8); if (seed % 3 === 2) torii(9)
    } else if (theme === 'ruin') {
      for (let z = 0.5; z < LEN; z += 4) { treeAt(-9.5 - R() * 3, z + R() * 2); treeAt(9.5 + R() * 3, z + R() * 2) }
      toro(river(4) - 3.4, 4.4); toro(river(4) + 3.4, 4.4); toro(river(12) - 3.4, 12.4); toro(river(12) + 3.4, 12.4)
      for (let i = 0; i < 5; i++) { const z = R() * LEN; card('pad0', river(z) + (R() - 0.5) * 3.6, z, 0.5, -0.26, true) }
      if (seed % 2) { for (const s of [-1, 1]) box(river(8) + s * 3.6 - 0.6, 0, 8, 1.2, 4.2, 1.2, 'brick1'); box(river(8) - 4.6, 4.2, 7.8, 9.2, 0.8, 1.6, 'brick0') }
    } else {
      torii(5, 4.6, 5.4)
      for (let z = 1; z < LEN; z += 5) { treeAt(-12.4, z + R() * 3); treeAt(12.4, z + R() * 3) }
      for (let i = 0; i < 26; i++) card('pad' + (R() < 0.45 ? 1 : 0), (R() - 0.5) * 21, R() * LEN, 0.55 + R() * 0.6, -0.26, true)
      for (const [x, z] of [[-6.8, 5.5], [6.8, 5.5], [-6.8, 13.5], [6.8, 13.5]]) { box(x - 0.7, -1, z - 0.7, 1.4, 1.2, 1.4, 'brick1'); card('toro', x, z + 0.2, 0.82, 0.2); lamp(x, 1.9, z + 0.6) }
    }
    // ---- baking
    const crowns = cards.filter((c) => /sak|pine|map/.test(c.f)).map((c) => [c.x, c.y + 3.4 * c.s, c.z, 1.75 * c.s])
    function moonAt(x, y, z) {
      for (let k = 0.25; k < 9; k += 0.5) {
        const X = x + MOON[0] * k, Y = y + MOON[1] * k, Z = z + MOON[2] * k
        if (Y < 5 && get(Math.floor(X), Math.floor(Z)) > Y + 0.02) return 0
        for (const b of boxes) if (X > b[0] && X < b[0] + b[3] && Y > b[1] && Y < b[1] + b[4] && Z > b[2] && Z < b[2] + b[5]) return 0
        for (const c of crowns) if (Math.hypot(X - c[0], Y - c[1], (Z - c[2]) * 1.2) < c[3]) return 0.12
      }
      return 1
    }
    function warmAt(x, y, z, n) {
      let s = 0
      for (const l of lamps) { const d = [l[0] - x, l[1] - y, l[2] - z], q = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]; s += (l[3] * (0.35 + 0.65 * Math.max(0, (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) / Math.sqrt(q + 0.01)))) / (1 + q * 0.33) }
      return s
    }
    const vert = [], idx = []
    function face(pts, uv, nrm, ao, lit = 1) {
      const b = vert.length / 11, nd = Math.max(0, nrm[0] * MOON[0] + nrm[1] * MOON[1] + nrm[2] * MOON[2])
      pts.forEach((p, i) => {
        const q = [p[0] + nrm[0] * 0.03, p[1] + nrm[1] * 0.03, p[2] + nrm[2] * 0.03]
        vert.push(...p, ...uv[i], ...nrm, ao[i], lit * nd * (nd > 0 ? moonAt(...q) : 0), warmAt(...q, nrm))
      })
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3)
    }
    const T = (name) => ART.f['t_' + name]
    const occ = (x, z, y) => { let o = 1; for (const [i, j] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) if (get(Math.floor(x + i), Math.floor(z + j)) > y + 0.01) o -= 0.24; return o }
    for (let z = 0; z < LEN; z++) for (let x = -HALF; x < HALF; x++) {
      const y = get(x, z)
      if (y < -1) continue
      const t = T(top.get(key(x, z)))
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const a = x + i / 2, b = z + j / 2, p = [[a, y, b], [a + 0.5, y, b], [a + 0.5, y, b + 0.5], [a, y, b + 0.5]]
        face(p, p.map((q) => [t[0] + 0.02 + (q[0] - x) * 15.96, t[1] + 0.02 + (q[2] - z) * 15.96]), [0, 1, 0], p.map((q) => (q[0] % 1 || q[2] % 1 ? 1 : occ(q[0], q[2], y))))
      }
      const side = top.get(key(x, z)).startsWith('grass') && y < 2 ? 'dirt' : 'brick' + (R() < 0.45 ? 1 : 0)
      for (const [dx, dz, nrm, q] of [[1, 0, [1, 0, 0], [[1, 1], [1, 0]]], [-1, 0, [-1, 0, 0], [[0, 0], [0, 1]]], [0, 1, [0, 0, 1], [[0, 1], [1, 1]]]]) {
        const o = Math.max(-1, get(x + dx, z + dz))
        for (let k = o; k < y; k++) {
          const s = T(k === y - 1 ? side : 'brick0'), [m, w] = q, lo = k === o ? 0.45 : 0.8
          face([[x + m[0], k + 1, z + m[1]], [x + w[0], k + 1, z + w[1]], [x + w[0], k, z + w[1]], [x + m[0], k, z + m[1]]], [[s[0] + 0.02, s[1] + 0.02], [s[0] + 15.98, s[1] + 0.02], [s[0] + 15.98, s[1] + 15.98], [s[0] + 0.02, s[1] + 15.98]], nrm, [1, 1, lo, lo])
        }
      }
    }
    for (const [x, y, z, w, hh, d, t] of boxes) {
      const s = T(t), cut = (a, b) => Math.max(1, Math.ceil(b)), quadGrid = (o, u, v, lu, lv, nrm) => {
        for (let i = 0; i < cut(0, lu); i++) for (let j = 0; j < cut(0, lv); j++) {
          const a = i, b = Math.min(lu, i + 1), c = j, e = Math.min(lv, j + 1), pt = (m, k) => [0, 1, 2].map((r) => o[r] + u[r] * m + v[r] * k)
          face([pt(a, c), pt(b, c), pt(b, e), pt(a, e)], [[s[0] + 0.02, s[1] + 0.02], [s[0] + 0.02 + (b - a) * 15.9, s[1] + 0.02], [s[0] + 0.02 + (b - a) * 15.9, s[1] + 0.02 + (e - c) * 15.9], [s[0] + 0.02, s[1] + 0.02 + (e - c) * 15.9]], nrm, [1, 1, 0.8, 0.8])
        }
      }
      quadGrid([x, y + hh, z], [1, 0, 0], [0, 0, 1], w, d, [0, 1, 0]); quadGrid([x, y + hh, z + d], [1, 0, 0], [0, -1, 0], w, hh, [0, 0, 1])
      quadGrid([x + w, y + hh, z + d], [0, 0, -1], [0, -1, 0], d, hh, [1, 0, 0]); quadGrid([x, y + hh, z], [0, 0, 1], [0, -1, 0], d, hh, [-1, 0, 0])
    }
    for (const c of cards) {
      const f = ART.f[c.f], w = (f[2] / 16) * c.s, hh = (f[3] / 16) * c.s, uv = [[f[0], f[1]], [f[0] + f[2], f[1]], [f[0] + f[2], f[1] + f[3]], [f[0], f[1] + f[3]]]
      if (c.flat) { face([[c.x - w / 2, c.y, c.z - hh * 0.65], [c.x + w / 2, c.y, c.z - hh * 0.65], [c.x + w / 2, c.y, c.z + hh * 0.65], [c.x - w / 2, c.y, c.z + hh * 0.65]], uv, [0, 1, 0], [1, 1, 1, 1]); continue }
      const lean = 0.45, y = c.y - 0.12
      face([[c.x - w / 2, y + hh, c.z - hh * lean], [c.x + w / 2, y + hh, c.z - hh * lean], [c.x + w / 2, y, c.z + 0.1], [c.x - w / 2, y, c.z + 0.1]], uv, [0, 0.62, 0.78], [1.1, 1.1, 0.75, 0.75], c.f === 'toro' ? 0.45 : 0.9)
    }
    return { mesh: GFX.mesh(vert, idx), lamps, theme }
  }
  const sets = {}, line = new Map()
  let scroll = 0
  function init() { for (const [t, n] of [['garden', 4], ['ruin', 3], ['lake', 3]]) sets[t] = Array.from({ length: n }, (_, i) => build(t, i + 1 + t.length * 3)) }
  function chunks(theme) {
    const out = [], first = Math.floor((scroll - 14) / LEN)
    for (let i = first; i < first + 7; i++) {
      if (!line.has(i)) { const s = sets[theme]; line.set(i, s[((i % s.length) + s.length) % s.length]) }
      const c = line.get(i)
      out.push({ mesh: c.mesh, z: scroll - (i + 1) * LEN, lamps: c.lamps })
    }
    for (const k of line.keys()) if (k < first - 1) line.delete(k)
    return out
  }
  return { init, chunks, reset() { line.clear(); scroll = 0 }, move(d) { scroll += d }, get scroll() { return scroll } }
})()
