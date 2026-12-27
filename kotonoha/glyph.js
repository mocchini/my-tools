// 漢字を画素に起こす。明朝体を小さく描いて濃さを数段に落とし、色の階調と縁取りを付ける
export const FONT = '"Shippori Mincho Kotonoha","Shippori Mincho","Yu Mincho","Hiragino Mincho ProN",serif'
export const RAMP = {
  火: ['#7a2430', '#d9483b', '#ff8a4c', '#ffd27a'], 水: ['#1f4a86', '#2f86c4', '#63c8ee', '#d3f5ff'], 天: ['#4a3a94', '#8067d6', '#c3a2ff', '#f1e6ff'], 地: ['#35582f', '#66923f', '#a6cc66', '#ecf7b0'], 刃: ['#4c5a7c', '#94a3c4', '#dbe4f4', '#ffffff'], 墨: ['#5a2358', '#a8468f', '#ea82c4', '#ffd6ef'], '': ['#6d5a34', '#c0913c', '#f0c566', '#fff0bd'],
  k: ['#2a3350', '#56638a', '#8d9bc0', '#cfd8ee'], r: ['#5e1c34', '#b0333f', '#ee6a55', '#ffc59a'], b: ['#1e3278', '#3f62c4', '#7f9df0', '#d2deff'], g: ['#1f4b42', '#3d8a5c', '#83c777', '#dff5b0'], p: ['#41246e', '#7b45b4', '#bb84ea', '#f0d4ff'], y: ['#6b4420', '#b8802f', '#eec05a', '#fff1b8'], w: ['#55607c', '#a3aec8', '#e3e9f6', '#ffffff'], c: ['#174d6b', '#2c92ab', '#74d6d6', '#dcfff4'],
}
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
const masks = new Map()
// 字の形だけを取り出す
export function mask(ch, n, weight = 700) {
  const key = ch + n + weight; if (masks.has(key)) return masks.get(key)
  const k = 4, c = canvas(n * k, n * k), g = c.getContext('2d', { willReadFrequently: true }); g.font = `${weight} ${n * k * 0.96}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
  const m = g.measureText(ch), up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent; g.fillText(ch, n * k / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, n * k / 2 + (up - dn) / 2)
  const d = g.getImageData(0, 0, n * k, n * k).data, out = new Uint8Array(n * n)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) s += d[((y * k + j) * n * k + x * k + i) * 4 + 3]; if (s / (k * k) > (n < 26 ? 84 : 96)) out[y * n + x] = 1 }
  masks.set(key, out); return out
}
const sheets = new Map()
// 色付きの字。上から光、下は網目で暗く。outline は縁の色
export function glyph(ch, n, ramp = '', { outline = '#0a1026', weight = 700, flat = 0 } = {}) {
  const key = [ch, n, ramp, outline, weight, flat].join(); if (sheets.has(key)) return sheets.get(key)
  const m = mask(ch, n, weight), W = n + 2, c = canvas(W, W), g = c.getContext('2d'), im = g.createImageData(W, W), R = RAMP[ramp].map(hex), O = outline && hex(outline)
  const at = (x, y) => x >= 0 && y >= 0 && x < n && y < n && m[y * n + x], set = (x, y, q) => { const i = (y * W + x) * 4; im.data[i] = q[0]; im.data[i + 1] = q[1]; im.data[i + 2] = q[2]; im.data[i + 3] = 255 }
  for (let y = -1; y <= n; y++) for (let x = -1; x <= n; x++) {
    if (at(x, y)) { let v = flat ? 2 : 2.9 - (y / n) * 2.1 + (at(x, y - 1) ? 0 : 0.75) - (at(x, y + 1) ? 0 : 0.35); v = Math.floor(v + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5 + 0.35); set(x + 1, y + 1, R[Math.max(0, Math.min(3, v))]) } else if (O && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) set(x + 1, y + 1, O)
  }
  g.putImageData(im, 0, 0); sheets.set(key, c); return c
}
export const clearGlyphs = () => { masks.clear(); sheets.clear(); urls.clear() }
const urls = new Map()
export const glyphURL = (ch, n, ramp, o) => { const k = [ch, n, ramp, JSON.stringify(o)].join(); if (!urls.has(k)) urls.set(k, glyph(ch, n, ramp, o).toDataURL()); return urls.get(k) }
// 網目で2色をつなぐ縦の階調
export function ditherV(g, x, y, w, h, stops) {
  const S = stops.map(([p, c]) => [p, c])
  for (let j = 0; j < h; j++) {
    const t = j / Math.max(1, h - 1); let k = 0; while (k < S.length - 2 && t > S[k + 1][0]) k++
    const f = Math.min(1, Math.max(0, (t - S[k][0]) / (S[k + 1][0] - S[k][0]))); g.fillStyle = S[k][1]; g.fillRect(x, y + j, w, 1); g.fillStyle = S[k + 1][1]
    for (let i = 0; i < w; i++) if (f > (BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16) g.fillRect(x + i, y + j, 1, 1)
  }
}
