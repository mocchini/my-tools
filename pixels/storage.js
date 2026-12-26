// 保存データの変換と IndexedDB
const VERSION = 1
export const snapshot = (game) => ({ version: VERSION, progress: structuredClone(game.state()), mat: game.sim.mat.slice(), hp: game.sim.hp.slice() })
async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()) }
export async function encode(s) {
  const json = new TextEncoder().encode(JSON.stringify({ version: s.version, progress: s.progress, cells: s.mat.length }))
  const out = new Uint8Array(4 + json.length + s.mat.length * 2)
  new DataView(out.buffer).setUint32(0, json.length); out.set(json, 4); out.set(s.mat, 4 + json.length); out.set(s.hp, 4 + json.length + s.mat.length)
  return pipe(out, new CompressionStream('gzip'))
}
export async function decode(bytes) {
  const b = await pipe(bytes, new DecompressionStream('gzip')), n = new DataView(b.buffer).getUint32(0)
  if (!(n > 0 && n < b.length - 4)) throw Error('保存データの形式が違います')
  const h = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), p = h.progress, o = 4 + n
  if (h.version !== VERSION || b.length !== o + h.cells * 2) throw Error('保存データの大きさが違います')
  const mat = b.slice(o, o + h.cells), hp = b.slice(o + h.cells)
  let left = 0; for (let i = 0; i < mat.length; i++) { if (mat[i]) left++; if (mat[i] > 17 || (mat[i] > 0) !== (hp[i] > 0)) throw Error('地形データが壊れています') }
  const num = (v) => Number.isFinite(v) && v >= 0
  if (!p || left !== p.remaining || !num(p.money) || !(p.mapNo >= 1) || !p.levels || !Object.values(p.levels).every(num) || !p.nodes || !Array.isArray(p.balls)) throw Error('進行データが壊れています')
  return { version: h.version, progress: p, mat, hp }
}
// 保存と置き換えを順番に行う。置き換え後に、古い進行の保存が割り込まないようにする
export class Saver {
  constructor(store) { this.store = store; this.chain = Promise.resolve(); this.gen = 0; this.queued = null }
  run(f) { const p = this.chain.then(f); this.chain = p.catch(() => {}); return p }
  save(take) {
    if (this.queued) return this.queued
    const gen = this.gen
    const p = this.run(async () => { if (this.queued === p) this.queued = null; if (gen !== this.gen) return false; const b = await encode(take()); if (gen !== this.gen) return false; await this.store.rotate(b); return true })
    return (this.queued = p)
  }
  replace(bytes) { this.gen++; this.queued = null; return this.run(() => this.store.replace(bytes)) }
}
export const saveGame = async (store, snap) => store.rotate(await encode(snap))
export async function loadGame(store) {
  let cur, prev
  try { cur = await store.get('current'); prev = await store.get('previous') } catch { return { snap: null, status: 'unreadable' } }
  if (!cur && !prev) return { snap: null, status: 'new' }
  for (const [b, status] of [[cur, 'ok'], [prev, 'recovered']]) if (b) try { return { snap: await decode(b), status } } catch { /* 次の世代へ */ }
  return { snap: null, status: 'broken' }
}
const wrap = (r) => new Promise((ok, ng) => { r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error) })
export async function openStore() {
  const open = indexedDB.open('pixels-save', 1)
  open.onupgradeneeded = () => open.result.createObjectStore('saves')
  const db = await wrap(open)
  const tx = (fn) => new Promise((ok, ng) => { const t = db.transaction('saves', 'readwrite'); fn(t.objectStore('saves')); t.oncomplete = () => ok(); t.onerror = t.onabort = () => ng(t.error) })
  return {
    get: (k) => wrap(db.transaction('saves').objectStore('saves').get(k)),
    rotate: (bytes) => tx((s) => { const r = s.get('current'); r.onsuccess = () => { if (r.result) s.put(r.result, 'previous'); s.put(bytes, 'current') } }),
    replace: (bytes) => tx((s) => { s.clear(); if (bytes) s.put(bytes, 'current') }),
  }
}
