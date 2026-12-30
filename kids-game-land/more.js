// Twelve more games: digging, scratching, blocks and other classics.
const moreGames = [
  [
    'bone',
    '🦴',
    'はっくつなぞり',
    'つちの なかの たからものを ほりだそう！',
    'てんてんを なぞって、つぎに こすって きれいにしよう',
    8,
    boneGame,
  ],
  [
    'scratch',
    '🎫',
    'スクラッチ',
    'けずって なかの えを あてよう！',
    'すこしだけ けずって あてると たかい てん',
    9,
    scratchGame,
  ],
  [
    'blocks',
    '🧱',
    'ブロックうめ',
    'ブロックを ならべて わくを うめよう！',
    'ブロックを ゆびで うごかして いれよう',
    2,
    blocksGame,
  ],
  [
    'drops',
    '🔮',
    'いろだまれんさ',
    'おなじ いろを つなげて けそう！',
    'よこに うごかす。タッチで まわす。したに はらうと おちる',
    2,
    dropsGame,
  ],
  [
    'breaker',
    '🔨',
    'ブロックくずし',
    'ボールを はねかえして ブロックを こわそう！',
    'ゆびを よこに うごかそう',
    1,
    breakerGame,
  ],
  [
    'bubble',
    '🫧',
    'あわあわシューター',
    'おなじ いろの あわを ３つ くっつけよう！',
    'ゆびで ねらって はなすと とぶよ',
    1,
    bubbleGame,
  ],
  [
    'link',
    '🪢',
    'せんつなぎ',
    'おなじ どうぶつを せんで つなごう！',
    'せんが ぶつからないように なぞろう',
    2,
    linkGame,
  ],
  [
    'snake',
    '🐍',
    'もぐもぐへびさん',
    'くだものを たべて ながくなろう！',
    'いきたい ほうへ ゆびを はらおう',
    1,
    snakeGame,
  ],
  [
    'double',
    '🔟',
    'かずがったい',
    'おなじ かずを くっつけて おおきくしよう！',
    'うえ・した・みぎ・ひだりに ゆびを はらおう',
    3,
    doubleGame,
  ],
  [
    'hockey',
    '🏒',
    'エアホッケー',
    'パックを うって ゴールに いれよう！',
    'ゆびの すこし うえで うつよ',
    6,
    hockeyGame,
  ],
  [
    'crane',
    '🧸',
    'クレーンゲーム',
    'アームで けいひんを つかもう！',
    'おしている あいだ みぎへ。はなすと おりる',
    9,
    craneGame,
  ],
  [
    'pour',
    '🪣',
    'せんでころころ',
    'せんを かいて ボールを バケツに いれよう！',
    'ゆびで せんを かいて、ころがす ボタン',
    8,
    pourGame,
  ],
]
moreGames.forEach(([id, emoji, title, description, howTo, cat, fn]) => {
  games.push({
    id,
    emoji,
    title,
    description,
    howTo,
    cat,
    fresh: 3,
    versus: id === 'hockey' && 'two',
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

// ---- shared
const between = (v, a, b) => Math.max(a, Math.min(b, v))
const unit = (s, e) => {
  const r = s.area.getBoundingClientRect()
  return [(e.clientX - r.left) / s.k, (e.clientY - r.top) / s.k]
}
// One finger on the canvas, in canvas units.
function finger(s, c, down, move = () => {}, up = () => {}) {
  let id = null
  c.on(s.area, 'pointerdown', (e) => {
    if (id !== null && e.isTrusted) return
    id = e.pointerId
    if (e.isTrusted) s.area.setPointerCapture(id)
    down(...unit(s, e), e)
  })
  c.on(s.area, 'pointermove', (e) => {
    if (id !== null && (!e.isTrusted || e.pointerId === id)) move(...unit(s, e), e)
  })
  for (const type of ['pointerup', 'pointercancel'])
    c.on(window, type, (e) => {
      if (id === null || (e.isTrusted && e.pointerId !== id)) return
      id = null
      up(...unit(s, e), e)
    })
}
// A flick or a drag in one of four directions; a finger that stays still counts as a tap.
function flick(s, c, go, tap = () => {}, reach = 24) {
  let x0, y0, used
  finger(
    s,
    c,
    (x, y) => {
      x0 = x
      y0 = y
      used = false
    },
    (x, y) => {
      const dx = x - x0,
        dy = y - y0
      if (Math.max(Math.abs(dx), Math.abs(dy)) < reach) return
      if (go(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)], used) === false) return
      x0 = x
      y0 = y
      used = true
    },
    () => used || tap(),
  )
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
  c.on(document, 'keydown', (e) => {
    if (arrows[e.key]) {
      e.preventDefault()
      go(arrows[e.key], false)
    }
  })
}
function layer(w, h, k = 2) {
  const cv = document.createElement('canvas')
  cv.width = Math.round(w * k)
  cv.height = Math.round(h * k)
  const g = cv.getContext('2d', { willReadFrequently: true })
  g.scale(k, k)
  g.lineCap = g.lineJoin = 'round'
  return g
}
function shiny(g, x, y, r, color) {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
  g.fillStyle = '#0000001c'
  g.beginPath()
  g.arc(x, y, r, 0.25, 2.9)
  g.fill()
  g.fillStyle = '#ffffffa8'
  g.beginPath()
  g.ellipse(x - r * 0.34, y - r * 0.42, r * 0.3, r * 0.18, -0.6, 0, 7)
  g.fill()
}
// A mark per colour, so that the colours are never the only clue.
const marks = [
  (g, r) => {
    g.moveTo(0, r * 0.75)
    g.bezierCurveTo(-r * 1.5, -r * 0.2, -r * 0.6, -r * 1.1, 0, -r * 0.35)
    g.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.5, -r * 0.2, 0, r * 0.75)
  },
  (g, r) => {
    g.moveTo(0, -r)
    g.bezierCurveTo(r * 0.5, -r * 0.2, r * 0.8, r * 0.1, r * 0.55, r * 0.55)
    g.bezierCurveTo(r * 0.3, r, -r * 0.3, r, -r * 0.55, r * 0.55)
    g.bezierCurveTo(-r * 0.8, r * 0.1, -r * 0.5, -r * 0.2, 0, -r)
  },
  (g, r) => {
    for (let i = 0; i < 10; i++) {
      const q = i % 2 ? r * 0.45 : r,
        a = (i * Math.PI) / 5 - Math.PI / 2
      g.lineTo(Math.cos(a) * q, Math.sin(a) * q)
    }
    g.closePath()
  },
  (g, r) => {
    for (const [x, y] of [
      [0, -0.45],
      [-0.45, 0.25],
      [0.45, 0.25],
    ]) {
      g.moveTo(x * r + r * 0.42, y * r)
      g.arc(x * r, y * r, r * 0.42, 0, 7)
    }
  },
  (g, r) => {
    g.moveTo(0, -r)
    g.lineTo(r * 0.75, 0)
    g.lineTo(0, r)
    g.lineTo(-r * 0.75, 0)
    g.closePath()
  },
]
const jewel = ['#ff5a66', '#3d8bff', '#ffc526', '#33b868', '#a566ea']
function gem(g, x, y, r, i, a = 1) {
  g.save()
  g.globalAlpha *= a
  shiny(g, x, y, r, jewel[i])
  g.translate(x, y)
  g.fillStyle = '#ffffffd9'
  g.beginPath()
  marks[i](g, r * 0.5)
  g.fill()
  g.restore()
}
// Little squares that fly off when something breaks.
function shards(s) {
  let list = []
  return {
    add(x, y, color, n = 7) {
      for (let i = 0; i < n; i++)
        list.push({ x, y, u: Math.random() * 260 - 130, v: -Math.random() * 230, t: 0.6, color })
    },
    run(dt) {
      for (const p of list) {
        p.t -= dt
        p.v += 620 * dt
        p.x += p.u * dt
        p.y += p.v * dt
        s.g.globalAlpha = Math.max(0, p.t / 0.6)
        s.box(p.x - 4, p.y - 4, 8, 8, p.color, 2)
      }
      s.g.globalAlpha = 1
      list = list.filter((p) => p.t > 0)
    },
  }
}

// 1. Trace the outline of something buried, then rub off the last of the earth.
const buried = [
  Array.from('🦴💎🐚👑🔑🏆🔔🪙🏺🐟🥚🌰'),
  Array.from('🦕🦖🐢🦀🐘🗿💍🐊🐌🦈🦉🪓⚓🎺🐋🦆'),
  [...Array.from('🦕🦖🦂🦀🐙🦣🦏🐊🐉🦑🦌🏹🎻🐓🦞🪲🐎🦘🐪🐫🦔🐛'), '🗡️', '🕷️'],
]
function boneGame(el, c) {
  const s = easel(el, c, 'cave'),
    d = c.d,
    total = 3 + d,
    N = 150 // the mask works in cells of two units
  c.tries = total
  let token,
    im,
    stage,
    soil,
    cut,
    dirt,
    points,
    ring,
    inner,
    left,
    on,
    off,
    last = null,
    show = 0,
    pos = null
  const bits = shards(s)
  const done = rounds(c, total, () => {
    token = varied('buried' + d, buried[d])
    im = picture(pictureURL(token))
    stage = 'wait'
    last = null
  })
  function prepare() {
    const m = layer(N, N, 1),
      size = 104,
      o = (N - size) / 2
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      m.drawImage(im, o + Math.cos(a) * 6, o + Math.sin(a) * 6, size, size)
    }
    m.drawImage(im, o, o, size, size)
    const data = m.getImageData(0, 0, N, N).data,
      out = new Uint8Array(N * N),
      queue = [0]
    out[0] = 1
    // everything reachable from the corner lies outside; holes in the picture do not matter
    while (queue.length) {
      const i = queue.pop(),
        x = i % N
      for (const j of [x ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i - N, i + N])
        if (j >= 0 && j < N * N && !out[j] && data[j * 4 + 3] < 70) {
          out[j] = 1
          queue.push(j)
        }
    }
    points = []
    for (let i = N; i < N * N - N; i++)
      if (!out[i] && (out[i - 1] || out[i + 1] || out[i - N] || out[i + N])) {
        const p = [(i % N) * 2 + 1, Math.floor(i / N) * 2 + 1]
        if (points.every((q) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) > 7)) points.push(p)
      }
    const wide = [32, 25, 20][d]
    ring = new Uint8Array(30 * 30)
    for (let i = 0; i < 900; i++) {
      const x = (i % 30) * 10 + 5,
        y = Math.floor(i / 30) * 10 + 5
      if (points.some((q) => Math.hypot(q[0] - x, q[1] - y) < wide)) ring[i] = 1
    }
    const p = layer(N, N, 1)
    p.drawImage(im, o, o, size, size)
    const body = p.getImageData(0, 0, N, N).data
    inner = []
    for (let y = 2; y < N; y += 5)
      for (let x = 2; x < N; x += 5) if (body[(y * N + x) * 4 + 3] > 120) inner.push([x * 2, y * 2])
    // the ground, with stones in it
    soil = layer(300, 300)
    soil.fillStyle = '#a8734a'
    soil.beginPath()
    soil.roundRect(0, 0, 300, 300, 30)
    soil.fill()
    for (let i = 0; i < 260; i++) {
      soil.fillStyle = pick(['#8f5d3888', '#bd8a5c88', '#7d4f2f66', '#d3a77788'])
      soil.beginPath()
      soil.ellipse(rand(290) + 5, rand(290) + 5, 1 + rand(5), 1 + rand(4), rand(3), 0, 7)
      soil.fill()
    }
    cut = layer(300, 300)
    dirt = layer(300, 300)
    dirt.drawImage(im, o * 2, o * 2, size * 2, size * 2)
    dirt.globalCompositeOperation = 'source-in'
    dirt.fillStyle = '#9b6a43'
    dirt.fillRect(0, 0, 300, 300)
    dirt.globalCompositeOperation = 'source-atop'
    for (let i = 0; i < 220; i++) {
      dirt.fillStyle = pick(['#7f5433', '#b98457', '#6b4529'])
      dirt.fillRect(rand(300), rand(300), 2 + rand(6), 2 + rand(5))
    }
    dirt.globalCompositeOperation = 'destination-out'
    left = new Set(points)
    on = off = show = 0
    stage = 'trace'
  }
  const q = () => Math.min(s.W - 20, 470) / 300,
    origin = () => [(s.W - 300 * q()) / 2, (560 - 300 * q()) / 2 + 8]
  const local = (x, y) => [(x - origin()[0]) / q(), (y - origin()[1]) / q()]
  function work(x, y) {
    const to = local(x, y)
    if (!last) last = [to[0] + 0.1, to[1]]
    const g = stage === 'trace' ? cut : dirt,
      brush = stage === 'trace' ? 15 : 26
    g.strokeStyle = '#5d3b22'
    g.lineWidth = stage === 'trace' ? 11 : 50
    g.beginPath()
    g.moveTo(...last)
    g.lineTo(...to)
    g.stroke()
    const n = Math.max(1, Math.ceil(Math.hypot(to[0] - last[0], to[1] - last[1]) / 6))
    for (let i = 1; i <= n; i++) {
      const px = last[0] + ((to[0] - last[0]) * i) / n,
        py = last[1] + ((to[1] - last[1]) * i) / n
      for (const p of left) if (Math.hypot(p[0] - px, p[1] - py) < brush) left.delete(p)
      if (stage === 'trace' && px >= 0 && py >= 0 && px < 300 && py < 300)
        ring[Math.floor(py / 10) * 30 + Math.floor(px / 10)] ? on++ : off++
    }
    last = to
    if (rand(3) === 0) bits.add(x, y, pick(['#8f5d38', '#c69566', '#6b4529']), 1)
    if (stage === 'trace' && left.size <= points.length * 0.07) {
      stage = 'rub'
      left = new Set(inner)
      last = null
      tone(330, 0.2)
      tone(494, 0.25, 0.12)
      for (let i = 0; i < 6; i++) bits.add(s.W / 2 + rand(200) - 100, 280 + rand(160) - 80, '#8f5d38', 4)
    } else if (stage === 'rub' && left.size <= inner.length * 0.1) {
      stage = 'found'
      const neat = off <= (on + off) * 0.22
      if (neat) c.score += 5
      tone(784, 0.3)
      // time to look at what came out of the ground
      c.later(900, () => done(neat, neat ? 'はっけん！' : 'てんてんの うえを なぞろう'))
    }
  }
  finger(
    s,
    c,
    (x, y) => {
      pos = [x, y]
      last = null
      if (stage === 'trace' || stage === 'rub') work(x, y)
    },
    (x, y) => {
      pos = [x, y]
      if (stage === 'trace' || stage === 'rub') work(x, y)
    },
    () => {
      pos = last = null
    },
  )
  c.update = (dt) => {
    if (stage === 'wait' && im.complete && im.naturalWidth) prepare()
    s.clear()
    if (stage === 'wait') return
    const g = s.g,
      k = q(),
      [ox, oy] = origin()
    show += dt
    g.save()
    g.translate(ox, oy)
    g.scale(k, k)
    g.drawImage(soil.canvas, 0, 0, 300, 300)
    if (stage === 'trace') {
      g.drawImage(cut.canvas, 0, 0, 300, 300)
      const lit = Math.floor(show * 14)
      points.forEach((p, i) => {
        if (!left.has(p)) return
        g.fillStyle = (i + lit) % 9 ? '#fff3c9' : '#ffffff'
        g.beginPath()
        g.arc(p[0], p[1], (i + lit) % 9 ? 2.6 : 3.8, 0, 7)
        g.fill()
      })
    } else {
      const found = stage === 'found'
      g.fillStyle = '#6b4327'
      g.beginPath()
      g.ellipse(150, 152, 128, 126, 0, 0, 7)
      g.fill()
      if (found) {
        g.fillStyle = '#ffe58a'
        for (let i = 0; i < 12; i++) {
          g.save()
          g.translate(150, 150)
          g.rotate((i * Math.PI) / 6 + show * 0.7)
          g.globalAlpha = 0.55
          g.beginPath()
          g.moveTo(0, 0)
          g.lineTo(-13, -128)
          g.lineTo(13, -128)
          g.fill()
          g.restore()
        }
      }
      const z = found ? 1.12 : 1
      g.drawImage(im, 150 - 104 * z, 150 - 104 * z, 208 * z, 208 * z)
      if (!found) g.drawImage(dirt.canvas, 0, 0, 300, 300)
    }
    g.restore()
    bits.run(dt)
    if (stage !== 'found' && pos) s.pic(stage === 'trace' ? '⛏️' : '🧹', pos[0] + 22, pos[1] - 30, 62)
    const text = { trace: '① てんてんを なぞろう', rub: '② こすって きれいに', found: 'ピカピカ！' }[stage]
    s.text(text, s.W / 2, Math.max(16, oy - 13), 19)
  }
  c.peek = () => ({ stage, points, inner, at: (p) => [origin()[0] + p[0] * q(), origin()[1] + p[1] * q()] })
}

