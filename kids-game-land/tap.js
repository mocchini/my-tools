// Eight games for one finger. All of them last until the hearts run out.
const tapGames = [
  [
    'animals',
    '🦒',
    'どうぶつタワー',
    'どうぶつを たかく つもう！',
    'ゆびで うごかして はなすと おちるよ',
    2,
    animalTower,
  ],
  [
    'bike',
    '🚲',
    'じてんしゃジャンプ',
    'あなを とびこえて すすもう！',
    'タッチで ジャンプ。そらで もう１かい',
    1,
    bikeGame,
  ],
  [
    'thread',
    '🧵',
    'いととおし',
    'はりの あなに いとを とおそう！',
    'おしている あいだ うえに いくよ',
    1,
    threadGame,
  ],
  [
    'stick',
    '🌉',
    'ぼうの はし',
    'ぼうを のばして わたろう！',
    'おすと のびる。はなすと たおれる',
    1,
    stickGame,
  ],
  [
    'daruma',
    '👹',
    'だるまさんが ころんだ',
    'おにに みつからずに タッチしよう！',
    'おしている あいだ すすむ。ふりむいたら はなす',
    1,
    darumaGame,
  ],
  [
    'climb',
    '🦘',
    'ぴょんぴょんのぼり',
    'うごく ゆかを のぼっていこう！',
    'うえに ゆかが きたら タッチ',
    1,
    climbGame,
  ],
  [
    'fling',
    '🐧',
    'ペンギンとばし',
    'ペンギンを とおくへ とばそう！',
    'タッチで むき、もう１かいで つよさ',
    6,
    flingGame,
  ],
  ['chop', '🪓', 'どんどんきこり', 'えだを よけて きを きろう！', 'みぎか ひだりを タッチ', 1, chopGame],
]
tapGames.forEach(([id, emoji, title, description, howTo, cat, fn]) => {
  games.push({
    id,
    emoji,
    title,
    description,
    howTo,
    cat,
    fresh: 2,
    versus: id === 'animals',
    i: games.length,
    s: games.length + 9,
    mount(el, c) {
      c.id = id
      el.classList.add('plus', id)
      fn(el, c)
      return () => el.replaceChildren()
    },
  })
})

// A canvas that is always 560 units high, whatever the screen.
const painted = new Map()
function picture(src) {
  if (!painted.has(src)) {
    const im = new Image()
    im.src = src
    painted.set(src, im)
  }
  return painted.get(src)
}
const drawing = (body, w, h) =>
  picture(
    'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        svg(body, w, h).replace(
          '<svg ',
          `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" `,
        ),
      ),
  )
function easel(el, c, cls = '') {
  const area = field(el, cls),
    cv = document.createElement('canvas')
  area.append(cv)
  const s = { area, g: cv.getContext('2d'), W: 360, H: 560, k: 1 }
  function fit() {
    s.k = area.clientHeight / 560 || 1
    s.W = area.clientWidth / s.k
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = Math.round(area.clientWidth * dpr)
    cv.height = Math.round(area.clientHeight * dpr)
    s.g.setTransform(s.k * dpr, 0, 0, s.k * dpr, 0, 0)
  }
  fit()
  c.on(window, 'resize', fit)
  s.clear = () => s.g.clearRect(0, 0, s.W, s.H)
  s.image = (im, x, y, w, h = w, a = 0, flip = false) => {
    if (!im.complete || !im.naturalWidth) return
    s.g.save()
    s.g.translate(x, y)
    s.g.rotate(a)
    if (flip) s.g.scale(-1, 1)
    s.g.drawImage(im, -w / 2, -h / 2, w, h)
    s.g.restore()
  }
  s.pic = (token, x, y, size, a = 0, flip = false) =>
    s.image(picture(pictureURL(token)), x, y, size, size, a, flip)
  s.text = (t, x, y, size = 24, color = '#fff', line = '#2b4168') => {
    s.g.font = '800 ' + size + 'px "Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif'
    s.g.textAlign = 'center'
    s.g.textBaseline = 'middle'
    s.g.lineJoin = 'round'
    s.g.lineWidth = size / 4
    s.g.strokeStyle = line
    s.g.strokeText(t, x, y)
    s.g.fillStyle = color
    s.g.fillText(t, x, y)
  }
  s.box = (x, y, w, h, color, r = 8) => {
    s.g.fillStyle = color
    s.g.beginPath()
    s.g.roundRect(x, y, w, h, r)
    s.g.fill()
  }
  s.hills = (shift) => {
    for (const [speed, y, r, color] of [
      [0.12, 470, 150, '#bfe8a8'],
      [0.25, 520, 130, '#a2dc8a'],
    ]) {
      const step = r * 1.5,
        off = (shift * speed) % step
      s.g.fillStyle = color
      for (let x = -off - step; x < s.W + step; x += step) {
        s.g.beginPath()
        s.g.ellipse(x, y + 60, r, r * 0.8, 0, 0, 7)
        s.g.fill()
      }
    }
  }
  return s
}
// Points without a pop-up for every single one.
function gain(c, n) {
  c.hits++
  c.score += n
  showPicture($('#score'), '⭐ ' + c.score)
}
// Hold anywhere on the area, or the space bar.
function holding(area, c, down, up = () => {}) {
  let id = null
  c.on(area, 'pointerdown', (e) => {
    if (id !== null && e.isTrusted) return
    id = e.pointerId
    down(e)
  })
  const off = (e) => {
    if (id === null || (e.isTrusted && e.pointerId !== id)) return
    id = null
    up()
  }
  for (const type of ['pointerup', 'pointercancel']) c.on(window, type, off)
  c.on(document, 'keydown', (e) => {
    if (e.code !== 'Space' || e.repeat || e.target.closest?.('button')) return
    e.preventDefault()
    down()
  })
  c.on(document, 'keyup', (e) => {
    if (e.code === 'Space') up()
  })
}
const rider = () =>
  drawing(
    group(
      60,
      66,
      '<g fill="none" stroke="#3b4f7d" stroke-width="5"><circle cx="-32" cy="30" r="17" fill="#fff8"/><circle cx="32" cy="30" r="17" fill="#fff8"/></g>' +
        path('M-32 30L-10 4H20L32 30M-10 4L2 30H-32M2 30L20 4M20 4L16 -8H26', 'none', red, 6) +
        group(-2, -22, bunny(), 0.62),
    ),
    120,
    120,
  )

