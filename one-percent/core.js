'use strict'
const $ = (s, r = document) => r.querySelector(s)
const rand = (n) => Math.floor(Math.random() * n)
const pick = (a) => a[rand(a.length)]
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const mix = (a) => {
  const b = [...a]
  for (let i = b.length - 1; i; i--) {
    const j = rand(i + 1)
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const el = (html, parent) => {
  const t = document.createElement('template')
  t.innerHTML = html.trim()
  const n = t.content.firstChild
  parent?.append(n)
  return n
}
const phone = $('#phone'), stageEl = $('#stage'), over = $('#over'), fx = $('#fx'), toast = $('#toast')

// ---- pictures
const mail = '<svg viewBox="0 0 40 32"><path d="M3 4h34v18H18l-8 8v-8H3z" fill="#171d3a"/><path d="M10 10h20M10 16h13" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>'
const icons = {
  on: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M3 9h4l6-5v16l-6-5H3z"/><path d="M16 8q3 4 0 8M19 5q5 7 0 14" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
  off: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M3 9h4l6-5v16l-6-5H3z"/><path d="M16 9l6 6M22 9l-6 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5l-7 7 7 7"/></svg>',
}
// The lit window far away is home. It goes dark when the battery dies.
function scene(home = true) {
  const win = []
  for (let i = 0; i < 26; i++) {
    const x = 14 + ((i * 61) % 372), y = 352 + ((i * 37) % 86)
    win.push(`<rect x="${x}" y="${y}" width="7" height="9" fill="${i % 5 ? '#2c3873' : '#5463b0'}"/>`)
  }
  const star = Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 300}" r="${i % 4 ? 0.9 : 1.6}" fill="#aab4ee"/>`).join('')
  return `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice">
  <defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#0d1231"/><stop offset=".55" stop-color="#28357c"/><stop offset="1" stop-color="#4a57ab"/></linearGradient>
  <radialGradient id="l"><stop stop-color="#ffd56b" stop-opacity=".75"/><stop offset="1" stop-color="#ffd56b" stop-opacity="0"/></radialGradient></defs>
  <rect width="400" height="800" fill="url(#g)"/>${star}
  <path d="M0 400q60-60 130-30t120-20 150 30v200H0z" fill="#1b2559"/>
  <path d="M0 372h34v-30h40v46h30v-22h46v30h34v-40h30v36h50v-26h40v34h34v-40h62v240H0z" fill="#141c48"/>${win.join('')}
  ${home ? '<circle cx="292" cy="380" r="46" fill="url(#l)"/><path d="M270 382l22-19 22 19v26h-44z" fill="#0d1335"/><rect x="284" y="383" width="16" height="14" fill="#ffd86f"/>' : '<path d="M270 382l22-19 22 19v26h-44z" fill="#0d1335"/><rect x="284" y="383" width="16" height="14" fill="#1a2250"/>'}
  <path d="M0 470h400" stroke="#0b1030" stroke-width="3"/><path d="M0 500h400M0 516h400" stroke="#8791cf" stroke-width="3"/>
  ${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 32 - 10} 494l-8 30" stroke="#0b1030" stroke-width="6"/>`).join('')}
  <path d="M0 540h400v260H0z" fill="#5c6399"/><path d="M0 540h400v12H0z" fill="#d9def8"/><path d="M0 566h400v14H0z" fill="#ffc43d"/>
  <path d="M0 640h400M90 580L20 800M200 580v220M310 580l70 220" stroke="#4a5186" stroke-width="3"/>
  <ellipse cx="78" cy="640" rx="120" ry="36" fill="#ffd56b" opacity=".28"/><circle cx="78" cy="352" r="110" fill="url(#l)"/>
  <path d="M74 350h8v290h-8z" fill="#0b1030"/><path d="M48 360q30-44 60 0z" fill="#0b1030"/><path d="M56 360h44l-6 12H62z" fill="#ffe9a8"/>
  <g transform="translate(150 508)"><ellipse cx="24" cy="112" rx="34" ry="8" fill="#3c4378"/><path d="M12 108l4-50h20l4 50h-10l-4-34-4 34z" fill="#151b3d"/><path d="M8 66q0-40 18-40t18 40z" fill="#f4432c"/><circle cx="26" cy="14" r="14" fill="#f5cfae"/><path d="M11 14q0-18 17-17 14 1 13 15-10-8-18-4-6 8-12 6z" fill="#151b3d"/><path d="M34 42l14-10" stroke="#f4432c" stroke-width="9" stroke-linecap="round"/><rect x="45" y="18" width="11" height="18" rx="2" fill="#dff" transform="rotate(12 50 26)"/></g></svg>`
}
$('#scene').innerHTML = scene()

// ---- sound
let save = { best: null, wins: 0, mode: 'easy', mute: false, far: 0, got: {}, met: {} }
try {
  save = Object.assign(save, JSON.parse(localStorage.getItem('one-percent-v1') || '{}'))
} catch {}
const keep = () => {
  try {
    localStorage.setItem('one-percent-v1', JSON.stringify(save))
  } catch {}
}
let ac
function beep(f = 660, d = 0.08, type = 'square', v = 0.05, at = 0) {
  if (save.mute) return
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)()
    if (ac.state === 'suspended') ac.resume()
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at
    o.type = type
    o.frequency.setValueAtTime(f, t)
    g.gain.setValueAtTime(v, t)
    g.gain.exponentialRampToValueAtTime(0.0005, t + d)
    o.connect(g).connect(ac.destination)
    o.start(t)
    o.stop(t + d)
  } catch {}
}
const chime = (...n) => n.forEach((f, i) => beep(f, 0.16, 'triangle', 0.09, i * 0.08))
const buzz = (ms) => {
  try {
    navigator.vibrate?.(ms)
  } catch {}
}

// ---- run
// Every stage may spend 0.10% of the battery. What is left over carries on.
const SHARE = 0.1
let run = null
function paintBar() {
  const v = run ? run.power : 1
  $('#pct').textContent = v.toFixed(2) + '%'
  $('#batt b').style.width = clamp(v, 0, 1) * 100 + '%'
  $('#batt').className = run && v < (run.kind === 'solo' ? 0.03 : 0.12) ? 'low' : ''
  const min = 41 + (run ? run.at : 0)
  $('#clock').textContent = run?.kind === 'far' || run?.kind === 'solo' ? '23:59' : '23:' + min
  $('#quit').hidden = !run
}
function say(text) {
  toast.innerHTML = ''
  el('<span></span>', toast).textContent = text
  clearTimeout(say.t)
  say.t = setTimeout(() => (toast.innerHTML = ''), 1500)
}
// One stage at a time. Listeners, timers and loops all end with it.
function context(k, s) {
  const c = {
    k, s, live: true, ends: [], loops: [], w: stageEl.clientWidth, h: stageEl.clientHeight,
    on(node, types, fn) {
      for (const t of types.split(' ')) {
        node.addEventListener(t, fn, { passive: false })
        c.ends.push(() => node.removeEventListener(t, fn))
      }
    },
    later(ms, fn) {
      let left = ms / 1000
      const f = (dt) => {
        left -= dt
        if (left > 0) return
        c.loops.splice(c.loops.indexOf(f), 1)
        fn()
      }
      c.loops.push(f)
    },
    every(fn) {
      c.loops.push(fn)
    },
    // One finger at a time, wherever it goes after it lands on the node.
    drag(node, { down, move, up }) {
      let id = null, px, py
      c.on(node, 'pointerdown', (e) => {
        e.preventDefault()
        if (id !== null) return
        id = e.pointerId
        px = e.clientX
        py = e.clientY
        down?.(e)
      })
      c.on(window, 'pointermove', (e) => {
        if (e.pointerId !== id) return
        const dx = e.clientX - px, dy = e.clientY - py
        px = e.clientX
        py = e.clientY
        move?.(e, dx, dy)
      })
      c.on(window, 'pointerup pointercancel', (e) => {
        if (e.pointerId !== id) return
        id = null
        if (c.live) up?.(e)
      })
    },
    hurt(text, cost = 0.02) {
      if (!c.live) return
      run.power -= cost
      run.miss++
      say(text)
      beep(130, 0.22, 'sawtooth', 0.06)
      buzz(60)
      const n = el('<div class="hurt">−' + cost.toFixed(2) + '%</div>', fx)
      setTimeout(() => n.remove(), 900)
      stageEl.classList.remove('shake')
      void stageEl.offsetWidth
      stageEl.classList.add('shake')
    },
    good(f = 720) {
      beep(f, 0.07, 'triangle', 0.1)
    },
    at(e) {
      const r = stageEl.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top]
    },
    done() {
      if (!c.live) return
      c.close()
      chime(660, 880, 1175)
      toast.innerHTML = ''
      save.got[s.id] = (save.got[s.id] ?? 0) + 1
      keep()
      const r = run, next = k + 1
      run.at = next
      if (run.kind === 'far') {
        run.power = Math.min(1, run.power + 0.06)
        run.speed *= 1.035
      }
      setTimeout(() => {
        if (run !== r) return
        if (r.kind === 'solo') soloDone(s)
        else if (r.kind === 'trip' && next === steps.length) ending()
        else intro(next)
      }, s.hold ?? 260)
    },
    close() {
      c.live = false
      c.ends.forEach((f) => f())
      c.loops = []
    },
  }
  return c
}
let ctx = null, last = 0, frozen = false
function frame(t) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.05, (t - last) / 1000 || 0)
  last = t
  if (!ctx?.live || frozen) return
  run.power -= (SHARE / ctx.s.time) * run.speed * dt
  run.sec += dt
  if (run.power < (run.kind === 'solo' ? 0.03 : 0.12) && (run.warn = (run.warn ?? 0) + dt) > 0.8) {
    run.warn = 0
    beep(880, 0.06, 'square', 0.03)
  }
  for (const f of [...ctx.loops]) if (ctx.live) f(dt)
  if (ctx.live && run.power <= 0) {
    run.power = 0
    die()
  }
  paintBar()
}
requestAnimationFrame(frame)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && ctx?.live) pause()
})
function pause() {
  frozen = true
  over.innerHTML = '<div class="dead" style="background:#000c"><h2>ひとやすみ</h2><p>電池は減りません</p><button class="pill" id="res">つづける</button><button class="pill sub" id="top">題名へもどる</button></div>'
  $('#res').onclick = () => {
    over.innerHTML = ''
    frozen = false
  }
  $('#top').onclick = run?.kind === 'solo' ? book : title
}
// Prefer the obstacles that were met least often, so a new run brings new ones.
function choose(pool, avoid) {
  const list = mix(pool.filter((g) => g !== avoid))
  return list.sort((p, q) => (save.met[p.id] ?? 0) - (save.met[q.id] ?? 0))[0]
}
function start() {
  const kind = save.mode === 'far' ? 'far' : 'trip'
  run = { kind, at: 0, power: kind === 'far' ? 0.4 : 1, speed: save.mode === 'hard' ? 1.2 : 1, sec: 0, miss: 0, falls: 0, plan: [], fresh: 0 }
  if (kind === 'trip') run.plan = steps.map((_, i) => choose(games.filter((g) => g.step === i)))
  intro(0)
}
function solo(g) {
  run = { kind: 'solo', at: 0, power: SHARE, speed: 1, sec: 0, miss: 0, falls: 0, plan: [g], fresh: 0 }
  intro(0)
}
function intro(k) {
  if (run.kind === 'far') run.plan[k] ??= choose(games, run.plan[k - 1])
  const s = run.plan[k], again = !!save.met[s.id], r = run
  if (!again) run.fresh++
  save.met[s.id] = (save.met[s.id] ?? 0) + 1
  keep()
  run.at = k
  frozen = false
  ctx = null
  paintBar()
  $('#scene').innerHTML = scene()
  stageEl.innerHTML = ''
  const long = Math.max(...s.order.split('<br>').map((t) => t.length)), size = Math.min(54, (phone.clientWidth - 54) / long)
  const count = { trip: `${k + 1} / ${steps.length}　`, far: `${k + 1}個目　`, solo: '練習　' }[run.kind]
  over.innerHTML = `<div class="call"><b>${count}${steps[s.step]}</b><h2 style="font-size:${size}px">${s.order}</h2><p>${s.note}</p>${again ? '' : '<span class="new">はじめての邪魔</span>'}</div>`
  beep(440, 0.1, 'square', 0.05)
  let gone = false
  const go = () => {
    if (gone || run !== r) return
    gone = true
    clearTimeout(t)
    over.innerHTML = ''
    ctx = context(k, s)
    s.play(stageEl, ctx)
  }
  const t = setTimeout(go, again ? 1300 : 2300)
  setTimeout(() => $('.call')?.addEventListener('pointerdown', go), 350)
}
function die() {
  const s = ctx.s, k = ctx.k, kind = run.kind
  ctx.close()
  run.falls++
  toast.innerHTML = ''
  beep(300, 0.5, 'sawtooth', 0.07)
  beep(90, 0.7, 'sawtooth', 0.07, 0.15)
  buzz([80, 60, 200])
  stageEl.innerHTML = ''
  // The window at home goes dark.
  $('#scene').innerHTML = scene(false)
  if (kind === 'far') return farEnd(k)
  const hard = save.mode === 'hard' && kind === 'trip'
  over.innerHTML = `<div class="dead"><div class="hole"></div><h2>電池が切れました</h2><p>${s.end}</p><button class="pill" id="re">${kind === 'solo' ? 'もう一度練習する' : hard ? '最初からやりなおす' : 'ここからやりなおす'}</button><button class="pill sub" id="top">${kind === 'solo' ? '一覧へもどる' : '題名へもどる'}</button></div>`
  $('#re').onclick = () => {
    if (kind === 'solo') solo(s)
    else if (hard) {
      const falls = run.falls
      start()
      run.falls = falls
    } else {
      run.power = Math.max(0.2, 1 - SHARE * k)
      intro(k)
    }
  }
  $('#top').onclick = kind === 'solo' ? book : title
}
function farEnd(n) {
  const best = n > save.far
  if (best) save.far = n
  keep()
  over.innerHTML = `<div class="dead"><div class="hole"></div><h2>${n}個の邪魔を<br>越えた</h2><p>${best && n ? '新記録！' : '記録　' + save.far + '個'}</p><button class="pill" id="re">もう一度</button><button class="pill sub" id="top">題名へもどる</button></div>`
  $('#re').onclick = start
  $('#top').onclick = title
}
function soloDone(s) {
  stageEl.innerHTML = ''
  over.innerHTML = `<div class="dead"><h2>突破！</h2><p>${s.name}　残り ${run.power.toFixed(2)}%</p><button class="pill" id="re">もう一度練習する</button><button class="pill sub" id="top">一覧へもどる</button></div>`
  $('#re').onclick = () => solo(s)
  $('#top').onclick = book
}
function clear() {
  ctx?.close()
  ctx = run = null
  frozen = false
  stageEl.innerHTML = toast.innerHTML = fx.innerHTML = ''
  $('#scene').innerHTML = scene()
  paintBar()
}
const known = () => games.filter((g) => save.met[g.id]).length
function book() {
  clear()
  const cell = (g) => {
    const n = save.got[g.id] ?? 0
    return save.met[g.id] ? `<button data-g="${g.id}" class="${n ? '' : 'met'}">${g.name}<small>${n ? '突破 ' + n + '回' : 'まだ突破できず'}</small></button>` : '<button class="no" disabled>？？？<small style="color:inherit">まだ会っていない</small></button>'
  }
  over.innerHTML = `<div class="book"><h2>邪魔の一覧</h2><p>会った邪魔　${known()} / ${games.length}<br>押すと、その邪魔だけを練習できます。</p>${steps.map((t, i) => `<h3>${t}</h3><div class="trio">${games.filter((g) => g.step === i).map(cell).join('')}</div>`).join('')}<button class="pill sub" id="top">題名へもどる</button></div>`
  over.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => solo(games.find((g) => g.id === b.dataset.g))))
  $('#top').onclick = title
}
function title() {
  clear()
  const best = [save.best == null ? '' : `最高 ${save.best.toFixed(2)}%`, save.far ? `どこまでも ${save.far}個` : ''].filter(Boolean).join('<br>')
  over.innerHTML = `<div class="title"><h1>残り1%で<br>送りたい</h1><p>「今から帰る」と送るだけ。<br>でも、このスマホは送らせてくれない。</p><div class="foot"><div class="modes"><button data-m="easy">気軽に<small>その場で再挑戦</small></button><button data-m="hard">本気で<small>切れたら最初</small></button><button data-m="far">どこまでも<small>何個いける？</small></button></div><button class="pill" id="go">電源を入れる</button><div class="ends"><button class="link" id="list">邪魔の一覧 ${known()} / ${games.length}</button><p class="best">${best}</p></div></div></div>`
  const mark = () => over.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === save.mode))
  over.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => {
    save.mode = b.dataset.m
    keep()
    mark()
    beep(600, 0.05)
  }))
  mark()
  $('#go').onclick = start
  $('#list').onclick = book
}

