// 使い方: node tests/check.cjs [通しで遊ぶ回数] [反応の遅さ。大きいほど下手、既定5]
const { chromium } = require('playwright-core'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert')
const ROOT = path.join(__dirname, '..'), RUNS = +process.argv[2] || 0, SLOW = +process.argv[3] || 5
const TYPES = { js: 'text/javascript', css: 'text/css', html: 'text/html', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' }
const server = http.createServer((q, r) => { const n = q.url.split('?')[0].slice(1) || 'index.html'; fs.readFile(path.join(ROOT, n), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[n.split('.').pop()] || 'text/plain' }); r.end(d) }) })
// 弾を避け、群れを囲み、札を拾う自動操作
const bot = (o={})=>{const {me}=proto,s=proto.st(),B=proto.b;let ang=bot.a||0;
  if(!bot.tgt){const q=s.packs.filter(q=>!q.bad&&!bot.used?.has(q.t+q.vx)&&q.y>H0*.33&&q.y<H0*.8&&q.x>50&&q.x<310).sort((a,b)=>Math.hypot(a.x-me.x,a.y-me.y)-Math.hypot(b.x-me.x,b.y-me.y))[0];if(q&&(bot.wait=(bot.wait||0)-1/60)<=0){bot.tgt=q.t+q.vx;bot.a=Math.atan2(me.y-q.y,me.x-q.x);bot.turn=0}}
  let gx=180+Math.sin(s.time*.5)*70,gy=H0*.8,sp=o.speed||300;
  const it=s.items.filter(i=>i.k!=='shard'&&i.y>H0*.3).sort((a,b)=>Math.hypot(a.x-me.x,a.y-me.y)-Math.hypot(b.x-me.x,b.y-me.y))[0];if(it){gx=it.x;gy=it.y}
  let circling=false;if(bot.tgt){const q=s.packs.find(q=>q.t+q.vx===bot.tgt);if(!q||bot.turn>7.3||q.y>H0-46){(bot.used??=new Set()).add(bot.tgt);bot.tgt=null;bot.wait=o.wait??.5}else{const d=Math.hypot(me.x-q.x,me.y-q.y);if(d<62||bot.turn){bot.a+=sp/48/60;bot.turn+=sp/48/60}gx=q.x+Math.cos(bot.a)*48;gy=q.y+Math.sin(bot.a)*48;circling=true}}
  let best=1e9,bx=me.x,by=me.y;const m=sp*1.25/60;
  for(let k=0;k<17;k++){const a=k/16*6.283,r=k===16?0:m,x=Math.max(12,Math.min(348,me.x+Math.cos(a)*r)),y=Math.max(54,Math.min(H0-22,me.y+Math.sin(a)*r));let c=Math.hypot(x-gx,y-gy)*(circling?.9:.35);
   if(!o.blind){for(let i=0;i<B.n();i++){for(const t of[.05,.18,.32]){const X=B.bx[i]+B.vx[i]*t-x,Y=B.by[i]+B.vy[i]*t-y,q=X*X+Y*Y;if(q<260)c+=(260-q)*(t<.1?2.2:1)}}
   for(const f of [...s.foes,...(s.boss?[{x:s.boss.x,y:s.boss.y,b:1}]:[])]){const q=Math.hypot(f.x-x,f.y-y),R=f.b?80:36;if(q<R)c+=(R-q)*14}}
   if(c<best){best=c;bx=x;by=y}}
  proto.walk(bx,by)}
const play = (slow, limit) => {
  const { me } = proto; let hold
  for (let k = 0; k < limit; k++) {
    const s = proto.st(); if (s.mode === 'end') return true
    const any = (q) => { const n = [...document.querySelectorAll(q)]; return n[(Math.random() * n.length) | 0] }
    if (s.mode === 'choose') { (any('#cards .card:not(:disabled)') || any('#foot button:not(:disabled)')).click(); continue }
    if (s.mode === 'route') { any('#nodes button:not(:disabled)').click(); continue }
    if (!hold || k % slow === 0) { const { x, y } = me; bot({ speed: slow * 300, wait: 0.7 }); hold = [(me.x - x) / slow + (Math.random() - 0.5), (me.y - y) / slow + (Math.random() - 0.5)]; me.x = x; me.y = y }
    proto.walk(me.x + hold[0], me.y + hold[1]); proto.tick()
  }
  return false
}
;(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${server.address().port}/`
  const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errors = []
  const open = async (test) => { const c = await b.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); if (test) await p.addInitScript(() => { window.TEST = 1 }); await p.goto(url); await ready(p); return [p, c] }
  const ready = (p) => p.waitForFunction(() => document.body.dataset.mode === 'title', null, { timeout: 60000 }), mode = (p) => p.evaluate(() => document.body.dataset.mode)
  const [p, c] = await open()
  assert.deepEqual(await p.evaluate(async () => { await document.fonts.load('16px DotGothic16', '夜'); await document.fonts.load('16px "Yuji Syuku"', '光'); return [document.fonts.check('16px DotGothic16', '夜'), document.fonts.check('16px "Yuji Syuku"', '光')] }), [true, true])
  await p.tap('[data-bird=owl]'); await p.tap('#play'); assert.equal(await mode(p), 'route')
  await p.tap('#nodes button:not(:disabled)'); await p.waitForTimeout(800); assert.equal(await mode(p), 'play')
  await p.tap('#stop'); assert.equal(await mode(p), 'rest'); await p.tap('#quit'); assert.match(await p.textContent('#play'), /続きから.*梟/)
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => 1)); await c.setOffline(true); await p.reload(); await ready(p); await p.tap('#play'); assert.equal(await mode(p), 'route')
  await p.tap('#nodes button:not(:disabled)'); await p.evaluate(() => { for (let i = 0; i < 6000 && proto.st().mode === 'play'; i++) { proto.me.life = 5; proto.me.inv = 9; proto.step(1 / 60) } })
  assert.equal(await mode(p), 'choose'); await p.tap('.card'); assert.equal(await mode(p), 'route'); assert.equal(await p.evaluate(() => Object.keys(proto.run().b).length), 1)
  console.log('画面の流れ、保存、オフライン起動: OK')
  if (RUNS) {
    const [q] = await open(true); await q.evaluate(`window.H0=proto.st().H;window.bot=${bot};window.play=${play}`)
    for (let i = 0; i < RUNS; i++) console.log(await q.evaluate(([i, slow]) => { const s = proto.save(), all = Object.keys(ROGUE.BIRDS); s.run = null; s.birds = all; s.bird = all[i % all.length]; bot.tgt = null; bot.used = new Set(); proto.start(); const done = play(slow, 90000), r = proto.run(); if (!done) throw Error('終わらない'); return `${ROGUE.BIRDS[r.bird].name} ${r.won ? 'クリア' : r.row + 1 + '段目で敗北'} 被弾${r.hits}` }, [i, SLOW]))
  }
  assert.deepEqual(errors, []); await b.close(); server.close()
})().catch((e) => { console.error(e); process.exit(1) })