// 2. Scratch a card and name what is under it. The last card is a lucky one.
function scratchGame(el, c) {
  const s = easel(el, c, 'cloth lucky'),
    d = c.d,
    total = 4 + d,
    G = 24
  c.tries = total
  let mode,
    answer,
    options = [],
    foil,
    left,
    panels,
    last = null,
    lock = false,
    wait = 0
  const bits = shards(s)
  // the card is always 300 by 340 units
  const cx = () => s.W / 2 - 150,
    cy = 26
  function cover(w, h, x, y, g) {
    const f = g.createLinearGradient(x, y, x + w, y + h)
    f.addColorStop(0, '#b9c3d2')
    f.addColorStop(0.5, '#e4eaf2')
    f.addColorStop(1, '#a9b5c6')
    g.fillStyle = f
    g.beginPath()
    g.roundRect(x, y, w, h, 16)
    g.fill()
    g.save()
    g.clip()
    g.fillStyle = '#ffffff70'
    for (let i = 0; i < (w * h) / 900; i++) {
      g.beginPath()
      g.arc(x + rand(w), y + rand(h), 1.5 + rand(3), 0, 7)
      g.fill()
    }
    g.restore()
  }
  const done = rounds(c, total, (step) => {
    lock = false
    last = null
    foil = layer(300, 340)
    if (step % total === total - 1) {
      mode = 'lucky'
      const kinds = mix(varied('scratch', themes)).slice(0, 3)
      panels = mix([...kinds, ...kinds, ...kinds]).map((k, i) => {
        const p = { k, x: 10 + (i % 3) * 96, y: 30 + Math.floor(i / 3) * 102, open: false, cells: new Set() }
        for (let j = 0; j < 36; j++) p.cells.add(j)
        cover(88, 94, p.x, p.y, foil)
        return p
      })
    } else {
      mode = 'guess'
      options = mix(varied('scratch', themes)).slice(0, 3 + d)
      answer = pick(options)
      cover(276, 316, 12, 12, foil)
      left = new Set(seq(G * G))
    }
    foil.globalCompositeOperation = 'destination-out'
  })
  const box = (i) => {
    const n = options.length,
      w = Math.min(92, (Math.min(s.W, 460) - 16) / n)
    return [s.W / 2 + (i - (n - 1) / 2) * w, 462, w - 8]
  }
  const used = () => 1 - left.size / (G * G)
  // a quick finger reports few points, so walk along the line between them
  function rub(x, y) {
    const to = [x - cx(), y - cy],
      from = last || [to[0] + 0.1, to[1]],
      n = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 9))
    last = from
    for (let i = 1; i <= n && !lock; i++)
      scrape([from[0] + ((to[0] - from[0]) * i) / n, from[1] + ((to[1] - from[1]) * i) / n])
    if (rand(2)) bits.add(x, y, '#c5cedb', 1)
  }
  function scrape(to) {
    if (mode === 'lucky') {
      // only three panels may be opened
      const p = panels.find((p) => to[0] > p.x && to[0] < p.x + 88 && to[1] > p.y && to[1] < p.y + 94)
      const open = panels.filter((p) => p.open || p.cells.size < 36)
      if (!p || (open.length >= 3 && !open.includes(p))) return (last = to)
      foil.save()
      foil.beginPath()
      foil.rect(p.x, p.y, 88, 94)
      foil.clip()
      line(to, 30)
      foil.restore()
      for (const j of p.cells)
        if (Math.hypot(p.x + (j % 6) * 15 + 7 - to[0], p.y + Math.floor(j / 6) * 16 + 7 - to[1]) < 20)
          p.cells.delete(j)
      if (!p.open && p.cells.size < 15) {
        p.open = true
        tone(600, 0.15)
        const ready = panels.filter((p) => p.open)
        if (ready.length === 3) {
          lock = true
          const same = 4 - new Set(ready.map((p) => p.k)).size
          foil.globalCompositeOperation = 'destination-out'
          foil.globalAlpha = 0.75
          foil.fillRect(0, 0, 300, 340)
          foil.globalAlpha = 1
          c.later(500, () =>
            done(true, ['', 'おまけの てん！', 'あたり！', 'おおあたり！'][same], [0, 10, 30, 60][same]),
          )
        }
      }
    } else {
      line(to, 34)
      for (const j of left)
        if (
          Math.hypot(12 + ((j % G) * 276) / G + 6 - to[0], 12 + (Math.floor(j / G) * 316) / G + 6 - to[1]) <
          19
        )
          left.delete(j)
    }
    last = to
  }
  function line(to, w) {
    foil.lineWidth = w
    foil.beginPath()
    foil.moveTo(...last)
    foil.lineTo(...to)
    foil.stroke()
  }
  finger(
    s,
    c,
    (x, y) => {
      if (lock) return
      if (mode === 'guess') {
        const i = options.findIndex((_, i) => {
          const [bx, by, w] = box(i)
          return Math.abs(x - bx) < w / 2 + 4 && Math.abs(y - by) < w / 2 + 8
        })
        if (i >= 0) {
          lock = true
          const u = used(),
            ok = options[i] === answer,
            points = u < 0.12 ? 30 : u < 0.35 ? 20 : 10
          foil.clearRect(0, 0, 300, 340)
          foil.fillRect(0, 0, 300, 340)
          return done(
            ok,
            ok ? (points === 30 ? 'すごい！ ＋30' : 'あたり！ ＋' + points) : 'ざんねん！',
            points,
          )
        }
      }
      last = null
      rub(x, y)
    },
    (x, y) => {
      if (!lock) rub(x, y)
    },
    () => (last = null),
  )
  c.update = (dt) => {
    wait += dt
    s.clear()
    const g = s.g,
      x = cx()
    s.box(x - 6, cy - 6, 312, 352, '#e2574c', 26)
    s.box(x, cy, 300, 340, '#fffdf3', 22)
    if (mode === 'guess') {
      s.pic(answer, x + 150, cy + 170, 236)
      g.drawImage(foil.canvas, x, cy, 300, 340)
      s.text('なにが かくれて いるかな？', s.W / 2, 398, 19)
      options.forEach((o, i) => {
        const [bx, by, w] = box(i)
        s.box(bx - w / 2, by - w / 2 + 4, w, w, '#d9b978', 16)
        s.box(bx - w / 2, by - w / 2, w, w, lock && o === answer ? '#c9f3d3' : '#fff', 16)
        s.pic(o, bx, by, w * 0.76)
      })
      const u = used()
      s.text(
        u < 0.12 ? 'いま あてたら 30てん' : u < 0.35 ? 'いま あてたら 20てん' : 'いま あてたら 10てん',
        s.W / 2,
        534,
        17,
      )
    } else {
      s.text('ラッキーカード', x + 150, cy + 14, 17, '#fff', '#e2574c')
      for (const p of panels) {
        s.box(x + p.x, cy + p.y, 88, 94, p.open ? '#fff2c2' : '#eef2f8', 16)
        s.pic(p.k, x + p.x + 44, cy + p.y + 47, 66)
      }
      g.drawImage(foil.canvas, x, cy, 300, 340)
      s.text('３まい えらんで けずろう！', s.W / 2, 420, 21)
      s.text('おなじ えが そろうかな？', s.W / 2, 462, 18)
    }
    bits.run(dt)
  }
  c.peek = () => ({ mode, answer, options, box, panels, card: [cx(), cy], lock })
}

