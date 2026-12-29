// The castle town at night. A 64x64 torus of streets, houses, a canal, a shrine and markets,
// with occlusion, moon shadow and lantern light baked in. Also answers "can I walk here?".
window.TOWN = (() => {
  const N = 64, C = 16, MOON = [-0.52, 0.74, 0.42], CP = Math.cos(0.87)
  const m = (v) => ((v % N) + N) % N, at = (x, z) => m(Math.floor(z)) * N + m(Math.floor(x))
  const solid = new Uint8Array(N * N), low = new Uint8Array(N * N), hgt = new Float32Array(N * N * 4), crown = new Float32Array(N * N * 4), tile = Array(N * N).fill('earth0')
  const warmG = new Float32Array(N * N), moonG = new Float32Array(N * N), dist = new Uint16Array(N * N), queue = new Uint16Array(N * N)
  let s = 20261229
  const R = () => ((s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) | 0), ((s ^ (s >>> 13)) >>> 0) / 4294967296), pick = (a) => a[(R() * a.length) | 0]
  const boxes = [], roofs = [], cards = [], lamps = [], water = [], chunks = []
  const hi = (x, z) => hgt[m2(z) * N * 2 + m2(x)], m2 = (v) => { const k = Math.floor(v * 2), M = N * 2; return ((k % M) + M) % M }
  const raise = (a, x, z, w, d, h) => { for (let j = 0; j < d * 2; j++) for (let i = 0; i < w * 2; i++) { const k = m2(z + j / 2 + 0.01) * N * 2 + m2(x + i / 2 + 0.01); a[k] = Math.max(a[k], h) } }
  const block = (x, z, w = 1, d = 1) => { for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) solid[at(x + i, z + j)] = 1 }
  const floor = (x, z, w, d, f) => { for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) tile[at(x + i, z + j)] = f(i, j) }
  const card = (f, x, z, k = 1, y = 0) => cards.push({ f, x, z, k, y })
  const lamp = (x, y, z, p = 1) => lamps.push([x, y, z, p])
  const box = (x, y, z, w, h, d, t, side) => boxes.push([x, y, z, w, h, d, t, side || t])
  const tree = (f, x, z, k = 1) => { card(f, x + 0.5, z + 0.5, k); block(x, z); raise(crown, x - 1, z - 1, 3, 3, 4) }
  const toro = (x, z) => { card('toro', x + 0.5, z + 0.6, 0.95); block(x, z); lamp(x + 0.5, 1.5, z + 0.9, 1.1); raise(hgt, x + 0.25, z + 0.25, 0.5, 0.5, 1.6) }
  const barrel = (x, z) => { card('barrel', x + 0.5, z + 0.7, 0.8); block(x, z); raise(hgt, x, z, 1, 1, 1) }
  function house(x, z, w, d) {
    const h = 2.1 + (R() < 0.25 ? 0.5 : 0), shop = R() < 0.5, front = []
    block(x, z, w, d); raise(hgt, x, z, w, d, h + 0.9)
    for (let i = 0; i < w; i++) front.push(shop ? (i === 0 || i === w - 1 ? 'board' : 'shoji') : R() < 0.5 ? 'shoji' : R() < 0.5 ? 'wall' : 'board')
    box(x, 0, z, w, h, d, 'wall', front)
    if (shop) { box(x + 1, h - 0.95, z + d + 0.02, w - 2, 0.7, 0.06, 'noren'); }
    roofs.push([x - 0.45, h, z - 0.45, w + 0.9, d + 0.9, 1.15 + d * 0.12])
    for (const i of shop ? [0.45, w - 0.45] : [pick([0.5, w - 0.5])]) { card('hang' + ((R() * 2) | 0), x + i, z + d + 0.62, 0.72, h - 1.25); lamp(x + i, h - 0.55, z + d + 0.9, 0.95) }
    if (R() < 0.45) card(pick(['banR', 'banB']), x + (R() < 0.5 ? -0.25 : w - 0.1), z + d + 0.4, 0.85)
  }
  function stall(x, z) {
    block(x, z, 3, 1); raise(hgt, x, z, 3, 1, 1.9)
    box(x, 0, z + 0.1, 3, 0.85, 0.8, 'goods', ['board', 'board', 'board']); for (const i of [0.02, 2.84]) box(x + i, 0, z + 0.05, 0.14, 1.9, 0.14, 'wood')
    roofs.push([x - 0.2, 1.8, z - 0.35, 3.4, 1.7, 0.45, 'awn']); card('hang0', x + 1.5, z + 1.0, 0.6, 0.95); lamp(x + 1.5, 1.5, z + 1.3, 1.1)
  }
  const kinds = {
    houses(x, z) { // four plots, one left open
      const open = (R() * 4) | 0
      ;[[0, 0], [5, 0], [0, 5], [5, 5]].forEach(([i, j], k) => { if (k !== open) return house(x + i, z + j, 4, 4); if (R() < 0.6) tree(pick(['sakura0', 'sakura1', 'pine']), x + i + 1 + ((R() * 2) | 0), z + j + 1); else { barrel(x + i, z + j); barrel(x + i + 1, z + j) } })
    },
    long(x, z) { house(x, z, 9, 4); barrel(x + 1, z + 7); toro(x + 7, z + 7); tree('willow', x + 4, z + 6, 0.9) },
    plaza(x, z) { floor(x, z, 9, 9, (i, j) => 'pave' + ((i * 7 + j * 5) % 3)); tree('sakura0', x + 4, z + 4, 1.45); for (const [i, j] of [[1, 1], [7, 1], [1, 7], [7, 7]]) toro(x + i, z + j) },
    market(x, z) { floor(x, z, 9, 9, (i, j) => 'pave' + ((i * 3 + j) % 3)); stall(x, z + 1); stall(x + 5, z + 1); stall(x + 1, z + 6); stall(x + 6, z + 6) },
    garden(x, z) { floor(x, z, 9, 9, (i, j) => 'grass' + ((i * 5 + j * 3) % 4 === 0 ? 1 : 0)); for (const [i, j, f] of [[1, 1, 'sakura0'], [6, 0, 'pine'], [7, 6, 'sakura1'], [1, 6, 'pine']]) tree(f, x + i, z + j); toro(x + 4, z + 4) },
    shrine(x, z) {
      floor(x, z, 9, 9, (i) => (i > 2 && i < 6 ? 'pave' + (i % 3) : 'grass0')); house(x + 2, z, 5, 3)
      for (const i of [1.6, 7]) { box(x + i, 0, z + 7.6, 0.42, 3.4, 0.42, 'wood'); block(Math.floor(x + i), z + 7) }
      box(x + 0.7, 3.4, z + 7.5, 7.6, 0.4, 0.66, 'roof'); box(x + 1, 3.1, z + 7.6, 7, 0.32, 0.44, 'wood'); box(x + 1.4, 2.3, z + 7.66, 6.2, 0.3, 0.3, 'wood')
      toro(x + 2, z + 5); toro(x + 6, z + 5); tree('pine', x, z + 3); tree('sakura1', x + 8, z + 3)
    },
  }
  const MAP = [['houses', 'market', 'houses', 'shrine'], ['plaza', 'houses', 'long', 'houses'], ['canal', 'canal', 'canal', 'canal'], ['houses', 'garden', 'houses', 'market']]
  function build() {
    for (let i = 0; i < N * N; i++) tile[i] = 'earth' + ((R() * 3) | 0)
    MAP.forEach((row, cz) => row.forEach((k, cx) => {
      const x = cx * C, z = cz * C
      floor(x + 3, z, 1, C, (i, j) => 'pave' + (j % 3)); floor(x, z + 3, C, 1, (i) => 'pave' + (i % 3))
      if (k !== 'canal') return kinds[k](x + 7, z + 7)
      for (let j = 9; j < 13; j++) for (let i = 0; i < C; i++) { const on = i > 0 && i < 6; low[at(x + i, z + j)] = 1; if (!on) solid[at(x + i, z + j)] = 1 }
      water.push([x, z + 9, C, 4]); for (let i = 1; i < 6; i++) box(x + i, -0.12, z + 8.6, 1, 0.14, 4.8, 'plank')
      for (const i of [0.86, 5.94]) { box(x + i, 0.62, z + 8.6, 0.16, 0.14, 4.8, 'wood'); for (let j = 0; j < 4; j++) box(x + i, -0.5, z + 8.6 + j * 1.55, 0.16, 1.3, 0.16, 'wood') }
      for (const [i, f] of [[8, 'willow'], [13, 'sakura1']]) tree(f, x + i, z + 7, 0.95); toro(x + 11, z + 7); toro(x + 7, z + 14); if (cx % 2) stall(x + 10, z + 14); else tree('willow', x + 12, z + 14, 0.95)
      for (let i = 0; i < 4; i++) card('pad' + (i % 2), x + 7.5 + R() * 7, z + 10 + R() * 2.4, 0.5, -99)
    }))
    bake()
  }
  function lampSum(x, y, z, n) {
    let q = 0
    for (const l of lamps) {
      let a = l[0] - x, c = l[2] - z; a -= Math.round(a / N) * N; c -= Math.round(c / N) * N; if (a * a + c * c > 60) continue
      const b = l[1] - y, d = a * a + b * b + c * c; q += (l[3] * (n ? 0.3 + 0.7 * Math.max(0, (n[0] * a + n[1] * b + n[2] * c) / Math.sqrt(d + 0.01)) : 0.7)) / (1 + d * 0.42) * Math.max(0, 1 - d / 62)
    }
    return q
  }
  function moonAt(x, y, z) {
    let k = 1
    for (let t = 0.3; t < 6.5; t += 0.4) { const X = x + MOON[0] * t, Y = y + MOON[1] * t, Z = z + MOON[2] * t; if (hi(X, Z) > Y) return 0; if (Y > 1.8 && crown[m2(Z) * N * 2 + m2(X)] > Y) k = Math.min(k, 0.25) }
    return k
  }
  function bake() {
    for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { warmG[z * N + x] = Math.min(0.9, lampSum(x + 0.5, 0.8, z + 0.5)); moonG[z * N + x] = moonAt(x + 0.5, 0.8, z + 0.5) }
    const T = (n) => ART.f['t_' + n]
    for (let cz = 0; cz < 4; cz++) for (let cx = 0; cx < 4; cx++) {
      const vert = [], idx = [], X0 = cx * C, Z0 = cz * C, mine = (x, z) => x >= X0 - 0.6 && x < X0 + C - 0.6 && z >= Z0 - 0.6 && z < Z0 + C - 0.6
      const face = (pts, uv, n, ao, lit = 1) => {
        const b = vert.length / 11, nd = Math.max(0, n[0] * MOON[0] + n[1] * MOON[1] + n[2] * MOON[2])
        pts.forEach((p, i) => { const q = [p[0] + n[0] * 0.05, p[1] + n[1] * 0.05, p[2] + n[2] * 0.05]; vert.push(...p, ...uv[i], ...n, ao[i], nd ? lit * nd * moonAt(...q) : 0, lampSum(...q, n)) })
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3)
      }
      const grid = (o, u, v, lu, lv, n, name, ao = [1, 1, 1, 1], lit = 1) => { // tiles of one unit
        for (let i = 0; i < Math.ceil(lu - 0.001); i++) for (let j = 0; j < Math.ceil(lv - 0.001); j++) {
          const t = T(Array.isArray(name) ? name[i % name.length] : name), b = Math.min(lu, i + 1), e = Math.min(lv, j + 1), pt = (a, c) => [0, 1, 2].map((r) => o[r] + u[r] * a + v[r] * c), y0 = j / lv, y1 = e / lv, mix = (k) => ao[0] + (ao[2] - ao[0]) * k
          face([pt(i, j), pt(b, j), pt(b, e), pt(i, e)], [[t[0] + 0.03, t[1] + 0.03], [t[0] + (b - i) * 15.97, t[1] + 0.03], [t[0] + (b - i) * 15.97, t[1] + (e - j) * 15.97], [t[0] + 0.03, t[1] + (e - j) * 15.97]], n, [mix(y0), mix(y0), mix(y1), mix(y1)], lit)
        }
      }
      const occ = (x, z) => { let o = 1; for (const [i, j] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) if (hi(x + i, z + j) > 0.5) o -= 0.2; return o }
      for (let z = Z0; z < Z0 + C; z++) for (let x = X0; x < X0 + C; x++) {
        if (low[at(x, z)]) continue
        const t = T(tile[at(x, z)]), turn = tile[at(x, z)].startsWith('earth') && (x * 7 + z * 13) % 2
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const a = x + i / 2, b = z + j / 2, p = [[a, 0, b], [a + 0.5, 0, b], [a + 0.5, 0, b + 0.5], [a, 0, b + 0.5]]; face(p, p.map((q) => { let u = q[0] - x; if (turn) u = 1 - u; return [t[0] + 0.03 + u * 15.94, t[1] + 0.03 + (q[2] - z) * 15.94] }), [0, 1, 0], p.map((q) => occ(q[0], q[2]))) }
        if (low[at(x, z + 1)]) { box(x, -0.7, z + 0.86, 1, 0.78, 0.16, 'brick1'); }
        if (low[at(x, z - 1)]) grid([x, 0.08, z], [1, 0, 0], [0, 0, 1], 1, 0.2, [0, 1, 0], 'brick0')
      }
      for (const [x, y, z, w, h, d, t, side] of boxes) if (mine(x, z)) {
        grid([x, y + h, z], [1, 0, 0], [0, 0, 1], w, d, [0, 1, 0], t); const ao = [1, 1, y < 0.3 ? 0.5 : 0.9]
        grid([x, y + h, z + d], [1, 0, 0], [0, -1, 0], w, h, [0, 0, 1], side, ao); grid([x + w, y + h, z + d], [0, 0, -1], [0, -1, 0], d, h, [1, 0, 0], t, ao); grid([x, y + h, z], [0, 0, 1], [0, -1, 0], d, h, [-1, 0, 0], t, ao)
      }
      for (const [x, y, z, w, d, r, name = 'roof'] of roofs) if (mine(x + 0.45, z + 0.45)) {
        const l = Math.hypot(d / 2, r), a = r / l, b = d / 2 / l
        grid([x, y + r, z + d / 2], [1, 0, 0], [0, -a, b], w, l, [0, b, a], name); grid([x, y + r, z + d / 2], [1, 0, 0], [0, -a, -b], w, l, [0, b, -a], name)
        if (name === 'roof') { boxFace([x - 0.08, y + r - 0.06, z + d / 2 - 0.16, w + 0.16, 0.24, 0.32]); grid([x, y + 0.02, z + d], [1, 0, 0], [0, -1, 0], w, 0.16, [0, 0, 1], 'ridge') }
        const t = T('wall'); for (const [gx, nx] of [[x + 0.45, -1], [x + w - 0.45, 1]]) face([[gx, y + r, z + d / 2], [gx, y + r, z + d / 2], [gx, y, z + d - 0.45], [gx, y, z + 0.45]], [[t[0] + 8, t[1] + 3], [t[0] + 8, t[1] + 3], [t[0] + 13, t[1] + 12], [t[0] + 3, t[1] + 12]], [nx, 0, 0], [0.8, 0.8, 0.8, 0.8])
      }
      function boxFace([x, y, z, w, h, d]) { grid([x, y + h, z], [1, 0, 0], [0, 0, 1], w, d, [0, 1, 0], 'ridge'); grid([x, y + h, z + d], [1, 0, 0], [0, -1, 0], w, h, [0, 0, 1], 'ridge') }
      for (const c of cards) if (mine(c.x, c.z)) {
        const f = ART.f[c.f], w = (f[2] / 24) * c.k, h = ((f[3] / 24) * c.k) / CP, uv = [[f[0], f[1]], [f[0] + f[2], f[1]], [f[0] + f[2], f[1] + f[3]], [f[0], f[1] + f[3]]]
        if (c.y < -9) { const e = w * 0.42; face([[c.x - w / 2, -0.33, c.z - e], [c.x + w / 2, -0.33, c.z - e], [c.x + w / 2, -0.33, c.z + e], [c.x - w / 2, -0.33, c.z + e]], uv, [0, 1, 0], [1, 1, 1, 1]); continue }
        const y = c.y - ((GFX.foot[c.f] / 24) * c.k) / CP, tr = /sak|pine|wil/.test(c.f)
        face([[c.x - w / 2, y + h, c.z], [c.x + w / 2, y + h, c.z], [c.x + w / 2, y, c.z], [c.x - w / 2, y, c.z]], uv, [0, 0.62, 0.78], [1.1, 1.1, 0.7, 0.7], tr ? 0.9 : 0.4)
      }
      const wet = water.filter((w) => w[0] === X0 && w[1] >= Z0 && w[1] < Z0 + C)
      chunks.push({ cx, cz, mesh: GFX.mesh(vert, idx), water: wet.length ? GFX.flat(wet) : null })
    }
  }
  function near(x, z) { // chunk copies in view of the camera
    const out = []
    for (const c of chunks) { const px = c.cx * C + 8, pz = c.cz * C + 8, ox = Math.round((x - px) / N) * N, oz = Math.round((z - 10 - pz) / N) * N; for (const i of [ox - N, ox, ox + N]) for (const j of [oz - N, oz, oz + N]) { const dx = Math.abs(px + i - x), dz = pz + j - z; if (dx < 8 + 7 + Math.max(0, -dz) * 0.3 && dz < 8 + 11 && dz > -8 - 32) out.push({ mesh: c.mesh, water: c.water, x: i, z: j }) } }
    return out
  }
  const free = (x, z, r) => !(solid[at(x - r, z - r)] || solid[at(x + r, z - r)] || solid[at(x - r, z + r)] || solid[at(x + r, z + r)])
  function move(o, dx, dz, r) { // slides along walls
    const inside = !free(o.x, o.z, r)
    if (inside || free(o.x + dx, o.z, r)) o.x += dx
    if (inside || free(o.x, o.z + dz, r)) o.z += dz
  }
  function flow(x, z) { // walking distance to the lantern bearer from every cell
    dist.fill(65535); let a = 0, b = 0, c = at(x, z); dist[c] = 0; queue[b++] = c
    while (a < b) { c = queue[a++]; const i = c % N, j = (c / N) | 0, d = dist[c] + 1; if (d > 40) break; for (const n of [j * N + ((i + 1) & 63), j * N + ((i + 63) & 63), ((j + 1) & 63) * N + i, ((j + 63) & 63) * N + i]) if (!solid[n] && dist[n] > d) { dist[n] = d; queue[b++] = n } }
  }
  function lead(x, z) { // direction of the shortest way
    let best = dist[at(x, z)], o = null; if (best === 65535) best = 65534
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { if (!i && !j) continue; const d = dist[at(x + i, z + j)]; if (d >= best || (i && j && (solid[at(x + i, z)] || solid[at(x, z + j)]))) continue; best = d; o = [Math.floor(x) + i + 0.5 - x, Math.floor(z) + j + 0.5 - z] }
    return o
  }
  const light = (x, z) => { // packed for the sprite shader: moon in the whole part, warmth in the fraction
    let w = 0, q = 0; const X = x - 0.5, Z = z - 0.5, fx = X - Math.floor(X), fz = Z - Math.floor(Z)
    for (const [i, j, k] of [[0, 0, (1 - fx) * (1 - fz)], [1, 0, fx * (1 - fz)], [0, 1, (1 - fx) * fz], [1, 1, fx * fz]]) { const c = at(X + i, Z + j); w += warmG[c] * k; q += moonG[c] * k }
    return Math.round(q * 8) + Math.min(0.99, w / 4)
  }
  return { N, build, near, free, move, flow, lead, light, solid: (x, z) => solid[at(x, z)], far: (x, z) => dist[at(x, z)], lamps }
})()