// 1. Cycling over gaps
function bikeGame(el, c) {
  const s = easel(el, c, 'track sky2'),
    d = c.d,
    V = [150, 180, 212][d],
    G = 1500,
    J = 545
  c.hearts([4, 3, 2][d])
  c.goal = [500, 600, 600][d]
  const X = 88
  let x = 0,
    y = 400,
    v = 0,
    jumps = 0,
    blink = 0,
    spin = 0,
    metres = 0,
    lands = [{ a: -200, b: 620, y: 400 }],
    things = []
  c.progress('0 m')
  function jump() {
    if (c.over || jumps >= 2) return
    v = -J * (jumps ? 0.88 : 1)
    jumps++
    tone(jumps === 1 ? 440 : 560)
  }
  holding(s.area, c, jump)
  const speed = () => V * (1 + Math.min(0.75, metres / 900))
  function build() {
    while (lands.at(-1).b < x + s.W + 400) {
      const last = lands.at(-1),
        reach = speed() * ((2 * J) / G),
        gap = 34 + Math.random() * reach * [0.42, 0.55, 0.72][d],
        a = last.b + gap,
        w = 170 + Math.random() * 260,
        y = Math.max(290, Math.min(450, last.y + (rand(3) - 1) * (18 + rand(34))))
      lands.push({ a, b: a + w, y })
      const mid = last.b + gap / 2
      if (rand(3))
        for (let i = -1; i < 2; i++)
          things.push({ k: 'coin', x: mid + i * 34, y: Math.min(last.y, y) - 96 + Math.abs(i) * 14 })
      else for (let i = 0; i < 3; i++) things.push({ k: 'coin', x: a + w * 0.4 + i * 34, y: y - 32 })
      if (metres > 40 && w > 300 && rand(4) < d + 1) things.push({ k: 'rock', x: a + w * 0.72, y: y - 17 })
    }
    lands = lands.filter((l) => l.b > x - 200)
    things = things.filter((t) => t.x > x - 200 && !t.gone)
  }
  function crash(msg) {
    blink = 1.6
    c.lose(msg)
    const next = lands.find((l) => l.b > x + X + 90) ?? lands.at(-1)
    x = Math.max(x, next.a - X + 30)
    y = next.y - 150
    v = 0
    jumps = 1
  }
  const coin = '🪙'
  c.peek = () => ({ x: x + X, y, v, jumps, lands, things, speed: speed(), blink })
  c.update = (dt) => {
    const steps = Math.ceil(dt / 0.02)
    for (let i = 0; i < steps && !c.over; i++) {
      const t = dt / steps
      x += speed() * t
      build()
      const px = x + X,
        old = y
      v += G * t
      y += v * t
      const land = lands.find((l) => px > l.a - 8 && px < l.b + 12)
      if (land && v >= 0 && old <= land.y + 14 && y >= land.y) {
        y = land.y
        v = 0
        jumps = 0
      } else if (y > 640) crash('おっと！')
      else if (!jumps && y > old + 1) jumps = 1
      blink = Math.max(0, blink - t)
      spin += speed() * t * 0.06
      const m = Math.floor(x / 20)
      if (m > metres) {
        if (Math.floor(m / 10) > Math.floor(metres / 10)) gain(c, 5)
        metres = m
      }
      for (const o of things) {
        if (o.gone || Math.hypot(o.x - px, o.y - (y - 26)) > (o.k === 'coin' ? 36 : 30)) continue
        if (o.k === 'coin') {
          o.gone = true
          gain(c, 10)
          tone(780, 0.08)
        } else if (!blink) {
          o.gone = true
          crash('いわに ぶつかった！')
          break
        }
      }
    }
    c.progress(metres + ' m')
    s.clear()
    s.hills(x)
    for (const l of lands) {
      s.box(l.a - x, l.y, l.b - l.a, 400, '#e0a266', 14)
      s.box(l.a - x, l.y, l.b - l.a, 20, '#77c95a', 10)
    }
    for (const o of things)
      if (!o.gone) s.pic(o.k === 'coin' ? coin : '🪨', o.x - x, o.y, o.k === 'coin' ? 32 : 42)
    if (!(Math.floor(blink * 9) % 2)) {
      const a = jumps ? Math.max(-0.35, Math.min(0.45, v / 1500)) : 0
      s.image(rider(), X, y - 38, 92, 92, a)
      s.g.strokeStyle = '#3b4f7d'
      s.g.lineWidth = 2
      for (const w of [-24.5, 24.5]) {
        s.g.save()
        s.g.translate(X, y - 38)
        s.g.rotate(a)
        s.g.translate(w, 27.6)
        s.g.rotate(spin)
        s.g.beginPath()
        s.g.moveTo(-11, 0)
        s.g.lineTo(11, 0)
        s.g.moveTo(0, -11)
        s.g.lineTo(0, 11)
        s.g.stroke()
        s.g.restore()
      }
    }
  }
}

