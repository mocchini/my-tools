// Games without a time limit, versus stacking and their records.
require('./server.cjs')
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER || 'msedge' }),
    ctx = await browser.newContext({ hasTouch: true, viewport: { width: 360, height: 640 } }),
    p = await ctx.newPage(),
    errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() => {
    const frames = new Map()
    let id = 0,
      now = performance.now() + 1000
    window.requestAnimationFrame = (fn) => (frames.set(++id, fn), id)
    window.cancelAnimationFrame = (i) => frames.delete(i)
    window.advance = (ms) => {
      for (let i = 0; i < ms; i += 50) {
        const due = [...frames.values()]
        frames.clear()
        now += 50
        due.forEach((fn) => fn(now))
      }
    }
  })
  await p.goto('http://127.0.0.1:4189/my-tools/kids-game-land/')
  const result = await p.evaluate(() => {
    state.sound = state.voice = false
    const problems = [],
      size = (n) => {
        if (
          document.documentElement.scrollWidth > innerWidth ||
          document.documentElement.scrollHeight > innerHeight + 1
        )
          problems.push('layout ' + n)
      }
    let plays = 0
    for (const id of endlessGames)
      for (let d = 0; d < 3; d++) {
        const g = getGame(id),
          name = id + d
        state.level = levels[d]
        intro(g)
        size('intro ' + name)
        const b = $('[data-do="endless"]')
        if (!b) problems.push('no button ' + name)
        b.click()
        const c = run
        if (!c.endless || c.limit) problems.push('limit ' + name)
        // Far beyond the usual number of turns.
        for (let i = 0; i < 24 && run === c; i++) c.award(true, 10)
        advance(3000)
        size(name)
        if (id === 'merge') {
          if (c.lives !== null || $('#clock').firstChild.alt !== '♾️') problems.push('jar ' + name)
          pause()
          $('[data-do="finish"]').click()
        } else {
          let guard = 0
          while (!c.over && run === c && guard++ < 5) c.award(false)
          if (!c.over) problems.push('hearts ' + name)
          advance(1500)
          // Quizzes wait for the button under the last answer.
          if (run === c && c.manual) c.end()
        }
        if (screen !== 'result' || !endlessRecord(g) || record(g)) problems.push('result ' + name)
        size('result ' + name)
        plays++
      }
    // Real play: 15 questions in a row, then three mistakes.
    state.level = 'easy'
    const make = makeQuestion
    let q
    makeQuestion = (...a) => (q = make(...a))
    intro(getGame('math'))
    start('endless')
    const tap = (right) => {
      const i = q.options.findIndex((x) => (x === q.answer) === right)
      $('#options [data-i="' + i + '"]').click()
      $('#next').click()
    }
    for (let i = 0; i < 15; i++) tap(true)
    if (!$('#progress').textContent.includes('16')) problems.push('math stops')
    for (let i = 0; i < 3; i++) tap(false)
    if (screen !== 'result' || endlessRecord(getGame('math')).score < 150) problems.push('math end')
    makeQuestion = make
    // The block tower keeps sliding down.
    intro(getGame('tower'))
    start('endless')
    for (let i = 0; i < 6000 && run.hits < 20; i++) {
      const blocks = [...document.querySelectorAll('.block')],
        last = blocks.at(-1),
        under = blocks.at(-2)
      if (!under || Math.abs(parseFloat(last.style.left) - parseFloat(under.style.left)) < 6)
        $('.field').dispatchEvent(
          new PointerEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 300 }),
        )
      advance(50)
    }
    const tops = [...document.querySelectorAll('.block')].map((b) => parseFloat(b.style.top))
    if (run.hits < 20 || Math.min(...tops) < 20 || tops.length > 12)
      problems.push('tower ' + run.hits + ' ' + tops)
    home()
    // Two players: the one who lets an animal fall loses, and nothing is recorded.
    for (const mode of ['two', 'cpu']) {
      intro(getGame('animals'))
      $('[data-do="' + mode + '"]').click()
      const c = run
      let count = 0
      for (let i = 0; i < 400 && run === c; i++) {
        if (c.zoo.mode() === 'hold' && !(mode === 'cpu' && c.zoo.animals.length % 2))
          c.zoo.drop(count++ < 2 ? -0.8 + count : 2.7)
        advance(300)
      }
      const title = $('h2')?.textContent
      if (screen !== 'result' || !/かち/.test(title) || record(getGame('animals')))
        problems.push(mode + ' ' + title)
      size('versus ' + mode)
      $('[data-do="again"]').click()
      if (run.versus !== mode) problems.push('again ' + mode)
      home()
    }
    // Air hockey for two: both sides follow their own finger, and the clock ends the match.
    intro(getGame('hockey'))
    if ($('[data-do="cpu"]')) problems.push('hockey has a robot button')
    $('[data-do="two"]').click()
    size('hockey two')
    const f = $('.field'),
      r = f.getBoundingClientRect(),
      k = f.clientHeight / 560
    const hold = (type, id, x, y) =>
      f.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: id,
          clientX: r.left + x * k,
          clientY: r.top + y * k,
        }),
      )
    hold('pointerdown', 1, 120, 60)
    hold('pointerdown', 2, 260, 520)
    advance(1000)
    const [red, blue] = run.peek().bats
    if (Math.abs(red.x - 120) > 5 || Math.abs(blue.x - 260) > 5 || red.y > 280 || blue.y < 280)
      problems.push('hockey fingers')
    advance(95000)
    if (screen !== 'result' || !/かち|ひきわけ/.test($('h2').textContent) || record(getGame('hockey')))
      problems.push('hockey result ' + screen)
    home()
    return { plays, problems }
  })
  console.log(JSON.stringify(result))
  assert.deepEqual(result.problems, [])
  await p.reload()
  assert(
    await p.evaluate(
      () => ((state.level = 'hard'), endlessRecord(getGame('run')).score > 0 && !record(getGame('run'))),
    ),
  )
  assert.deepEqual(errors, [])
  console.log('endless, versus and records OK')
  await browser.close()
  process.exit()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
