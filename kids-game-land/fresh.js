// Ten more games. Their stickers follow the genre stickers, so old records stay valid.
const kanaRow = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'
const toKatakana = (s) => s.replace(/[ぁ-ん]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 96))
const freshGames = [
  [
    'merge',
    '🍉',
    'フルーツがったい',
    'おなじ えを くっつけよう！',
    'ゆびを うごかして はなすと おちるよ',
    1,
    mergeGame,
  ],
  [
    'water',
    '🧪',
    'いろみずわけ',
    'おなじ いろを １ぽんに あつめよう！',
    'びんを おして つぎに いれる びんを おそう',
    2,
    waterGame,
  ],
  [
    'cars',
    '🚗',
    'くるまだっしゅつ',
    'くるまを ぜんぶ そとに だそう！',
    'まえが あいている くるまを タッチ',
    2,
    parkGame,
  ],
  ['triple', '🍡', '３つそろえ', 'おなじ えを ３つ あつめよう！', 'あかるい カードを タッチ', 2, tripleGame],
  [
    'gates',
    '🏃',
    'かずあつめラン',
    'なかまを たくさん ふやそう！',
    'おおくなる ほうの もんを タッチ',
    3,
    gateGame,
  ],
  [
    'hero',
    '🐲',
    'かずのゆうしゃ',
    'かずの おおきい ほうが かち！',
    'じぶんより ちいさい かずの てきを タッチ',
    3,
    heroGame,
  ],
  [
    'order',
    '💯',
    'じゅんばんタッチ',
    'かずや もじを じゅんばんに おそう！',
    'うえに でる つぎの もじを さがそう',
    3,
    orderGame,
  ],
  [
    'kata',
    '🔠',
    'ひらがなカタカナ',
    'おなじ よみの もじを つなごう！',
    'ひだりと みぎを １つずつ タッチ',
    3,
    kataGame,
  ],
  ['word', '🔡', 'ことばづくり', 'えの なまえを つくろう！', 'もじを じゅんばんに おそう', 3, wordGame],
  [
    'write',
    '✏️',
    'もじなぞり',
    'もじを ゆびで なぞろう！',
    'うすい もじの うえを ぬりつぶそう',
    3,
    writeGame,
  ],
]
freshGames.forEach(([id, emoji, title, description, howTo, cat, fn]) => {
  games.push({
    id,
    emoji,
    title,
    description,
    howTo,
    cat,
    fresh: true,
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

// Fruit merging: circles in a jar, solved by position with a few small steps per frame.
const fruits = [
  ['🫐', 5, '#cfd5ff'],
  ['🍓', 6.6, '#ffd0d5'],
  ['🍇', 8.4, '#e5d0ff'],
  ['🍊', 10.6, '#ffe0b3'],
  ['🍎', 13, '#ffc9c4'],
  ['🍑', 15.8, '#ffdcd2'],
  ['🍍', 18.8, '#fff0ab'],
  ['🍈', 22, '#dcf5bb'],
  ['🍉', 25.5, '#c4efc0'],
]
// Other sets keep the sizes and the tints, so every jar plays the same.
const jars = [
  fruits,
  ...[
    ['🐤', '🐭', '🐹', '🐰', '🐱', '🐶', '🐼', '🐻', '🦁'],
    ['🍬', '🍪', '🧁', '🍮', '🍩', '🍨', '🍰', '🥞', '🎂'],
    ['⭐', '🌙', '☄️', '👽', '🛸', '🚀', '🌏', '🪐', '🌞'],
    ['🐚', '🦐', '🐠', '🦀', '🐡', '🐢', '🐙', '🐬', '🐳'],
    ['🏓', '🎾', '⚾', '🎱', '🥎', '🏐', '🎳', '⚽', '🏀'],
    // The remaining themes that have no jar of their own yet.
    ...themes.filter((_, i) => ![0, 1, 3, 4, 6, 12].includes(i)).map((set) => set.slice(0, 9)),
  ].map((set) => set.map((pic, k) => [pic, fruits[k][1], fruits[k][2]])),
]
function mergeGame(el, c) {
  // There is no time limit: the game ends when the jar is full.
  c.open = true
  const fruits = rand(2) ? jars[0] : varied('jar', jars),
    area = field(el, 'jar'),
    goal = [4, 5, 6][c.d],
    line = 24
  area.insertAdjacentHTML('beforeend', '<div class="limit"></div><div class="drop"></div>')
  const guide = area.querySelector('.drop'),
    box = area.getBoundingClientRect(),
    H = (100 * area.clientHeight) / (area.clientWidth || box.width)
  let balls = [],
    x = 50,
    next = rand(2),
    held,
    ready = 0,
    best = 0,
    danger = 0,
    over = false
  function ball(k, px, py) {
    const [pic, r, color] = fruits[k]
    const b = document.createElement('div')
    b.className = 'fruit'
    b.style.width = 2 * r + '%'
    b.style.background = color
    // The picture is sized from the jar, so it follows the disc on every screen.
    b.style.fontSize = (area.clientWidth * r * 1.42) / 100 + 'px'
    b.innerHTML = illustrate(pic)
    area.append(b)
    return { k, r, b, x: px, y: py, vx: 0, vy: 0, a: 0, age: 0 }
  }
  function paint(o) {
    o.b.style.left = o.x + '%'
    o.b.style.top = (o.y * 100) / H + '%'
    o.b.style.transform = 'translate(-50%,-50%) rotate(' + o.a + 'deg)'
  }
  function status() {
    c.progress(
      'つぎ ' +
        fruits[next][0] +
        '　' +
        (c.endless
          ? 'さいこう ' + fruits[best][0]
          : best >= goal
            ? '🏁 できた！'
            : 'めざせ ' + fruits[goal][0]),
    )
  }
  function hold() {
    held = ball(next, x, 8)
    next = rand(3 + (c.d > 0))
    aim(x)
    status()
  }
  function aim(a) {
    const r = held ? held.r : 5
    x = Math.max(r, Math.min(100 - r, a))
    guide.style.left = x + '%'
    if (held) {
      held.x = x
      paint(held)
    }
  }
  function release() {
    if (!held || over) return
    held.y = 8
    balls.push(held)
    held = null
    ready = c.elapsed + 520
    c.moves++
    tone(300, 0.07)
  }
  hold()
  c.on(area, 'pointerdown', (e) => {
    if (e.isTrusted && !e.isPrimary) return
    if (e.isTrusted) area.setPointerCapture(e.pointerId)
    aim(localX(e, area))
  })
  c.on(area, 'pointermove', (e) => {
    if (e.buttons && (!e.isTrusted || e.isPrimary)) aim(localX(e, area))
  })
  c.on(area, 'pointerup', (e) => {
    if (!e.isTrusted || e.isPrimary) release()
  })
  c.on(document, 'keydown', (e) => {
    if (e.key === 'ArrowLeft') aim(x - 6)
    if (e.key === 'ArrowRight') aim(x + 6)
    if (e.code === 'Space' && !e.repeat && !e.target.closest?.('button')) release()
  })
  const finishButton = document.createElement('button')
  finishButton.className = 'mini finish'
  finishButton.textContent = 'おわりにする'
  // In the endless mode the pause screen offers the same choice.
  if (!c.endless) el.append(finishButton)
  function finish() {
    if (over) return
    over = true
    c.rating = best >= goal ? 3 : best >= goal - 1 ? 2 : 1
    c.later(900, c.end)
  }
  c.on(finishButton, 'click', finish)
  function step(dt) {
    for (const o of balls) {
      o.vy += 190 * dt
      o.px = o.x
      o.py = o.y
      o.x += o.vx * dt
      o.y += o.vy * dt
    }
    let pair
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < balls.length; i++) {
        const p = balls[i]
        for (let j = i + 1; j < balls.length; j++) {
          const q = balls[j],
            dx = q.x - p.x,
            dy = q.y - p.y,
            reach = p.r + q.r,
            d2 = dx * dx + dy * dy
          if (d2 >= reach * reach) continue
          if (p.k === q.k && (c.endless || p.k < fruits.length - 1)) pair ??= [p, q]
          const d = Math.sqrt(d2) || 0.01,
            push = (reach - d) / d,
            share = (q.r * q.r) / (p.r * p.r + q.r * q.r)
          p.x -= dx * push * share
          p.y -= dy * push * share
          q.x += dx * push * (1 - share)
          q.y += dy * push * (1 - share)
        }
      }
      for (const o of balls) {
        o.x = Math.max(o.r, Math.min(100 - o.r, o.x))
        o.y = Math.min(H - o.r, o.y)
      }
    }
    for (const o of balls) {
      const cap = (v) => Math.max(-130, Math.min(130, v))
      o.vx = cap((o.x - o.px) / dt) * 0.985
      o.vy = cap((o.y - o.py) / dt)
      if (Math.abs(o.vx) < 0.6) o.vx = 0
      o.a += ((o.x - o.px) * 57) / o.r
      o.age += dt
    }
    if (pair) join(...pair)
  }
  function join(p, q) {
    balls = balls.filter((o) => o !== p && o !== q)
    p.b.remove()
    q.b.remove()
    if (p.k === fruits.length - 1) return c.award(true, 100, 'きえた！ +100')
    const o = ball(p.k + 1, (p.x + q.x) / 2, (p.y + q.y) / 2)
    o.age = 0.4
    o.b.classList.add('born')
    balls.push(o)
    const first = o.k > best
    best = Math.max(best, o.k)
    c.award(true, (o.k + 1) * 3, fruits[o.k][0] + (first && o.k === goal ? ' できた！' : '！'))
    if (first) status()
  }
  c.update = (dt) => {
    if (!held && !over && c.elapsed >= ready) hold()
    if (over) return
    const n = Math.max(1, Math.ceil(dt / 0.009))
    for (let i = 0; i < n; i++) step(dt / n)
    balls.forEach(paint)
    // Only a pile that stays above the line ends the game, not a falling fruit.
    const high = balls.some((o) => o.age > 1.2 && o.y - o.r < line)
    danger = high ? danger + dt : 0
    area.classList.toggle('danger', danger > 0.4)
    if (danger > 2.4) {
      c.progress('いっぱいに なったよ！')
      finish()
    }
  }
}

// Water sorting. Tubes are arrays from bottom to top.
const waters = [
  ['#ff5d6c', '●'],
  ['#3f9cf5', '▲'],
  ['#ffc928', '★'],
  ['#3fc073', '■'],
  ['#a06be8', '♥\uFE0E'],
  ['#ff9640', '◆'],
]
function pour(tubes, from, to, cap) {
  const a = tubes[from],
    b = tubes[to]
  if (from === to || !a.length || b.length === cap) return 0
  const color = a.at(-1)
  if (b.length && b.at(-1) !== color) return 0
  let n = 0
  while (a.length && a.at(-1) === color && b.length < cap) {
    b.push(a.pop())
    n++
  }
  return n
}
const tubeDone = (t, cap) => !t.length || (t.length === cap && t.every((x) => x === t[0]))
function solveWater(start, cap, budget = 6000) {
  const seen = new Set()
  function visit(tubes, path) {
    if (tubes.every((t) => tubeDone(t, cap))) return path
    const id = tubes
      .map((t) => t.join(''))
      .sort()
      .join('|')
    if (seen.has(id) || seen.size > budget) return null
    seen.add(id)
    for (let i = 0; i < tubes.length; i++) {
      if (tubeDone(tubes[i], cap)) continue
      const flat = tubes[i].every((x) => x === tubes[i][0])
      let blank = false
      for (let j = 0; j < tubes.length; j++) {
        if (!tubes[j].length) {
          if (flat || blank) continue
          blank = true
        }
        const copy = tubes.map((t) => [...t])
        if (!pour(copy, i, j, cap)) continue
        const found = visit(copy, [...path, [i, j]])
        if (found) return found
      }
    }
    return null
  }
  return visit(start, [])
}
function waterGame(el, c) {
  const colors = [3, 4, 6][c.d],
    cap = c.d ? 4 : 3
  let tubes
  do {
    const units = mix(seq(colors * cap, (i) => i % colors))
    tubes = [...seq(colors, (i) => units.slice(i * cap, (i + 1) * cap)), [], []]
  } while (tubes.some((t) => t.length && tubeDone(t, cap)) || !solveWater(tubes, cap))
  c.water = { tubes, cap }
  let from = null,
    past = [],
    done = false
  el.innerHTML = illustrate(
    '<div class="tubes" style="--n:' +
      Math.ceil(tubes.length / (c.d === 2 ? 2 : 1)) +
      ';--cap:' +
      cap +
      '">' +
      tubes.map((_, i) => '<button data-i="' + i + '"></button>').join('') +
      '</div><div class="row">' +
      control('↶ もどす', 'undo', 'mini') +
      control('↻ さいしょから', 'reset', 'mini') +
      '</div>',
  )
  const buttons = [...el.querySelectorAll('.tubes button')]
  function paint() {
    buttons.forEach((b, i) => {
      const full = tubes[i].length && tubeDone(tubes[i], cap)
      b.className = (from === i ? 'picked ' : '') + (full ? 'full' : '')
      b.setAttribute('aria-label', 'びん ' + (i + 1))
      b.innerHTML = tubes[i]
        .map((k) => '<i style="background:' + waters[k][0] + '">' + waters[k][1] + '</i>')
        .join('')
    })
    c.progress('できた ' + tubes.filter((t) => t.length && tubeDone(t, cap)).length + ' / ' + colors)
  }
  paint()
  taps(el, c, (i) => {
    if (done) return
    if (from === null) {
      if (tubes[i].length && !tubeDone(tubes[i], cap)) {
        from = i
        tone(500, 0.07)
      }
    } else {
      const before = tubes.map((t) => [...t])
      if (pour(tubes, from, i, cap)) {
        past.push(before)
        c.moves++
        tone(360 + i * 30, 0.2)
        if (tubeDone(tubes[i], cap)) c.award(true, 10, 'そろった！')
        from = null
      } else from = i === from || !tubes[i].length || tubeDone(tubes[i], cap) ? null : i
    }
    paint()
    if (tubes.every((t) => tubeDone(t, cap))) {
      done = true
      c.score = 100
      cleared(c, colors * cap)
    }
  })
  keys(el, c, (k) => {
    if (done || !past.length) return
    const back = k === 'undo' ? past.pop() : past[0]
    if (k === 'reset') past = []
    tubes.splice(0, tubes.length, ...back.map((t) => [...t]))
    from = null
    tone(280)
    paint()
  })
}

// Parking lot. Cars are placed in reverse order, so a way out always exists.
const headings = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]
function carCells(o) {
  // The first cell is the front of the car.
  const [dx, dy] = headings[o.dir]
  return seq(o.size, (i) => [o.x - dx * i, o.y - dy * i])
}
function carPath(o, n) {
  const [dx, dy] = headings[o.dir],
    path = []
  for (let x = o.x + dx, y = o.y + dy; x >= 0 && y >= 0 && x < n && y < n; x += dx, y += dy) path.push([x, y])
  return path
}
function parkingLot(n, count) {
  for (;;) {
    const taken = new Set(),
      cars = []
    for (let tries = 0; tries < 500 && cars.length < count; tries++) {
      const o = { x: rand(n), y: rand(n), dir: rand(4), size: rand(5) ? 2 : 1 }
      const cells = carCells(o)
      if (cells.some(([x, y]) => x < 0 || y < 0 || x >= n || y >= n || taken.has(x + ',' + y))) continue
      if (carPath(o, n).some(([x, y]) => taken.has(x + ',' + y))) continue
      cells.forEach(([x, y]) => taken.add(x + ',' + y))
      cars.push(o)
    }
    const free = cars.filter((o) => carPath(o, n).every((p) => !taken.has(p.join()))).length
    // Something should be blocked, otherwise there is nothing to think about.
    if (cars.length === count && free < count) return cars
  }
}
function carArt(size, color) {
  const h = size * 60
  return svg(
    path(
      'M12 8Q30 -1 48 8L52 26V' + (h - 9) + 'Q30 ' + (h + 1) + ' 8 ' + (h - 9) + 'V26Z',
      color,
      '#33456a',
      3,
    ) +
      path('M15 24Q30 17 45 24L42 34H18Z', '#d9f3ff', '#33456a', 2) +
      (size > 1 ? path('M17 ' + (h - 20) + 'H43', 'none', '#33456a', 5) : '') +
      path('M30 ' + (size > 1 ? 86 : 53) + 'V' + (size > 1 ? 50 : 42), 'none', white, 7) +
      path(size > 1 ? 'M19 61L30 48L41 61' : 'M22 47L30 39L38 47', 'none', white, 7),
    60,
    h,
  )
}
function parkGame(el, c) {
  const n = 4 + c.d,
    count = [5, 9, 13][c.d],
    lots = 2 + (c.d > 0)
  let cars, lock
  c.tries = lots * count
  c.goal = c.tries * 10
  function placeCar(o, away = 0) {
    const [dx, dy] = headings[o.dir],
      mid = (o.size - 1) / 2
    o.b.style.left = ((o.x - dx * mid + 0.5 + dx * away) * 100) / n + '%'
    o.b.style.top = ((o.y - dy * mid + 0.5 + dy * away) * 100) / n + '%'
  }
  let lot = 0
  function setup() {
    lock = false
    cars = parkingLot(n, count)
    el.innerHTML = '<div class="lot" style="--n:' + n + '"></div>'
    cars.forEach((o, i) => {
      o.b = document.createElement('button')
      o.b.dataset.i = i
      o.b.className = 'car'
      o.b.setAttribute('aria-label', 'くるま')
      o.b.style.width = 92 / n + '%'
      o.b.style.height = (92 * o.size) / n + '%'
      o.b.style.rotate = o.dir * 90 + 'deg'
      o.b.innerHTML = carArt(o.size, palette[i % 7])
      placeCar(o)
      $('.lot').append(o.b)
    })
    status()
  }
  function status() {
    c.progress(lot + 1 + ' / ' + lots + '　あと ' + cars.filter((o) => !o.gone).length + 'だい')
  }
  setup()
  c.lot = () => cars
  taps(el, c, (i) => {
    const o = cars[i]
    if (lock || o.gone) return
    const taken = new Set(cars.filter((k) => !k.gone).flatMap((k) => carCells(k).map((p) => p.join())))
    const route = carPath(o, n),
      stop = route.findIndex((p) => taken.has(p.join()))
    if (stop >= 0) {
      placeCar(o, stop + 0.22)
      c.later(170, () => placeCar(o))
      c.award(false, 0, 'まえに くるまが いるよ')
      return
    }
    o.gone = true
    o.b.style.zIndex = 2
    placeCar(o, route.length + o.size + 1)
    c.later(480, () => o.b.remove())
    c.award(true, 10)
    status()
    if (cars.every((k) => k.gone)) {
      lock = true
      lot++
      c.later(800, lot === lots ? c.end : setup)
    }
  })
}

// Collect three of a kind from a layered pile.
function tripleGame(el, c) {
  const kinds = [5, 7, 9][c.d],
    layers = [2, 3, 4][c.d],
    size = 18.5
  el.innerHTML = '<div class="pile"></div><div class="tray"></div>'
  const pile = el.querySelector('.pile'),
    tray = el.querySelector('.tray')
  const deck = mix(
    mix(varied('triple', themes))
      .slice(0, kinds)
      .flatMap((x) => [x, x, x]),
  )
  let items = [],
    hand = [],
    lock = false
  c.goal = kinds * 10
  // Lower layers hold more tiles. Odd layers sit half a tile off.
  let left = deck.length
  for (let z = 0; z < layers; z++) {
    const m = z % 2 ? 4 : 5,
      share = z === layers - 1 ? left : Math.min(left, Math.ceil(left / (layers - z)) + 1)
    for (const k of mix(seq(m * m)).slice(0, share)) {
      const x = 12 + (z % 2) * 9.5 + (k % m) * 19,
        y = 12 + (z % 2) * 9.5 + Math.floor(k / m) * 19
      items.push({ x, y, z, pic: deck[items.length] })
    }
    left -= share
  }
  items.forEach((o, i) => {
    o.b = document.createElement('button')
    o.b.dataset.i = i
    o.b.innerHTML = illustrate(o.pic)
    pile.append(o.b)
  })
  const covered = (o) =>
    items.some(
      (k) => !k.out && k.z > o.z && Math.abs(k.x - o.x) < size * 0.85 && Math.abs(k.y - o.y) < size * 0.85,
    )
  function paint() {
    for (const o of items) {
      if (o.out) {
        o.b.hidden = true
        continue
      }
      o.b.hidden = false
      o.b.style.left = o.x + '%'
      o.b.style.top = o.y + '%'
      o.b.style.zIndex = o.z
      o.b.disabled = covered(o)
    }
    tray.innerHTML = illustrate(draw(7, (i) => '<span>' + (hand[i]?.pic || '') + '</span>'))
    c.progress('あと ' + items.filter((o) => !o.gone).length + 'まい')
  }
  paint()
  taps(el, c, (i) => {
    const o = items[i]
    if (lock || o.out || covered(o)) return
    o.out = true
    // Keep equal pictures side by side in the tray.
    const same = hand.map((k) => k.pic).lastIndexOf(o.pic)
    hand.splice(same < 0 ? hand.length : same + 1, 0, o)
    c.moves++
    tone(420 + hand.length * 30, 0.09)
    const set = hand.filter((k) => k.pic === o.pic)
    if (set.length === 3) {
      paint()
      lock = true
      c.later(260, () => {
        set.forEach((k) => (k.gone = true))
        hand = hand.filter((k) => !k.gone)
        c.award(true, 10, o.pic + ' そろった！')
        lock = false
        paint()
        if (items.every((k) => k.gone)) {
          lock = true
          c.rating = c.miss === 0 ? 3 : c.miss === 1 ? 2 : 1
          c.later(700, c.end)
        }
      })
      return
    }
    if (hand.length === 7) {
      // A full tray goes back on top of the pile. Swapping in two complete sets
      // guarantees progress, so the game can never get stuck.
      lock = true
      paint()
      c.award(false, 0, 'いっぱい！ まぜるよ')
      c.later(900, () => {
        const top = Math.max(...items.map((k) => k.z)) + 1,
          spots = mix(seq(25))
        const sets = [...new Set(hand.map((k) => k.pic))].slice(0, 2)
        const wanted = items.filter((k) => sets.includes(k.pic) && !hand.includes(k))
        const spare = hand.filter((k) => !sets.includes(k.pic))
        wanted.forEach((k, j) => {
          if (!spare[j]) return
          ;[k.pic, spare[j].pic] = [spare[j].pic, k.pic]
          for (const o of [k, spare[j]]) o.b.innerHTML = illustrate(o.pic)
        })
        hand.forEach((k, j) => {
          k.out = false
          k.z = top
          k.x = 12 + (spots[j] % 5) * 19
          k.y = 12 + Math.floor(spots[j] / 5) * 19
        })
        hand = []
        lock = false
        paint()
      })
      return
    }
    paint()
  })
  c.pile = () =>
    items.map((o, i) => ({
      i,
      open: !o.out && !covered(o),
      match: hand.filter((k) => k.pic === o.pic).length,
    }))
}

// Runner with two gates. The better sum gives more friends.
function gateChoice(d, n) {
  const calc = {
    '＋': (v) => n + v,
    '−': (v) => n - v,
    '×': (v) => n * v,
    '÷': (v) => n / v,
  }
  function one() {
    const op = pick(
      !d
        ? ['＋']
        : [
            '＋',
            '＋',
            '−',
            ...(n <= [0, 30, 60][d] ? ['×'] : []),
            ...(d === 2 && n % 2 === 0 && n > 3 ? ['÷'] : []),
          ],
    )
    const v =
      op === '×'
        ? 2 + rand(d)
        : op === '÷'
          ? 2
          : op === '−'
            ? 1 + rand(Math.min(n - 1, 9))
            : 1 + rand([5, 10, 30][d])
    return { op, v, sum: calc[op](v) }
  }
  for (;;) {
    const a = one(),
      b = one()
    if (a.sum !== b.sum && Math.min(a.sum, b.sum) > 0 && Math.max(a.sum, b.sum) > n) return [a, b]
  }
}
function gateGame(el, c) {
  const area = field(el, 'road2'),
    total = [6, 8, 10][c.d],
    hero = sprite(area, '', 30),
    mate = varied('mate', [
      '🐇',
      '🐥',
      '🐶',
      '🐱',
      '🐧',
      '🐸',
      '🐼',
      '🐝',
      '🐭',
      '🤖',
      '🐹',
      '🐷',
      '🐮',
      '🐯',
      '🦁',
      '🐨',
      '🐻',
      '🐵',
      '🐔',
      '🐣',
      '🦆',
      '🦉',
      '🐢',
      '🐙',
      '🐠',
      '🦄',
      '🐿️',
      '🦖',
      '👻',
      '🦊',
    ])
  hero.classList.add('crowd')
  touchZone(area)
  let n = 2 + rand(3),
    lane = 0,
    x = 28,
    round = 0,
    row
  c.tries = total
  c.goal = total * 10
  function crowd() {
    hero.innerHTML = illustrate('<b>' + n + '</b><span>' + mate.repeat(Math.min(n, 9)) + '</span>')
  }
  function spawn() {
    const options = gateChoice(c.d, n)
    row = {
      y: -8,
      options,
      nodes: options.map((o, i) => {
        const b = document.createElement('div')
        b.className = 'gate g' + i
        b.textContent = o.op + o.v
        b.style.left = 27 + i * 46 + '%'
        area.append(b)
        return b
      }),
    }
    c.progress(c.endless ? round + 1 + ' こめ' : round + 1 + ' / ' + total)
  }
  crowd()
  place(hero, x, 64)
  spawn()
  c.gate = () => row?.options
  steer(area, c, (a) => (lane = a < 50 ? 0 : 1))
  c.on(document, 'keydown', (e) => {
    if (e.key === 'ArrowLeft') lane = 0
    if (e.key === 'ArrowRight') lane = 1
  })
  c.update = (dt) => {
    x += (27 + lane * 46 - x) * Math.min(1, dt * 11)
    place(hero, x, 64)
    if (!row) return
    row.y += ((dt * 66) / [5, 4.4, 4][c.d]) * c.pace
    row.nodes.forEach((b) => (b.style.top = row.y + '%'))
    if (row.y < 55) return
    const { op, v, sum } = row.options[lane],
      ok = sum > row.options[1 - lane].sum
    row.nodes.forEach((b) => b.remove())
    row = null
    c.award(ok, 10, n + ' ' + op + ' ' + v + ' ＝ ' + sum + (ok ? '！' : ''))
    // Large crowds would only slow the sums down.
    n = c.endless && sum > 200 ? 2 + rand(8) : sum
    crowd()
    c.later(700, ++round === total && !c.endless ? c.end : spawn)
  }
}

// Number tower: beating a smaller number adds it to yours.
const monsters = [
  '👻',
  '👾',
  '🐲',
  '👹',
  '🤖',
  '🦖',
  '🦂',
  '🕷️',
  '👺',
  '🎃',
  '🦇',
  '🐍',
  '🐺',
  '🐊',
  '🦈',
  '🐙',
  '👽',
  '🦍',
  '🧟',
  '🐗',
  '⛄',
  '🗿',
  '🦑',
  '🦅',
  '🐅',
  '🦏',
  '🐡',
  '🪲',
  '🦎',
  '🐆',
  '🐀',
  '🦞',
]
function heroGame(el, c) {
  const floors = 3 + c.d,
    towers = 3 + c.d
  let n, foes, lock
  c.tries = floors * towers
  const done = rounds(c, towers, () => {
    lock = false
    n = [3, 6, 10][c.d] + rand(3)
    let power = n
    foes = mix(
      mix(monsters)
        .slice(0, floors)
        .map((pic) => {
          // Close to the current strength, so the order matters.
          const v = Math.max(1, power - 1 - rand(Math.ceil(power * 0.3)))
          power += v
          return { pic, v }
        }),
    )
    el.innerHTML =
      '<div class="duel"><div class="me">' +
      svg(group(60, 62, bunny(), 1.05), 120, 120) +
      '<b></b></div><div class="castle">' +
      foes
        .map((f, i) => '<button data-i="' + i + '">' + illustrate(f.pic) + '<b>' + f.v + '</b></button>')
        .join('') +
      '</div></div>'
    paint()
  })
  function paint() {
    el.querySelector('.me b').textContent = n
  }
  c.foes = () => ({ n, foes })
  taps(el, c, (i, b) => {
    const f = foes[i]
    if (lock || f.gone) return
    if (f.v >= n) {
      c.award(false, 0, f.v === n ? 'おなじ つよさだ！' : f.v + ' は ' + n + ' より つよい！')
      return
    }
    f.gone = true
    b.disabled = true
    const text = n + ' ＋ ' + f.v + ' ＝ ' + (n + f.v)
    n += f.v
    paint()
    showPicture($('#pop'), text)
    tone(420 + 40 * foes.filter((x) => x.gone).length, 0.2)
    if (foes.every((x) => x.gone)) {
      lock = true
      done(true, text)
    } else {
      $('#pop').className = ''
      void $('#pop').offsetWidth
      $('#pop').className = 'pop'
    }
  })
}

// Touch numbers or letters in order.
function orderGame(el, c) {
  const n = 3 + c.d,
    count = n * n,
    lists = {
      number: seq(count, (i) => String(i + 1)),
      hira: Array.from(kanaRow).slice(0, count),
      kata: Array.from(toKatakana(kanaRow)).slice(0, count),
      // The later half of the table gets its turn as well.
      hira2: Array.from(kanaRow).slice(-count),
      kata2: Array.from(toKatakana(kanaRow)).slice(-count),
      abc: alphabet.slice(0, count),
      // Counting down, by twos and by tens.
      down: seq(count, (i) => String(count - i)),
      even: seq(count, (i) => String(2 * i + 2)),
      tens: seq(count, (i) => String(10 * i + 10)),
      small: alphabet.slice(-count).map((x) => x.toLowerCase()),
      mid: Array.from(kanaRow).slice(10, 10 + count),
    }
  const list =
      lists[
        varied(
          'order' + c.d,
          [
            ['number', 'hira', 'abc', 'down', 'mid', 'kata'],
            ['number', 'hira', 'kata', 'hira2', 'abc', 'down', 'even', 'tens', 'small', 'mid'],
            Object.keys(lists),
          ][c.d],
        )
      ],
    shown = mix(list)
  let at = 0
  c.tries = count
  c.goal = count * 10
  const buttons = grid(el, n, shown, 'order')
  c.list = list
  const status = () => c.progress('つぎは 「' + list[at] + '」')
  status()
  taps(el, c, (i, b) => {
    if (at === count || b.disabled) return
    if (shown[i] !== list[at]) {
      c.award(false, 0, 'つぎは 「' + list[at] + '」')
      return
    }
    b.disabled = true
    at++
    c.award()
    if (at === count) {
      c.progress('ぜんぶ おせた！')
      c.later(700, c.end)
    } else status()
  })
}

// Match hiragana with katakana.
const lookalikes = [
  'しつそんの',
  'くけたわう',
  'ぬすまあめ',
  'ちてよもき',
  'るれらこゆ',
  'ほねおはへ',
  'わねれめぬ',
  'はほまもよ',
  'さきちらろ',
  'いこにたな',
  'うわふらを',
  'こゆよえに',
]
function kataGame(el, c) {
  const size = 3 + c.d,
    total = 3
  let chosenSide, solved, hira, kata
  c.tries = size * total
  const done = rounds(c, total, (step) => {
    let letters
    if (c.d === 2 && step) letters = Array.from(varied('alike', lookalikes))
    else letters = mix(Array.from(kanaRow).slice(0, c.d ? 46 : 25)).slice(0, size)
    // へ and り look the same in both scripts, so they would not be a question.
    letters = letters.map((x) => ('へり'.includes(x) ? 'も' : x))
    letters = [...new Set(letters)]
    while (letters.length < size) {
      const x = pick(Array.from('さなまやろ'))
      if (!letters.includes(x)) letters.push(x)
    }
    hira = mix(letters)
    kata = mix(letters)
    solved = 0
    chosenSide = null
    el.innerHTML =
      '<div class="twins" style="--n:' +
      size +
      '">' +
      hira.map((x, i) => '<button class="left" data-i="' + i + '">' + x + '</button>').join('') +
      kata
        .map((x, i) => '<button class="right" data-i="' + (size + i) + '">' + toKatakana(x) + '</button>')
        .join('') +
      '</div>'
  })
  taps(el, c, (i, b) => {
    if (b.disabled || solved === size) return
    const side = i < size ? 0 : 1,
      letter = side ? kata[i - size] : hira[i]
    if (!chosenSide || chosenSide.side === side) {
      chosenSide?.b.classList.remove('picked')
      chosenSide = { side, letter, b }
      b.classList.add('picked')
      tone(480, 0.08)
      return
    }
    const other = chosenSide
    chosenSide = null
    other.b.classList.remove('picked')
    if (other.letter !== letter) {
      c.award(false, 0, 'ちがう よみだよ')
      return
    }
    const color = palette[solved % 7]
    for (const x of [b, other.b]) {
      x.disabled = true
      x.style.background = color
    }
    solved++
    const text = letter + ' ＝ ' + toKatakana(letter)
    if (solved === size) done(true, text)
    else c.award(true, 10, text)
  })
}

// Build the name of a picture from letter tiles.
function wordGame(el, c) {
  const skip = ['kite', 'nose', 'xylophone', 'ice cream', 'queen', 'mouse', 'bird']
  const sizes = [
      [2, 3],
      [3, 4],
      [4, 6],
    ][c.d],
    pool = words.filter(
      (w) =>
        [0, 1, 2, 4, 6].includes(w.type) &&
        !skip.includes(w.en) &&
        w.ja.length >= sizes[0] &&
        w.ja.length <= sizes[1] &&
        (c.d || /^[ぁ-ん]+$/.test(w.ja)),
    ),
    total = 4 + c.d
  let word, at, lock
  c.tries = total
  const done = rounds(c, total, () => {
    word = varied('word' + c.d, pool)
    at = 0
    lock = false
    const own = Array.from(word.ja),
      source = Array.from(word.ja[0] >= 'ァ' ? toKatakana(kanaRow) : kanaRow).filter((x) => !own.includes(x)),
      letters = mix([...own, ...mix(source).slice(0, c.d * 2 - (c.d > 1))])
    el.innerHTML = illustrate(
      '<div class="big">' +
        word.pic +
        '</div><div class="slots">' +
        own.map(() => '<span></span>').join('') +
        '</div><div class="letters2">' +
        letters.map((x, i) => '<button data-i="' + i + '">' + x + '</button>').join('') +
        '</div>',
    )
  })
  c.word = () => word.ja
  taps(el, c, (i, b) => {
    if (lock || b.disabled) return
    if (b.textContent !== word.ja[at]) {
      c.award(false, 0, 'ちがう もじだよ')
      return
    }
    b.disabled = true
    el.querySelectorAll('.slots span')[at++].textContent = b.textContent
    tone(420 + at * 60, 0.12)
    if (at === word.ja.length) {
      lock = true
      say(word.ja)
      done(true, word.ja + '！')
    }
  })
}

// Trace a letter. Points sampled from the drawn glyph tell how much is covered.
const traceSets = [
  Array.from('くしつへのいこりてうそとけにたろちもらよるす1234567890'),
  Array.from('あおかきさすたちなにはひふまみめもやゆよらるれわんえせぬねほむろをABCDEFGHJKLMNOPQRSTUVWXYZ'),
  Array.from(
    'アイウエオカキクケコサシスセソタチツテトナヌネノヒホマミムメモヤユヨラリルレロワンをむぬねほ一二三四五六七八九十山川口日月木田人大小中上下土石目手足耳犬虫花車',
  ),
]
const voiced = 'がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ'
const allKana = Array.from(kanaRow),
  capitals = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
const shortWords = words.filter((w) => /^[a-z]{3}$/.test(w.en)).map((w) => w.en)
// What can be traced: the label on the button, its name, and a set for each level.
const scripts = [
  [
    'あ',
    'ひらがな',
    [Array.from('くしつへのいこりてうそとけにたろちもらよるす'), allKana, Array.from(voiced)],
  ],
  [
    'ア',
    'カタカナ',
    [
      Array.from('ノフヘレハニコトイリメナスクワマアセヒケエ'),
      allKana.map(toKatakana),
      Array.from(toKatakana(voiced)),
    ],
  ],
  ['5', 'すうじ', [Array.from('0123456789'), seq(21, (i) => String(i + 10)), seq(69, (i) => String(i + 31))]],
  [
    'A',
    'ABC おおもじ',
    [Array.from('ILTCOVXJUHFEDPSNZA'), capitals, capitals.map((x) => x + x.toLowerCase())],
  ],
  ['a', 'abc こもじ', [Array.from('lciovxtujnrszhay'), capitals.map((x) => x.toLowerCase()), shortWords]],
  [
    '山',
    'かんじ',
    [
      Array.from('一二三十八人山川口日月木大小上下土力'),
      Array.from('四五六七九中田石目手足耳犬虫花車白青赤火水金右左天本'),
      Array.from('林森空雨雪町村学校先生男女子年草竹糸貝音気見出入立休早'),
    ],
  ],
]
let lastScript = -1
// Say which things to trace first; the tracing itself starts after that.
function writeGame(el, c) {
  c.progress('えらんでね')
  el.innerHTML = illustrate(
    '<h2 class="ask">なにを なぞる？</h2><div class="scripts">' +
      [...scripts, ['🎲', 'おまかせ']]
        .map(
          ([mark, name], i) =>
            '<button data-script="' +
            i +
            '" class="' +
            (i === lastScript ? 'last' : '') +
            '"><b>' +
            mark +
            '</b>' +
            name +
            '</button>',
        )
        .join('') +
      '</div>',
  )
  let begun = false
  c.on(el, 'click', (e) => {
    const b = e.target.closest('[data-script]')
    if (!b || begun) return
    begun = true
    lastScript = +b.dataset.script
    tone(620, 0.1)
    traceLetters(el, c, scripts[lastScript], lastScript)
  })
}
// A word that begins with the letter, to look at while tracing.
function exampleOf(letter, k) {
  if (k === 3 || k === 4) {
    const w =
      letter.length === 3
        ? words.find((w) => w.en === letter)
        : words.find((w) => w.en[0] === letter[0].toLowerCase())
    return w && [w.pic, w.en.replaceAll('_', ' ')]
  }
  if (k > 1) return
  const w = words.find((w) => [letter, toKatakana(letter)].includes(w.ja[0]))
  return w && [w.pic, w.ja]
}
function traceLetters(el, c, script, kind) {
  const size = 300,
    total = 3 + c.d
  let px = 236,
    brush = 19,
    points,
    left,
    drawing,
    last,
    lock,
    letter,
    inside,
    off,
    on,
    ctx
  c.tries = total
  const font = (px) => '800 ' + px + 'px "Hiragino Maru Gothic ProN","Yu Gothic UI","Meiryo",sans-serif'
  function glyph(g, color) {
    g.font = font(px)
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    const m = g.measureText(letter)
    g.fillStyle = color
    // Centre by the real shape, because small letters sit low in their box.
    g.fillText(
      letter,
      size / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2,
      size / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
    )
  }
  function clean() {
    ctx.clearRect(0, 0, size, size)
    glyph(ctx, '#d5dfee')
    left = new Set(points)
    off = on = 0
    drawing = false
    status()
  }
  function status() {
    const rate = Math.min(100, Math.round(((1 - left.size / points.length) * 100) / 0.9))
    el.querySelector('.ink i').style.width = rate + '%'
  }
  const done = rounds(c, total, () => {
    letter = varied('write' + kind + c.d, script[2]?.[c.d] || traceSets[c.d])
    // several letters side by side are smaller, and so is the brush
    px = 236
    const probe = document.createElement('canvas').getContext('2d')
    probe.font = font(px)
    const wide = probe.measureText(letter).width
    if (letter.length > 1) px = Math.min(236, (px * 278) / wide)
    brush = Math.max(12, (19 * px) / 236)
    const example = exampleOf(letter, kind)
    lock = false
    el.innerHTML =
      '<div class="write"><div class="model">おてほん <b>' +
      letter +
      '</b>' +
      (example ? illustrate(' <i>' + example[0] + '</i> <small>' + example[1] + '</small>') : '') +
      '</div><canvas width="600" height="600"></canvas><div class="ink"><i></i></div>' +
      control('↻ けす', 'clear', 'mini') +
      '</div>'
    const canvas = el.querySelector('canvas')
    ctx = canvas.getContext('2d')
    ctx.scale(2, 2)
    const mask = document.createElement('canvas')
    mask.width = mask.height = size
    const m = mask.getContext('2d', { willReadFrequently: true })
    glyph(m, '#000')
    const data = m.getImageData(0, 0, size, size).data
    inside = (x, y) => {
      x = Math.round(x)
      y = Math.round(y)
      return x >= 0 && y >= 0 && x < size && y < size && data[(y * size + x) * 4 + 3] > 100
    }
    points = []
    for (let y = 3; y < size; y += 6)
      for (let x = 3; x < size; x += 6) if (inside(x, y)) points.push(x + y * size)
    clean()
  })
  function near(x, y) {
    if (inside(x, y)) return true
    for (let k = 0; k < 8; k++)
      if (inside(x + 15 * Math.cos((k * Math.PI) / 4), y + 15 * Math.sin((k * Math.PI) / 4))) return true
    return false
  }
  function dab(x, y) {
    near(x, y) ? on++ : off++
    for (const p of left) {
      const dx = (p % size) - x,
        dy = Math.floor(p / size) - y
      if (dx * dx + dy * dy <= brush * brush) left.delete(p)
    }
  }
  function spot(e) {
    const r = el.querySelector('canvas').getBoundingClientRect()
    return [((e.clientX - r.left) * size) / r.width, ((e.clientY - r.top) * size) / r.height]
  }
  function stroke(to) {
    ctx.strokeStyle = palette[c.hits % 7]
    ctx.lineWidth = brush * 1.7
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(...last)
    ctx.lineTo(...to)
    ctx.stroke()
    const steps = Math.max(1, Math.ceil(Math.hypot(to[0] - last[0], to[1] - last[1]) / 5))
    for (let i = 1; i <= steps; i++)
      dab(last[0] + ((to[0] - last[0]) * i) / steps, last[1] + ((to[1] - last[1]) * i) / steps)
    last = to
    status()
    if (left.size <= points.length * 0.1) {
      lock = true
      drawing = false
      const neat = off <= (on + off) * 0.3
      say(
        exampleOf(letter, kind)?.[1] && letter.length === 3 ? letter : letter.toLowerCase(),
        kind === 3 || kind === 4 ? 'en-US' : 'ja-JP',
      )
      done(neat, neat ? 'じょうず！' : 'はみださないように してみよう')
    }
  }
  c.on(el, 'pointerdown', (e) => {
    if (lock || e.target.tagName !== 'CANVAS' || (e.isTrusted && !e.isPrimary)) return
    if (e.isTrusted) e.target.setPointerCapture(e.pointerId)
    drawing = true
    last = spot(e)
    stroke([last[0] + 0.1, last[1]])
  })
  c.on(el, 'pointermove', (e) => {
    if (lock || !drawing || !e.buttons || (e.isTrusted && !e.isPrimary)) return
    stroke(spot(e))
  })
  for (const type of ['pointerup', 'pointercancel']) c.on(el, type, () => (drawing = false))
  keys(el, c, () => {
    if (!lock) clean()
  })
}