// 2. A thread through the eyes of needles
function threadGame(el, c) {
  const s = easel(el, c, 'cloth'),
    d = c.d,
    V = [125, 155, 185][d],
    E = [54, 42, 33][d]
  c.hearts([4, 3, 2][d])
  c.goal = [100, 160, 200][d]
  const X = 110
  let y = 280,
    v = 0,
    up = false,
    x = 0,
    count = 0,
    trail = [],
    pins = [],
    blink = 1.2,
    started = false
  c.progress('🪡 0 ほん')
  const color = varied('yarn', ['#e8485c', '#3b83ff', '#d98300', '#9a4fd8', '#18956a'])
  holding(
    s.area,
    c,
    () => {
      started = true
      up = true
    },
    () => (up = false),
  )
  const speed = () => V * (1 + Math.min(0.8, count / 40))
  c.peek = () => ({ x, y, v, pin: pins.find((p) => !p.done), speed: speed() })
  c.update = (dt) => {
    const steps = Math.ceil(dt / 0.02)
    for (let i = 0; i < steps && !c.over; i++) {
      const t = dt / steps
      // Nothing moves until the first touch.
      if (started) x += speed() * t
      if (started) {
        v = Math.max(-230, Math.min(230, v + (up ? -720 : 620) * t))
        y += v * t
        if (y < 24 || y > 536) {
          y = Math.max(24, Math.min(536, y))
          v = 0
        }
      }
      if (!trail.length || x - trail.at(-1)[0] > 5) trail.push([x, y])
      if (trail[0]?.[0] < x - X - 40) trail.shift()
      while (!pins.length || pins.at(-1).x < x + s.W + 200) {
        const last = pins.at(-1),
          y0 = last?.y ?? 280
        pins.push({
          x: (last?.x ?? s.W + 60) + 235 - Math.min(40, count),
          y: Math.max(110, Math.min(430, y0 + (Math.random() - 0.5) * [210, 280, 340][d])),
        })
      }
      if (pins[0].x < x - X - 90) pins.shift()
      blink = Math.max(0, blink - t)
      for (const p of pins) {
        if (p.done || p.x > x) continue
        p.done = true
        if (Math.abs(p.y - y) < E) {
          count++
          p.ok = true
          gain(c, Math.abs(p.y - y) < E * 0.3 ? 15 : 10)
          tone(520 + Math.min(12, count) * 40)
        } else {
          c.lose('あなを とおらなかった！')
          blink = 1.2
          y += (p.y - y) * 0.2
        }
      }
    }
    c.progress('🪡 ' + count + ' ほん')
    s.clear()
    const g = s.g,
      sx = (q) => q - x + X
    const needle = (p, front) => {
      const nx = sx(p.x),
        w = 13
      g.strokeStyle = p.ok ? '#ffc933' : '#8fa3c4'
      g.lineWidth = 9
      g.lineCap = 'round'
      // The far side of the eye is drawn before the thread and the near side after it.
      g.beginPath()
      g.ellipse(
        nx,
        p.y,
        w,
        E + 10,
        0,
        front ? -Math.PI / 2 : Math.PI / 2,
        front ? Math.PI / 2 : (Math.PI * 3) / 2,
      )
      g.stroke()
      if (front) return
      g.beginPath()
      g.moveTo(nx, p.y + E + 10)
      g.lineTo(nx, 700)
      g.lineWidth = 15
      g.stroke()
    }
    pins.forEach((p) => needle(p, false))
    g.strokeStyle = color
    g.lineWidth = 7
    g.lineCap = g.lineJoin = 'round'
    if (!(Math.floor(blink * 8) % 2)) {
      g.beginPath()
      trail.forEach(([a, b], i) => (i ? g.lineTo(sx(a), b) : g.moveTo(sx(a), b)))
      g.lineTo(X, y)
      g.stroke()
      g.fillStyle = color
      g.beginPath()
      g.arc(X, y, 7, 0, 7)
      g.fill()
    }
    pins.forEach((p) => needle(p, true))
    if (!started) s.text('おして スタート', s.W / 2, 90, 28)
  }
}