// 3. Fit pieces of four squares or so into a frame.
function cutFrame(cells, low, high) {
  const key = (p) => p[0] + ',' + p[1]
  for (let t = 0; t < 400; t++) {
    const free = new Map(cells.map((p) => [key(p), p])),
      pieces = []
    while (free.size) {
      // start where there is least room, so that few odd cells are left over
      const near = ([x, y]) =>
        [`${x - 1},${y}`, `${x + 1},${y}`, `${x},${y - 1}`, `${x},${y + 1}`].filter((k) => free.has(k))
      let first = [...free.values()].sort((a, b) => near(a).length - near(b).length || Math.random() - 0.5)[0]
      const piece = [first],
        want = low + rand(high - low + 1)
      free.delete(key(first))
      while (piece.length < want) {
        const around = [...new Set(piece.flatMap(near))]
        if (!around.length) break
        const k = pick(around)
        piece.push(free.get(k))
        free.delete(k)
      }
      pieces.push(piece)
    }
    if (pieces.every((p) => p.length >= low)) return pieces
  }
  return cutFrame(cells, Math.max(1, low - 1), high)
}
const frameShapes = [
  [
    '####/####/####/####',
    '#####/#####/#####',
    '.##./####/####/####',
    '####/####/####/.##.',
    '###/###/###/###/###',
    '##.##/#####/#####/.###.',
  ],
  [
    '#####/#####/#####/#####/#####',
    '.###./#####/#####/#####/.###.',
    '######/######/######/######',
    '#.#.#/#####/#####/#####/#####',
    '..#../.###./#####/#####/#####',
    '#####/#####/##.##/#####/#####',
  ],
  [
    '######/######/######/######/######/######',
    '.####./######/######/######/######/.####.',
    '##..##/######/######/######/.####./..##..',
    '######/######/##..##/##..##/######/######',
    '..##../.####./######/######/######/######',
    '######/#####./######/.#####/######/#####.',
  ],
]
function blocksGame(el, c) {
  const s = easel(el, c, 'cloth short'),
    d = c.d,
    total = 3
  c.tries = total
  let frame,
    n,
    m,
    pieces,
    held = null,
    lock
  const colors = [
    '#ff6b72',
    '#ffa53c',
    '#f7cf33',
    '#5cc97b',
    '#43a9ee',
    '#8f78ea',
    '#ef83c4',
    '#4fc6c1',
    '#b58a5f',
  ]
  const done = rounds(c, total, () => {
    const rows2 = varied('frame' + d, frameShapes[d]).split('/')
    m = rows2.length
    n = Math.max(...rows2.map((r) => r.length))
    frame = rows2.flatMap((r, y) => Array.from(r).flatMap((v, x) => (v === '#' ? [[x, y]] : [])))
    pieces = mix(cutFrame(frame, d ? 3 : 2, [4, 5, 5][d])).map((cells, i) => {
      const x0 = Math.min(...cells.map((p) => p[0])),
        y0 = Math.min(...cells.map((p) => p[1]))
      const own = cells.map(([x, y]) => [x - x0, y - y0])
      return {
        i,
        cells: own,
        home: [x0, y0],
        w: Math.max(...own.map((p) => p[0])) + 1,
        h: Math.max(...own.map((p) => p[1])) + 1,
        at: null,
        color: colors[i % colors.length],
      }
    })
    held = null
    lock = false
  })
  el.insertAdjacentHTML('beforeend', illustrate(control('💡 ヒント', 'hint', 'mini spin')))
  const size = () => Math.min(290 / m, 330 / n, 62),
    board = () => [(s.W - n * size()) / 2, 18 + (290 - m * size()) / 2]
  // pieces wait below the frame in one or two rows
  const slot = (p) => {
    const k = pieces.length,
      per = k > 5 ? Math.ceil(k / 2) : k,
      row = Math.floor(p.i / per),
      count = row ? k - per : per,
      wide = Math.min(s.W - 10, 430) / per,
      high = k > 5 ? 112 : 200,
      q = Math.min((wide - 10) / p.w, (high - 14) / p.h, k > 5 ? 27 : 34)
    return { x: s.W / 2 + ((p.i % per) - (count - 1) / 2) * wide, y: 330 + high * (row + 0.5), q, wide, high }
  }
  const taken = (x, y, but) =>
    pieces.some((p) => p !== but && p.at && p.cells.some((q) => q[0] + p.at[0] === x && q[1] + p.at[1] === y))
  const fits = (p, x, y) =>
    p.cells.every(([a, b]) => frame.some((f) => f[0] === a + x && f[1] === b + y) && !taken(a + x, b + y, p))
  function spot(p) {
    const q = size(),
      [bx, by] = board(),
      x = Math.round((held.x - (p.w * q) / 2 - bx) / q),
      y = Math.round((held.y - (p.h * q) / 2 - by) / q)
    return fits(p, x, y) ? [x, y] : null
  }
  function check() {
    if (!frame.every(([x, y]) => taken(x, y))) return
    lock = true
    done(true, 'ぴったり！', 30)
  }
  finger(
    s,
    c,
    (x, y) => {
      if (lock) return
      const q = size(),
        [bx, by] = board(),
        a = Math.floor((x - bx) / q),
        b = Math.floor((y - by) / q)
      let p = pieces.find((p) => p.at && p.cells.some((v) => v[0] + p.at[0] === a && v[1] + p.at[1] === b))
      p ??= pieces.find((p) => {
        const t = slot(p)
        return !p.at && Math.abs(x - t.x) < t.wide / 2 && Math.abs(y - t.y) < t.high / 2
      })
      if (!p) return
      p.at = null
      held = { p, x, y: y - 58, was: true }
      tone(440, 0.07)
    },
    (x, y) => {
      // the piece floats above the finger
      if (held) Object.assign(held, { x, y: y - 58 })
    },
    () => {
      if (!held) return
      const { p } = held,
        t = spot(p)
      held.p = null
      held = null
      if (!t) return
      p.at = t
      tone(620, 0.09)
      check()
    },
  )
  // finger() reports the release after the last move, so spot() still sees where the piece was
  keys(el, c, () => {
    if (lock || held) return
    const p = pieces.find((p) => !p.at || p.at.join() !== p.home.join())
    if (!p) return
    for (const o of pieces)
      if (
        o !== p &&
        o.at &&
        o.cells.some((q) =>
          p.cells.some((r) => q[0] + o.at[0] === r[0] + p.home[0] && q[1] + o.at[1] === r[1] + p.home[1]),
        )
      )
        o.at = null
    p.at = p.home
    c.miss++
    tone(500, 0.12)
    check()
  })
  function piece(p, x, y, q, a = 1) {
    s.g.globalAlpha = a
    for (const [u, v] of p.cells) {
      s.box(x + u * q, y + v * q, q + 0.6, q + 0.6, p.color, 0)
      s.box(x + u * q + 2, y + v * q + 2, q - 4, q - 4, '#ffffff38', q * 0.2)
      s.box(x + u * q + q * 0.2, y + v * q + q * 0.16, q * 0.42, q * 0.13, '#ffffff8a', q * 0.06)
    }
    s.g.globalAlpha = 1
  }
  c.update = () => {
    s.clear()
    const q = size(),
      [bx, by] = board()
    for (const [x, y] of frame) s.box(bx + x * q - 5, by + y * q - 5, q + 10, q + 10, '#7b8db0', 8)
    for (const [x, y] of frame) s.box(bx + x * q + 1, by + y * q + 1, q - 2, q - 2, '#eef3fb', 5)
    if (held) {
      const t = spot(held.p)
      if (t) piece(held.p, bx + t[0] * q, by + t[1] * q, q, 0.4)
    }
    for (const p of pieces) {
      if (held?.p === p) continue
      if (p.at) piece(p, bx + p.at[0] * q, by + p.at[1] * q, q)
      else {
        const t = slot(p)
        piece(p, t.x - (p.w * t.q) / 2, t.y - (p.h * t.q) / 2, t.q)
      }
    }
    if (held) piece(held.p, held.x - (held.p.w * q) / 2, held.y - (held.p.h * q) / 2, q)
  }
  c.peek = () => ({ pieces, slot, size: size(), board: board(), lock })
}

