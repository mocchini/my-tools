// A player with clumsy timing on a virtual clock. Every canvas game has to be winnable and has to end.
// node tests/play.cjs [ids] [runs] [clumsiness]
require('./server.cjs')
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER || 'msedge' }),
    p = await browser.newPage({ viewport: { width: 390, height: 760 } }),
    errors = []
  p.on('pageerror', (e) => errors.push(e.stack))
  await p.addInitScript(() => {
    const frames = new Map()
    let id = 0,
      now = performance.now() + 1000
    window.requestAnimationFrame = (f) => (frames.set(++id, f), id)
    window.cancelAnimationFrame = (i) => frames.delete(i)
    window.tickOnce = (ms) => {
      const due = [...frames.values()]
      frames.clear()
      now += ms
      due.forEach((f) => f(now))
    }
  })
  await p.goto('http://127.0.0.1:4189/my-tools/kids-game-land/')
  await p.evaluate(require('./bots.cjs'))
  const all = await p.evaluate(() => {
    state.sound = state.voice = false
    window.playBot = (id, d, slop = 1) => {
      home()
      state.level = levels[d]
      intro(getGame(id))
      start()
      const c = run,
        ended = botPlay(id, slop)
      if (!ended) home()
      const rating =
        c.rating ??
        (c.tries
          ? c.miss === 0
            ? 3
            : c.miss <= c.tries * 0.4
              ? 2
              : 1
          : c.score >= c.goal * 0.8
            ? 3
            : c.score >= c.goal * 0.4
              ? 2
              : 1)
      return [ended, c.score, c.goal, rating, Math.round(c.elapsed / 1000), c.miss]
    }
    return Object.keys(bots)
  })
  const ids = process.argv[2] ? process.argv[2].split(',') : all,
    runs = +process.argv[3] || 2,
    slop = +(process.argv[4] ?? 1)
  let bad = 0
  for (const id of ids)
    for (let d = 0; d < 3; d++) {
      const out = []
      for (let i = 0; i < runs; i++)
        out.push(await p.evaluate(([id, d, s]) => playBot(id, d, s), [id, d, slop]))
      const avg = (k) => Math.round((out.reduce((a, r) => a + r[k], 0) / runs) * 10) / 10,
        ok = out.every((r) => r[0] && r[1] > 0)
      if (!ok) bad++
      console.log(
        (ok ? '  ' : '✗ ') + id.padEnd(8),
        d,
        'score',
        avg(1),
        '/',
        avg(2),
        'stars',
        avg(3),
        'sec',
        avg(4),
        'miss',
        avg(5),
      )
      if (errors.length) {
        console.log(errors.splice(0)[0])
        bad++
      }
    }
  assert.equal(bad, 0)
  console.log('every canvas game can be finished')
  await browser.close()
  process.exit()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