// 3. A stick that becomes a bridge
function stickGame(el, c) {
  const s = easel(el, c, 'track sky2'),
    d = c.d,
    Y = 410,
    A = 96
  c.hearts([4, 3, 2][d])
  c.goal = [100, 160, 220][d]
  const hero = varied('walker', ['🐇', '🐕', '🐈', '🐖', '🐑', '🦔', '🐓', '🐘'])
  let count = 0,
    cam = 0,
    here = { x: 0, w: 90 },
    next,
    after,
    len = 0,
    angle = 0,
    mode = 'wait',
    hx = 0,
    fall = 0
  const make = (from) => {
    const w = Math.max([54, 40, 28][d], [92, 72, 54][d] - count * 1.5)
    return { x: from.x + from.w / 2 + w / 2 + 46 + Math.random() * Math.min(150, s.W - 230), w }
  }
  next = make(here)
  after = make(next)
  c.progress('0 ほんめ')
  holding(
    s.area,
    c,
    () => {
      if (mode !== 'wait' || c.over) return
      mode = 'grow'
      len = 0
    },
    () => {
      if (mode !== 'grow') return
      mode = 'drop'
      angle = 0
      tone(300)
    },
  )
  c.peek = () => ({
    mode,
    len,
    want: next.x - here.x - here.w / 2,
    w: next.w,
    rate: 250 + Math.min(130, count * 5),
  })
  c.update = (dt) => {
    const edge = here.x + here.w / 2,
      gapA = next.x - next.w / 2 - edge,
      gapB = next.x + next.w / 2 - edge
    if (mode === 'grow') {
      len = Math.min(420, len + dt * (250 + Math.min(130, count * 5)))
      if (Math.floor(len / 24) > Math.floor((len - dt * 250) / 24)) tone(330 + len, 0.04)
    }
    if (mode === 'drop') {
      angle = Math.min(Math.PI / 2, angle + dt * 6.5)
      if (angle === Math.PI / 2) {
        mode = 'walk'
        tone(200)
      }
    }
    if (mode === 'walk') {
      const ok = len >= gapA && len <= gapB,
        goal = ok ? next.x : edge + len + 8
      hx = Math.min(goal, hx + dt * 260)
      if (hx === goal) {
        if (ok) {
          count++
          const centre = Math.abs(len - (next.x - edge)) < 8
          c.award(true, centre ? 20 : 10, centre ? 'まんなか！ +20' : '')
          here = next
          next = after
          after = make(next)
          mode = 'slide'
        } else {
          mode = 'fall'
          fall = 0
        }
      }
    }
    if (mode === 'fall') {
      fall += dt * 900
      if (angle < Math.PI) angle += dt * 5
      if (fall > 330) {
        c.lose(len < gapA ? 'みじかかった！' : 'ながすぎた！')
        fall = len = angle = 0
        hx = here.x
        mode = 'wait'
      }
    }
    if (mode === 'slide' || mode === 'wait') {
      cam += (here.x - cam) * Math.min(1, dt * 9)
      if (mode === 'slide' && Math.abs(here.x - cam) < 1.5) {
        mode = 'wait'
        len = angle = 0
      }
    }
    c.progress(count + ' ほんめ')
    s.clear()
    s.hills(cam)
    const sx = (q) => q - cam + A - 20
    for (const p of [here, next, after]) {
      s.box(sx(p.x) - p.w / 2, Y, p.w, 400, '#5f7fc9', 9)
      s.box(sx(p.x) - p.w / 2, Y, p.w, 15, '#ffd23e', 7)
      if (p === next) s.box(sx(p.x) - 6, Y, 12, 15, '#f4543c', 3)
    }
    if (len && mode !== 'slide') {
      s.g.save()
      s.g.translate(sx(edge) - 3, Y)
      s.g.rotate(angle)
      s.box(-4, -len, 8, len, '#8a4b22', 4)
      s.g.restore()
    }
    s.pic(hero, sx(hx), Y - 23 + fall, 52, mode === 'walk' ? Math.sin(hx / 7) * 0.1 : 0, true)
    if (!count && mode === 'wait') s.text('おして のばす', s.W / 2, 110, 28)
  }
}

// 4. Red light, green light
function darumaGame(el, c) {
  const s = easel(el, c, 'track sky2'),
    d = c.d
  c.hearts([4, 3, 2][d])
  c.goal = [200, 300, 400][d]
  const words = 'だるまさんがころんだ',
    Y = 455
  const hero = varied('sneak', ['🐇', '🐕', '🐈', '🐖', '🐑', '🦔', '🐓', '🦌'])
  let far = 0,
    go = false,
    said = 0,
    wait = 0.6,
    look = 0,
    walked = 0,
    laps = 0,
    pace = 0.26,
    safe = 0,
    caught = 0,
    bob = 0
  const goal = () => Math.min(420, s.W - 150)
  holding(
    s.area,
    c,
    () => (go = true),
    () => (go = false),
  )
  const chant = () => {
    said = 0
    pace = ([0.3, 0.25, 0.2][d] * (0.6 + Math.random() * 0.9)) / c.pace
    wait = 0.35
  }
  chant()
  c.progress('タッチ 0 かい')
  c.peek = () => ({ look, said, left: words.length - said })
  c.update = (dt) => {
    caught = Math.max(0, caught - dt)
    if (!c.over) {
      if (look > 0) {
        look -= dt
        safe -= dt
        if (go && safe <= 0 && !caught) {
          c.lose('みつかった！')
          caught = 0.9
          far = Math.max(0, far - goal() * 0.36)
          go = false
        }
        if (look <= 0) chant()
      } else {
        wait -= dt
        if (wait <= 0) {
          said++
          tone(300 + said * 14, 0.07)
          // The last sounds rush by, as in the real game.
          wait = pace * (said > 6 && rand(2) ? 0.55 : 1)
          if (said >= words.length) {
            look = 1 + Math.random() * 0.9
            safe = [0.42, 0.3, 0.22][d]
            tone(820, 0.14)
          }
        }
      }
      if (go && !caught) {
        const step = dt * [70, 80, 92][d]
        far += step
        bob += dt * 12
        walked += step
        if (walked > 26) {
          walked = 0
          gain(c, 1)
        }
        if (far >= goal()) {
          laps++
          far = 0
          go = false
          look = 0
          c.award(true, 50, 'タッチ！ +50')
          c.pace = 1 + Math.min(0.9, laps * 0.12)
          chant()
        }
      }
    }
    c.progress('タッチ ' + laps + ' かい')
    s.clear()
    s.hills(0)
    const ox = s.W - 62
    // A tree to lean on
    s.box(ox + 6, 250, 40, 215, '#9a643c', 12)
    s.g.fillStyle = '#5fb956'
    for (const [a, b, r] of [
      [ox + 26, 220, 74],
      [ox - 14, 250, 44],
      [ox + 60, 245, 50],
    ]) {
      s.g.beginPath()
      s.g.arc(a, b, r, 0, 7)
      s.g.fill()
    }
    s.pic('👹', ox - 8, Y - 32, 84)
    if (look <= 0) {
      // From behind: hair, horns and two hands on the tree
      const g = s.g
      for (const k of [-1, 1]) {
        g.fillStyle = '#ffe2a8'
        g.beginPath()
        g.moveTo(ox - 8 + k * 10, Y - 62)
        g.lineTo(ox - 8 + k * 22, Y - 86)
        g.lineTo(ox - 8 + k * 28, Y - 54)
        g.fill()
      }
      g.fillStyle = '#4a2a1c'
      g.beginPath()
      g.arc(ox - 8, Y - 32, 37, 0, 7)
      g.fill()
      g.strokeStyle = '#6b4030'
      g.lineWidth = 4
      g.beginPath()
      g.arc(ox - 8, Y - 38, 14, 0, 4.6)
      g.stroke()
      g.fillStyle = '#e2553f'
      for (const k of [-1, 1]) {
        g.beginPath()
        g.arc(ox + 14, Y - 32 + k * 26, 11, 0, 7)
        g.fill()
      }
    } else s.text('！', ox - 8, Y - 96, 46, '#ff4b3a', '#fff')
    s.pic(
      hero,
      s.W - 106 - goal() + far,
      Y - 24 + (go ? Math.sin(bob) * 3 : 0),
      66,
      caught ? Math.sin(caught * 40) * 0.15 : 0,
      true,
    )
    const shown = look > 0 ? words : words.slice(0, said)
    s.text(shown || '…', s.W / 2, 96, Math.min(34, (s.W - 30) / 10), look > 0 ? '#ff6a55' : '#fff')
    s.text(look > 0 ? 'とまれ！' : 'いまのうち！', s.W / 2, 150, 24, look > 0 ? '#ffe14d' : '#d5ffd0')
  }
}