// 4. Pairs of coloured balls fall; enough of one colour touching will vanish.
function dropsGame(el, c) {
  const s = easel(el, c, 'cloth night'),
    d = c.d,
    COLS = 6,
    ROWS = 11,
    Q = 48,
    kinds = 3 + d,
    need = d ? 4 : 3
  c.hearts(null)
  c.goal = [600, 700, 800][d]
  let grid = seq(COLS, () => []), // columns, bottom first
    pair,
    next = fresh(),
    t = 0,
    mode = 'fall',
    chain = 0,
    popping = [],
    best = 0
  const bits = shards(s)
  function fresh() {
    return [rand(kinds), rand(kinds)]
  }
  const left = () => (s.W - COLS * Q - 72) / 2,
    X = (x) => left() + x * Q + Q / 2,
    Y = (y) => 552 - y * Q - Q / 2
  const status = () => c.progress(need + 'つで きえる　さいこう ' + best + ' れんさ')
  // the second ball sits above, right, below or left of the first
  const other = (p) => [p.x + [0, 1, 0, -1][p.a], p.y + [1, 0, -1, 0][p.a]]
  const clear = (x, y) => x >= 0 && x < COLS && y >= 0 && y >= grid[x].length
  const ok = (p) => clear(p.x, Math.floor(p.y)) && clear(other(p)[0], Math.floor(other(p)[1]))
  function spawn() {
    pair = { x: 2, y: ROWS - 0.01, a: 0, k: next }
    next = fresh()
    mode = 'fall'
    chain = 0
    if (grid[2].length >= ROWS - 1) {
      mode = 'over'
      c.over = true
      c.later(900, c.end)
    }
  }
  spawn()
  status()
  function shift(dx) {
    if (mode !== 'fall') return
    const p = { ...pair, x: pair.x + dx }
    if (!ok(p)) return
    pair = p
    tone(360, 0.04)
  }
  function turn() {
    if (mode !== 'fall') return
    for (const [dx, dy] of [
      [0, 0],
      [-1, 0],
      [1, 0],
      [0, 1],
    ]) {
      const p = { ...pair, a: (pair.a + 1) % 4, x: pair.x + dx, y: pair.y + dy }
      if (!ok(p)) continue
      pair = p
      tone(520, 0.05)
      return
    }
    pair.k = [pair.k[1], pair.k[0]]
  }
  function land() {
    const [x2] = other(pair),
      order =
        pair.a === 2
          ? [
              [x2, 1],
              [pair.x, 0],
            ]
          : [
              [pair.x, 0],
              [x2, 1],
            ]
    for (const [x, i] of order) grid[x].push({ k: pair.k[i], y: Math.max(grid[x].length, pair.y) })
    pair = null
    mode = 'settle'
    t = 0
    tone(240, 0.06)
  }
  function groups() {
    const seen = new Set(),
      out = []
    for (let x = 0; x < COLS; x++)
      for (let y = 0; y < grid[x].length; y++) {
        if (seen.has(x + ',' + y)) continue
        const k = grid[x][y].k,
          list = [[x, y]]
        seen.add(x + ',' + y)
        for (let i = 0; i < list.length; i++)
          for (const [a, b] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            const u = list[i][0] + a,
              v = list[i][1] + b
            if (grid[u]?.[v]?.k !== k || seen.has(u + ',' + v)) continue
            seen.add(u + ',' + v)
            list.push([u, v])
          }
        if (list.length >= need) out.push(...list)
      }
    return out
  }
  // sideways follows the finger, column by column; a push down drops at once
  flick(
    s,
    c,
    ([dx, dy], used) => {
      if (dx) shift(dx)
      else if (dy > 0 && !used && mode === 'fall') {
        while (ok({ ...pair, y: pair.y - 1 })) pair.y--
        land()
      } else return false
    },
    turn,
    36,
  )
  c.on(document, 'keydown', (e) => {
    if (e.code === 'Space' || e.key === 'ArrowUp') turn()
  })
  c.update = (dt) => {
    const slow = [1.1, 1.45, 1.9][d] * (1 + Math.min(4, c.elapsed / 60000))
    if (mode === 'fall') {
      const y = pair.y - slow * dt
      if (ok({ ...pair, y })) pair.y = y
      else {
        pair.y = Math.floor(pair.y)
        t += dt
        if (t > 0.35) land()
      }
      if (pair && ok({ ...pair, y: pair.y - 0.02 })) t = 0
    } else if (mode === 'settle') {
      let still = true
      for (const list of grid)
        list.forEach((b, y) => {
          if (b.y > y) {
            b.y = Math.max(y, b.y - 15 * dt)
            still = false
          }
        })
      if (still) {
        popping = groups()
        if (popping.length) {
          chain++
          mode = 'pop'
          t = 0
          best = Math.max(best, chain)
          status()
          const points = popping.length * 10 * chain
          c.mark(true, points, chain > 1 ? chain + ' れんさ！ ＋' + points : '＋' + points)
        } else spawn()
      }
    } else if (mode === 'pop') {
      t += dt
      if (t > 0.42) {
        for (const [x, y] of popping) bits.add(X(x), Y(y), jewel[grid[x][y].k], 5)
        const gone = new Set(popping.map(String))
        grid = grid.map((list, x) => list.filter((_, y) => !gone.has(x + ',' + y)))
        popping = []
        mode = 'settle'
      }
    }
    s.clear()
    s.box(left() - 6, 552 - ROWS * Q - 6, COLS * Q + 12, ROWS * Q + 12, '#ffffffd9', 16)
    for (let x = 0; x < COLS; x += 2) s.box(left() + x * Q, 552 - ROWS * Q, Q, ROWS * Q, '#dfe9fa80', 0)
    s.pic('❌', X(2), Y(ROWS - 1) + 4, 24)
    const gone = new Set(popping.map(String))
    grid.forEach((list, x) =>
      list.forEach((b, y) => {
        const on = gone.has(x + ',' + y)
        gem(s.g, X(x), Y(b.y), Q / 2 - 2 + (on ? Math.sin(t * 24) * 3 : 0), b.k)
      }),
    )
    if (pair) {
      // where it will land
      const ghost = { ...pair, y: Math.floor(pair.y) }
      while (ok({ ...ghost, y: ghost.y - 1 })) ghost.y--
      ;[[ghost.x, ghost.y], other(ghost)].forEach(([x, y], i) => {
        const under = i === (ghost.a === 2 ? 0 : 1) && ghost.a % 2 === 0 ? 1 : 0
        gem(
          s.g,
          X(x),
          Y(ghost.a % 2 ? grid[x].length : Math.max(y, grid[x].length + under)),
          11,
          pair.k[i],
          0.45,
        )
      })
      s.g.save()
      s.g.beginPath()
      s.g.rect(0, 552 - ROWS * Q - 6, s.W, ROWS * Q + 12)
      s.g.clip()
      gem(s.g, X(pair.x), Y(pair.y), Q / 2 - 2, pair.k[0])
      gem(s.g, X(other(pair)[0]), Y(other(pair)[1]), Q / 2 - 2, pair.k[1])
      s.g.restore()
    }
    const nx = left() + COLS * Q + 40
    s.text('つぎ', nx, 44, 17)
    s.box(nx - 28, 60, 56, 106, '#ffffffd9', 16)
    gem(s.g, nx, 88, 20, next[1])
    gem(s.g, nx, 136, 20, next[0])
    bits.run(dt)
    if (mode === 'over') s.text('いっぱい！', left() + COLS * 24, 260, 38)
  }
  c.peek = () => ({ grid, pair, next, mode, shift, turn, drop: land, kinds, need, ok, COLS, ROWS })
}

// 5. Bounce a ball to break a picture made of blocks.
const walls = [
  '.##..##./########/########/.######./..####../...##...',
  '..####../.######./##.##.##/########/#.####.#/.#....#.',
  '#..##..#/########/##.##.##/########/###..###/###..###',
  '...##.../..####../.######./########/..####../..####..',
  '..####../.#....#./#.#..#.#/#......#/#.####.#/.######.',
  '##....##/.##..##./..####../..####../.##..##./##....##',
  '#.#.#.#./.#.#.#.#/#.#.#.#./.#.#.#.#/#.#.#.#./.#.#.#.#',
  '########/#......#/#.####.#/#.####.#/#......#/########',
  '.#....#./..#..#../.######./##.##.##/########/#.#..#.#',
  '...##.../...##.../########/########/...##.../...##...',
]
function breakerGame(el, c) {
  const s = easel(el, c, 'sky2'),
    d = c.d,
    R = 11,
    PY = 420
  c.hearts([4, 3, 3][d])
  c.goal = [500, 600, 500][d]
  let level = 0,
    bricks = [],
    balls = [],
    items = [],
    x,
    wide = 0,
    wait = 1,
    speed
  const bits = shards(s),
    colors = ['#ff6b72', '#ffa53c', '#f2c92b', '#5cc97b', '#43a9ee', '#8f78ea'],
    PW = () => Math.min(s.W, 420),
    L = () => (s.W - PW()) / 2,
    half = () => ([58, 48, 40][d] * (wide > 0 ? 1.55 : 1)) | 0
  x = s.W / 2
  function build() {
    const rows2 = varied('wall', walls).split('/')
    bricks = rows2.flatMap((r, y) =>
      Array.from(r).flatMap((v, i) =>
        v === '#' ? [{ i, y, hp: d === 2 && rand(4) === 0 ? 2 : 1, color: colors[y] }] : [],
      ),
    )
    level++
    speed = [235, 285, 330][d] * (1 + Math.min(0.5, level * 0.07 - 0.07))
    items = []
    serve()
    c.progress(level + ' めん')
  }
  function serve() {
    balls = [{ x, y: PY - 20, u: 0, v: 0 }]
    wait = 1
  }
  build()
  const rect = (b) => [L() + 6 + (b.i * (PW() - 12)) / 8, 40 + b.y * 27, (PW() - 12) / 8 - 4, 23]
  finger(
    s,
    c,
    (px) => (s.from = px),
    (px) => {
      x = between(x + (px - s.from) * 1.15, L() + half(), L() + PW() - half())
      s.from = px
    },
  )
  c.on(document, 'keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key))
      x = between(x + (e.key === 'ArrowLeft' ? -34 : 34), L() + half(), L() + PW() - half())
  })
  function smash(b) {
    b.hp--
    const [bx, by, w, h] = rect(b)
    if (b.hp > 0) return tone(300, 0.05)
    bits.add(bx + w / 2, by + h / 2, b.color)
    gain(c, 10)
    tone(500 + (6 - b.y) * 45, 0.07)
    if (rand(8) === 0) items.push({ x: bx + w / 2, y: by, k: pick(['🍄', '⭐', '🎈']) })
  }
  c.update = (dt) => {
    x = between(x, L() + half(), L() + PW() - half())
    wide -= dt
    if (wait > 0 && !c.over) {
      wait -= dt
      balls[0].x = x
      if (wait <= 0) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.9
        balls[0].u = Math.cos(a) * speed
        balls[0].v = Math.sin(a) * speed
      }
    } else if (!c.over) {
      const n = Math.ceil((speed * dt) / 5)
      for (const b of balls)
        for (let q = 0; q < n; q++) {
          b.x += (b.u * dt) / n
          if (b.x < L() + R || b.x > L() + PW() - R) {
            b.x = between(b.x, L() + R, L() + PW() - R)
            b.u *= -1
          }
          let hit = bricks.find((o) => touch(o, b))
          if (hit) {
            b.u *= -1
            b.x += (b.u * dt) / n
            smash(hit)
          }
          b.y += (b.v * dt) / n
          if (b.y < R + 4) {
            b.y = R + 4
            b.v = Math.abs(b.v)
          }
          hit = bricks.find((o) => o.hp > 0 && touch(o, b))
          if (hit) {
            b.v *= -1
            b.y += (b.v * dt) / n
            smash(hit)
          }
          if (b.v > 0 && b.y > PY - R && b.y < PY + 12 && Math.abs(b.x - x) < half() + R) {
            // the edge of the bat sends the ball sideways
            const a = -Math.PI / 2 + between((b.x - x) / half(), -1, 1) * 1.02
            b.u = Math.cos(a) * speed
            b.v = Math.sin(a) * speed
            b.y = PY - R
            tone(400, 0.05)
          }
          bricks = bricks.filter((o) => o.hp > 0)
        }
      balls = balls.filter((b) => b.y < 590)
      if (!bricks.length) {
        c.mark(true, 50, 'クリア！ ＋50')
        build()
      } else if (!balls.length) {
        c.lose('おっと！')
        if (!c.over) serve()
      }
    }
    for (const o of items) {
      o.y += 120 * dt
      if (Math.abs(o.x - x) < half() + 18 && Math.abs(o.y - PY) < 24) {
        o.gone = true
        tone(880, 0.12)
        if (o.k === '🍄') wide = 12
        else if (o.k === '⭐') c.mark(true, 50, '＋50')
        else if (balls.length && wait <= 0)
          balls.push(
            ...[-0.5, 0.5].map((a) => ({ x: balls[0].x, y: balls[0].y, u: speed * a, v: -speed * 0.86 })),
          )
      }
    }
    items = items.filter((o) => !o.gone && o.y < 590)
    s.clear()
    s.box(L(), 0, PW(), 560, '#ffffff40', 0)
    s.box(L(), 470, PW(), 90, '#ffffff66', 18)
    s.text('← ゆびは ここ →', s.W / 2, 516, 21, '#fff', '#7fa6cf')
    for (const b of bricks) {
      const [bx, by, w, h] = rect(b)
      s.box(bx, by, w, h, b.hp > 1 ? '#8492ab' : b.color, 7)
      s.box(bx + 5, by + 4, w - 10, 5, '#ffffff80', 3)
    }
    for (const o of items) s.pic(o.k, o.x, o.y, 38)
    s.box(x - half(), PY, half() * 2, 17, '#ff7a45', 9)
    s.box(x - half() + 8, PY + 3, half() * 2 - 16, 5, '#ffffff8c', 3)
    for (const b of balls) shiny(s.g, b.x, b.y, R, '#3b6fe0')
    bits.run(dt)
  }
  function touch(o, b) {
    if (o.hp <= 0) return false
    const [bx, by, w, h] = rect(o)
    return Math.hypot(b.x - between(b.x, bx, bx + w), b.y - between(b.y, by, by + h)) < R
  }
  c.peek = () => ({ balls, x, bricks, W: s.W, half: half(), PY })
}

