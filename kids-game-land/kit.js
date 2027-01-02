// Shared canvas, touch, effects and sounds for the action, sport and board games.
// The world is always 360 x 560 units and sits in the middle of the field.
const stamps = new Map()
function stamp(im, src, px) {
  if (!im.complete || !im.naturalWidth) return null
  const size = [48, 96, 160, 256, 420].find((v) => v >= px) || 640,
    key = size + src
  if (!stamps.has(key)) {
    const cv = document.createElement('canvas'),
      ratio = im.naturalHeight / im.naturalWidth
    cv.width = ratio > 1 ? Math.round(size / ratio) : size
    cv.height = ratio > 1 ? size : Math.round(size * ratio)
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height)
    stamps.set(key, cv)
  }
  return stamps.get(key)
}
const ease = {
  out: (t) => 1 - (1 - t) ** 3,
  back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
  inout: (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2),
}
// Steady random places for backgrounds.
const strew = (i, size, salt = 0) => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return (v - Math.floor(v)) * size
}
const mid = (a, b, t) => a + (b - a) * t
const fontFace = '"Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif'
const festive = ['#ff5f7a', '#ffc933', '#4cc96b', '#3ea6ff', '#b06cf2', '#ff944d']

function arena(el, c, paint = () => {}) {
  const area = field(el, 'arena'),
    cv = document.createElement('canvas'),
    g = cv.getContext('2d')
  area.append(cv)
  const A = (c.stage = { area, g, W: 360, H: 560, k: 1, freeze: 0, speed: 1 })
  let dpr = 1,
    back = null,
    shake = 0,
    bits = [],
    words = [],
    rings = []
  function fit() {
    const w = area.clientWidth || 360,
      h = area.clientHeight || 560
    dpr = Math.min(2, window.devicePixelRatio || 1)
    A.k = Math.min(w / 360, h / 560)
    A.ox = (w - 360 * A.k) / 2
    A.oy = (h - 560 * A.k) / 2
    // The visible edges of the world.
    A.x0 = -A.ox / A.k
    A.x1 = 360 - A.x0
    A.y0 = -A.oy / A.k
    A.y1 = 560 - A.y0
    cv.width = Math.round(w * dpr)
    cv.height = Math.round(h * dpr)
    back = null
  }
  fit()
  c.on(window, 'resize', fit)
  // Phones allow only so much canvas memory, so nothing outlives its game for long.
  if (stamps.size > 150) {
    for (const q of stamps.values()) q.width = q.height = 0
    stamps.clear()
  }
  c.release = () => {
    cv.width = cv.height = 0
    if (back) back.width = back.height = 0
    back = null
  }
  const world = (t, dx = 0, dy = 0) =>
    t.setTransform(A.k * dpr, 0, 0, A.k * dpr, (A.ox + dx) * dpr, (A.oy + dy) * dpr)
  // A background is drawn once and kept until the size or the scene changes.
  A.scene = (fn) => {
    paint = fn
    back = null
  }
  A.redraw = () => (back = null)
  A.begin = () => {
    if (!back) {
      back = document.createElement('canvas')
      back.width = cv.width
      back.height = cv.height
      const t = back.getContext('2d')
      world(t)
      A.g = t
      paint(A, t)
      A.g = g
    }
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalAlpha = 1
    g.clearRect(0, 0, cv.width, cv.height)
    g.drawImage(back, 0, 0)
    const q = shake * A.k
    world(g, (Math.random() - 0.5) * q, (Math.random() - 0.5) * q)
  }
  // Effects run on the real clock, the game on the returned one.
  A.tick = (dt) => {
    shake = shake < 0.4 ? 0 : shake * Math.exp(-dt * 9)
    for (const p of bits) {
      p.t -= dt
      p.v += p.g * dt
      p.x += p.u * dt
      p.y += p.v * dt
      p.a += p.s * dt
    }
    bits = bits.filter((p) => p.t > 0)
    for (const list of [words, rings]) for (const p of list) p.t += dt
    words = words.filter((p) => p.t < p.T)
    rings = rings.filter((p) => p.t < p.T)
    if (A.freeze > 0) {
      A.freeze -= dt
      return 0
    }
    return dt * A.speed
  }
  A.end = () => {
    world(g)
    for (const r of rings) {
      const t = r.t / r.T
      g.globalAlpha = 1 - t
      g.strokeStyle = r.color
      g.lineWidth = 7 * (1 - t) + 1
      g.beginPath()
      g.arc(r.x, r.y, r.r * ease.out(t), 0, 7)
      g.stroke()
    }
    for (const p of bits) {
      g.globalAlpha = Math.min(1, (p.t / p.T) * 2)
      if (p.token) A.pic(p.token, p.x, p.y, p.size, p.a)
      else if (p.round) A.dot(p.x, p.y, p.size * (0.4 + (0.6 * p.t) / p.T), p.color)
      else {
        g.save()
        g.translate(p.x, p.y)
        g.rotate(p.a)
        g.fillStyle = p.color
        g.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66)
        g.restore()
      }
    }
    for (const w of words) {
      const t = w.t / w.T,
        pop = t < 0.2 ? ease.back(t / 0.2) : 1
      g.globalAlpha = t > 0.7 ? (1 - t) / 0.3 : 1
      A.text(w.text, w.x, w.y - 26 * ease.out(t), Math.max(1, w.size * pop), w.color, w.line)
    }
    g.globalAlpha = 1
  }
  A.shake = (n) => (shake = Math.max(shake, n))
  A.burst = (x, y, colors = festive, n = 12, o = {}) => {
    colors = [colors].flat()
    const power = o.power || 190
    for (let i = 0; i < n; i++) {
      const a = o.angle === undefined ? Math.random() * 7 : o.angle + (Math.random() - 0.5) * (o.spread || 1),
        q = power * (0.35 + Math.random() * 0.75),
        T = (o.life || 0.65) * (0.7 + Math.random() * 0.6)
      bits.push({
        x,
        y,
        u: Math.cos(a) * q,
        v: Math.sin(a) * q,
        g: o.gravity ?? 420,
        t: T,
        T,
        a: Math.random() * 7,
        s: (Math.random() - 0.5) * 14,
        size: (o.size || 8) * (0.7 + Math.random() * 0.6),
        color: colors[i % colors.length],
        round: o.round,
        token: o.token,
      })
    }
    if (bits.length > 220) bits.splice(0, bits.length - 220)
  }
  A.ring = (x, y, color = '#fff', r = 42, T = 0.4) => rings.push({ x, y, color, r, T, t: 0 })
  A.say = (text, x = 180, y = 200, size = 26, color = '#fff', line = '#2b4168', T = 0.9) =>
    words.push({ text, x, y, size, color, line, T, t: 0 })
  A.party = () => {
    for (let i = 0; i < 5; i++)
      A.burst(40 + i * 70, 130 + (i % 2) * 70, festive, 11, { power: 260, life: 1.2, size: 10 })
  }
  A.image = (im, src, x, y, w, h, a = 0, flip = false, sx = 1, sy = 1) => {
    const q = stamp(im, src, Math.max(w, h) * A.k * dpr)
    if (!q || !w) return
    A.g.save()
    A.g.translate(x, y)
    if (a) A.g.rotate(a)
    A.g.scale(flip ? -sx : sx, sy)
    A.g.drawImage(q, -w / 2, -h / 2, w, h)
    A.g.restore()
  }
  A.pic = (token, x, y, size, a = 0, flip = false, sx = 1, sy = 1) => {
    const src = pictureURL(token)
    A.image(picture(src), src, x, y, size, size, a, flip, sx, sy)
  }
  A.art = (name, body, w, h, x, y, size, a = 0, flip = false, sx = 1, sy = 1) =>
    A.image(drawing(body, w, h), name, x, y, size, (size * h) / w, a, flip, sx, sy)
  A.text = (t, x, y, size = 24, color = '#fff', line = '#2b4168', align = 'center') => {
    const q = A.g
    q.font = '800 ' + size + 'px ' + fontFace
    q.textAlign = align
    q.textBaseline = 'middle'
    q.lineJoin = 'round'
    if (line) {
      q.lineWidth = size / 4.2
      q.strokeStyle = line
      q.strokeText(t, x, y)
    }
    q.fillStyle = color
    q.fillText(t, x, y)
  }
  A.box = (x, y, w, h, color, r = 8, line = '', width = 3) => {
    const q = A.g
    q.beginPath()
    q.roundRect(x, y, Math.max(0, w), Math.max(0, h), r)
    if (color) {
      q.fillStyle = color
      q.fill()
    }
    if (line) {
      q.strokeStyle = line
      q.lineWidth = width
      q.stroke()
    }
  }
  A.dot = (x, y, r, color, ry = r) => {
    A.g.fillStyle = color
    A.g.beginPath()
    A.g.ellipse(x, y, Math.max(0, r), Math.max(0, ry), 0, 0, 7)
    A.g.fill()
  }
  A.hoop = (x, y, r, color, width = 4, ry = r, from = 0, to = 7) => {
    A.g.strokeStyle = color
    A.g.lineWidth = width
    A.g.beginPath()
    A.g.ellipse(x, y, Math.max(0, r), Math.max(0, ry), 0, from, to)
    A.g.stroke()
  }
  A.line = (points, color, width = 4, close = false) => {
    const q = A.g
    if (!points.length) return
    q.strokeStyle = color
    q.lineWidth = width
    q.lineCap = q.lineJoin = 'round'
    q.beginPath()
    points.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p[0], p[1]))
    if (close) q.closePath()
    q.stroke()
  }
  A.shape = (points, color) => {
    const q = A.g
    q.fillStyle = color
    q.beginPath()
    points.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p[0], p[1]))
    q.closePath()
    q.fill()
  }
  A.shade = (top, bottom, y0 = A.y0, y1 = A.y1, stops = [top, bottom]) => {
    const f = A.g.createLinearGradient(0, y0, 0, y1)
    stops.forEach((v, i) => f.addColorStop(i / (stops.length - 1), v))
    A.g.fillStyle = f
    A.g.fillRect(A.x0 - 12, y0 - 12, A.x1 - A.x0 + 24, y1 - y0 + 24)
  }
  A.cloud = (x, y, k = 1, color = '#ffffffd9') => {
    for (const [dx, dy, r] of [
      [-24, 4, 15],
      [-6, -6, 21],
      [18, 2, 17],
      [0, 8, 16],
    ])
      A.dot(x + dx * k, y + dy * k, r * k, color)
  }
  A.at = (e) => {
    const r = cv.getBoundingClientRect()
    return [(e.clientX - r.left - A.ox) / A.k, (e.clientY - r.top - A.oy) / A.k]
  }
  // One finger: start, move and lift in world units.
  A.touch = (down, move = () => {}, up = () => {}) => {
    let id = null
    c.on(area, 'pointerdown', (e) => {
      if (id !== null && e.isTrusted) return
      id = e.pointerId
      if (e.isTrusted) area.setPointerCapture(id)
      down(...A.at(e), e)
    })
    c.on(area, 'pointermove', (e) => {
      if (id !== null && (!e.isTrusted || e.pointerId === id)) move(...A.at(e), e)
    })
    for (const type of ['pointerup', 'pointercancel'])
      c.on(window, type, (e) => {
        if (id === null || (e.isTrusted && e.pointerId !== id)) return
        id = null
        up(...A.at(e), e)
      })
  }
  // Move something by the distance the finger travels, so the finger never hides it.
  A.drag = (o, limit, gain = 1.25) => {
    let last = null
    A.touch(
      (x, y) => (last = [x, y]),
      (x, y) => {
        if (!last) return
        o.x = between(o.x + (x - last[0]) * gain, limit[0], limit[2])
        o.y = between(o.y + (y - last[1]) * gain, limit[1], limit[3])
        last = [x, y]
      },
      () => (last = null),
    )
    c.on(document, 'keydown', (e) => {
      const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (!v) return
      e.preventDefault()
      o.x = between(o.x + v[0] * 26, limit[0], limit[2])
      o.y = between(o.y + v[1] * 26, limit[1], limit[3])
    })
  }
  return A
}
// Several boards in a row. Each one is scored, and the stars come from all of them together.
function boards(c, list, build) {
  let at = 0
  c.goal = list.length * 100
  c.tally = []
  function next() {
    c.progress((at + 1 + ' / ' + list.length).replace(/^/, '🚩 '))
    c.moves0 = c.moves
    c.miss0 = c.miss
    c.time0 = c.elapsed
    build(list[at], at)
  }
  // `par` is the fewest moves a board needs; 0 counts mistakes instead.
  c.cleared = (par = 0, wait = 1300) => {
    const extra = par ? Math.max(0, c.moves - c.moves0 - par) / par : (c.miss - c.miss0) / 3,
      mark = extra <= 0.5 ? 3 : extra <= 1.5 ? 2 : 1
    c.tally.push(mark)
    c.score += 40 + mark * 20
    c.hits++
    showPicture($('#score'), '⭐ ' + c.score)
    jingle()
    at++
    if (at === list.length) {
      c.rating = Math.round(c.tally.reduce((a, b) => a + b, 0) / c.tally.length)
      c.later(wait + 200, c.end)
    } else c.later(wait, next)
  }
  next()
}
const well = (c, n) => {
  c.streak++
  gain(c, n)
}
// A mistake: a heart without a time limit, otherwise only a lower score.
function oops(c, msg = '') {
  if (c.endless) return c.award(false, 0, msg)
  c.miss++
  c.streak = 0
  note(200, 0.16, 'triangle', 0.12, 0, 130)
  if (state.buzz) navigator.vibrate?.(25)
}