// 5. Up through moving floors
function climbGame(el, c) {
  const s = easel(el, c, 'sky2'),
    d = c.d,
    GAP = 104,
    G = 1700,
    J = Math.sqrt(2 * G * (GAP + 46))
  c.hearts([4, 3, 2][d])
  c.goal = [120, 180, 260][d]
  let floors = [],
    n = 0,
    y = 0,
    v = 0,
    on = 0,
    cam = 0,
    x = 0,
    air = false,
    hurt = 0
  const hero = varied('climber', ['🐇', '🦘', '🐸', '🐿️', '🐈', '🐒', '🦗', '🐥'])
  function floor(i) {
    while (floors.length <= i) {
      const k = floors.length,
        w = k ? Math.max([92, 74, 58][d], [150, 128, 108][d] - k * 1.4) : s.W
      floors.push({
        w,
        p: Math.random() * 6.3,
        s: k ? ([0.8, 1.1, 1.4][d] + Math.min(1.1, k * 0.03)) * (rand(2) ? 1 : -1) : 0,
        x: s.W / 2,
      })
    }
    return floors[i]
  }
  c.progress('0 かい')
  x = s.W / 2
  holding(s.area, c, () => {
    if (air || c.over) return
    air = true
    v = J
    tone(460)
  })
  c.peek = () => ({ air, x, next: floor(on + 1), W: s.W, on })
  c.update = (dt) => {
    hurt = Math.max(0, hurt - dt)
    const steps = Math.ceil(dt / 0.02)
    for (let i = 0; i < steps; i++) {
      const t = dt / steps
      for (let k = Math.max(1, on - 3); k <= on + 7; k++) {
        const f = floor(k),
          old = f.x
        f.p += f.s * t
        f.x = s.W / 2 + Math.sin(f.p) * Math.min(210, s.W / 2 - f.w / 2 - 6)
        if (k === on && !air) x += f.x - old
      }
      if (!air) continue
      const old = y
      v -= G * t
      y += v * t
      if (v < 0)
        for (const k of [on + 1, on]) {
          const f = floor(k),
            top = k * GAP
          if (old >= top && y <= top && Math.abs(x - f.x) < f.w / 2 + 9) {
            y = top
            air = false
            if (k > on) {
              n = k
              const centre = Math.abs(x - f.x) < 10
              gain(c, centre ? 15 : 10)
              tone(520 + (k % 12) * 40)
            }
            on = k
            break
          }
        }
      if (y < on * GAP - 260) {
        c.lose('おちちゃった！')
        hurt = 1
        air = false
        y = on * GAP
        x = floor(on).x
        v = 0
      }
    }
    cam += (on * GAP - cam) * Math.min(1, dt * 6)
    c.progress(n + ' かい')
    s.clear()
    const sy = (q) => 440 - (q - cam)
    for (let k = Math.max(0, on - 3); k <= on + 6; k++) {
      const f = floor(k)
      s.box(f.x - f.w / 2, sy(k * GAP), f.w, k ? 20 : 300, k ? palette[k % 7] : '#77c95a', 9)
      if (k && k % 5 === 0) s.text(k + '', f.x, sy(k * GAP) + 11, 16)
    }
    if (!(Math.floor(hurt * 8) % 2)) s.pic(hero, x, sy(y) - 25, 56, 0, false)
    if (!n && !air) s.text('ゆかが きたら タッチ', s.W / 2, 60, 25)
  }
}