// 6. Shoot bubbles into a cluster; three of a colour pop.
function bubbleGame(el, c) {
  const s = easel(el, c, 'ocean calm'),
    d = c.d,
    COLS = 9,
    R = 20,
    kinds = 3 + d,
    LAST = 10,
    SY = 500
  c.hearts(null)
  c.goal = [500, 700, 800][d]
  let rows2 = [],
    odd = 0,
    shot = null,
    aim = null,
    now,
    next,
    quiet = 0,
    falling = [],
    wave = 0
  const bits = shards(s),
    L = () => (s.W - COLS * R * 2 - R) / 2,
    pos = (x, y) => [L() + R + x * R * 2 + ((y + odd) % 2 ? R : 0), 26 + y * R * 1.74]
  const colour = () => {
    const left = [...new Set(rows2.flat().filter((k) => k !== null))]
    return left.length ? pick(left) : rand(kinds)
  }
  function row() {
    let k = rand(kinds)
    // runs of a colour, so that there is something to aim at
    return seq(COLS, () => (Math.random() < 0.45 ? k : (k = rand(kinds))))
  }
  function build() {
    rows2 = seq([4, 5, 6][d], row)
    wave++
    quiet = 0
    now = colour()
    next = colour()
    status()
  }
  const limit = [8, 7, 6][d],
    status = () => c.progress('あと ' + (limit - quiet) + 'かいで おりてくる')
  build()
  const around = (x, y) => {
    const o = (y + odd) % 2
    return [
      [x - 1, y],
      [x + 1, y],
      [x + o - 1, y - 1],
      [x + o, y - 1],
      [x + o - 1, y + 1],
      [x + o, y + 1],
    ].filter(([a]) => a >= 0 && a < COLS)
  }
  const at = (x, y) => rows2[y]?.[x] ?? null
  function flood(start, same) {
    const seen = new Set(start.map(String)),
      list = [...start]
    for (let i = 0; i < list.length; i++)
      for (const p of around(...list[i])) {
        if (seen.has(String(p)) || at(...p) === null || (same !== undefined && at(...p) !== same)) continue
        seen.add(String(p))
        list.push(p)
      }
    return list
  }
  function stick() {
    // the nearest empty place next to where it stopped
    let best,
      bd = 1e9
    for (let y = 0; y <= rows2.length; y++)
      for (let x = 0; x < COLS; x++) {
        if (at(x, y) !== null || (y && !around(x, y).some((p) => at(...p) !== null))) continue
        const [a, b] = pos(x, y),
          q = Math.hypot(a - shot.x, b - shot.y)
        if (q < bd) {
          bd = q
          best = [x, y]
        }
      }
    const [x, y] = best
    while (rows2.length <= y) rows2.push(seq(COLS, () => null))
    rows2[y][x] = shot.k
    shot = null
    const list = flood([[x, y]], rows2[y][x])
    if (list.length >= 3) {
      const drop = (p, v) => {
        const [a, b] = pos(...p)
        falling.push({ x: a, y: b, k: at(...p), v, u: Math.random() * 120 - 60 })
        rows2[p[1]][p[0]] = null
      }
      for (const p of list) {
        bits.add(...pos(...p), jewel[at(...p)], 6)
        rows2[p[1]][p[0]] = null
      }
      const held = new Set(flood(seq(COLS, (i) => [i, 0]).filter((p) => at(...p) !== null)).map(String)),
        loose = rows2.flatMap((r, b) =>
          r.flatMap((k, a) => (k !== null && !held.has(a + ',' + b) ? [[a, b]] : [])),
        )
      loose.forEach((p) => drop(p, -80))
      const points = list.length * 10 + loose.length * 20
      c.mark(true, points, '＋' + points)
    } else {
      tone(300, 0.06)
      if (++quiet >= limit) {
        quiet = 0
        rows2.unshift(row())
        odd ^= 1
        tone(200, 0.2)
      }
    }
    while (rows2.length && rows2.at(-1).every((k) => k === null)) rows2.pop()
    if (rows2.length > LAST) {
      c.over = true
      c.later(900, c.end)
    } else if (!rows2.length) {
      c.mark(true, 100, 'ぜんぶ けした！ ＋100')
      build()
      return
    }
    status()
  }
  const angle = (x, y) => between(Math.atan2(Math.min(y, SY - 30) - SY, x - s.W / 2), -Math.PI + 0.2, -0.2)
  finger(
    s,
    c,
    (x, y) => (aim = angle(x, y)),
    (x, y) => (aim = angle(x, y)),
    () => {
      if (aim === null || shot || c.over) return (aim = null)
      shot = { x: s.W / 2, y: SY, u: Math.cos(aim) * 640, v: Math.sin(aim) * 640, k: now }
      now = next
      next = colour()
      aim = null
      tone(600, 0.08)
    },
  )
  // one step of a bubble in flight; true when it touches something
  function fly(b, dt) {
    b.x += b.u * dt
    b.y += b.v * dt
    const a = L() + R,
      z = L() + COLS * R * 2
    if (b.x < a || b.x > z) {
      b.x = between(b.x, a, z)
      b.u *= -1
    }
    if (b.y < 26) return true
    for (let y = 0; y < rows2.length; y++)
      for (let x = 0; x < COLS; x++) {
        if (rows2[y][x] === null) continue
        const [p, q] = pos(x, y)
        if (Math.hypot(p - b.x, q - b.y) < R * 1.72) return true
      }
    return false
  }
  c.update = (dt) => {
    if (shot)
      for (let i = 0; i < 6 && shot; i++)
        if (fly(shot, dt / 6)) {
          stick()
        }
    s.clear()
    s.box(L() - 6, 0, COLS * R * 2 + R + 12, 560, '#ffffff52', 0)
    const low = pos(0, LAST)[1] - R + 2
    s.g.strokeStyle = '#ff6b7f'
    s.g.lineWidth = 3
    s.g.setLineDash([9, 8])
    s.g.beginPath()
    s.g.moveTo(L(), low + R)
    s.g.lineTo(L() + COLS * R * 2 + R, low + R)
    s.g.stroke()
    s.g.setLineDash([])
    rows2.forEach((r, y) => r.forEach((k, x) => k !== null && gem(s.g, ...pos(x, y), R - 0.5, k)))
    if (aim !== null && !shot) {
      const b = { x: s.W / 2, y: SY, u: Math.cos(aim) * 640, v: Math.sin(aim) * 640 }
      s.g.fillStyle = '#ffffff'
      for (let i = 0; i < 150; i++) {
        if (fly(b, 0.008)) break
        if (i % 4 === 3) {
          s.g.beginPath()
          s.g.arc(b.x, b.y, 3.6, 0, 7)
          s.g.fill()
        }
      }
      gem(s.g, b.x, b.y, R - 2, now, 0.45)
    }
    s.box(s.W / 2 - 34, SY - 4, 68, 60, '#5b7fc0', 20)
    if (!shot || shot.y < SY - 60) gem(s.g, s.W / 2, SY, R, now)
    gem(s.g, s.W / 2 + 62, SY + 28, 14, next)
    s.text('つぎ', s.W / 2 + 100, SY + 28, 15)
    if (shot) gem(s.g, shot.x, shot.y, R, shot.k)
    for (const b of falling) {
      b.v += 900 * dt
      b.x += b.u * dt
      b.y += b.v * dt
      gem(s.g, b.x, b.y, R, b.k)
    }
    falling = falling.filter((b) => b.y < 600)
    bits.run(dt)
  }
  c.peek = () => ({ rows: rows2, now, shot, pos, at, around, SY, W: s.W, fly, over: c.over })
}

// 7. Join each pair of animals with a line; lines may not cross.
function weave(n, k) {
  // A random path through every cell, cut into k parts, always has a solution.
  let path2 = []
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) path2.push([y % 2 ? n - 1 - x : x, y])
  for (let i = 0; i < n * n * 12; i++) {
    if (rand(2)) path2.reverse()
    const [x, y] = path2[0],
      j = path2.findIndex((p, i) => i > 1 && Math.abs(p[0] - x) + Math.abs(p[1] - y) === 1 && rand(2))
    if (j > 0) path2 = [...path2.slice(0, j).reverse(), ...path2.slice(j)]
  }
  for (let t = 0; t < 300; t++) {
    const cuts = [0, ...mix(seq(n * n - 1, (i) => i + 1)).slice(0, k - 1), n * n].sort((a, b) => a - b),
      parts = seq(k, (i) => path2.slice(cuts[i], cuts[i + 1]))
    if (
      parts.every(
        (p) =>
          p.length >= 3 &&
          Math.abs(p[0][0] - p.at(-1)[0]) + Math.abs(p[0][1] - p.at(-1)[1]) > (t < 200 ? 1 : 0),
      )
    )
      return parts
  }
  return weave(n, k)
}
function linkGame(el, c) {
  const s = easel(el, c, 'cloth short'),
    d = c.d,
    n = 4 + d,
    k = [3, 4, 5][d],
    total = 3 + d,
    colors = ['#ff6b72', '#3f97f2', '#35b56e', '#f0a81e', '#9b73e8', '#ea6fb5']
  c.tries = total
  let answer,
    faces,
    lines,
    now = null,
    lock
  const done = rounds(c, total, () => {
    answer = weave(n, k)
    faces = mix(varied('link', [themes[0], themes[3], themes[9], themes[14]])).slice(0, k)
    lines = seq(k, () => [])
    now = null
    lock = false
  })
  el.insertAdjacentHTML('beforeend', illustrate(control('💡 ヒント', 'hint', 'mini spin')))
  const q = () => Math.min(s.W - 16, 530) / n,
    o = () => [(s.W - n * q()) / 2, (560 - n * q()) / 2]
  const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1]
  const end = (p) => answer.findIndex((a) => same(a[0], p) || same(a.at(-1), p))
  const full = (i) => {
    const l = lines[i],
      a = answer[i]
    return (
      l.length > 1 &&
      ((same(l[0], a[0]) && same(l.at(-1), a.at(-1))) || (same(l[0], a.at(-1)) && same(l.at(-1), a[0])))
    )
  }
  function check() {
    c.progress(
      (c.hits + 1 > total ? total : c.hits + 1) +
        ' / ' +
        total +
        '　' +
        lines.filter((_, i) => full(i)).length +
        ' / ' +
        k +
        ' くみ',
    )
    if (!lines.every((_, i) => full(i))) return
    lock = true
    now = null
    done(true, 'ぜんぶ つながった！', 20)
  }
  function step(p) {
    const l = lines[now],
      last = l.at(-1)
    if (same(last, p)) return
    const back = l.findIndex((x) => same(x, p))
    if (back >= 0) return void (l.length = back + 1)
    if (full(now) || Math.abs(last[0] - p[0]) + Math.abs(last[1] - p[1]) !== 1) return
    const e = end(p)
    if (e >= 0 && e !== now) return
    // running over another line cuts it
    lines.forEach((m, i) => {
      const j = i === now ? -1 : m.findIndex((x) => same(x, p))
      if (j >= 0) m.length = j
      if (m.length === 1 && i !== now) m.length = 0
    })
    l.push(p)
    tone(380 + l.length * 22, 0.05)
    if (full(now)) {
      tone(760, 0.18)
      check()
    }
  }
  const cell = (x, y) => {
    const [a, b] = o(),
      p = [Math.floor((x - a) / q()), Math.floor((y - b) / q())]
    return p[0] >= 0 && p[1] >= 0 && p[0] < n && p[1] < n ? p : null
  }
  finger(
    s,
    c,
    (x, y) => {
      const p = cell(x, y)
      if (lock || !p) return
      const e = end(p)
      if (e >= 0) {
        now = e
        lines[e] = [p]
        tone(380, 0.05)
      } else {
        now = lines.findIndex((l) => l.some((v) => same(v, p)))
        if (now < 0) return (now = null)
        lines[now].length = lines[now].findIndex((v) => same(v, p)) + 1
      }
    },
    (x, y) => {
      if (lock || now === null) return
      const to = cell(x, y)
      if (!to) return
      // a quick finger may skip cells; walk there one by one
      for (let i = 0; i < 12 && now !== null && !lock; i++) {
        const [a, b] = lines[now].at(-1) || to
        if (a === to[0] && b === to[1]) return
        const len = lines[now].length,
          dx = Math.sign(to[0] - a),
          dy = Math.sign(to[1] - b)
        step(Math.abs(to[0] - a) >= Math.abs(to[1] - b) ? [a + dx, b] : [a, b + dy])
        if (now === null || lines[now].length === len) return
      }
    },
    () => {
      if (now !== null && lines[now]?.length === 1) lines[now] = []
      now = null
      if (!lock) check()
    },
  )
  keys(el, c, () => {
    if (lock) return
    // straighten the first line that does not follow the answer
    const i = answer.findIndex((a, i) => {
      const l = lines[i].map(String).join('|')
      return l !== a.map(String).join('|') && l !== [...a].reverse().map(String).join('|')
    })
    if (i < 0) return
    lines[i] = answer[i].map((p) => [...p])
    lines.forEach((m, j) => {
      if (j === i) return
      const cutAt = m.findIndex((p) => answer[i].some((r) => same(r, p)))
      if (cutAt >= 0) m.length = cutAt < 2 ? 0 : cutAt
    })
    c.miss++
    tone(500, 0.12)
    check()
  })
  check()
  c.update = () => {
    s.clear()
    const w = q(),
      [a, b] = o(),
      mid = (p) => [a + (p[0] + 0.5) * w, b + (p[1] + 0.5) * w],
      g = s.g
    s.box(a - 5, b - 5, n * w + 10, n * w + 10, '#8ba3cc', 18)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) s.box(a + x * w + 2, b + y * w + 2, w - 4, w - 4, '#fbfdff', 11)
    g.lineCap = g.lineJoin = 'round'
    lines.forEach((l, i) => {
      for (const p of l) {
        g.globalAlpha = 0.22
        s.box(a + p[0] * w + 2, b + p[1] * w + 2, w - 4, w - 4, colors[i], 11)
      }
      g.globalAlpha = 1
      if (l.length < 2) return
      g.strokeStyle = colors[i]
      g.lineWidth = w * 0.3
      g.beginPath()
      l.forEach((p) => g.lineTo(...mid(p)))
      g.stroke()
    })
    answer.forEach((l, i) =>
      [l[0], l.at(-1)].forEach((p) => {
        g.fillStyle = colors[i]
        g.beginPath()
        g.arc(...mid(p), w * 0.43, 0, 7)
        g.fill()
        g.fillStyle = '#fff'
        g.beginPath()
        g.arc(...mid(p), w * 0.36, 0, 7)
        g.fill()
        s.pic(faces[i], ...mid(p), w * 0.66)
      }),
    )
  }
  c.peek = () => ({ answer, mid: (p) => [o()[0] + (p[0] + 0.5) * q(), o()[1] + (p[1] + 0.5) * q()], lock })
}

