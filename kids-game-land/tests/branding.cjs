require('./server.cjs')
const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge' })
  const ctx = await browser.newContext(),
    p = await ctx.newPage()
  const url = 'http://127.0.0.1:4189/my-tools/kids-game-land/'
  let errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  ctx.on('request', (r) => {
    if (!r.url().startsWith(url)) errors.push(r.url())
  })
  await p.goto(url)
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await p.reload()
  const verify = async (offline) => {
    let data = await p.evaluate(async (offline) => {
      let manifest = await (await fetch('./manifest.webmanifest')).json()
      let icons = [
        ...manifest.icons,
        ...Array.from(document.querySelectorAll('link[rel*="icon"]'), (l) => ({
          src: l.href,
          sizes: l.sizes.value,
        })),
      ]
      if (!offline)
        icons.push({
          src: './' + document.querySelector('[property="og:image"]').content.split('/').pop(),
          sizes: '1200x630',
        })
      return Promise.all(
        icons.map(async ({ src, sizes }) => {
          const i = new Image()
          i.src = src
          await i.decode()
          const size = i.naturalWidth + 'x' + i.naturalHeight
          if (sizes !== 'any' && sizes !== size) throw Error(src + size)
          return src.split('/').pop()
        }),
      )
    }, offline)
    console.log(offline ? 'offline' : 'online', data)
    assert.equal(data.length, offline ? 8 : 9)
  }
  await verify(false)
  await ctx.setOffline(true)
  await p.reload()
  await verify(true)
  assert.deepEqual(errors, [])
  await browser.close()
  process.exit()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