// 6. How far can a penguin fly?
function flingGame(el, c) {
  const s = easel(el, c, 'track sky2'),
    d = c.d,
    G = 520,
    tries = 3
  c.goal = [1000, 1200, 1300][d]
  let k = 0,
    mode = 'aim',
    t = 0,
    angle = 0.6,
    power = 0,
    x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    a = 0,
    flaps = 0,
    things = [],
    cam = 0,
    camY = 0,
    best = 0,
    done = false
  const flapsMax = [4, 3, 3][d]
  function ready() {
    mode = 'aim'
    t = x = y = vx = vy = a = cam = camY = 0
    flaps = flapsMax
    things = []
    let q = 420
    for (let i = 0; i < 70; i++) {
      q += 150 + rand(260)
      things.push({
        x: q,
        k: pick(d === 2 ? ['🎈', '🍄', '⛄', '🪨'] : ['🎈', '🍄', '🎈', '🍄', '⛄']),
        y: 60 + rand(200),
      })
    }
    status()
  }
  const status = () => c.progress(k + 1 + ' / ' + tries + '　' + Math.floor(x / 10) + ' m')
  ready()
  holding(s.area, c, () => {
    if (done) return
    if (mode === 'aim') {
      mode = 'power'
      t = 0
      tone(440)
    } else if (mode === 'power') {
      const v = 330 + power * 430
      vx = Math.cos(angle) * v
      vy = Math.sin(angle) * v
      mode = 'fly'
      tone(660, 0.3)
    } else if (mode === 'fly' && flaps > 0 && y > 0) {
      flaps--
      vy = Math.max(vy, 0) + 215
      vx += 26
      tone(820, 0.1)
    }
  })
  c.peek = () => ({ mode, angle, power, y, vy, flaps })
  c.update = (dt) => {
    t += dt
    if (mode === 'aim') angle = 0.68 + Math.sin(t * [1.9, 2.5, 3.2][d]) * 0.56
    if (mode === 'power') power = 0.5 - 0.5 * Math.cos(t * [2.6, 3.4, 4.4][d])
    if (mode === 'fly') {
      const steps = Math.ceil(dt / 0.02)
      for (let i = 0; i < steps && mode === 'fly'; i++) {
        const q = dt / steps
        vy -= G * q
        x += vx * q
        y += vy * q
        a += vx * q * 0.004
        for (const o of things) {
          if (o.gone || Math.abs(o.x - x) > 34) continue
          const oy = o.k === '🎈' ? o.y : 18
          if (Math.abs(oy - y - 14) > 40) continue
          o.gone = true
          if (o.k === '🎈' || o.k === '🍄') {
            vy = Math.abs(vy) * 0.45 + 270
            vx += 45
            tone(960, 0.12)
          } else {
            vx *= 0.55
            tone(180, 0.15)
          }
        }
        if (y <= 0 && vy < 0) {
          y = 0
          if (vy > -70) vy = 0
          else vy *= -0.52
          vx *= 0.8
          tone(240, 0.05)
        }
        if (y === 0 && !vy) vx -= 170 * q
        if (vx <= 6) {
          vx = 0
          mode = 'stop'
        }
      }
      status()
      if (mode === 'stop') {
        const m = Math.floor(x / 10)
        best = Math.max(best, m)
        c.award(true, m, m + ' m！')
        k++
        if (k === tries) {
          done = true
          c.later(1100, c.end)
        } else c.later(1200, ready)
      }
    }
    cam += (Math.max(0, x - s.W * 0.3) - cam) * Math.min(1, dt * 10)
    camY += (Math.max(0, y - 300) - camY) * Math.min(1, dt * 8)
    s.clear()
    s.hills(cam)
    const Y = 455 + camY,
      sx = (q) => q - cam + 70
    s.box(-10, Y + 14, s.W + 20, 900, '#f4fbff', 0)
    for (let m = Math.ceil((cam - 80) / 500) * 500; m < cam + s.W + 100; m += 500) {
      if (m <= 0) continue
      s.box(sx(m) - 2, Y - 22, 4, 40, '#7d97c7', 2)
      s.text(m / 10 + 'm', sx(m), Y - 36, 18)
    }
    for (const o of things)
      if (!o.gone && Math.abs(sx(o.x) - s.W / 2) < s.W) s.pic(o.k, sx(o.x), Y - (o.k === '🎈' ? o.y : 14), 50)
    if (mode === 'aim' || mode === 'power') {
      s.g.save()
      s.g.translate(sx(0) + 6, Y - 22)
      s.g.rotate(-angle)
      s.box(34, -6, 74, 12, '#ff9d2b', 6)
      s.g.beginPath()
      s.g.moveTo(104, -17)
      s.g.lineTo(136, 0)
      s.g.lineTo(104, 17)
      s.g.fill()
      s.g.restore()
      if (mode === 'power') {
        s.box(s.W / 2 - 110, 66, 220, 30, '#fff', 15)
        s.box(s.W / 2 - 105, 71, Math.max(16, 210 * power), 20, power > 0.85 ? '#ff5a45' : '#ffc42e', 10)
      }
      s.text(mode === 'aim' ? 'むきを きめて タッチ' : 'つよさを きめて タッチ', s.W / 2, 40, 24)
    } else if (mode === 'fly') {
      s.text('タッチで ぱたぱた　あと ' + flaps, s.W / 2, 40, 22)
    }
    s.pic('🐧', sx(x), Y - y - 14, 62, y || vx > 60 ? a : 0)
  }
}