// 8. The snake that grows with every fruit.
function snakeGame(el, c) {
  const s = easel(el, c, 'lawn2'),
    d = c.d,
    NX2 = 10,
    NY = 15,
    Q = 36
  c.hearts([4, 3, 2][d])
  c.goal = [150, 200, 250][d]
  let body = seq(3, (i) => [5, 9 + i]),
    was = body.map((p) => [...p]),
    dir = [0, -1],
    turns = [],
    t = 0,
    food,
    blink = 0,
    ate = 0,
    rocks = []
  const L = () => (s.W - NX2 * Q) / 2,
    T2 = 10
  const free = (p) =>
    !body.some((b) => b[0] === p[0] && b[1] === p[1]) && !rocks.some((b) => b[0] === p[0] && b[1] === p[1])
  function feed() {
    let p
    do p = [rand(NX2), rand(NY)]
    while (!free(p))
    food = { p, k: varied('snake', themes[1]) }
  }
  if (d === 2)
    for (let i = 0; i < 5; i++) {
      let p
      do p = [rand(NX2), rand(NY)]
      while (!free(p) || Math.abs(p[0] - 5) < 2)
      rocks.push(p)
    }
  feed()
  const status = () => c.progress('🍎 ' + ate + 'こ')
  status()
  flick(
    s,
    c,
    (v) => {
      const last = turns.at(-1) || dir
      if (turns.length > 1 || (last[0] === v[0] && last[1] === v[1])) return
      if (last[0] === -v[0] && last[1] === -v[1]) return
      turns.push(v)
    },
    undefined,
    20,
  )
  const pace = () => Math.max(0.095, [0.3, 0.235, 0.185][d] - ate * 0.0035)
  c.update = (dt) => {
    blink -= dt
    if (!c.over) t += dt
    if (t >= pace()) {
      t = 0
      if (turns.length) dir = turns.shift()
      let head = [body[0][0] + dir[0], body[0][1] + dir[1]]
      const out = head[0] < 0 || head[1] < 0 || head[0] >= NX2 || head[1] >= NY
      // on the easy level the edges are open
      if (out && !d) head = [(head[0] + NX2) % NX2, (head[1] + NY) % NY]
      const bump =
        (out && d) ||
        body.slice(0, -1).some((b) => b[0] === head[0] && b[1] === head[1]) ||
        rocks.some((b) => b[0] === head[0] && b[1] === head[1])
      was = body.map((p) => [...p])
      if (bump) {
        if (blink <= 0) {
          c.lose('いたた！')
          blink = 1.6
        }
        // turn round into open space and go on, a little shorter
        body.length = Math.max(3, Math.ceil(body.length * 0.6))
        const ways = [
          [dir[1], dir[0]],
          [-dir[1], -dir[0]],
        ].filter(([a, b]) => {
          const p = [body[0][0] + a, body[0][1] + b]
          return p[0] >= 0 && p[1] >= 0 && p[0] < NX2 && p[1] < NY && free(p)
        })
        if (ways.length) dir = pick(ways)
        else body.length = 1
        turns = []
        was = body.map((p) => [...p])
      } else {
        body.unshift(head)
        if (head[0] === food.p[0] && head[1] === food.p[1]) {
          ate++
          gain(c, 10)
          tone(620, 0.1)
          status()
          feed()
        } else body.pop()
      }
    }
    s.clear()
    const g = s.g,
      f = c.over ? 1 : Math.min(1, t / pace())
    s.box(L() - 6, T2 - 6, NX2 * Q + 12, NY * Q + 12, d ? '#6d9a4c' : '#ffffff80', 16)
    for (let y = 0; y < NY; y++)
      for (let x = 0; x < NX2; x++)
        s.box(L() + x * Q, T2 + y * Q, Q, Q, (x + y) % 2 ? '#c5ec9f' : '#b7e48e', 0)
    const mid = (p) => [L() + (p[0] + 0.5) * Q, T2 + (p[1] + 0.5) * Q]
    for (const p of rocks) s.pic('🪨', ...mid(p), Q)
    s.pic(food.k, mid(food.p)[0], mid(food.p)[1] + Math.sin(c.elapsed / 180) * 2, Q * 0.98)
    g.save()
    if (blink > 0 && Math.floor(blink * 10) % 2) g.globalAlpha = 0.4
    const at = (i) => {
      const a = i ? body[i] : body[0],
        b = body[i + 1] || was.at(-1) || a
      // glide from where this part was a step ago
      if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 1) return mid(a)
      return mid([b[0] + (a[0] - b[0]) * f, b[1] + (a[1] - b[1]) * f])
    }
    for (let i = body.length - 1; i > 0; i--) {
      const [x, y] = at(i),
        r = Q * 0.42 * (i === body.length - 1 ? 0.7 : 1)
      const [u, v] = at(i - 1)
      if (Math.hypot(u - x, v - y) < Q * 1.6) {
        g.strokeStyle = i % 2 ? '#46b35e' : '#58c56f'
        g.lineCap = 'round'
        g.lineWidth = r * 1.9
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(u, v)
        g.stroke()
      }
    }
    const [hx, hy] = at(0)
    g.fillStyle = '#3aa552'
    g.beginPath()
    g.arc(hx, hy, Q * 0.5, 0, 7)
    g.fill()
    for (const q of [-1, 1]) {
      const ex = hx + dir[0] * 6 - dir[1] * q * 8,
        ey = hy + dir[1] * 6 + dir[0] * q * 8
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(ex, ey, 5.6, 0, 7)
      g.fill()
      g.fillStyle = '#25361f'
      g.beginPath()
      g.arc(ex + dir[0] * 2, ey + dir[1] * 2, 2.8, 0, 7)
      g.fill()
    }
    g.restore()
  }
  c.peek = () => ({ body, food: food.p, dir, rocks, NX: NX2, NY, t, go: (v) => turns.push(v) })
}

// 9. Slide the numbers; equal ones add up.
function doubleGame(el, c) {
  const s = easel(el, c, 'cloth short'),
    d = c.d,
    n = 4,
    aimFor = [32, 64, 128][d]
  c.hearts(null)
  c.goal = [120, 340, 850][d]
  let tiles = [],
    t = 1,
    top = 1,
    won = false
  const colors = [
    '#fff3d6',
    '#ffe0a3',
    '#ffc36b',
    '#ff9f56',
    '#ff7d63',
    '#f2618e',
    '#c96be0',
    '#8a78f0',
    '#4f95f5',
    '#2fb3a8',
    '#41b35c',
    '#e0a51c',
  ]
  const cell = (x, y) => tiles.find((o) => !o.dead && o.x === x && o.y === y)
  function grow() {
    const free = seq(n * n)
      .map((i) => [i % n, Math.floor(i / n)])
      .filter((p) => !cell(...p))
    if (!free.length) return
    const [x, y] = pick(free)
    tiles.push({ x, y, fx: x, fy: y, v: Math.random() < 0.85 ? 1 : 2, born: true })
  }
  grow()
  grow()
  const status = () => c.progress(won ? 'さいこう ' + top : aimFor + ' を つくろう')
  status()
  const stuck = () =>
    tiles.filter((o) => !o.dead).length === n * n &&
    !tiles.some((o) => !o.dead && [cell(o.x + 1, o.y), cell(o.x, o.y + 1)].some((p) => p && p.v === o.v))
  function slideAll([dx, dy]) {
    if (c.over || t < 0.6) return
    tiles = tiles.filter((o) => !o.dead)
    for (const o of tiles) {
      o.fx = o.x
      o.fy = o.y
      o.born = o.up = o.done = false
    }
    let any = false,
      sum = 0
    const order = [...tiles].sort((a, b) => (b.x - a.x) * dx + (b.y - a.y) * dy)
    for (const o of order)
      for (;;) {
        const x = o.x + dx,
          y = o.y + dy
        if (x < 0 || y < 0 || x >= n || y >= n) break
        const p = cell(x, y)
        if (p && (p.v !== o.v || p.done)) break
        o.x = x
        o.y = y
        any = true
        if (p) {
          p.dead = true
          o.v *= 2
          o.done = o.up = true
          sum += o.v
          top = Math.max(top, o.v)
          break
        }
      }
    if (!any) return
    t = 0
    c.moves++
    if (sum) {
      c.score += sum
      c.hits++
      showPicture($('#score'), '⭐ ' + c.score)
      tone(330 + Math.log2(sum) * 70, 0.12)
    } else tone(260, 0.05)
    if (top >= aimFor && !won) {
      won = true
      c.mark(true, 50, aimFor + ' できた！ ＋50')
    }
    status()
    grow()
    if (stuck()) {
      c.over = true
      c.later(1200, c.end)
    }
  }
  flick(s, c, (v, used) => (used ? false : slideAll(v)), undefined, 26)
  el.insertAdjacentHTML('beforeend', control('🏁 ここで おわる', 'end', 'mini spin'))
  el.lastChild.innerHTML = illustrate('🏁 ここで おわる')
  keys(el, c, () => {
    if (!c.over) c.end()
  })
  c.update = (dt) => {
    t = Math.min(1, t + dt * 8)
    s.clear()
    const q = Math.min(s.W - 16, 500) / n,
      a = (s.W - n * q) / 2,
      b = (560 - n * q) / 2
    s.box(a - 6, b - 6, n * q + 12, n * q + 12, '#b89f84', 22)
    for (let i = 0; i < n * n; i++)
      s.box(a + (i % n) * q + 4, b + Math.floor(i / n) * q + 4, q - 8, q - 8, '#d5c2ab', 14)
    const e = 1 - (1 - t) * (1 - t)
    for (const o of [...tiles].sort((p, r) => (p.dead ? 0 : 1) - (r.dead ? 0 : 1))) {
      if (o.dead && t >= 1) continue
      const x = a + (o.fx + (o.x - o.fx) * e + 0.5) * q,
        y = b + (o.fy + (o.y - o.fy) * e + 0.5) * q,
        z = (q - 8) * (o.born ? e : o.up ? 1 + Math.sin(e * Math.PI) * 0.12 : 1),
        v = o.up && t < 0.5 ? o.v / 2 : o.v,
        i = Math.log2(v)
      s.box(x - z / 2, y - z / 2 + 3, z, z, '#00000020', 14)
      s.box(x - z / 2, y - z / 2, z, z, colors[Math.min(i, 11)], 14)
      s.g.font =
        '800 ' +
        (z * (v > 99 ? 0.4 : 0.52)).toFixed(0) +
        'px "Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif'
      s.g.textAlign = 'center'
      s.g.textBaseline = 'middle'
      s.g.fillStyle = i < 3 ? '#7a5a34' : '#fff'
      s.g.fillText(v, x, y + 2)
    }
    if (c.over) s.text('もう うごけない！', s.W / 2, 280, 34)
  }
  c.peek = () => ({ tiles: tiles.filter((o) => !o.dead), go: slideAll, ready: t >= 0.6, n })
}

