// 種から作る乱数。状態は数値1つなので、そのまま保存できる
export const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0 }
export const next = (o, k) => { let t = (o[k] = (o[k] + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
export const int = (o, k, n) => Math.floor(next(o, k) * n)
export const pick = (o, k, a) => a[int(o, k, a.length)]
export const shuffle = (o, k, a) => { for (let i = a.length - 1; i > 0; i--) { const j = int(o, k, i + 1); [a[i], a[j]] = [a[j], a[i]] } return a }
export const sample = (o, k, a, n) => shuffle(o, k, [...a]).slice(0, n)
