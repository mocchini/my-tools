// Run with Node, playwright-core and Microsoft Edge. Nothing here ships in the app cache.
require('./server.cjs')
const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict'),
  fs = require('node:fs')
const url = 'http://127.0.0.1:4189/my-tools/kids-game-land/'
const dest = (process.env.TEMP || require('node:os').tmpdir()) + '/kids-qa/'
fs.mkdirSync(dest, { recursive: true })
;(async () => {
  let browser = await chromium.launch({ channel: process.env.BROWSER || 'msedge' }),
    ctx = await browser.newContext({ hasTouch: true }),
    p = await ctx.newPage(),
    errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  ctx.on('request', (r) => {
    if (!r.url().startsWith(url)) errors.push(r.url())
  })
  ctx.on('response', (r) => {
    if (!r.ok()) errors.push(r.status() + r.url())
  })
  await p.goto(url)
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await p.reload()
  await p.evaluate(() => {
    function check(b, s) {
      if (!b) throw Error(s)
    }
    check(
      games.length === 80 &&
        new Set(games.map((g) => g.id)).size === 80 &&
        new Set(games.map((g) => g.s)).size === 80 &&
        games.every((g) => g.description && g.howTo && g.cat && g.mount),
      'games',
    )
    for (let [a, n, keys] of [
      [prefs, 47, ['name', 'kana', 'city', 'id']],
      [flags, 68, ['ja', 'en', 'city', 'code']],
      [words, 193, ['en', 'pic']],
      [alphabet, 26, []],
    ]) {
      check(a.length === n, 'count ' + a.length)
      for (let k of keys) check(new Set(a.map((x) => x[k])).size === n, 'dupes ' + k)
    }
    check(new Set(prefs.map((p) => p.x + '-' + p.y)).size === 47, 'map')
    check(alphabet.join('') === 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abc')
    for (let g of games.filter((g) => [11, 13, 14, 15, 16, 17, 21, 22, 23, 24, 25].includes(g.i)))
      for (let d = 0; d < 3; d++)
        for (let i = 0; i < 200; i++) {
          let q = makeQuestion(g.id, d, i)
          check(
            q.options.length >= 2 &&
              !JSON.stringify(q).includes('undefined') &&
              !q.options.includes(undefined),
            g.id + ' missing',
          )
          if (!q.tiles)
            check(
              new Set(q.options).size === q.options.length && q.options.includes(q.answer),
              g.id + ' invalid',
            )
          else check(q.options.slice().sort().join() === q.tiles.slice().sort().join(), 'tiles')
        }
  })
  console.log('Data OK, 6600 questions')
  await p.setViewportSize({ width: 360, height: 640 })
  await p.locator('.heart').first().tap()
  await p.locator('[data-do="level hard"]').tap()
  await p.locator('[data-do="sound"]').tap()
  await p.locator('[data-do="open map"]').tap()
  await p.locator('[data-do="start"]').tap()
  await p.locator('#piece').tap()
  let target = await p.evaluate(() => prefs.find((x) => prefLabel(x) === $('#piece').innerHTML).id)
  await p.locator('[data-i="' + target + '"] circle').tap()
  assert.equal(await p.evaluate(() => run.hits), 1)
  await p.locator('.hud button').first().tap()
  await p.locator('dialog [data-do="home"]').tap()
  await p.reload()
  assert(
    await p.evaluate(
      () => state.level === 'hard' && !state.sound && state.fav[0] === 'bone' && state.recent[0] === 'map',
    ),
  )
  await p.evaluate(() => {
    intro(games[5])
    start()
    run.award()
    run.end()
  })
  await ctx.setOffline(true)
  await p.reload()
  assert(
    await p.evaluate(
      () => record(games[5]).score === 10 && record(games[5]).stars === 1 && games.length === 80,
    ),
  )
  await p.evaluate(() => localStorage.setItem(key, '{oops'))
  await p.reload()
  assert(await p.evaluate(() => state.level === 'easy' && !state.fav.length))
  await ctx.setOffline(false)
  console.log('tap, reload, offline, recovery OK')
  await p.addInitScript(() => {
    let seed = 233
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    let frames = new Map(),
      id = 0,
      now = performance.now() + 1000
    window.requestAnimationFrame = (fn) => {
      frames.set(++id, fn)
      return id
    }
    window.cancelAnimationFrame = (i) => frames.delete(i)
    window.advance = (ms) => {
      for (let i = 0; i < ms; i += 50) {
        let due = [...frames.values()]
        frames.clear()
        now += 50
        due.forEach((fn) => fn(now))
      }
    }
    window.pending = () => frames.size
  })
  await p.reload()
  // the digging game cuts its outlines from the pictures, which load on their own time
  let ready = () => p.evaluate(() => Promise.all(buried.flat().map((k) => picture(pictureURL(k)).decode())))
  await ready()
  await p.evaluate(() => {
    state.sound = false
    state.voice = false
    let original = makeQuestion
    makeQuestion = (...args) => (window.currentQ = original(...args))
    let shuffle = mix
    mix = (a) => {
      let b = shuffle(a)
      if (chosen?.id === 'pairs' && screen === 'play') window.deck = b
      return b
    }
    window.checkSize = (name) => {
      const raw = document.getElementById('app').textContent.match(/\p{Emoji_Presentation}/u)
      if (raw) throw Error('Raw pictogram ' + name + ' ' + raw[0])
      let w = document.documentElement.scrollWidth,
        h = document.documentElement.scrollHeight
      if (w > innerWidth || (screen !== 'home' && h > innerHeight + 1)) window.layout.push([name, w, h])
    }
    window.layout = []
    window.doClick = (s) => {
      let e = $(s)
      if (!e) throw Error('missing ' + s)
      if (e.click) e.click()
      else e.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    }
    window.playOne = (i, d, finishGame = true) => {
      let g = games[i],
        name = g.id + d
      state.level = levels[d]
      intro(g)
      checkSize('intro ' + name)
      doClick('[data-do="start"]')
      advance(650)
      checkSize(name)
      function pictureText(el) {
        return [...el.childNodes].map((x) => x.alt ?? x.textContent).join('')
      }
      let buttons = () => [...document.querySelectorAll('[data-i]')]
      let tap = (i) => doClick('[data-i="' + i + '"]')
      let hit = (b) =>
        b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 120, clientY: 240 }))
      if (!finishGame) return
      let c = run
      let keyTap = (k) => doClick('[data-key="' + k + '"]')
      let down = () => hit($('.field'))
      // canvas units to the screen, and a finger that follows a list of points
      let client = ([x, y]) => {
        let r = $('.field').getBoundingClientRect(),
          k = $('.field').clientHeight / 560
        return { clientX: r.left + x * k, clientY: r.top + y * k }
      }
      let draw2 = (list, ms = 0) => {
        let fire = (type, q, el = $('.field')) =>
          el?.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, buttons: 1, ...client(q) }))
        fire('pointerdown', list[0])
        if (ms) advance(ms)
        for (let q of list.slice(1)) if (run === c) fire('pointermove', q)
        if (run === c) fire('pointerup', list.at(-1), window)
      }
      let num = (s) => parseInt($(s).textContent)
      let multiple = (count, fn) => {
        for (let j = 0; j < count && run; j++) {
          fn(j)
          advance(750)
        }
      }
      switch (g.id) {
        case 'merge':
          // Easy overflows a single column; the others use the finish button.
          for (let j = 0; j < (d ? 25 : 400) && run === c; j++) {
            let r = $('.field').getBoundingClientRect(),
              clientX = r.left + r.width * (d ? 0.15 + 0.35 * (j % 3) : 0.5)
            for (let type of ['pointerdown', 'pointerup'])
              $('.field').dispatchEvent(new PointerEvent(type, { bubbles: true, clientX, clientY: 300 }))
            advance(700)
          }
          if (d && run === c) doClick('.finish')
          else if (!d && run === c) throw Error('no overflow')
          break
        case 'water':
          solveWater(run.water.tubes, run.water.cap).flat().forEach(tap)
          break
        case 'cars':
          for (let j = 0; j < 200 && run; j++) {
            let cars = run.lot(),
              n = 4 + d
            let taken = new Set(cars.filter((o) => !o.gone).flatMap((o) => carCells(o).map(String)))
            let i = cars.findIndex((o) => !o.gone && !carPath(o, n).some((q) => taken.has(String(q))))
            if (i >= 0) tap(i)
            else if (cars.some((o) => !o.gone)) throw Error('stuck lot')
            advance(300)
          }
          break
        case 'triple':
          for (let j = 0; j < 400 && run === c; j++) {
            let open = run.pile().filter((o) => o.open)
            open.sort((a, b) => b.match - a.match)
            if (open.length) tap(open[0].i)
            advance(1000)
          }
          break
        case 'gates':
          for (let j = 0; j < 400 && run; j++) {
            let o = run.gate()
            if (o) {
              let r = $('.field').getBoundingClientRect()
              $('.field').dispatchEvent(
                new PointerEvent('pointermove', {
                  buttons: 1,
                  clientX: r.left + r.width * (o[0].sum > o[1].sum ? 0.2 : 0.8),
                }),
              )
            }
            advance(200)
          }
          if (record(g).miss) throw Error('gate')
          break
        case 'hero':
          multiple(3 + d, () => {
            for (let k = 0; k < 3 + d; k++) {
              let { n, foes } = run.foes()
              tap(foes.findIndex((f) => !f.gone && f.v < n))
            }
          })
          break
        case 'order':
          run.list.forEach((x) =>
            buttons()
              .find((b) => b.textContent === x)
              .click(),
          )
          break
        case 'kata':
          multiple(3, () => {
            for (let b of [...document.querySelectorAll('.left')]) {
              b.click()
              ;[...document.querySelectorAll('.right')]
                .find((q) => q.textContent === toKatakana(b.textContent))
                .click()
            }
          })
          break
        case 'word':
          multiple(4 + d, () => {
            for (let x of run.word())
              buttons()
                .find((b) => !b.disabled && b.textContent === x)
                .click()
          })
          break
        case 'write':
          doClick('[data-script="' + ((d * 2 + (innerWidth > 1000)) % 7) + '"]')
          advance(100)
          multiple(3 + d, () => {
            let canvas = $('canvas'),
              r = canvas.getBoundingClientRect()
            for (let y = 0; y <= r.height && canvas.isConnected; y += 12)
              ['pointerdown', 'pointermove'].forEach((type, k) =>
                canvas.dispatchEvent(
                  new PointerEvent(type, {
                    bubbles: true,
                    buttons: 1,
                    clientX: r.left + k * r.width,
                    clientY: r.top + y,
                  }),
                ),
              )
          })
          break
        case 'kick':
          multiple(5 + d * 2, () => {
            down()
            advance(500)
          })
          break
        case 'save':
          tap(0)
          break
        case 'pong':
        case 'ski':
          $('.field').dispatchEvent(new PointerEvent('pointermove', { buttons: 1, clientX: 135 }))
          break
        case 'bowl':
          multiple(4 + d, () => {
            down()
            advance(850)
            if ($('.aim').textContent.includes('もう')) {
              down()
              advance(850)
            }
          })
          break
        case 'swim':
          multiple(16 + d * 8, (j) => keyTap(j % 2))
          break
        case 'paint':
          buttons().forEach((_, i) => tap(i))
          keyTap('done')
          break
        case 'pixel': {
          let sample = [...document.querySelectorAll('.pixelSample i')]
          sample.forEach((b, i) => {
            if (b.style.background !== 'white')
              for (let k = 0; k < 4 && buttons()[i].style.background !== b.style.background; k++) tap(i)
          })
          break
        }
        case 'trace':
          buttons().forEach((_, i) => tap(i))
          break
        case 'music':
          for (let j = 0; j < [6, 10, 16][d]; j++) keyTap(j % 5)
          keyTap('done')
          break
        case 'dress':
          multiple(3 + d, () => {
            let items = pictureText($('.wish')).split('　')[1].split(' ')
            items.forEach((x, i) => {
              for (let k = 0; k < 4 && pictureText(document.querySelectorAll('.closet span')[i]) !== x; k++)
                keyTap(i + '+')
            })
            keyTap('ok')
          })
          break
        case 'cake':
          multiple(3 + d, () => {
            for (let x of pictureText($('.wish')).split(' '))
              [...document.querySelectorAll('.toppings button')].find((b) => pictureText(b) === x).click()
          })
          break
        case 'space':
          down()
          break
        case 'dig':
          multiple(3 + d, () => buttons().forEach((b) => b.click()))
          break
        case 'tower':
          for (let j = 0; j < 400 && run; j++) {
            let x = parseFloat([...document.querySelectorAll('.block')].at(-1).style.left)
            if (Math.abs(x - 50) < 10) down()
            advance(50)
          }
          break
        case 'pond': {
          let n = d + 4
          function find(i) {
            if (i === 0) return []
            for (let k of [i - 1, i - n])
              if (k >= 0 && Math.abs((k % n) - (i % n)) < 2 && pictureText(buttons()[k]) !== '💧') {
                let a = find(k)
                if (a) return [k, ...a]
              }
          }
          find(n * n - 1).forEach(tap)
          break
        }
        case 'light':
          for (let j = 0; j < 10 && !run.hits; j++) {
            keyTap('hint')
            doClick('.selected')
          }
          break
        case 'pipes':
          for (let j = 0; j < 200 && !run.hits; j++) {
            keyTap('hint')
            doClick('.selected')
            advance(850)
            if (!run) break
          }
          break
        case 'shop':
          multiple(3 + d, () => {
            keyTap('show')
            for (let x of pictureText($('.wish')).split(' ').slice(1))
              buttons()
                .find((b) => pictureText(b) === x)
                .click()
          })
          break
        case 'cash':
          multiple(4 + d, () => {
            let amount = num('#board h2')
            for (let b of [...document.querySelectorAll('.coins button')].reverse())
              while (amount >= +b.textContent) {
                amount -= +b.textContent
                b.click()
              }
          })
          break
        case 'garden':
          for (let i = 0; i < 2 + d; i++)
            for (let t = 0; t < 3 + d; t++) {
              let icon = pictureText(document.querySelectorAll('.plants small')[i * 2])
              ;[...document.querySelectorAll('.gear button')].find((b) => pictureText(b) === icon).click()
              keyTap(i)
            }
          break
        case 'clean':
          for (let b of [...document.querySelectorAll('.sprite')]) if (litter.includes(pictureText(b))) hit(b)
          break
        case 'cook':
          multiple(3 + d, () => {
            keyTap('flip')
            advance(1400)
            keyTap('flip')
          })
          break
        case 'bone':
          multiple(3 + d, () => {
            let s = c.peek()
            draw2(s.points.map(s.at))
            advance(100)
            draw2(s.inner.map(s.at))
            advance(950)
          })
          break
        case 'scratch':
          multiple(4 + d, () => {
            let s = c.peek(),
              [x, y] = s.card
            if (s.mode === 'guess') {
              draw2([
                [x + 40, y + 60],
                [x + 200, y + 220],
              ])
              draw2([s.box(s.options.indexOf(s.answer))])
            } else
              for (let q of s.panels.slice(0, 3))
                draw2(
                  [10, 28, 46, 64, 82].flatMap((v) => [
                    [x + q.x + 4, y + q.y + v],
                    [x + q.x + 84, y + q.y + v],
                  ]),
                )
            advance(600)
          })
          break
        case 'blocks':
          multiple(3, (j) => {
            if (j === 0) while (c.peek().pieces.some((q) => !q.at) && c.hits < 1) keyTap('hint')
            else
              for (let q of c.peek().pieces) {
                let s = c.peek(),
                  t = s.slot(q)
                draw2([
                  [t.x, t.y],
                  [
                    s.board[0] + (q.home[0] + q.w / 2) * s.size,
                    s.board[1] + (q.home[1] + q.h / 2) * s.size + 58,
                  ],
                ])
              }
          })
          break
        case 'link':
          multiple(3 + d, (j) => {
            let s = c.peek()
            if (j === 0) s.answer.forEach(() => keyTap('hint'))
            else s.answer.forEach((l) => draw2(l.map(s.mid)))
          })
          break
        case 'pour':
          for (let j = 0; j < 160 && run === c; j++) {
            let s = c.peek()
            if (s.mode === 'draw') {
              let dir = Math.sign(s.pail[0] - s.start[0]),
                shelf = s.bars.some((o) => o[0][1] === o[1][1]),
                low = Math.min(420, ...s.bars.filter((o) => o[0][0] === o[1][0]).map((o) => o[1][1])) - 34,
                a = [s.start[0] - dir * 34, shelf ? 96 : 120],
                b = [s.pail[0] - dir * (50 + (j % 8) * 14), low]
              keyTap('wipe')
              draw2(seq(20, (k) => [a[0] + ((b[0] - a[0]) * k) / 19, a[1] + ((b[1] - a[1]) * k) / 19]))
              keyTap('roll')
            }
            advance(1500)
          }
          break
        case 'crane':
          for (let j = 0; j < 40 && run === c; j++) {
            draw2([[200, 300]], 900 + (j % 4) * 500)
            advance(4000)
          }
          break
        case 'bubble':
          for (let j = 0; j < 300 && run === c; j++) {
            draw2([[c.peek().W / 2 + ((j * 53) % 300) - 150, 260]])
            advance(900)
          }
          if (run === c) c.end()
          break
        case 'double':
          for (let j = 0; j < 40 && run === c; j++) {
            let v = [
              [0, 60],
              [60, 0],
              [0, -60],
              [-60, 0],
            ][j % 4]
            draw2([
              [200, 300],
              [200 + v[0], 300 + v[1]],
            ])
            advance(250)
          }
          if (!c.moves) throw Error('double stays')
          if (run === c) keyTap('end')
          break
        case 'snake':
          for (let j = 0; j < 30 && run === c; j++) {
            let { body, food } = c.peek(),
              v =
                body[0][0] !== food[0]
                  ? [Math.sign(food[0] - body[0][0]) * 40, 0]
                  : [0, Math.sign(food[1] - body[0][1]) * 40]
            draw2([
              [200, 300],
              [200 + v[0], 300 + v[1]],
            ])
            advance(300)
          }
          if (run === c) {
            doClick('[data-do="pause"]')
            doClick('[data-do="finish"]')
          }
          break
        case 'drops':
          for (let j = 0; j < 400 && run === c; j++) {
            draw2([[100, 200]])
            draw2([
              [100, 200],
              [100 + ((j % 3) - 1) * 44, 200],
            ])
            draw2([
              [100, 200],
              [100, 260],
            ])
            advance(700)
          }
          if (run === c) c.end()
          break
        case 'breaker':
          for (let j = 0; j < 200 && run === c; j++) advance(500)
          if (run === c) c.end()
          break
        case 'hockey':
          for (let j = 0; j < 100 && run === c; j++) {
            let { puck } = c.peek()
            $('.field').dispatchEvent(
              new PointerEvent(j ? 'pointermove' : 'pointerdown', {
                bubbles: true,
                pointerId: 1,
                ...client([puck.x, Math.max(340, puck.y) + 60]),
              }),
            )
            advance(300)
          }
          advance(40000)
          break
        case 'animals':
          // Drop them near the edge until one falls.
          for (let j = 0; j < 60 && run === c; j++) {
            run.zoo.drop(2.6, j % 8)
            advance(900)
          }
          break
        case 'bike':
        case 'thread':
        case 'stick':
        case 'daruma':
        case 'climb':
        case 'fling':
        case 'chop':
          // Poor timing, so every game has to end by itself.
          for (let j = 0; j < 900 && run === c; j++) {
            $('.field').dispatchEvent(
              new PointerEvent('pointerdown', { bubbles: true, clientX: j % 3 ? 60 : 300, clientY: 300 }),
            )
            advance(100 + (j % 5) * 90)
            window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: 100, clientY: 300 }))
            advance(150 + (j % 4) * 120)
          }
          break
        case 'train': {
          let n = 4 + d,
            at = 0
          for (let j = 1; j <= 3 + d * 2; j++) {
            let t = buttons().findIndex((b) => b.textContent === String(j))
            while (at % n !== t % n) {
              at += Math.sign((t % n) - (at % n))
              tap(at)
            }
            while (at !== t) {
              at += Math.sign(t - at) * n
              tap(at)
            }
          }
          break
        }
        case 'fruit':
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
          break
        case 'fish':
        case 'balloon':
          hit($('.sprite'))
          break
        case 'mole':
          doClick('[data-points]')
          break
        case 'run':
        case 'beat':
          hit($('.field'))
          break
        case 'stop':
          for (let j = 0; j < [5, 8, 10][d]; j++) {
            hit($('#board'))
            advance(820)
          }
          break
        case 'swap': {
          let n = d + 2
          for (let j = 0; j < n * n; j++) {
            let at = buttons().findIndex((b) => {
              let v = b.firstChild.viewBox.baseVal
              return v.x === ((j % n) * 240) / n && v.y === (Math.floor(j / n) * 240) / n
            })
            if (at !== j) {
              tap(j)
              tap(at)
            }
          }
          break
        }
        case 'maze': {
          if (d) tap(4)
          let cells = [...$('.maze').children],
            n = Math.sqrt(cells.length)
          for (let j = 0; j < 200; j++) {
            let from = cells.findIndex((x) => pictureText(x) === c.walker),
              to = cells.findIndex((x) => pictureText(x) === '🔸')
            if (from === cells.length - 1) break
            if (to < 0) to = cells.length - 1
            tap([-1, -n, n, 1].indexOf(to - from))
          }
          break
        }
        case 'search':
          for (let j = 0; j < [5, 8, 10][d]; j++) {
            buttons()
              .find((b) =>
                d === 2 ? b.firstChild.tagName === 'SPAN' : $('#progress').innerHTML.includes(b.innerHTML),
              )
              .click()
            advance(550)
          }
          break
        case 'diff': {
          let a = buttons(),
            n = a.length / 2
          for (let j = 0; j < n; j++) if (a[j].innerHTML !== a[j + n].innerHTML) a[j].click()
          break
        }
        case 'sort':
          for (let j = 0; j < 4 * (d + 2); j++)
            tap(run.groups.indexOf(words.find((w) => w.pic === pictureText($('#thing'))).type))
          break
        case 'pairs':
          for (let x of new Set(deck)) {
            tap(deck.indexOf(x))
            tap(deck.lastIndexOf(x))
          }
          break
        case 'echo': {
          for (let j = 0; j < 5; j++) {
            let shown = [],
              prev
            for (let t = 0; t < 250 && !$('#progress').textContent.includes('まねして'); t++) {
              let b = $('.lit')
              if (b && b !== prev) shown.push(+b.dataset.i)
              prev = b
              advance(50)
            }
            if (j) shown = shown.slice(-(j + d + 2))
            for (let x of shown) {
              tap(x)
              advance(100)
            }
            advance(650)
          }
          break
        }
        case 'map':
          for (let j = 0; j < [8, 12, 20][d]; j++) {
            let target = prefs.find((p) => prefLabel(p) === $('#piece').innerHTML)
            doClick('#piece')
            tap(target.id)
          }
          doClick('#done')
          break
        default:
          for (let j = 0; j < 30 && run; j++) {
            let q = currentQ
            checkSize(name + 'q' + j)
            if (q.tiles)
              for (let x of q.tiles)
                buttons()
                  .find((b) => !b.disabled && pictureText(b) === x && b.closest('#options'))
                  .click()
            else doClick('#options [data-i="' + q.options.indexOf(q.answer) + '"]')
            checkSize(name + 'ans' + j)
            doClick('#next')
          }
      }
      advance(65000)
      if (run || screen !== 'result' || pending())
        throw Error('finish ' + name + ' ' + document.body.innerText)
      checkSize('result ' + name)
      doClick('[data-do="again"]')
      advance(150)
      if (!run || run === c || run.d !== d) throw Error('again')
      doClick('[data-do="pause"]')
      let t = run.elapsed
      advance(500)
      if (run.elapsed !== t) throw Error('pause')
      doClick('dialog [data-do="home"]')
      if (run || pending() || tones.size) throw Error('cleanup ' + name)
    }
  })
  for (let [width, height] of [
    [360, 640],
    [390, 844],
    [1280, 860],
  ]) {
    await p.setViewportSize({ width, height })
    await p.evaluate(() => {
      layout = []
      home()
      for (let j = 0; j < labels.length; j++) {
        filter = j
        home()
        checkSize('filter' + j)
      }
      filter = 0
    })
    for (let i = 0; i < 80; i++) {
      await p
        .evaluate((i) => {
          for (let d = 0; d < 3; d++) playOne(i, d)
        }, i)
        .catch((e) => {
          throw Error('game ' + i + ' ' + e.stack)
        })
    }
    await p.evaluate(() => {
      state.level = 'hard'
      state = read()
      album()
      if (
        $('.albumHead h2').textContent.indexOf('89 / 89') < 0 ||
        document.querySelectorAll('.genre .unlocked').length !== 9 ||
        new Set(decals).size !== 89
      )
        throw Error('album')
      modal.close()
    })
    console.log(width, '240 sessions', JSON.stringify(await p.evaluate(() => layout.slice(0, 20))))
    assert.equal(await p.evaluate(() => layout.length), 0)
    if (process.argv.includes('--shots')) {
      for (let i = 0; i < 80; i++) {
        await p.evaluate((i) => {
          playOne(i, 2, false)
          advance(1100)
        }, i)
        await p.screenshot({ path: dest + width + '-' + i + '.png' })
      }
    }
  }
  console.log('errors', errors.slice(0, 8))
  assert.equal(errors.length, 0)
  await browser.close()
  process.exit()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
