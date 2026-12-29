require('./server.cjs')
const { chromium } = require('playwright-core')
;(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER || 'msedge' })
  const p = await browser.newPage({ viewport: { width: 360, height: 640 } })
  await p.goto('http://127.0.0.1:4189/my-tools/kids-game-land/')
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await p.reload()
  await p.context().setOffline(true)
  await p.reload()
  console.log(
    await p.evaluate(async () => {
      state.sound = state.voice = false
      await Promise.all(
        Object.keys(pictures).map(async (key) => {
          const im = new Image()
          im.src = pictureURL(key)
          await im.decode().catch(() => {
            throw Error('offline ' + key)
          })
        }),
      )
      let parts = 0,
        stars = 0
      function play(id) {
        intro(getGame(id))
        start()
      }
      for (let d = 0; d < 3; d++) {
        state.level = levels[d]
        const names = new Set()
        for (let i = 0; i < 30; i++) {
          play('paint')
          const name = $('#progress').textContent
          names.add(name)
          for (const b of document.querySelectorAll('.flower [data-i]')) {
            const r = b.getBoundingClientRect()
            let found = false
            for (let y = 2; y < r.height && !found; y += 3)
              for (let x = 2; x < r.width; x += 3) {
                if (document.elementFromPoint(x + r.left, y + r.top) === b) {
                  found = true
                  break
                }
              }
            if (!found) throw Error('unreachable ' + name + ' ' + b.dataset.i)
            b.dispatchEvent(new MouseEvent('click', { bubbles: true }))
            parts++
          }
          if ($('#board .primary').disabled) throw Error(name)
        }
        if (names.size !== 30) throw Error('paint repeats')
        const shapes = new Set()
        for (let i = 0; i < 30; i++) {
          play('trace')
          const buttons = [...document.querySelectorAll('.sky button')]
          shapes.add(
            buttons
              .map((b) => b.style.cssText)
              .sort()
              .join(),
          )
          for (const b of buttons) {
            const r = b.getBoundingClientRect()
            if (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) !== b)
              throw Error('star ' + i)
            b.click()
            stars++
          }
          if (run.hits !== buttons.length) throw Error('trace')
        }
        if (shapes.size !== 30) throw Error('star repeats')
        for (let i = 0; i < 31; i++) {
          play('pixel')
          const cells = [...document.querySelectorAll('.pixels button')]
          document.querySelectorAll('.pixelSample i').forEach((b, j) => {
            if (b.style.background !== 'white')
              for (let k = 0; k < 4 && cells[j].style.background !== b.style.background; k++) cells[j].click()
          })
          if (!run.hits) throw Error('pixel ' + i)
        }
      }
      const scenes = new Set()
      for (let i = 0; i < 30; i++) {
        play('swap')
        const art = $('.sample svg')
        art.firstElementChild.remove()
        scenes.add(art.innerHTML)
      }
      if (scenes.size !== 30) throw Error('swap repeats')
      return { parts, stars, scenes: scenes.size, offline: Object.keys(pictures).length }
    }),
  )
  await browser.close()
  process.exit(0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
