import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { brotliDecompressSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('../', import.meta.url))
// woff2 から cmap を読み、入っている文字を集める
function chars(f) {
  const b = readFileSync(root + f), n = b.readUInt16BE(12); let p = 48; const known = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca'], T = []
  const v = () => { let r = 0; for (;;) { const c = b[p++]; r = r * 128 + (c & 127); if (!(c & 128)) return r } }
  for (let i = 0; i < n; i++) { const g = b[p++], k = g & 63; let t = known[k]; if (k === 63) { t = b.toString('latin1', p, p + 4); p += 4 } const o = v(), x = g >> 6, tr = t === 'glyf' || t === 'loca' ? x !== 3 : x !== 0; T.push([t, tr ? v() : o]) }
  const d = brotliDecompressSync(b.subarray(p, p + b.readUInt32BE(20))); let o = 0; for (const [t, l] of T) { if (t === 'cmap') break; o += l }
  const out = new Set(), m = d.subarray(o)
  for (let i = 0; i < m.readUInt16BE(2); i++) { const s = m.subarray(m.readUInt32BE(8 + i * 8)); if (s.readUInt16BE(0) === 4) { const c = s.readUInt16BE(6) / 2; for (let j = 0; j < c; j++) { const e = s.readUInt16BE(14 + j * 2), a = s.readUInt16BE(16 + c * 2 + j * 2); for (let q = a; q <= e && q < 65535; q++) out.add(q) } } else if (s.readUInt16BE(0) === 12) for (let j = 0; j < s.readUInt32BE(12); j++) for (let q = s.readUInt32BE(16 + j * 12); q <= s.readUInt32BE(20 + j * 12); q++) out.add(q) }
  return out
}
test('同梱フォントに、使う文字がすべて入っている', () => {
  const src = readdirSync(root).filter((f) => /\.(js|html)$/.test(f)).map((f) => readFileSync(root + f, 'utf8')).join(''), dot = chars('dot.woff2'), big = chars('mincho.woff2')
  assert.deepEqual([...new Set(src)].filter((c) => c > ' ' && !dot.has(c.codePointAt(0))), []); assert.deepEqual([...new Set(src)].filter((c) => /[\u4e00-\u9fff]/.test(c) && !big.has(c.codePointAt(0))), [])
})
