require('./server.cjs')
const { chromium } = require('playwright-core')
const dest = (process.env.TEMP || require('node:os').tmpdir()) + '/kids-qa/'
;(async () => {
  let browser = await chromium.launch({ channel: 'msedge' }),
    p = await browser.newPage()
  p.on('pageerror', console.error)
  await p.goto('http://127.0.0.1:4189/my-tools/kids-game-land/')
  for (let [width, height] of [
    [1280, 860],
    [360, 640],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height })
    await p.evaluate(() => {
      filter = 0
      home()
    })
    await p.screenshot({ path: dest + 'home' + width + '.png', fullPage: width === 1280 })
    await p.evaluate(() => {
      filter = 5
      home()
    })
    await p.screenshot({ path: dest + 'learn' + width + '.png' })
    await p.evaluate(() => {
      state.level = 'hard'
      intro(games[20])
    })
    await p.screenshot({ path: dest + 'intro' + width + '.png' })
    await p.evaluate(() => {
      start()
      run.award()
      run.end()
    })
    await p.screenshot({ path: dest + 'result' + width + '.png' })
  }
  await p.evaluate(() => {
    home()
    album()
  })
  await p.screenshot({ path: dest + 'album.png' })
  await p.setViewportSize({ width: 1000, height: 1024 })
  await p.evaluate(() => {
    document.body.innerHTML =
      '<div style="display:grid;grid-template-columns:repeat(6,1fr);text-align:center">' +
      flags.map((f) => '<div>' + flag(f) + f.ja + '</div>').join('') +
      '</div>'
    document.querySelectorAll('.flag svg').forEach((el) => (el.style.height = '88px'))
  })
  await p.screenshot({ path: dest + 'flags.png' })
  await browser.close()
  process.exit()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
