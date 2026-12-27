// 登場人物のドット絵。小さな画面に図形で塗り、光の向き・網目・縁取りをそろえる
import { canvas, glyph, BAYER, RAMP } from './glyph.js'
const C = {
  skin: ['#b5665c', '#e79a7c', '#ffcfa6', '#ffe7cb'], brown: ['#3d1f2c', '#6d3636', '#a65a42', '#d98d5c'], black: ['#141a34', '#242e54', '#3c4a7c', '#7181b8'], silver: ['#59658c', '#94a1c6', '#ced7ee', '#ffffff'], red: ['#66172f', '#b22a37', '#e8513f', '#ff9a6e'], cream: ['#8d7f93', '#cdbfb8', '#f3e8d4', '#ffffff'],
  green: ['#1b3f46', '#2c6a5c', '#4f9a70', '#97cf8d'], ink: ['#160f2c', '#2a1d4c', '#463072', '#7752a8'], purple: ['#4b2160', '#85398f', '#c263b8', '#f2a6dc'], gold: ['#7a4c22', '#c08a35', '#f0c566', '#fff0bd'], wood: ['#3a2430', '#6d4438', '#a56f48', '#d9a766'], gray: ['#4a5070', '#7f88a8', '#bcc4da', '#eef2fb'],
}
class Paint {
  constructor(w, h) { this.w = w; this.h = h; this.p = Array(w * h).fill('') }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y * this.w + x] = c }
  tone(r, v, x, y) { return C[r][Math.max(0, Math.min(3, Math.floor(v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.55)))] }
  ell(cx, cy, rx, ry, r, b = 0) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1.02) this.set(x, y, this.tone(r, 2.1 - v * 1 - u * 0.75 + b, x, y)) } return this }
  poly(pts, r, b = 0) { const ys = pts.map((p) => p[1]), a = Math.min(...ys), z = Math.max(...ys), xs = pts.map((p) => p[0]), l = Math.min(...xs), q = Math.max(...xs)
    for (let y = Math.floor(a); y <= z; y++) for (let x = Math.floor(l); x <= q; x++) { let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [x1, y1] = pts[i], [x2, y2] = pts[j]; if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) ins = !ins } if (ins) this.set(x, y, this.tone(r, 2.5 - ((y - a) / (z - a || 1)) * 1.3 - ((x - l) / (q - l || 1)) * 0.7 + b, x, y)) } return this }
  line(x1, y1, x2, y2, r, w = 1, k = 2) { const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 1.5) || 1; for (let i = 0; i <= n; i++) { const x = x1 + ((x2 - x1) * i) / n, y = y1 + ((y2 - y1) * i) / n; for (let a = 0; a < w; a++) for (let c = 0; c < w; c++) this.set(x + a - (w >> 1), y + c - (w >> 1), C[r][Math.max(0, k - (a + c > w - 1 ? 1 : 0))]) } return this }
  dots(l, c) { for (const [x, y] of l) this.set(x, y, c); return this }
  out(o = '#0a1026') { const c = canvas(this.w, this.h), g = c.getContext('2d'); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const v = this.p[y * this.w + x], n = (a, b) => a >= 0 && b >= 0 && a < this.w && b < this.h && this.p[b * this.w + a]; if (v) { g.fillStyle = v; g.fillRect(x, y, 1, 1) } else if (n(x - 1, y) || n(x + 1, y) || n(x, y - 1) || n(x, y + 1)) { g.fillStyle = o; g.fillRect(x, y, 1, 1) } } return c }
}
const INK = '#141a34'
// 顔。右をむいた三分の一正面
function face(P, x, y, eye, o) {
  if (o.blink || o.pose === 'down') P.dots([[x + 1, y + 1], [x + 2, y + 1], [x + 3, y + 1], [x + 8, y + 1], [x + 9, y + 1], [x + 10, y + 1]], INK)
  else if (o.pose === 'hurt') P.dots([[x + 1, y - 1], [x + 2, y], [x + 3, y + 1], [x + 2, y + 1], [x + 1, y + 2], [x + 10, y - 1], [x + 9, y], [x + 8, y + 1], [x + 9, y + 1], [x + 10, y + 2]], INK)
  else for (const e of [x + 1, x + 8]) { P.dots([[e, y - 1], [e + 1, y - 2], [e + 2, y - 1], [e, y], [e + 2, y], [e, y + 1], [e + 2, y + 1], [e + 1, y + 2], [e + 1, y + 1]], INK); P.dots([[e + 1, y + 1], [e + 1, y]], eye); P.dots([[e + 1, y - 1]], '#ffffff') }
  P.dots([[x - 1, y + 4], [x, y + 4], [x + 10, y + 4], [x + 11, y + 4]], '#f08f7a')
  if (o.pose === 'cast') P.dots([[x + 5, y + 4], [x + 6, y + 4], [x + 5, y + 5], [x + 6, y + 5]], '#8c2f3c'); else if (o.pose === 'hurt') P.dots([[x + 4, y + 5], [x + 5, y + 4], [x + 6, y + 5]], '#8c2f3c'); else P.dots([[x + 4, y + 4], [x + 5, y + 5], [x + 6, y + 5], [x + 7, y + 4]].slice(eye === '#d9483b' ? 1 : 0, 3), '#a84848')
}
const DRAW = {
  ふみ(P, o) {
    const b = o.b, c = o.pose === 'cast', h = o.pose === 'hurt' ? -2 : 0
    // 背中の大筆
    if (!c) { P.line(12, 50, 6, 14, 'wood', 2); P.ell(5.5, 10, 2.6, 5, 'silver'); P.ell(5, 7, 1.8, 3, 'black') }
    P.ell(21 + h, 17 + b, 12.5, 12, 'brown', -0.5) // 後ろ髪
    P.poly([[15, 34 + b], [31, 34 + b], [37, 54], [10, 54]], 'green') // 袴
    for (const x of [17, 22, 27, 31]) P.line(x, 40 + b, x + (x - 23) * 0.35, 53, 'green', 1, 0)
    P.line(17, 55, 21, 55, 'brown', 2, 1).line(26, 55, 31, 55, 'brown', 2, 1)
    P.poly([[16, 27 + b], [30, 27 + b], [32, 37 + b], [14, 37 + b]], 'cream').line(23, 28 + b, 23, 33 + b, 'gray').poly([[15, 34 + b], [32, 34 + b], [32, 37 + b], [15, 37 + b]], 'gold')
    P.ell(22 + h, 18 + b, 9.5, 9, 'skin', 0.35)
    P.poly([[9 + h, 20 + b], [10 + h, 8 + b], [17 + h, 3 + b], [28 + h, 3 + b], [34 + h, 9 + b], [35 + h, 19 + b], [32 + h, 14 + b], [29 + h, 11 + b], [24 + h, 13 + b], [19 + h, 10 + b], [14 + h, 14 + b], [13 + h, 22 + b]], 'brown', 0.35)
    P.ell(12 + h, 21 + b, 3, 7, 'brown').ell(33 + h, 20 + b, 2.2, 6, 'brown')
    P.ell(12 + h, 6 + b, 4, 3, 'gold').ell(19 + h, 4 + b, 3.4, 2.4, 'gold').ell(15.5 + h, 5.5 + b, 1.4, 1.4, 'gold', -1.5)
    face(P, 16 + h, 18 + b, '#4f9a70', o)
    const G = '#f0c566'; for (const x of [18.5 + h, 25.5 + h]) for (let a = 0; a < 16; a++) P.set(x + Math.cos(a / 2.55) * 3.4, 18.3 + b + Math.sin(a / 2.55) * 3.6, G)
    if (c) { P.poly([[27, 28 + b], [32, 28 + b], [40, 21 + b], [38, 17 + b]], 'cream').ell(39, 19 + b, 2, 2, 'skin', 0.4); P.line(35, 32 + b, 45, 4 + b, 'wood', 2).ell(46, 3 + b, 2.6, 4, 'silver') } else { P.poly([[27, 28 + b], [33, 30 + b], [34, 40 + b], [28, 40 + b]], 'cream').poly([[24, 34 + b], [36, 33 + b], [36, 44 + b], [24, 45 + b]], 'red').line(26, 35 + b, 26, 43 + b, 'gold').line(29, 38 + b, 33, 38 + b, 'gold').ell(31, 44 + b, 2, 1.6, 'skin', 0.4) }
    P.poly([[14, 28 + b], [19, 28 + b], [17, 40 + b], [11, 39 + b]], 'cream', -0.2).ell(13.5, 40.5 + b, 1.8, 1.8, 'skin')
  },
  しゅか(P, o) {
    const b = o.b, c = o.pose === 'cast', h = o.pose === 'hurt' ? -2 : 0
    P.poly([[9 + h, 14 + b], [34 + h, 14 + b], [33 + h, 30 + b], [36, 46], [28, 50], [20, 46], [12, 50], [7, 44]], 'black', 0.1) // 長い髪
    if (!c) { P.line(39, 53, 39, 13, 'red', 3).poly([[37, 14], [42, 14], [39.5, 6]], 'gold').line(38, 20, 41, 20, 'cream', 1, 3) }
    P.poly([[16, 34 + b], [31, 34 + b], [34, 53], [14, 53]], 'red', 0.1).poly([[22, 38 + b], [27, 38 + b], [30, 53], [24, 53]], 'cream')
    P.line(17, 55, 21, 55, 'black', 2).line(27, 55, 31, 55, 'black', 2)
    P.poly([[16, 27 + b], [30, 27 + b], [32, 36 + b], [15, 36 + b]], 'red').poly([[20, 27 + b], [27, 27 + b], [24, 33 + b]], 'cream').poly([[15, 35 + b], [32, 35 + b], [32, 40 + b], [15, 40 + b]], 'black', 0.3).line(22, 37 + b, 26, 37 + b, 'gold', 2)
    P.ell(22 + h, 18 + b, 9.3, 9, 'skin', 0.45)
    P.poly([[10 + h, 24 + b], [10 + h, 9 + b], [17 + h, 3 + b], [28 + h, 3 + b], [34 + h, 9 + b], [34 + h, 24 + b], [32 + h, 14 + b], [12 + h, 14 + b]], 'black', 0.5).poly([[12 + h, 12 + b], [32 + h, 12 + b], [31 + h, 15 + b], [13 + h, 15 + b]], 'black', 0.5)
    P.poly([[7 + h, 0 + b], [14 + h, 4 + b], [7 + h, 9 + b]], 'red').poly([[21 + h, 0 + b], [14 + h, 4 + b], [21 + h, 8 + b]], 'red').ell(14 + h, 4.5 + b, 1.8, 1.8, 'gold')
    face(P, 16 + h, 19 + b, '#d9483b', o); if (!o.pose && !o.blink) P.dots([[16 + h, 16 + b], [17 + h, 16 + b], [25 + h, 16 + b], [26 + h, 16 + b]], INK)
    if (c) { P.poly([[27, 28 + b], [32, 28 + b], [42, 26 + b], [41, 33 + b], [30, 34 + b]], 'red').ell(42, 28 + b, 2, 2, 'skin', 0.4).line(32, 34 + b, 48, 23 + b, 'red', 3).poly([[46, 21 + b], [49, 26 + b], [53, 20 + b]], 'gold') } else P.poly([[28, 28 + b], [33, 29 + b], [39, 38 + b], [32, 42 + b]], 'red').ell(38, 36 + b, 2, 2, 'skin', 0.4)
    P.poly([[13, 28 + b], [18, 28 + b], [16, 43 + b], [9, 42 + b]], 'red', -0.3).ell(13, 43 + b, 1.8, 1.6, 'skin')
  },
  くろう(P, o) {
    const b = o.b, c = o.pose === 'cast', h = o.pose === 'hurt' ? -2 : 0, w = Math.round(Math.sin(o.t || 0) * 1.4)
    P.poly([[14, 28 + b], [32, 28 + b], [40 + w, 52], [34 + w, 49], [30 + w, 54], [24 + w, 50], [18 + w, 54], [13 + w, 49], [6 + w, 53]], 'ink', 0.25) // 外套
    P.line(18, 55, 21, 55, 'black', 2).line(27, 55, 30, 55, 'black', 2)
    P.poly([[20, 30 + b], [28, 30 + b], [29, 47 + b], [19, 47 + b]], 'black', 0.6).line(24, 33 + b, 24, 45 + b, 'silver', 1, 1)
    P.ell(22 + h, 18 + b, 9.3, 9, 'skin', 0.2)
    P.poly([[7 + h, 18 + b], [9 + h, 10 + b], [6 + h, 6 + b], [13 + h, 6 + b], [14 + h, 0 + b], [19 + h, 4 + b], [25 + h, 0 + b], [27 + h, 5 + b], [34 + h, 4 + b], [33 + h, 9 + b], [37 + h, 14 + b], [33 + h, 14 + b], [34 + h, 20 + b], [30 + h, 13 + b], [27 + h, 17 + b], [24 + h, 11 + b], [20 + h, 16 + b], [17 + h, 12 + b], [13 + h, 18 + b], [12 + h, 24 + b]], 'silver', 0.1)
    face(P, 16 + h, 19 + b, '#c263b8', o)
    P.poly([[12, 26 + b], [33, 26 + b], [34, 31 + b], [12, 32 + b]], 'purple').poly([[11, 28 + b], [15, 30 + b], [8 - w, 43 + b], [4 - w, 40 + b]], 'purple', -0.2)
    if (c) { P.poly([[28, 30 + b], [33, 30 + b], [43, 23 + b], [41, 19 + b]], 'ink').ell(43, 20 + b, 2.2, 2.2, 'black', 0.6); for (const [x, y, r] of [[47, 14, 3], [51, 20, 1.6], [46, 8, 1.7], [41, 11, 1.3]]) P.ell(x, y + b, r, r, 'purple') } else { P.poly([[29, 31 + b], [34, 32 + b], [37, 43 + b], [31, 43 + b]], 'ink', 0.4).ell(34.5, 44 + b, 2, 2, 'black', 0.6).dots([[35, 48 + b], [34, 51 + b]], '#85398f') }
  },
  館長(P, o) {
    const b = o.b; P.poly([[13, 27 + b], [33, 27 + b], [38, 54], [8, 54]], 'wood').poly([[20, 27 + b], [27, 27 + b], [27, 54], [20, 54]], 'cream', -0.4); P.ell(23, 18 + b, 9.5, 9.5, 'skin', 0.2).ell(13, 17 + b, 3.4, 6, 'gray').ell(33, 17 + b, 3, 6, 'gray').poly([[14, 21 + b], [32, 21 + b], [28, 37 + b], [23, 41 + b], [18, 37 + b]], 'gray', 0.4)
    P.dots([[18, 17 + b], [19, 16 + b], [20, 17 + b], [27, 17 + b], [28, 16 + b], [29, 17 + b]], INK).line(17, 13 + b, 21, 12 + b, 'gray', 2, 3).line(26, 12 + b, 30, 13 + b, 'gray', 2, 3); P.ell(20, 41 + b, 2, 2, 'skin').ell(27, 41 + b, 2, 2, 'skin').poly([[19, 36 + b], [29, 36 + b], [28, 42 + b], [20, 42 + b]], 'green')
  },
  猫(P, o) {
    const b = o.b, w = Math.round(Math.sin(o.t || 0) * 2); P.ell(23, 44, 10, 10, 'black', 0.1).ell(24, 28 + b, 10, 8.5, 'black', 0.4).poly([[14, 25 + b], [15, 13 + b], [23, 21 + b]], 'black', 0.4).poly([[34, 25 + b], [33, 13 + b], [25, 21 + b]], 'black', 0.4).line(33, 50, 40, 44, 'black', 2).line(40, 44, 41 + w, 34, 'black', 2)
    P.dots(o.blink ? [[19, 28 + b], [20, 28 + b], [21, 28 + b], [28, 28 + b], [29, 28 + b], [30, 28 + b]] : [19, 20, 21, 28, 29, 30].flatMap((x) => [[x, 27 + b], [x, 28 + b]]), '#f0c566'); if (!o.blink) P.dots([[20, 26 + b], [20, 27 + b], [20, 28 + b], [29, 26 + b], [29, 27 + b], [29, 28 + b]], INK); P.dots([[24, 31 + b], [25, 31 + b]], '#f08f7a').line(18, 53, 21, 53, 'black', 2).line(26, 53, 29, 53, 'black', 2).ell(24, 38, 2, 2, 'gold')
  },
}
export const HW = 56, HH = 58
const cache = new Map()
export function hero(name, o = {}) { const q = { pose: '', b: 0, blink: 0, t: 0, ...o }, k = [name, q.pose, q.b, q.blink, Math.round(q.t * 2)].join(); if (!cache.has(k)) { if (cache.size > 400) cache.clear(); const P = new Paint(HW, HH); DRAW[name](P, q); cache.set(k, P.out()) } return cache.get(k) }
export const heroURL = (name, o) => hero(name, o).toDataURL()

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