// 10. Air hockey against the robot, or a friend across the table.
function hockeyGame(el, c) {
  const s = easel(el, c, 'ice2'),
    d = c.d,
    two = c.versus === 'two',
    R = 20,
    M = 34,
    goalTo = [3, 5, 5][d],
    B = 14,
    BY = 546
  c.limit = 90
  let puck,
    wait = 1,
    points = [0, 0],
    over = false,
    slowT = 0,
    spot2 = [0, 0],
    dizzy = 0
  const PW = () => Math.min(s.W - 8, 380),
    L = () => (s.W - PW()) / 2,
    G = 92
  const bats = [
    { x: s.W / 2, y: 90, tx: s.W / 2, ty: 90, u: 0, v: 0 },
    { x: s.W / 2, y: 470, tx: s.W / 2, ty: 470, u: 0, v: 0 },
  ]
  const names2 = two ? ['あか', 'あお'] : ['ロボ', 'あなた']
  function status() {
    c.progress(
      '<b style="color:#e8474f">' +
        names2[0] +
        ' ' +
        points[0] +
        '</b>　<b style="color:#2f79e6">' +
        names2[1] +
        ' ' +
        points[1] +
        '</b>',
    )
    // the clock may stop the match at any moment, so the outcome is always up to date
    const lead = points[1] - points[0],
      side = lead > 0 ? 1 : 0
    if (two)
      c.result = {
        title: lead ? names2[side] + 'の かち！' : 'ひきわけ！',
        text: names2[0] + ' ' + points[0] + ' − ' + points[1] + ' ' + names2[1],
        color: lead ? (side ? '#2f79e6' : '#e8474f') : '#35537f',
      }
    else c.rating = lead >= 2 ? 3 : lead > 0 ? 2 : 1
  }
  function face(side) {
    puck = { x: s.W / 2, y: 280 + (side ? 70 : -70), u: 0, v: 0 }
    wait = 0.7
  }
  face(1)
  status()
  const owner = new Map()
  const steer2 = (e) => {
    const side = owner.get(e.pointerId),
      [x, y] = unit(s, e)
    if (side === undefined) return
    // the bat stays in sight, a little ahead of the finger
    bats[side].tx = between(x, L() + M, L() + PW() - M)
    bats[side].ty = side ? between(y - 52, 280 + M, BY - M) : between(y + 52, B + M, 280 - M)
  }
  c.on(s.area, 'pointerdown', (e) => {
    const y = unit(s, e)[1]
    owner.set(e.pointerId, two && y < 280 ? 0 : 1)
    if (e.isTrusted) s.area.setPointerCapture(e.pointerId)
    steer2(e)
  })
  c.on(s.area, 'pointermove', steer2)
  for (const type of ['pointerup', 'pointercancel']) c.on(window, type, (e) => owner.delete(e.pointerId))
  function goal(side) {
    points[side]++
    status()
    if (two) {
      tone(660, 0.2)
      tone(880, 0.25, 0.15)
      showPicture($('#pop'), names2[side] + ' ゴール！')
      $('#pop').className = ''
      void $('#pop').offsetWidth
      $('#pop').className = 'pop'
    } else if (side) c.mark(true, 20, 'ゴール！')
    else c.mark(false, 0, 'いれられた！')
    if (points[side] < goalTo) return face(1 - side)
    over = true
    puck.x = -99
    c.over = true
    c.later(1200, c.end)
  }
  function robot(dt) {
    const b = bats[0],
      v = [150, 235, 330][d],
      // waits near its goal and steps up when the puck comes
      near = dizzy <= 0 && puck.y < 285 && puck.y > B + 50 && (puck.v < 120 || puck.y < 200),
      wob = Math.sin(c.elapsed / 420) * [34, 20, 8][d],
      tx = near ? puck.x + wob * 0.6 : s.W / 2 + (puck.x - s.W / 2) * 0.55 + wob,
      ty = near ? (puck.y > b.y ? puck.y - 6 : B + M) : dizzy > 0 ? 190 : 78,
      q = Math.hypot(tx - b.x, ty - b.y) || 1,
      step = Math.min(q, v * dt * (near && puck.y > b.y ? 2.1 : 1))
    b.tx = between(b.x + ((tx - b.x) / q) * step, L() + M, L() + PW() - M)
    b.ty = between(b.y + ((ty - b.y) / q) * step, B + M, 280 - M)
  }
  c.update = (dt) => {
    if (!two && !over) robot(dt)
    bats.forEach((b, i) => {
      const cap = i === 0 && !two ? 1e4 : 1500,
        q = Math.hypot(b.tx - b.x, b.ty - b.y),
        f = q ? Math.min(1, (cap * dt) / q) : 0,
        x = b.x + (b.tx - b.x) * f,
        y = b.y + (b.ty - b.y) * f
      b.u += ((x - b.x) / Math.max(dt, 0.004) - b.u) * 0.5
      b.v += ((y - b.y) / Math.max(dt, 0.004) - b.v) * 0.5
      b.x = x
      b.y = y
    })
    if (wait > 0) wait -= dt
    if (!over && dt) {
      const n = 6,
        top = [430, 520, 620][d]
      for (let i = 0; i < n && !over; i++) {
        puck.x += (puck.u * dt) / n
        puck.y += (puck.v * dt) / n
        const inGoal = Math.abs(puck.x - s.W / 2) < G - R * 0.6
        if (puck.x < L() + R || puck.x > L() + PW() - R) {
          puck.x = between(puck.x, L() + R, L() + PW() - R)
          puck.u *= -0.94
          tone(300, 0.03)
        }
        if (!inGoal && (puck.y < B + R || puck.y > BY - R)) {
          puck.y = between(puck.y, B + R, BY - R)
          puck.v *= -0.94
          tone(300, 0.03)
        }
        if (puck.y < -R) goal(1)
        else if (puck.y > 560 + R) goal(0)
        if (over || wait > 0) break
        for (const b of bats) {
          const dx = puck.x - b.x,
            dy = puck.y - b.y,
            q = Math.hypot(dx, dy) || 1
          if (q >= R + M) continue
          const nx = dx / q,
            ny = dy / q,
            rel = (puck.u - b.u) * nx + (puck.v - b.v) * ny
          puck.x = b.x + nx * (R + M + 0.5)
          puck.y = b.y + ny * (R + M + 0.5)
          if (rel < 0) {
            puck.u -= 1.75 * rel * nx
            puck.v -= 1.75 * rel * ny
            tone(460, 0.05)
          }
          // at a wall the bat gives way instead of squeezing the puck through
          puck.x = between(puck.x, L() + R, L() + PW() - R)
          if (Math.abs(puck.x - s.W / 2) >= G - R * 0.6) puck.y = between(puck.y, B + R, BY - R)
          const ex = b.x - puck.x,
            ey = b.y - puck.y,
            e = Math.hypot(ex, ey) || 1
          if (e < R + M) {
            b.x = puck.x + (ex / e) * (R + M)
            b.y = puck.y + (ey / e) * (R + M)
          }
        }
        const v = Math.hypot(puck.u, puck.v)
        if (v > top) {
          puck.u *= top / v
          puck.v *= top / v
        }
      }
      const slow = Math.exp(-dt * 0.22)
      puck.u *= slow
      puck.v *= slow
      // a puck that stays in one place, in a corner or out of reach, is sent back to the middle
      if (Math.hypot(puck.x - spot2[0], puck.y - spot2[1]) > 34 || wait > 0) {
        spot2 = [puck.x, puck.y]
        slowT = 0
      } else slowT += dt
      if (slowT > 2) {
        const side = puck.y < 280 ? 0 : 1
        puck.u = (s.W / 2 - puck.x) * 1.1
        puck.v = side ? -190 : 190
        if (!two && !side) dizzy = 1
        slowT = 0
      }
    }
    dizzy -= dt
    s.clear()
    const g = s.g
    s.box(L() - 4, 4, PW() + 8, 552, '#5d79b8', 26)
    s.box(L(), 10, PW(), 540, '#f4faff', 20)
    g.strokeStyle = '#ff8f9b'
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(L(), 280)
    g.lineTo(L() + PW(), 280)
    g.stroke()
    g.strokeStyle = '#9cc4f5'
    g.beginPath()
    g.arc(s.W / 2, 280, 52, 0, 7)
    g.stroke()
    s.box(s.W / 2 - G, 0, G * 2, 15, '#e8474f', 6)
    s.box(s.W / 2 - G, 545, G * 2, 15, '#2f79e6', 6)
    if (!over) {
      g.fillStyle = '#00000022'
      g.beginPath()
      g.arc(puck.x + 2, puck.y + 4, R, 0, 7)
      g.fill()
      shiny(g, puck.x, puck.y, R, '#2c3e63')
      g.strokeStyle = '#ffd24a'
      g.lineWidth = 3
      g.beginPath()
      g.arc(puck.x, puck.y, R * 0.55, 0, 7)
      g.stroke()
    }
    bats.forEach((b, i) => {
      const color = i ? '#2f79e6' : '#e8474f'
      g.fillStyle = '#00000022'
      g.beginPath()
      g.arc(b.x + 2, b.y + 5, M, 0, 7)
      g.fill()
      shiny(g, b.x, b.y, M, color)
      shiny(g, b.x, b.y, M * 0.5, '#ffffff')
      if (!i && !two) s.pic('🤖', b.x, b.y, 34)
    })
    if (c.elapsed < 2600)
      s.text(two ? 'むかいあって あそぼう！' : goalTo + 'てん とったら かち！', s.W / 2, 280, 24)
  }
  c.peek = () => ({ puck, bats, points, over, W: s.W, G })
}

