// Run from kids-game-land. Each output is rendered directly from vector geometry.
const { chromium } = require('playwright-core')
const fs = require('node:fs')
function artwork({ small = false, scale = 1, radius = 0 } = {}) {
  const gradient = (id, a, b) =>
    `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
  const star = `<path d="M0-45Q5-45 8-38L19-18 42-14Q54-11 45-2L28 14 32 38Q33 49 22 44L0 32-22 44Q-33 49-32 38L-28 14-45-2Q-54-11-42-14L-19-18-8-38Q-5-45 0-45Z" fill="url(#sun)"/>`
  const ear = `<ellipse rx="49" ry="107" fill="#fff"/><ellipse rx="25" ry="77" fill="url(#pink)"/>`
  const sparkle = `<path d="M0-26Q3-3 23 0Q3 3 0 26Q-3 3-23 0Q-3-3 0-26" fill="#fff"/>`
  const head = `<g transform="rotate(-7 256 261)">
<g transform="translate(176 127) rotate(-14)">${ear}</g>
<g transform="translate(332 127) rotate(13)">${ear}</g>
<path d="M69 294C69 200 150 141 256 141S443 200 443 294C443 382 357 422 256 422S69 382 69 294" fill="url(#fur)"/>
<g fill="#ff859d"><ellipse cx="137" cy="313" rx="35" ry="20"/><ellipse cx="375" cy="313" rx="35" ry="20"/></g>
<g fill="#392b50"><ellipse cx="179" cy="275" rx="${small ? 29 : 22}" ry="${small ? 35 : 29}"/><ellipse cx="333" cy="275" rx="${small ? 29 : 22}" ry="${small ? 35 : 29}"/></g>
<g fill="white"><circle cx="173" cy="265" r="7"/><circle cx="327" cy="265" r="7"/></g>
<path d="M225 294Q254 335 287 294" stroke="#392b50" stroke-width="${small ? 22 : 14}" stroke-linecap="round" fill="none"/>
<g transform="translate(372 172) rotate(13) scale(1.12)"><g transform="translate(0 6)" stroke="#ff9f20" stroke-width="5">${star}</g>${star}<path d="M-6-19L1-32" stroke="#fff8bc" stroke-width="7" stroke-linecap="round"/></g>
</g>`
  const pad = `<g transform="translate(256 413)">
<path d="M-128-12Q-111-66-54-48Q0-34 54-48Q111-66 128-12L144 35Q150 79 112 80Q94 80 60 47H-60Q-94 80-112 80Q-150 79-144 35Z" fill="#c83364"/>
<path d="M-128-21Q-111-75-54-57Q0-43 54-57Q111-75 128-21L144 26Q150 70 112 71Q94 71 60 38H-60Q-94 71-112 71Q-150 70-144 26Z" fill="url(#pad)"/>
<path d="M-110-37Q-92-59-57-48Q0-34 57-48Q92-59 110-37" fill="none" stroke="#ffb7ae" stroke-width="7" stroke-linecap="round"/>
<path d="M-105-5H-53M-79-31V21" stroke="#433460" stroke-width="21" stroke-linecap="round"/>
<circle cx="63" cy="7" r="17" fill="#5b3580"/><circle cx="63" cy="3" r="16" fill="#72eeff"/>
<circle cx="94" cy="-17" r="17" fill="#983b6c"/><circle cx="99" cy="-21" r="16" fill="#ffea55"/>
<g fill="url(#fur)"><ellipse cx="-142" cy="-4" rx="31" ry="43" transform="rotate(-25 -142 -4)"/><ellipse cx="142" cy="-4" rx="31" ry="43" transform="rotate(25 142 -4)"/></g></g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs>${gradient('sky', '#27cdff', '#5244ef')}${gradient('fur', '#fff', '#ffeff1')}${gradient('pink', '#ff809e', '#ffd3cb')}${gradient('pad', '#ff8477', '#fa3966')}${gradient('sun', '#fff45c', '#ffc122')}</defs>
<rect width="512" height="512" rx="${radius}" fill="url(#sky)"/>
${small ? '' : `<g transform="translate(${scale < 0.8 ? 95 : 60} 182)">${sparkle}</g><g transform="translate(${scale < 0.8 ? 426 : 466} 258) scale(.75)">${sparkle}</g><g transform="translate(${scale < 0.8 ? '395 133' : '438 99'}) scale(.54) rotate(12)">${star}</g><g transform="translate(${scale < 0.8 ? '87 336' : '54 365'}) scale(.42) rotate(-18)">${star}</g>`}
<g transform="translate(256 256) scale(${scale}) translate(-256 ${small ? -219 : -256})">${head}${small ? '' : pad}</g></svg>`
}
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge' })
  try {
    const p = await browser.newPage()
    await p.addScriptTag({ path: 'art.js' })
    async function render(file, width, height, html) {
      await p.setViewportSize({ width, height })
      await p.evaluate((markup) => {
        document.body.style = 'margin:0;overflow:hidden'
        document.body.innerHTML = markup
      }, html)
      await p.screenshot({ path: file, omitBackground: true })
    }
    const tiny = artwork({ small: true, scale: 1.1, radius: 115 })
    fs.writeFileSync('favicon.svg', tiny)
    for (const size of [16, 32, 48]) await render('favicon-' + size + '.png', size, size, tiny)
    for (const size of [192, 512])
      await render('icon-' + size + '.png', size, size, artwork({ radius: 106, scale: 0.96 }))
    await render('apple-touch-icon.png', 180, 180, artwork({ scale: 0.94 }))
    await render('icon-maskable-512.png', 512, 512, artwork({ scale: 0.73 }))
    let title = await p.evaluate(() => logo())
    await render(
      'share.png',
      1200,
      630,
      `<div style="height:100vh;background:radial-gradient(#ffffff66 3px,transparent 4px) 0 0/42px 42px,linear-gradient(145deg,#a1ecff,#6ec8ff);display:flex;align-items:center;justify-content:space-evenly"><div style="width:450px;filter:drop-shadow(0 16px 0 #3377b240)">${artwork({ radius: 110, scale: 0.94 })}</div><div style="width:630px;text-align:center">${title}<div style="display:inline-block;background:#fff;border-radius:55px;padding:14px 38px;color:#305296;font:bold 39px Meiryo,sans-serif;box-shadow:0 8px #367fc544;margin-top:32px">9ジャンル・50のゲーム</div></div></div>`,
    )
  } finally {
    await browser.close()
  }
})()
