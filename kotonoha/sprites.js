import { glyph, RAMP } from './glyph.js'
// 敵。漢字の体に、目・口・手足を付ける
export function drawEnemy(g, d, x, y, n, t, st = {}) {
  const [eye, mouth, limb, mot, col] = d.look, R = RAMP[col], ph = t * [2.2, 1.6, 7, 1.5, 1.9, 4][mot] + d.k.codePointAt(0), sleep = st.sleep
  let ox = 0, oy = 0; if (!st.still) { if (mot === 0) oy = Math.round(Math.sin(ph) * 1.5); if (mot === 2) ox = Math.round(Math.sin(ph) * 0.9); if (mot === 4) oy = Math.round(Math.sin(ph) * 3) - 4; if (mot === 5) oy = -Math.round(Math.abs(Math.sin(ph)) * 5) }
  if (st.hit) ox += Math.round(Math.sin(t * 60) * 3)
  const img = glyph(d.k, n, col), W = n + 2, L = Math.round(x - W / 2 + ox), T = Math.round(y - W + oy), cx = x + ox, u = n / 40
  const seg = (a, b, c, e, w = 3) => { for (const [k, z] of [['#0a1026', w + 2], [R[1], w], [R[2], Math.max(1, w - 2)]]) { g.fillStyle = k; const m = Math.ceil(Math.hypot(c - a, e - b)) || 1; for (let i = 0; i <= m; i++) g.fillRect(Math.round(a + ((c - a) * i) / m - z / 2), Math.round(b + ((e - b) * i) / m - z / 2), z, z) } }
  const sw = st.still ? 0 : Math.sin(ph) * 2 * u, base = T + W
  // 影
  g.fillStyle = 'rgba(6,10,26,.55)'; for (let i = 0; i < 3; i++) g.fillRect(Math.round(x - (n / 2.4 - i * 3)), y + 1 + i - 1, Math.round((n / 2.4 - i * 3) * 2), 1)
  if (limb === 1 || limb === 3) { seg(cx - 8 * u, base - 5, cx - 9 * u + sw, y, 3); seg(cx + 8 * u, base - 5, cx + 9 * u - sw, y, 3) }
  if (limb === 2 || limb === 3 || limb === 7) { seg(L + 5, T + W * 0.55, L - 6 * u, T + W * 0.62 + sw * 1.5, 3); seg(L + W - 5, T + W * 0.55, L + W + 5 * u, T + W * 0.5 - sw * 1.5, 3) }
  if (limb === 4) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) seg(cx + s * n * 0.35, T + W * 0.45, cx + s * (n * 0.62 + i * 2 * u), T + W * (0.1 + i * 0.13) + sw * 2, 2)
  if (limb === 5) for (let i = 0; i < 5; i++) { const a = cx + (i - 2) * 8 * u; seg(a, base - 6, a + Math.sin(ph + i) * 4, base + 3 * u, 3) }
  if (limb === 6 || limb === 7) for (const s of [-1, 1]) { seg(cx + s * 9 * u, T + 5, cx + s * 14 * u, T - 7 * u, 3); seg(cx + s * 14 * u, T - 7 * u, cx + s * 11 * u, T - 11 * u, 2) }
  if (limb === 8) { seg(L + W - 6, base - 8, L + W + 6 * u, base - 5 + sw, 3); seg(L + W + 6 * u, base - 5 + sw, L + W + 9 * u, base - 15 * u - sw, 3) }
  // 体。横すじごとにずらして、揺れる
  if ((mot === 1 || mot === 4) && !st.still) for (let r = 0; r < W; r += 2) g.drawImage(img, 0, r, W, 2, L + Math.round(Math.sin(ph + r * 0.12) * 1.7 * (1 - r / W)), T + r, W, 2)
  else if (mot === 3 && !st.still) { const s = Math.round(Math.sin(ph) * 1.4); g.drawImage(img, L - s, T + s, W + s * 2, W - s) } else g.drawImage(img, L, T)
  if (st.flash) { g.globalCompositeOperation = 'source-atop'; g.globalCompositeOperation = 'source-over'; const f = glyph(d.k, n, 'w', { flat: 1 }); g.globalAlpha = 0.9; g.drawImage(f, L, T); g.globalAlpha = 1 }
  // 顔
  const ey = Math.round(T + W * 0.4), sp = Math.round(8 * u), r = Math.max(4, Math.round(5 * u)), blink = !sleep && Math.sin(t * 0.9 + d.k.codePointAt(0)) > 0.985, dot = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(a), Math.round(b), w, h) }
  const ball = (a, b, q, c) => { g.fillStyle = c; for (let j = -q; j <= q; j++) { const w = Math.floor(Math.sqrt(q * q + q * 0.8 - j * j)); g.fillRect(a - w, b + j, w * 2 + 1, 1) } }
  const one = (a, b, q) => {
    if (sleep || blink) { ball(a, b, q, '#0a1026'); dot(a - q + 1, b, q * 2 - 1, 1, R[3]); return }
    if (eye === 5) { ball(a, b, q, '#0a1026'); ball(a, b, Math.max(1, q - 2), R[3]); dot(a, b, 1, 1, '#fff'); return }
    ball(a, b, q, '#0a1026'); ball(a, b, q - 1, '#ffffff'); if (eye === 6) dot(a - 1, b - q + 2, 2, q * 2 - 3, '#0a1026'); else { const p = Math.max(1, Math.round(q * 0.45)); ball(a - 1, b + 1, p, '#0a1026'); dot(a - 1 - p + 1, b, 1, 1, '#fff') }
    if (eye === 2) dot(a - q + 1, b - q, q * 2 - 1, q, '#0a1026'), dot(a - q + 1, b, q * 2 - 1, 1, R[1])
  }
  if (eye === 3) one(Math.round(cx), ey, r + 3); else if (eye === 4) { one(Math.round(cx - sp), ey, r - 1); one(Math.round(cx + sp), ey, r - 1); one(Math.round(cx), ey - r - 2, Math.max(3, r - 2)) } else { one(Math.round(cx - sp), ey, r); one(Math.round(cx + sp), ey, r) }
  if (eye === 1 && !blink) for (const s of [-1, 1]) for (let i = 0; i < r * 2; i++) dot(cx + s * (sp + r - i), ey - r - 1 + Math.floor(i / 2), 2, 2, '#0a1026')
  const my = ey + r + Math.round(5 * u), mw = Math.round(9 * u); if (sleep) dot(cx - 2, my, 4, 2, '#0a1026')
  else if (mouth === 1) { dot(cx - 3, my - 1, 6, 4, '#0a1026'); dot(cx - 2, my, 4, 1, '#d9483b') } else if (mouth === 2) { dot(cx - mw, my - 1, mw * 2, 6, '#0a1026'); dot(cx - mw + 1, my, mw * 2 - 2, 4, '#7a2430'); for (const s of [-mw + 2, mw - 4]) { dot(cx + s, my, 2, 3, '#fff'); dot(cx + s, my + 3, 1, 1, '#fff') } } else if (mouth === 3) { dot(cx - mw, my - 2, 2, 3, '#0a1026'); dot(cx + mw - 2, my - 2, 2, 3, '#0a1026'); dot(cx - mw + 1, my, mw * 2 - 2, 5, '#0a1026'); for (let i = -mw + 3; i < mw - 3; i += 3) dot(cx + i, my + 1, 2, 2, '#fff') } else if (mouth === 4) for (let i = -mw; i < mw; i++) dot(cx + i, my + (Math.abs(i) % 4 < 2 ? 0 : 1), 1, 3, '#0a1026')
  if (sleep) { const q = (t * 0.6) % 1; g.globalAlpha = 1 - q; g.drawImage(glyph('Z', 9, 'w'), cx + n * 0.35 + q * 5, T - q * 12); g.globalAlpha = 1 }
  return { x: cx, y: T + W / 2, top: T }
}
