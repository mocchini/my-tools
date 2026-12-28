require('./server.cjs')
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict')
;(async () => {
  let browser = await chromium.launch({ channel: process.env.BROWSER || 'msedge' }),
    ctx = await browser.newContext({ hasTouch: true, viewport: { width: 360, height: 640 } }),
    p = await ctx.newPage(),
    errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('http://127.0.0.1:4189/my-tools/kids-game-land/')
  await p.evaluate(() => {
    state.level = 'hard'
    intro(games[20])
  })
  await p.locator('[data-do=all]').tap()
  assert.deepEqual(
    await p.evaluate(() =>
      areas.flatMap(([x, y], i) => {
        let g = document.querySelector('[data-i="' + i + '"]')
        let pt = new DOMPoint(x, y).matrixTransform(g.getScreenCTM())
        return document.elementFromPoint(pt.x, pt.y)?.closest('[data-i]') === g &&
          g.firstChild.isPointInFill(new DOMPoint(x, y))
          ? []
          : [prefs[i].name]
      }),
    ),
    [],
  )
  let destination = await p.evaluate(() => prefs.find((x) => prefLabel(x) === $('#piece').innerHTML).id)
  let point = await p.locator('[data-i="' + destination + '"] circle').boundingBox(),
    piece = await p.locator('#piece').boundingBox()
  // The label floats above the finger, so the finger lands 58px below the target.
  point.y += 58
  let dev = await ctx.newCDPSession(p)
  for (let [type, pt] of [
    ['touchStart', piece],
    ['touchMove', point],
    ['touchEnd', null],
  ])
    await dev.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: pt ? [{ x: pt.x + pt.width / 2, y: pt.y + pt.height / 2 }] : [],
    })
  await p.waitForTimeout(200)
  assert.equal(await p.evaluate(() => run.hits), 1)
  await p.evaluate(() => {
    function solve(wrong = false) {
      let id = prefs.find((x) => prefLabel(x) === $('#piece').innerHTML).id
      $('#piece').click()
      $('[data-i="' + (wrong ? (id + 1) % 47 : id) + '"]').dispatchEvent(
        new MouseEvent('click', { bubbles: true }),
      )
    }
    solve(true)
    for (let j = 1; j < 47; j++) solve()
    if (!$('#progress').textContent.includes('おさらい')) throw Error('map review')
    solve()
    $('[data-i="0"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    if (!$('#caption').innerText.includes('札幌')) throw Error('map read')
    $('#done').click()
    $('[data-do="again"]').click()
    if (!run.all) throw Error('all again')
    home()
  })
  console.log('touch drag, map 47, review, completed map, replay OK')
  await p.evaluate(async () => {
    state.voice = true
    window.speechSynthesis.getVoices = () => []
    let make = makeQuestion
    makeQuestion = (...args) => (window.q = make(...args))
    state.level = 'easy'
    voiceChecked = false
    intro(games[25])
    start()
    if ($('#transcript').textContent) throw Error('answer shown before the voice list was ready')
    await new Promise((r) => setTimeout(r, 1000))
    if (!$('#transcript').textContent) throw Error('voice fallback')
    for (let i = 0; i < 6; i++) {
      if (i === 5 && !$('#progress').textContent.includes('おさらい')) throw Error('review')
      let index = q.options.findIndex((x) => (i ? x === q.answer : x !== q.answer))
      $('#options [data-i="' + index + '"]').click()
      $('#next').click()
    }
    if (run || !record(games[25])) throw Error('finish')
    home()
    let voices = []
    window.speechSynthesis.getVoices = () => ['en-US', 'ja-JP'].map((lang) => ({ lang, localService: true }))
    window.SpeechSynthesisUtterance = class {}
    window.speechSynthesis.speak = (msg) => voices.push(msg.lang)
    intro(games[22])
    $('[data-do=read]').click()
    start()
    $('#options button').click()
    $('#en').click()
    $('#ja').click()
    if (voices.join() !== 'ja-JP,en-US,ja-JP') throw Error('lang')
    home()
    if (tones.size) throw Error('sound')
  })
  console.log('voice fallback, review, languages, oscillator cleanup OK')
  await p.evaluate(() => {
    intro(games[0])
    start()
  })
  let field = await p.locator('.field').boundingBox()
  await p.mouse.move(field.x + 56, field.y + 147)
  await p.mouse.down()
  await p.mouse.move(field.x + 260, field.y + 148, { steps: 6 })
  await p.mouse.up()
  assert(await p.evaluate(() => parseFloat($('.sprite').style.left) > 70))
  await p.evaluate(() => {
    home()
    state.level = 'easy'
    intro(games[8])
    start()
  })
  let road = await p.locator('.road').first().boundingBox()
  let dir = await p.evaluate(
    () => [...$('.maze').children].findIndex((b) => b.dataset.picture === '🔸') === 1,
  )
  await p.mouse.move(road.x + 10, road.y + 10)
  await p.mouse.down()
  await p.mouse.move(road.x + 10 + (dir ? 20 : 0), road.y + 10 + (dir ? 0 : 20))
  await p.mouse.up()
  assert.equal(await p.evaluate(() => run.moves), 1)
  console.log('basket mouse drag, maze swipe OK')
  await p.evaluate(() => {
    home()
    state.level = 'easy'
    state.sound = false
    for (let g of games) {
      intro(g)
      start()
      home()
    }
    if (state.recent.length !== 8) throw Error('recent')
    localStorage.setItem(
      key,
      JSON.stringify({
        level: 'xxx',
        fav: [false, 'constructor', 'fruit', 'fruit'],
        records: { fruiteasy: { score: '<x>' } },
      }),
    )
    let clean = read()
    if (clean.level !== 'easy' || clean.fav.join() !== 'fruit' || Object.keys(clean.records).length)
      throw Error('sanitize')
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('blocked')
      },
    })
    state = read()
    home()
    intro(games[1])
    start()
    run.end()
    if (screen !== 'result') throw Error('unavailable storage')
    home()
  })
  for (let [width, height] of [
    [640, 360],
    [844, 390],
    [360, 640],
    [390, 844],
    [1280, 860],
  ]) {
    await p.setViewportSize({ width, height })
    let issues = await p.evaluate(() => {
      let layout = []
      for (let g of games)
        for (let l of levels) {
          state.level = l
          intro(g)
          start()
          let h = document.documentElement.scrollHeight,
            w = document.documentElement.scrollWidth
          if (w > innerWidth || h > innerHeight + 1) layout.push(g.id + l + ' ' + w + 'x' + h)
          home()
        }
      return layout
    })
    console.log(width, issues)
    assert.deepEqual(issues, [])
  }
  console.log('errors', errors)
  assert.equal(errors.length, 0)
  await browser.close()
  process.exit()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
