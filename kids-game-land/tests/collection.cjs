require('./server.cjs')
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict')
const dest = (process.env.TEMP || require('node:os').tmpdir()) + '/kids-qa/'
;(async () => {
  let browser = await chromium.launch({ channel: process.env.BROWSER || 'msedge' })
  let ctx = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } }),
    p = await ctx.newPage(),
    errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('http://127.0.0.1:4189/my-tools/kids-game-land/')
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await p.evaluate(() => {
    if (document.body.innerText.includes('さい〜') || document.querySelectorAll('article').length !== 100)
      throw Error('home')
    let legacy = { stars: 2, plays: 1, moves: 0, time: 44, score: 120, miss: 1 }
    localStorage.setItem(
      key,
      JSON.stringify({
        level: 'normal',
        fav: ['fruit', 'flag'],
        records: { fruitnormal: legacy, molenormal: legacy },
      }),
    )
  })
  await ctx.setOffline(true)
  await p.reload()
  await p.evaluate(async () => {
    if (state.fav.join() !== 'fruit,flag' || record(games[0])?.score !== 120 || genreReady(1))
      throw Error('migration')
    await Promise.all(
      [...decals, './japan.svg'].map(async (src) => {
        let i = new Image()
        i.src = src
        await i.decode()
        if (!i.naturalWidth) throw Error(src)
      }),
    )
    state.sound = false
    intro(games[1])
    start()
    run.award()
    run.end()
    if (document.querySelectorAll('.reward img').length !== 2) throw Error('bonus')
  })
  await p.reload()
  await p.locator('.album').tap()
  await p.waitForTimeout(150)
  await p.screenshot({ path: dest + 'stickers.png' })
  assert.equal(await p.locator('.unlocked').count(), 1)
  await p.locator('.albumHead button').tap()
  await p.locator('[data-do="level hard"]').tap()
  await p.locator('.album').tap()
  assert.equal(await p.locator('.unlocked').count(), 0)
  await p.locator('.albumHead button').tap()
  await p.locator('[data-do="filter 6"]').tap()
  await p.screenshot({ path: dest + 'sport.png' })
  await p.evaluate(() => {
    intro(games[20])
    start(true)
  })
  let bad = await p.evaluate(() => {
    let failures = []
    for (let p of prefs) {
      let [x, y] = areas[p.id],
        g = $('[data-i="' + p.id + '"]')
      let sel = $('#atlas select')
      sel.value = p.id === 46 ? 9 : p.r + 1
      sel.dispatchEvent(new Event('change', { bubbles: true }))
      let pt = new DOMPoint(x, y).matrixTransform(g.getScreenCTM())
      if (document.elementFromPoint(pt.x, pt.y)?.closest('[data-i]') !== g) failures.push(p.name)
    }
    return failures
  })
  await p.locator('[data-area="0"]').tap()
  await p.locator('#atlas select').selectOption('3')
  await p.screenshot({ path: dest + 'kanto.png' })
  await p.evaluate(() => {
    for (let j = 0; j < 47; j++) {
      let id = prefs.find((x) => prefLabel(x) === $('#piece').innerHTML).id
      $('#piece').click()
      $('[data-i="' + id + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    }
  })
  await p.locator('#atlas select').selectOption('3')
  await p.screenshot({ path: dest + 'complete.png' })
  console.log('zoom', bad)
  assert.deepEqual(bad, [])
  await p.evaluate(() => {
    intro(games[38])
    start()
  })
  let box = await p.locator('.field').boundingBox()
  await p.mouse.move(box.x + 100, box.y + 80)
  await p.mouse.down()
  await p.waitForTimeout(250)
  await p.mouse.up()
  console.log('old save, offline SVG, reward, album reload, level isolation, space input', errors)
  assert.deepEqual(errors, [])
  await browser.close()
  process.exit()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
