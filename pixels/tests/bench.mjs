// 2万発の速度測定。node tests/bench.mjs [範囲の開始] [件数]  全パーツ単独と、重そうな組み合わせ
import { launch, sleep } from './browser.mjs'
import { PART_IDS } from '../parts.js'
const CASES = [...PART_IDS, 'blast,split,fire,poison', 'gravity,mine,giant,blast', 'laser,cross,bolt,chorus', 'orbit,split,clone,ice', 'speed,bouncy,pierce,warp']
const b = await launch(), p = await b.open('?bench&parts=blast&dig=900'); let bad = 0
try {
  await p.until('pixelsDebug.last')
  for (const dig of [300, 1000]) for (const c of process.argv[2] ? CASES.slice(+process.argv[2], +process.argv[2] + +process.argv[3]) : CASES.slice(-6)) {
    await p.go(`?bench&parts=${c}&dig=${dig}`); await p.until('pixelsDebug.last && pixelsDebug.fps'); await sleep(3500)
    const r = await p.ev('({fps:pixelsDebug.fps,ms:pixelsDebug.last.simMs,n:pixelsDebug.last.ballCount,cap:pixelsDebug.last.maxBalls})'), ok = r.fps > 55 && r.ms < 12; if (!ok) bad++
    console.log(ok ? 'OK' : 'NG', dig, c, `${r.fps.toFixed(0)}fps 計算${r.ms.toFixed(1)}ms 弾${r.n} 上限${r.cap}`)
  }
} finally { if (b.errors.length) { bad++; console.log(b.errors.slice(0, 3)) } await b.close() }
process.exit(bad ? 1 : 0)