// 7. The quick woodcutter
function chopGame(el, c) {
  const s = easel(el, c, 'track sky2'),
    d = c.d,
    U = 78,
    Y = 455
  c.hearts([4, 3, 2][d])
  c.goal = [150, 220, 240][d]
  let side = -1,
    logs = [],
    flying = [],
    bar = 1,
    count = 0,
    swing = 0,
    safe = 0,
    started = false,
    drop = 0
  const grow = () => {
    const last = logs.at(-1) ?? 0,
      odds = [0.42, 0.55, 0.68][d]
    // A free log between two branches on different sides.
    let b = Math.random() < odds ? (rand(2) ? 1 : -1) : 0
    if (last && b && b !== last) b = 0
    if (logs.length < 3) b = 0
    logs.push(b)
  }
  while (logs.length < 9) grow()
  c.progress('0 かい')
  function hit() {
    c.lose('えだに あたった！')
    safe = 0.7
    logs[0] = 0
    bar = Math.max(bar, 0.6)
  }
  function chop(way) {
    if (c.over || safe > 0.35) return
    started = true
    side = way
    if (logs[0] === side) return hit()
    flying.push({ x: 0, y: 0, vx: -side * (420 + rand(160)), vy: -260, a: 0 })
    logs.shift()
    grow()
    drop = U
    swing = 0.12
    count++
    gain(c, 2)
    if (count % 25 === 0) c.award(true, 10, count + ' かい！')
    bar = Math.min(1, bar + [0.13, 0.11, 0.1][d])
    tone(260 + rand(60), 0.05)
    if (logs[0] === side) hit()
  }
  c.on(s.area, 'pointerdown', (e) => {
    if (e.isTrusted && !e.isPrimary) return
    chop(localX(e, s.area) < 50 ? -1 : 1)
  })
  c.on(document, 'keydown', (e) => {
    if (e.key === 'ArrowLeft') chop(-1)
    if (e.key === 'ArrowRight') chop(1)
  })
  c.peek = () => ({ logs, side, safe })
  c.update = (dt) => {
    safe = Math.max(0, safe - dt)
    swing = Math.max(0, swing - dt)
    drop = Math.max(0, drop - dt * 900)
    if (started && !c.over) {
      bar -= dt * ([0.16, 0.2, 0.25][d] + Math.min(0.3, count * 0.0014))
      if (bar <= 0) {
        bar = 1
        c.lose('じかんぎれ！')
        safe = 0.6
      }
    }
    c.progress(count + ' かい')
    s.clear()
    s.hills(0)
    const cx = s.W / 2,
      g = s.g
    s.box(-10, Y, s.W + 20, 300, '#77c95a', 0)
    logs.forEach((b, i) => {
      const y = Y - (i + 1) * U - drop
      if (b) {
        s.box(b > 0 ? cx + 20 : cx - 128, y + 26, 108, 24, '#8d5630', 12)
        s.pic('🍃', cx + b * 112, y + 32, 54, 0, b < 0)
      }
      s.box(cx - 38, y, 76, U + 1, i % 2 ? '#b97843' : '#c2834c', 3)
      s.box(cx - 24, y + 14, 6, 36, '#9d6335', 3)
      s.box(cx + 10, y + 34, 6, 28, '#9d6335', 3)
    })
    flying = flying.filter((o) => {
      o.vy += 1500 * dt
      o.x += o.vx * dt
      o.y += o.vy * dt
      o.a += dt * 9
      g.save()
      g.translate(cx + o.x, Y - U / 2 + o.y)
      g.rotate(o.a)
      s.box(-38, -U / 2, 76, U, '#c2834c', 4)
      g.restore()
      return o.y < 400
    })
    const hx = cx + side * 92
    if (!(Math.floor(safe * 9) % 2)) {
      s.image(drawing(group(60, 66, bunny(), 1), 120, 130), hx, Y - 42, 84, 91, 0, side > 0)
      g.save()
      g.translate(hx - side * 22, Y - 38)
      g.scale(side < 0 ? 1 : -1, 1)
      g.rotate(swing ? 0.75 : -0.35)
      s.pic('🪓', 12, -14, 50, 0, false)
      g.restore()
    }
    s.box(s.W / 2 - 100, 18, 200, 22, '#fff', 11)
    s.box(s.W / 2 - 96, 22, Math.max(14, 192 * bar), 14, bar < 0.3 ? '#ff5a45' : '#5cc96a', 7)
    if (!started) {
      s.text('◀', 44, 250, 46)
      s.text('▶', s.W - 44, 250, 46)
    }
  }
}

