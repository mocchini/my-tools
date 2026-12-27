// 実ブラウザの通し確認。node tests/browser-check.mjs [画面写真の保存先]
import { writeFileSync } from 'node:fs'
import { launch, sleep } from './browser.mjs'
import { makeSave } from './make-save.mjs'
import { PART_IDS } from '../parts.js'
import { NODE_IDS, NODES } from '../tree.js'
const out = process.argv[2], b = await launch(); let bad = 0
const check = async (name, f) => { try { await f(); console.log('PASS', name) } catch (e) { bad++; console.log('FAIL', name, '-', e.message) } }
const ok = (v, m) => { if (!v) throw Error(m || '条件を満たしません') }
const p = await b.open(''), L = 'pixelsDebug.last', shot = async (n) => out && writeFileSync(`${out}/c_${n}.png`, await p.shot())
const start = () => p.until(`document.querySelector('#coverButtons button')`).then(() => p.ev(`document.querySelector('#coverButtons button').click()`)).then(() => p.until(L))
const load = async (o, dig, steps) => { const s = await makeSave(o, dig, steps), no = o.mapNo || 1; const r = await p.ev(`pixelsDebug.ready`); await p.ev(`pixelsDebug.load("${s}")`); await p.until(`pixelsDebug.ready>${r}`); await p.ev(`pixelsDebug.last=null`); await p.until(`${L}?.progress.mapNo===${no}`) }
const all = Object.fromEntries(NODE_IDS.map((k) => [k, NODES[k].max]))
await check('起動して残り数が出る', async () => { await start(); await p.until(`document.querySelector('#left').textContent.includes('残り')`); ok(await p.ev(`${L}.remaining>9.9e6`)) })
await check('長押しで撃ち、離すと止まる', async () => {
  await p.mouse('mouseMoved', 900, 200, { buttons: 0 }); await p.mouse('mousePressed', 900, 200); await p.until(`${L}.ballCount>=3&&${L}.money>0`); await shot('start');
  ok(await p.ev(`(()=>{hudN=Number(document.querySelector('#ballCount').textContent.replace(/,/g,''));return hudN>0&&Math.abs(hudN-${L}.ballCount)<=20})()`), 'ボール数の表示が合いません'); await p.mouse('mouseReleased', 900, 200)
  await sleep(200); const n = await p.ev(`${L}.progress.total.fired`); await sleep(1300); ok((await p.ev(`${L}.progress.total.fired`)) - n <= 1, '撃ち続けています')
})
await check('1マスずつ見える大きさまで拡大でき、自動カメラに戻せる', async () => {
  await p.mouse('mouseMoved', 900, 200, { buttons: 0 }); await p.ev(`document.querySelector('#zoomMax').click()`); ok(await p.ev(`Math.abs(pixelsDebug.cam.zoom-32)<.01`)); await p.ev(`pixelsDebug.cam.y-=55`); await sleep(500); await shot('zoom')
  for (let i = 0; i < 6; i++) await p.ev(`document.querySelector('#zoomIn').click()`); await sleep(200); ok(await p.ev(`pixelsDebug.cam.zoom===96&&document.querySelector('#zoomIn').disabled`)); await p.key('f'); await p.until(`pixelsDebug.cam.zoom<8`, 8000)
})
await check('お金が足りると強化できる', async () => { await p.mouse('mousePressed', 900, 200); await p.until(`${L}.money>450`, 40000); await p.mouse('mouseReleased', 900, 200); await sleep(200); await p.ev(`document.querySelector('.up').click()`); await p.until(`${L}.progress.levels.power===1`) })
await check('保存して再読み込みすると続きから', async () => {
  await p.until(`${L}.ballCount===0`, 40000); await sleep(300); await p.ev(`pixelsDebug.post({type:'save',notify:true})`); await p.until(`document.querySelector('#toasts').textContent.includes('保存しました')`); const a = await p.ev(`[${L}.remaining,${L}.money,${L}.progress.levels.power].join()`)
  await p.go(''); await start(); ok((await p.ev(`[${L}.remaining,${L}.money,${L}.progress.levels.power].join()`)) === a, '値が違います')
})
await check('2つ目のタブは遊べない', async () => { const q = await b.open(''); await q.until(`document.querySelector('#coverText').textContent.includes('別のタブ')`); ok(!(await q.ev(L))); await q.close() })
await check('ツリーで買うと自動で差さり、工房で差し替えられる', async () => {
  await load({ money: 1e9 }); await p.key('t'); await p.until(`document.querySelector('.tree')`); await p.ev(`[...document.querySelectorAll('.node')].find(e=>e.title==='加速').click()`); await p.ev(`document.querySelector('.buy').click()`); await p.until(`${L}.progress.balls[0][0]==='speed'`)
  await p.ev(`[...document.querySelectorAll('.node')].find(e=>e.title==='爆発').click()`); await p.ev(`document.querySelector('.buy').click()`); await p.until(`${L}.progress.nodes.blast===1`); await p.key('b'); await p.until(`document.querySelectorAll('.pt').length===2`)
  await p.ev(`document.querySelector('.pt').click()`); await p.until(`${L}.progress.balls[0][0]==='blast'`); await p.key('Escape')
})
await check('全部入りの工房・ツリー・メニューがはみ出さない', async () => {
  await load({ nodes: { ...all }, balls: [['blast', 'split', 'fire', 'poison'], ['speed', 'bouncy', 'pierce', 'heavy'], ['mine', 'gravity', 'giant', 'laser'], ['orbit', 'bolt', 'chorus', 'luck']], levels: { power: 60, count: 40, rate: 40, life: 10 }, money: 1e12, auto: true, omni: true, tickets: 2, mapNo: 5 }, (g) => g.sim.damage(2000, 1250, 700, 1e30), 200)
  await sleep(2500); await shot('late')
  for (const [k, n] of [['t', 'tree'], ['b', 'shop'], ['Escape', ''], ['Escape', 'menu']]) { await p.key(k); if (!n) continue; await sleep(700); await shot(n); const r = await p.ev(`(()=>{const a=document.querySelector('#panel').getBoundingClientRect();const n=[...document.querySelectorAll('.node')].map(e=>e.getBoundingClientRect()).filter(q=>q.left<a.left||q.right>a.right||q.top<a.top||q.bottom>a.bottom).length;return [a.top>=0,a.bottom<=innerHeight,n===0].join()})()`); ok(r === 'true,true,true', `${n}: ${r}`) }
  await p.key('Escape')
})
await check('全6マップが描ける', async () => { for (let m = 2; m <= 6; m++) { await load({ mapNo: m, nodes: { ...all }, levels: { power: 30, count: 9, rate: 9, life: 0 }, auto: true, omni: true, balls: [['blast', 'fire', null, null], [null, null, null, null], [null, null, null, null], [null, null, null, null]] }); await p.ev(`pixelsDebug.cam.zoom=pixelsDebug.cam.fit`); await sleep(500); await p.key('f'); await sleep(200); await shot('map' + m) } })
await check('お助け道具で最後の1マスを消すとクリアし、次へ進める', async () => {
  await load({ nodes: { ...all }, levels: { power: 40, count: 0, rate: 0, life: 0 } }, (g) => { const s = g.sim; s.mat.fill(0); s.hp.fill(0); s.mat[2000 * 4000 + 3333] = 5; s.hp[2000 * 4000 + 3333] = 255; s.recount(); s.dirty.fill(1) })
  ok(await p.ev(`${L}.remaining===1&&!${L}.progress.cleared`)); await p.key('2'); await sleep(400); ok(await p.ev(`!document.querySelector('#arrow').hidden`), '矢印が出ません'); await shot('radar'); await p.key('3'); await sleep(500); ok(await p.ev(`Math.abs(pixelsDebug.cam.x-3333)<2`), '移動しません'); await shot('last')
  const c = await p.ev(`(()=>{const c=pixelsDebug.cam,s=c.toScreen(3333.5,2000.5);return [s.x/devicePixelRatio,s.y/devicePixelRatio]})()`); await p.mouse('mouseMoved', c[0], c[1], { buttons: 0 }); await p.key('1'); await p.until(`${L}.progress.cleared&&${L}.remaining===0`); await p.until(`document.querySelector('.clear')`); await shot('clear')
  await p.ev(`document.querySelector('.clear button').click()`); await p.until(`${L}.progress.mapNo===2&&${L}.remaining>9.9e6`); await p.until(`document.querySelector('#cover').hidden`)
})
await check('クリア画面で道具を押しても、次へ進むボタンが残る', async () => {
  await load({ nodes: { ...all } }, (g) => { const s = g.sim; s.mat.fill(0); s.hp.fill(0); s.mat[5] = 1; s.hp[5] = 255; s.recount(); s.damage(5, 0, 1, 1e9) }); await p.until(`document.querySelector('.clear')&&!document.querySelector('#overlay').hidden`)
  await p.ev(`document.querySelectorAll('.tool')[2].click();document.querySelector('#openTree').click()`); await sleep(300); ok(await p.ev(`!!document.querySelector('.clear button')&&!document.querySelector('#overlay').hidden`))
  await sleep(2500); await p.go(''); await start(); await p.until(`document.querySelector('.clear button')`)
})
await check('左を押したまま右ドラッグしても撃ちっぱなしにならない・Lは自動発射の解放後だけ', async () => {
  await load({}); await p.mouse('mouseMoved', 900, 200, { buttons: 0 }); await p.mouse('mousePressed', 900, 200); await p.mouse('mousePressed', 900, 200, { button: 'right', buttons: 3 }); await p.mouse('mouseReleased', 900, 200, { button: 'left', buttons: 2 }); await p.mouse('mouseReleased', 900, 200, { button: 'right', buttons: 0 })
  await sleep(300); const n = await p.ev(`${L}.progress.total.fired`); await sleep(1600); ok((await p.ev(`${L}.progress.total.fired`)) - n <= 1, '撃ち続けています')
  await p.key('l'); await sleep(300); ok(!(await p.ev(`document.querySelector('#lock').classList.contains('on')`)), '固定されました')
  await p.ev(`(()=>{const b=document.querySelector('#openTree');b.focus();b.click()})()`); ok(await p.ev(`document.activeElement!==document.querySelector('#openTree')`), 'フォーカスが残ります'); await p.key('Escape')
})
await check('GPUの描画が失われても戻る', async () => {
  const lit = `(()=>{const g=document.querySelector('#view').getContext('webgl2');return new Promise(r=>requestAnimationFrame(()=>{const p=new Uint8Array(4);g.readPixels(300,300,1,1,g.RGBA,g.UNSIGNED_BYTE,p);r(p[0]+p[1]+p[2])}))})()`
  await p.ev(`(()=>{const e=document.querySelector('#view').getContext('webgl2').getExtension('WEBGL_lose_context');e.loseContext();setTimeout(()=>e.restoreContext(),300)})()`); await sleep(1500); ok((await p.ev(lit)) > 60, '暗いままです')
})
await check('壊れた保存は消さずに知らせる', async () => {
  await p.go('manifest.webmanifest'); await p.ev(`new Promise((r,x)=>{const o=indexedDB.open('pixels-save',1);o.onsuccess=()=>{const t=o.result.transaction('saves','readwrite'),s=t.objectStore('saves');s.put(new Uint8Array([1,2]),'current');s.put(new Uint8Array([3]),'previous');t.oncomplete=()=>{o.result.close();r(1)}};o.onerror=x})`)
  await p.go(''); await p.until(`document.querySelector('#coverText').textContent.includes('読み込めませんでした')`); ok(await p.ev(`document.querySelectorAll('#coverButtons button').length===3`))
})
if (b.errors.length) { bad++; console.log('例外', b.errors.slice(0, 3)) }
await b.close(); console.log(bad ? `失敗 ${bad}` : '全項目PASS'); process.exit(bad ? 1 : 0)