// 11. A claw that only moves one way.
function craneGame(el, c) {
  const s = easel(el, c, 'cloth lucky'),
    d = c.d,
    tries = 6
  c.goal = [140, 160, 180][d]
  c.open = true
  c.lives = null
  let n = 0,
    x = 60,
    y = 96,
    open = 1,
    mode = 'wait',
    t = 0,
    prizes = [],
    held = null,
    slip = 0,
    sway = 0,
    got = []
  const firm = [24, 18, 13][d],
    loose = [40, 33, 27][d],
    v = [95, 125, 160][d]
  const PW = () => Math.min(s.W, 430),
    L = () => (s.W - PW()) / 2
  function stock() {
    const list = mix(varied('prize', [themes[0], themes[9], themes[4], themes[11], themes[14], themes[15]]))
    prizes = []
    let q = 122
    for (let i = 0; ; i++) {
      const size = [72, 60, 50][rand(3)]
      if (q + size > PW() - 20) break
      prizes.push({
        k: list[i % 12],
        x: q + size / 2,
        y: 470 - size / 2,
        size,
        a: rand(30) / 60 - 0.25,
        p: size > 70 ? 20 : size > 55 ? 30 : 50,
      })
      q += size + [14, 10, 6][d]
    }
  }
  stock()
  const status = () => c.progress('あと ' + (tries - n) + 'かい　🎁 ' + got.length)
  status()
  holding(
    s.area,
    c,
    () => {
      if (mode === 'wait') {
        mode = 'move'
        tone(300, 0.1)
      }
    },
    () => {
      if (mode === 'move') {
        mode = 'down'
        sway = 1
        tone(420, 0.1)
      }
    },
  )
  const tip = () => y + 62
  function finishTry(ok) {
    n++
    if (ok) {
      got.push(held)
      c.award(true, held.p, 'ゲット！ ＋' + held.p)
      prizes = prizes.filter((p) => p !== held)
    } else c.mark(false, 0, 'おしい！')
    held = null
    mode = 'back'
    status()
  }
  c.update = (dt) => {
    t += dt
    sway *= Math.exp(-dt * 2)
    if (mode === 'move') {
      x += v * dt
      if (x > PW() - 40) {
        x = PW() - 40
        mode = 'down'
      }
    } else if (mode === 'down') {
      y += 210 * dt
      const under = prizes
        .filter((p) => Math.abs(p.x - x) < p.size * 0.5 + 6)
        .sort((a, b) => a.y - a.size / 2 - (b.y - b.size / 2))[0]
      const stop = under ? under.y + under.size * 0.1 : 462
      if (tip() >= stop) {
        mode = 'grab'
        t = 0
        const best = prizes.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0],
          off = best ? Math.abs(best.x - x) : 99
        held = off < loose ? best : null
        // held off centre, it may slip on the way
        slip = !held || off < firm ? 0 : Math.random() < 0.65 ? 150 + rand(150) : 0
      }
    } else if (mode === 'grab') {
      open = Math.max(0, 1 - t / 0.35)
      if (t > 0.5) {
        mode = 'up'
        if (held) tone(520, 0.12)
      }
    } else if (mode === 'up' || mode === 'carry') {
      if (mode === 'up') {
        y -= 170 * dt
        if (y <= 96) {
          y = 96
          mode = held ? 'carry' : 'none'
        }
      } else {
        x -= 150 * dt
        if (x <= 56) {
          x = 56
          mode = 'drop'
          t = 0
        }
      }
      if (held) {
        held.x = x
        held.y = tip() + held.size * 0.22
        if (slip && (mode === 'up' ? (375 - y) / 2 : 140 + (PW() - x) / 2) > slip) {
          // it falls back into the box, nearer to the hole
          held.fall = 1
          held.x = Math.max(held.x, 122 + held.size / 2)
          held = null
          slip = 0
          tone(200, 0.2)
        }
      }
    } else if (mode === 'none') finishTry(false)
    else if (mode === 'drop') {
      open = Math.min(1, t / 0.2)
      if (held) {
        held.y += 420 * dt
        if (held.y > 520) finishTry(true)
      } else finishTry(false)
    } else if (mode === 'back') {
      open = Math.min(1, open + dt * 4)
      x = Math.max(60, x - 210 * dt)
      if (x <= 60) {
        if (n >= tries) {
          mode = 'end'
          c.later(700, c.end)
        } else {
          mode = 'wait'
          if (prizes.length < 2) stock()
        }
      }
    }
    for (const p of prizes)
      if (p.fall) {
        p.fall += 900 * dt
        p.y += p.fall * dt
        if (p.y >= 470 - p.size / 2) {
          p.y = 470 - p.size / 2
          p.fall = 0
        }
      }
    s.clear()
    const g = s.g,
      o = L()
    s.box(o + 4, 6, PW() - 8, 548, '#e2574c', 26)
    s.box(o + 16, 44, PW() - 32, 450, '#d9f1ff', 14)
    s.box(o + 16, 470, PW() - 32, 24, '#8fcf7a', 0)
    s.box(o + 20, 440, 84, 54, '#3a4a6b', 10)
    s.text('とりだしぐち', o + 62, 526, 15)
    s.box(o + 104, 400, 7, 80, '#ffffffc0', 3)
    for (const p of prizes) if (p !== held) s.pic(p.k, o + p.x, p.y, p.size, p.a)
    if (held) s.pic(held.k, o + held.x, held.y, held.size, Math.sin(t * 5) * 0.08)
    // rail, rope and claw
    s.box(o + 16, 50, PW() - 32, 10, '#8a97ad', 4)
    const cx2 = o + x + Math.sin(t * 9) * sway * 9
    s.box(o + x - 24, 46, 48, 20, '#5d6d8c', 6)
    g.strokeStyle = '#5d6d8c'
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(o + x, 62)
    g.lineTo(cx2, y)
    g.stroke()
    g.lineWidth = 7
    g.lineCap = g.lineJoin = 'round'
    g.strokeStyle = '#f0b429'
    const w = 15 + open * 17
    for (const q of [-1, 1]) {
      g.beginPath()
      g.moveTo(cx2 + q * 8, y + 6)
      g.lineTo(cx2 + q * w, y + 32)
      g.lineTo(cx2 + q * (w - 11), y + 60)
      g.stroke()
    }
    shiny(g, cx2, y + 4, 17, '#ff8a3c')
    if (mode === 'move') {
      // where the claw would come down
      g.setLineDash([5, 8])
      g.lineWidth = 2
      g.strokeStyle = '#ff6b7f'
      g.beginPath()
      g.moveTo(o + x, y + 66)
      g.lineTo(o + x, d === 2 ? y + 130 : 468)
      g.stroke()
      g.setLineDash([])
    }
    got.forEach((p, i) => s.pic(p.k, o + 148 + i * 40, 526, 36))
    if (mode === 'wait' && n === 0) s.text('おしている あいだ →', s.W / 2 + 20, 118, 20)
  }
  c.peek = () => ({ mode, x, prizes, W: s.W, v, firm })
}

// 12. Draw a slope and let the ball run into the bucket.
function pourGame(el, c) {
  const s = easel(el, c, 'sky2 short'),
    d = c.d,
    P = planck,
    U = 40, // canvas units in a metre
    total = 3 + d,
    INK = [620, 560, 520][d]
  c.tries = total
  let world,
    ball,
    start2,
    pail,
    bars,
    lines,
    now = null,
    ink,
    mode,
    t,
    still
  const body = (list, o) => {
    const b = world.createBody()
    for (let i = 1; i < list.length; i++)
      b.createFixture(new P.Edge(at(list[i - 1]), at(list[i])), { friction: 0.25, restitution: 0.12, ...o })
    return b
  }
  const at = ([x, y]) => ({ x: x / U, y: y / U })
  function stop(world2 = true) {
    if (world2) world.destroyBody(ball)
    ball = null
    mode = 'draw'
  }
  const done = rounds(c, total, (step) => {
    world = new P.World({ gravity: { x: 0, y: 15 } })
    const PW = Math.min(s.W, 420),
      L = (s.W - PW) / 2,
      flip = rand(2),
      X = (v) => (flip ? s.W - L - v : L + v)
    start2 = [X(56 + rand(40)), 60]
    pail = [X(PW - 66 - rand(40)), 548]
    bars = []
    const wall = [
        [X(PW * 0.5), 560],
        [X(PW * 0.5), 430 - rand(40)],
      ],
      shelf = [
        [start2[0] - 36, 205],
        [start2[0] + 36, 205],
      ]
    if (d === 1) bars.push(step % 2 ? wall : shelf)
    if (d === 2) bars.push(wall, shelf)
    bars.forEach((b) => body(b))
    const [px, py] = pail
    body(
      [
        [px - 52, py - 78],
        [px - 34, py],
        [px + 34, py],
        [px + 52, py - 78],
      ],
      { friction: 0.6, restitution: 0 },
    )
    lines = []
    ink = INK
    ball = null
    mode = 'draw'
  })
  el.insertAdjacentHTML(
    'beforeend',
    illustrate(
      '<div class="pair tools2">' +
        control('🧽 けす', 'wipe', 'mini') +
        control('▶ ころがす', 'roll', 'mini go') +
        '</div>',
    ),
  )
  finger(
    s,
    c,
    (x, y) => {
      if (mode !== 'draw' || ink < 8) return
      now = [[x, y]]
    },
    (x, y) => {
      if (!now || mode !== 'draw') return
      const [a, b] = now.at(-1),
        q = Math.hypot(x - a, y - b)
      if (q < 9) return
      if (q > ink) return
      ink -= q
      now.push([x, y])
    },
    () => {
      if (now && now.length > 1) lines.push({ p: now, b: body(now) })
      now = null
    },
  )
  function roll() {
    if (mode !== 'draw' || now) return
    ball = world.createBody({ type: 'dynamic', position: at(start2), bullet: true })
    ball.createFixture(new P.Circle(15 / U), { density: 1, friction: 0.3, restitution: 0.25 })
    mode = 'roll'
    t = still = 0
    tone(440, 0.1)
  }
  function wipe() {
    if (mode !== 'draw') return
    for (const l of lines) world.destroyBody(l.b)
    lines = []
    ink = INK
    tone(300, 0.08)
  }
  keys(el, c, (k) => (k === 'roll' ? roll() : wipe()))
  c.update = (dt) => {
    if (mode === 'roll') {
      for (let i = 0; i < 2; i++) world.step(dt / 2, 8, 4)
      const p = ball.getPosition(),
        v = ball.getLinearVelocity(),
        x = p.x * U,
        y = p.y * U
      t += dt
      still = Math.hypot(v.x, v.y) < 0.25 ? still + dt : 0
      if (Math.abs(x - pail[0]) < 42 && y > pail[1] - 52) {
        mode = 'won'
        done(true, 'はいった！', 20)
      } else if (y > 640 || x < -60 || x > s.W + 60 || still > 1 || t > 12) {
        c.mark(false, 0, 'もういちど！')
        stop()
      }
    } else if (mode === 'won') world.step(dt, 8, 4)
    s.clear()
    const g = s.g,
      stroke = (l, w, color) => {
        g.strokeStyle = color
        g.lineWidth = w
        g.lineCap = g.lineJoin = 'round'
        g.beginPath()
        l.forEach((p) => g.lineTo(...p))
        g.stroke()
      }
    s.hills(0)
    for (const b of bars) (stroke(b, 13, '#8a6a4f'), stroke(b, 6, '#b48f6d'))
    const [px, py] = pail
    g.fillStyle = '#3f8ff0'
    g.beginPath()
    g.moveTo(px - 54, py - 78)
    g.lineTo(px - 36, py + 6)
    g.lineTo(px + 36, py + 6)
    g.lineTo(px + 54, py - 78)
    g.fill()
    const p = ball ? ball.getPosition() : { x: start2[0] / U, y: start2[1] / U }
    if (mode === 'draw') {
      s.box(start2[0] - 25, start2[1] - 42, 50, 22, '#5d6d8c', 8)
      g.setLineDash([4, 8])
      g.lineWidth = 2
      g.strokeStyle = '#ffffffcc'
      g.beginPath()
      g.moveTo(start2[0], start2[1] + 20)
      g.lineTo(start2[0], start2[1] + 86)
      g.stroke()
      g.setLineDash([])
    }
    s.pic('⚽', p.x * U, p.y * U, 38, ball ? ball.getAngle() : 0)
    g.globalAlpha = 0.72
    g.fillStyle = '#5ea5f7'
    g.beginPath()
    g.moveTo(px - 50, py - 62)
    g.lineTo(px - 36, py + 6)
    g.lineTo(px + 36, py + 6)
    g.lineTo(px + 50, py - 62)
    g.fill()
    g.globalAlpha = 1
    stroke(
      [
        [px - 54, py - 78],
        [px + 54, py - 78],
      ],
      7,
      '#cfe4ff',
    )
    for (const l of lines) (stroke(l.p, 11, '#ff7a45'), stroke(l.p, 4, '#ffc09f'))
    if (now) stroke(now, 11, '#ff7a45')
    // what is left of the crayon
    s.box(s.W / 2 - 80, 12, 160, 16, '#ffffffc0', 8)
    s.box(s.W / 2 - 78, 14, 156 * (ink / INK), 12, '#ff7a45', 6)
  }
  c.peek = () => ({ start: start2, pail, bars, mode, ink, roll, wipe, lines })
}