// 8. Stacking animals with a real physics engine (planck.js)
function animalTower(el, c) {
  const s = easel(el, c, 'sky2 zoo'),
    d = c.d,
    P = planck,
    versus = c.versus
  const kinds = Object.keys(animalShapes)
  // Units: a phone shows about six and a half across, and y points down.
  const world = new P.World({ gravity: { x: 0, y: 11 }, allowSleep: true })
  const U = Math.min(68, s.W / 6.5)
  const half = [2.7, 2.3, 1.9][d],
    small = 0.8
  const base = world.createBody({ position: { x: 0, y: 0 } })
  base.createFixture(new P.Box(half, 0.3, { x: 0, y: 0.3 }), { friction: 1.2 })
  const animals = []
  let held,
    x = 0,
    turn = 0,
    mode = 'hold',
    quiet = 0,
    since = 0,
    count = 0,
    top = 0,
    cam = 0,
    drag = null,
    thinking = 0,
    aim = 0,
    step = 0,
    next = varied('animal', kinds)
  const names2 = versus === 'cpu' ? ['あなた', 'ロボ'] : ['あか', 'あお']
  const colors2 = ['#ff5a62', '#3f87f5']
  const who = () => count % 2
  if (!versus) c.goal = [50, 80, 120][d]
  c.hearts(versus ? null : 1)
  const spin = document.createElement('button')
  spin.className = 'mini spin'
  spin.innerHTML = '↻ まわす'
  el.append(spin)
  const status = () =>
    c.progress(
      versus
        ? '<b style="color:' + colors2[who()] + '">' + names2[who()] + '</b> の ばん　' + count + ' ひき'
        : count + ' ひき　' + top.toFixed(1) + ' m',
    )
  function hold() {
    held = next
    next = varied('animal', kinds)
    x = 0
    turn = 0
    mode = 'hold'
    drag = null
    if (versus === 'cpu' && who()) {
      thinking = 0.9 + Math.random() * 0.6
      // Lean towards the middle of the pile, with a little human error.
      const near = animals.filter((o) => o.b.getPosition().y < -top + 2.2),
        mid = near.length ? near.reduce((m, o) => m + o.b.getPosition().x, 0) / near.length : 0
      aim = mid * -0.35 + (Math.random() - 0.5) * [1.9, 1.3, 0.8][d]
      turn = [0, 0, 1, 7, 4][rand(5)]
    }
    spin.disabled = versus === 'cpu' && !!who()
    status()
  }
  const mine = () => mode === 'hold' && !(versus === 'cpu' && who())
  const high = () => -(top + 3.1)
  function release() {
    if (mode !== 'hold' || c.over) return
    const [full, parts] = animalShapes[held],
      size = full * small
    const b = world.createBody({
      type: 'dynamic',
      position: { x, y: high() },
      angle: (turn * Math.PI) / 4,
      linearDamping: 0.1,
      angularDamping: 1.2,
    })
    for (const q of parts) {
      const pts = []
      for (let i = 0; i < q.length; i += 2) pts.push({ x: q[i] * size, y: q[i + 1] * size })
      b.createFixture(new P.Polygon(pts), { density: 1, friction: 1.1, restitution: 0 })
    }
    animals.push({ b, token: held, size })
    held = null
    mode = 'fall'
    quiet = since = 0
    tone(300, 0.08)
  }
  const limit = () => Math.min(3, s.W / U / 2 - 0.4)
  c.on(s.area, 'pointerdown', (e) => {
    if (!mine() || (e.isTrusted && !e.isPrimary)) return
    if (e.isTrusted) s.area.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, from: x, moved: false }
  })
  c.on(s.area, 'pointermove', (e) => {
    if (!drag || !mine() || (e.isTrusted && !e.isPrimary)) return
    const dx = (e.clientX - drag.x) / s.k / U
    if (Math.abs(e.clientX - drag.x) > 5) drag.moved = true
    x = Math.max(-limit(), Math.min(limit(), drag.from + dx * 1.15))
  })
  c.on(s.area, 'pointerup', (e) => {
    if (!drag || (e.isTrusted && !e.isPrimary)) return
    drag = null
    if (mine()) release()
  })
  c.on(s.area, 'pointercancel', () => (drag = null))
  const rotate = () => {
    if (!mine()) return
    turn = (turn + 1) % 8
    tone(520, 0.06)
  }
  c.on(spin, 'click', rotate)
  c.on(document, 'keydown', (e) => {
    if (!mine()) return
    if (e.key === 'ArrowLeft') x = Math.max(-limit(), x - 0.18)
    if (e.key === 'ArrowRight') x = Math.min(limit(), x + 0.18)
    if (e.key === 'ArrowUp') rotate()
    if (e.code === 'Space' && !e.repeat && !e.target.closest?.('button')) release()
  })
  function over() {
    mode = 'over'
    spin.disabled = true
    if (versus) {
      const loser = who()
      c.result = {
        title: names2[1 - loser] + ' の かち！',
        text: count + ' ひき つんだよ',
        color: colors2[1 - loser],
      }
      c.over = true
      c.award(false, 0, 'おっこちた！')
      c.later(1500, c.end)
    } else c.lose('おっこちた！')
  }
  c.zoo = {
    animals,
    world,
    drop: (a, t = 0) => mode === 'hold' && ((x = a), (turn = t), release()),
    mode: () => mode,
    top: () => top,
  }
  hold()
  c.update = (dt) => {
    step += Math.min(dt, 0.05)
    while (step >= 1 / 60) {
      step -= 1 / 60
      world.step(1 / 60, 10, 6)
    }
    if (mode === 'hold' && thinking > 0) {
      thinking -= dt
      x += (aim - x) * Math.min(1, dt * 5)
      if (thinking <= 0) release()
    }
    if (mode !== 'over' && animals.some((o) => o.b.getPosition().y > 1.9)) over()
    if (mode === 'fall') {
      since += dt
      const calm = animals.every((o) => {
        const v = o.b.getLinearVelocity()
        return !o.b.isAwake() || (Math.hypot(v.x, v.y) < 0.09 && Math.abs(o.b.getAngularVelocity()) < 0.09)
      })
      quiet = calm ? quiet + dt : 0
      if (since > 0.5 && (quiet > 0.35 || since > 6)) {
        count++
        top = 0
        // A pile that has come to rest is hard to disturb, most of all for beginners.
        for (const o of animals) {
          o.b.setAngularDamping([6, 4, 2.5][d])
          o.b.setLinearDamping([1.5, 0.9, 0.5][d])
        }
        for (const o of animals)
          for (let f = o.b.getFixtureList(); f; f = f.getNext())
            top = Math.max(top, -f.getAABB(0).lowerBound.y)
        if (versus) tone(620, 0.1)
        else c.award(true, 10, count % 5 ? '' : count + ' ひき！')
        hold()
      }
    }
    // Keep the drop point in view as the pile grows.
    cam += (Math.max(0, (top + 4.2) * U - 445) - cam) * Math.min(1, dt * 3)
    const cx = s.W / 2,
      Y = 462 + cam,
      g = s.g
    s.clear()
    const tall = Y - 500
    if (cam < 500) s.hills(0)
    // Platform
    s.box(cx - 26, Y + 20, 52, 400, '#a0683a', 8)
    s.box(cx - half * U, Y, half * 2 * U, 0.6 * U, '#d5914f', 9)
    s.box(cx - half * U, Y, half * 2 * U, 9, '#8ed069', 5)
    for (let m = 2; m < top + 6; m += 2) {
      const y = Y - m * U
      if (y > -20 && y < 570) s.text(m + 'm', s.W - 26, y, 15)
    }
    for (const o of animals) {
      const p = o.b.getPosition()
      s.pic(o.token, cx + p.x * U, Y + p.y * U, o.size * U, o.b.getAngle())
    }
    if (held) {
      const size = animalShapes[held][0] * small * U,
        hy = Y + high() * U
      g.strokeStyle = versus ? colors2[who()] + 'aa' : '#5a7bb088'
      g.lineWidth = 3
      g.setLineDash([5, 9])
      g.beginPath()
      g.moveTo(cx + x * U, hy)
      g.lineTo(cx + x * U, Y)
      g.stroke()
      g.setLineDash([])
      s.pic(held, cx + x * U, hy, size, (turn * Math.PI) / 4)
    }
    s.box(10, 10, 74, 74, '#ffffffc9', 18)
    s.pic(next, 47, 52, 46)
    s.text('つぎ', 47, 21, 14, '#4a6190', '#fff')
    if (!animals.length && mine()) s.text('うごかして はなす', cx, 120, 24)
  }
}
