// 使い方: node tests/check.cjs [通しで遊ぶ回数] [判断の遅さ。大きいほど下手、既定10]
const { chromium } = require('playwright-core'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert')
const ROOT = path.join(__dirname, '..'), RUNS = +process.argv[2] || 0, SLOW = +process.argv[3] || 10
const TYPES = { js: 'text/javascript', css: 'text/css', html: 'text/html', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' }
const server = http.createServer((q, r) => { const n = q.url.split('?')[0].slice(1) || 'index.html'; fs.readFile(path.join(ROOT, n), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[n.split('.').pop()] || 'text/plain' }); r.end(d) }) })
// 敵を避け、目を回した妖怪と道具と人魂へ向かう自動操作
const setup = () => {
 const {me,stick}=proto;
 window.bot=()=>{ // weigh sixteen headings: danger, dazed friends, souls, walls
  const s=proto.st();let best=null,bv=-1e9;for(let i=0;i<=16;i++){const a=i/16*Math.PI*2,vx=i<16?Math.cos(a):0,vz=i<16?Math.sin(a):0;let v=i<16?0:-.3;
   for(const h of [.35,.8]){const x=me.x+vx*3*h,z=me.z+vz*3*h;if(!TOWN.free(x,z,.24))v-=3;
    for(const f of s.foes){const fx=f.x+f.dx*f.v*h,fz=f.z+f.dz*f.v*h,d=Math.hypot(fx-x,fz-z)-f.r;if(d<2.2)v-=(2.2-d)**2*(f.big?1.8:1)}
    for(const b of s.bolts){const d=Math.hypot(b.x+b.vx*h-x,b.z+b.vz*h-z);if(d<.9)v-=(.9-d)*6}
    for(const f of s.fires){const d=Math.hypot(f.x-x,f.z-z);if(d<1.2)v-=(1.2-d)*8}
    for(const f of s.fxs)if(f.tele){if(f.mode===2){const d=Math.hypot(f.x-x,f.z-z)-f.w/2;if(d<.4)v-=6+(.4-d)*4}else{const c=Math.cos(-f.rot),q=Math.sin(-f.rot),w=Math.abs(-(x-f.x)*q+(z-f.z)*c);if(w<1.9)v-=8-w*2}}
    for(const B of s.run.bosses)if(B.hp>0){const d=Math.hypot(B.x-x,B.z-z);if(d<3.4)v-=(3.4-d)*4;if(d>7)v-=(d-7)*.6}}
   const go=(x,z,w)=>{const d=Math.hypot(x-me.x,z-me.z);if(d<12)v+=((x-me.x)*vx+(z-me.z)*vz)/(d+.3)*w/(1+d*.12)};
   for(const d of s.dazed)go(d.x,d.z,s.troop.some(a=>a.k===d.k&&a.t>0)?6:3.4);for(const d of s.items)go(d.x,d.z,d.k==='chest'?5:d.k==='dango'?(me.hp<70?4:.6):2.6);let n=0;for(const d of s.souls)if(n++<50)go(d.x,d.z,.28);
   if(s.foes.length&&s.foes.length<12){let f=s.foes[0];go(f.x,f.z,.5)}
   v+=Math.random()*.3;if(v>bv){bv=v;best=[vx,vz]}}
  stick.x=best[0];stick.z=best[1];if(s.run.cool<=0){const n=s.foes.filter(f=>Math.hypot(f.x-me.x,f.z-me.z)<2.6).length;if(n>4||s.foes.some(f=>f.big&&Math.hypot(f.x-me.x,f.z-me.z)<3)||(s.run.bosses.some(b=>b.hp>0)&&s.bolts.length>8))proto.cast()}};
 window.cards=()=>{const s=proto.st();if(s.mode==='choose'){s.run.lock=0;const c=[...document.querySelectorAll('.strip')],m=c.find(x=>x.classList.contains('merge'))||(Math.random()<.5&&c.find(x=>x.classList.contains('call')));(m||c[Math.random()*3|0]).click()}};
 window.go = (slow, limit) => { for (let k = 0; k < limit; k++) { if (proto.st().mode === 'end') return true; cards(); if (k % slow === 0) bot(); proto.advance(1 / 60) } return false }
}
;(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${server.address().port}/`
  const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errors = []
  const ready = (p) => p.waitForFunction(() => document.body.dataset.mode === 'title', null, { timeout: 60000 }), mode = (p) => p.evaluate(() => document.body.dataset.mode)
  const open = async (test) => { const c = await b.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); if (test) await p.addInitScript(() => { window.TEST = 1 }); await p.goto(url); await ready(p); return [p, c] }
  const [p, c] = await open()
  assert.deepEqual(await p.evaluate(async () => { await document.fonts.load('16px DotGothic16', '夜'); await document.fonts.load('16px "Yuji Boku"', '鬼'); return [document.fonts.check('16px DotGothic16', '夜'), document.fonts.check('16px "Yuji Boku"', '鬼')] }), [true, true])
  // 徳が足りなければ迎えられず、足りれば迎えて使える
  await p.tap('#gear'); await p.tap('#whos button:nth-child(4)'); assert.equal(await p.evaluate(() => proto.save().hero), 'suzu')
  await p.evaluate(() => { proto.save().virtue = 300; proto.openGear() }); await p.tap('#whos button:nth-child(4)'); assert.deepEqual(await p.evaluate(() => [proto.save().hero, proto.save().virtue]), ['neko', 80])
  await p.tap('#gb'); await p.tap('#shrine'); await p.tap('#offers button:nth-child(1)'); assert.deepEqual(await p.evaluate(() => [proto.save().up.oil, proto.save().virtue]), [1, 60]); await p.tap('#sb')
  await p.tap('#play'); assert.equal(await mode(p), 'play'); assert.deepEqual(await p.evaluate(() => [proto.me.max, proto.st().troop.map((a) => a.k).filter((k) => k === 'onibi').length]), [95, 2])
  await p.tap('#cast'); assert.equal(await p.evaluate(() => proto.st().run.casts), 1)
  await p.evaluate(() => { proto.st().run.lock = 0; proto.choose(); proto.st().run.lock = 0 }); assert.equal(await mode(p), 'choose'); await p.evaluate(() => proto.take('might')); assert.equal(await p.evaluate(() => proto.lvl('might')), 1)
  // 夜明けから終わらない夜へ。徳は二重に受け取らない
  await p.evaluate(() => { proto.go(430); proto.bossIn('gasha'); proto.me.max = proto.me.hp = 1e6; for (let i = 0; i < 6000 && proto.st().mode !== 'end'; i++) { if (proto.st().mode === 'choose') { proto.st().run.lock = 0; proto.take('rest') } const g = proto.st().run.bosses[0]; if (g.up) g.hp = Math.min(g.hp, 1); proto.me.hp = 1e6; proto.advance(1 / 60) } })
  assert.equal(await p.textContent('#et'), '夜明け'); const first = await p.evaluate(() => [proto.save().virtue, proto.st().run.paid, proto.save().deepest]); assert.equal(first[0], 60 + first[1]); assert.equal(first[2], 1)
  await p.evaluate(() => { proto.me.need = 1e12; proto.st().run.ups = 0 }); await p.tap('#more'); assert.equal(await mode(p), 'play'); await p.evaluate(() => { for (let i = 0; i < 1500; i++) { if (proto.st().mode === 'choose') { proto.st().run.lock = 0; proto.take('rest') } proto.me.hp = 1e6; proto.advance(1 / 60) } if (proto.st().mode === 'choose') { proto.st().run.lock = 0; proto.take('rest') } proto.st().run.box = 0; proto.st().items.length = 0 })
  await p.tap('#stop'); await p.tap('#quit'); assert.equal(await p.textContent('#et'), 'ここまで'); const last = await p.evaluate(() => [proto.save().virtue, proto.st().run.paid]); assert.equal(last[0], 60 + last[1])
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => 1)); await c.setOffline(true); await p.reload(); await ready(p)
  assert.deepEqual(await p.evaluate(() => [proto.save().virtue, proto.save().hero, proto.save().wins]), [last[0], 'neko', 1]); await p.tap('#play'); assert.equal(await mode(p), 'play')
  console.log('画面の流れ、保存、終わらない夜、オフライン起動: OK'); await c.close()
  if (RUNS) {
    const [q] = await open(true); await q.evaluate(setup)
    for (let i = 0; i < RUNS; i++) console.log(await q.evaluate(([i, slow]) => { const s = proto.save(), H = Object.keys(LORE.HERO), A = Object.keys(LORE.ACTIVE), P = Object.keys(LORE.PASSIVE); s.hero = H[i % H.length]; s.act = A[i % A.length]; s.pas = P[i % P.length]; s.mate = LORE.KEYS[(i * 3 + 1) % LORE.KEYS.length]; s.up = {}; s.deep = 0; proto.start(); if (!go(slow, 60 * 900)) throw Error('終わらない'); const { run: r, time, dawn } = proto.st(); return `${LORE.HERO[r.hero][0]}・${LORE.ACTIVE[r.act][1]}・${LORE.PASSIVE[r.pas][1]} ${dawn ? '夜明け' : '敗北'} ${Math.round(time)}秒 合体${r.fused}回` }, [i, SLOW]))
  }
  // すべての妖怪の技と奥義を、敵の中で一度ずつ使う
  const [r] = await open(true); assert.equal(await r.evaluate(() => { let n = 0; for (const k of LORE.KEYS) for (const [t, fed] of [[0, 0], [1, 0], [2, 2], [3, 7], [4, 14]]) { proto.start(); proto.go(200); const s = proto.st(), m = proto.me; s.run.lay = s.run.drop = s.run.ev = 1e9; m.need = 1e12; m.ring = 1e9; m.inv = 1e9; s.troop.length = 0; for (let i = 0; i < LORE.KEYS.length; i++) proto.foe(LORE.KEYS[i], m.x + Math.cos(i) * (1 + i / 5), m.z + Math.sin(i) * (1 + i / 5)); s.troop.push({ k, t, fed, x: m.x, z: m.z, cd: 0.1, age: 1, hop: 0, a: 0, face: 0, rite: 0.2, walk: 0 }); for (let i = 0; i < 150; i++) proto.advance(1 / 60); proto.paint(1 / 60); if (proto.st().run.by[k] > 0) n++ } return n }), await r.evaluate(() => LORE.KEYS.length * 5))
  // 先陣は進む方向の前に、ほかは後ろに並ぶ。どの夜にも序盤の先陣がいる
  assert.deepEqual(await r.evaluate(() => { proto.save().mate = 'chochin'; let nights = 0; for (let i = 0; i < 60; i++) { proto.start(); const c = proto.st().run.cast; if (c.karakasa === 'koma' || c.hitotsu === 'rokuro') nights++ } const s = proto.st(), m = proto.me; s.troop.length = 0; for (const k of ['koma', 'oni', 'fox', 'kappa']) s.troop.push({ k, t: 0, fed: 0, x: m.x, z: m.z, cd: 1e9, age: 1, hop: 0, a: 0, face: 0, walk: 0 }); proto.stick.x = 1; proto.stick.z = 0; m.inv = 1e9; for (let i = 0; i < 150; i++) proto.advance(1 / 60); return [nights, ...proto.st().troop.map((a) => a.x > m.x)] }), [60, true, true, false, false])
  console.log('全妖怪×5段階の技、先陣の並び: OK')
  assert.deepEqual(errors, []); await b.close(); server.close()
})().catch((e) => { console.error(e); process.exit(1) })