// Sounds: a pitched note that can slide, and a burst of noise.
function voice(node, seconds, vol, delay) {
  const v = audioCtx.createGain(),
    t = audioCtx.currentTime + delay
  v.gain.setValueAtTime(vol, t)
  v.gain.exponentialRampToValueAtTime(0.0008, t + seconds)
  node.connect(v).connect(audioCtx.destination)
  tones.add(node)
  node.onended = () => tones.delete(node)
  return t
}
function awake() {
  if (!state.sound) return false
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)()
    if (audioCtx.state === 'suspended') audioCtx.resume()
    return true
  } catch {
    return false
  }
}
function note(hz, seconds = 0.15, type = 'sine', vol = 0.1, delay = 0, to = 0) {
  if (!awake()) return
  try {
    const o = audioCtx.createOscillator()
    o.type = type
    const t = voice(o, seconds, vol, delay)
    o.frequency.setValueAtTime(hz, t)
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + seconds)
    o.start(t)
    o.stop(t + seconds)
  } catch {}
}
let hiss
function noise(hz = 900, seconds = 0.15, vol = 0.14, type = 'lowpass', to = 0, delay = 0) {
  if (!awake()) return
  try {
    if (!hiss) {
      hiss = audioCtx.createBuffer(1, audioCtx.sampleRate, audioCtx.sampleRate)
      const d = hiss.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    const n = audioCtx.createBufferSource(),
      f = audioCtx.createBiquadFilter(),
      v = audioCtx.createGain(),
      t = audioCtx.currentTime + delay
    n.buffer = hiss
    n.loop = true
    f.type = type
    f.frequency.setValueAtTime(hz, t)
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + seconds)
    v.gain.setValueAtTime(vol, t)
    v.gain.exponentialRampToValueAtTime(0.0008, t + seconds)
    n.connect(f).connect(v).connect(audioCtx.destination)
    tones.add(n)
    n.onended = () => tones.delete(n)
    n.start(t, Math.random() * 0.5)
    n.stop(t + seconds)
  } catch {}
}
const sound = {
  pop: (i = 0) => note(420 + i * 45, 0.12, 'sine', 0.16, 0, 900 + i * 60),
  coin: () => (note(988, 0.07, 'square', 0.045), note(1319, 0.2, 'square', 0.045, 0.06)),
  hop: () => note(300, 0.16, 'sine', 0.13, 0, 720),
  thud: () => (note(150, 0.16, 'sine', 0.24, 0, 55), noise(500, 0.07, 0.1)),
  knock: () => (note(620, 0.05, 'triangle', 0.15, 0, 380), noise(2400, 0.04, 0.09, 'bandpass')),
  splash: () => noise(2600, 0.34, 0.14, 'lowpass', 350),
  swish: () => noise(700, 0.18, 0.08, 'bandpass', 2600),
  kick: () => (note(190, 0.13, 'sine', 0.3, 0, 60), noise(1200, 0.05, 0.12)),
  crash: () => (noise(1500, 0.35, 0.2, 'lowpass', 150), note(110, 0.25, 'sawtooth', 0.06, 0, 45)),
  tick: () => note(820, 0.03, 'triangle', 0.09),
  drop: () => note(520, 0.09, 'sine', 0.14, 0, 260),
}
const jingle = () => [523, 659, 784, 1047].forEach((n, i) => note(n, 0.26, 'triangle', 0.11, i * 0.085))
