// Puzzles and studios on the shared canvas: several boards each, moved by tracing and dragging.
// A button inside the canvas. Games ask `tapped(x, y)` for its name.
function buttonsOn(A) {
  let list = []
  return {
    clear: () => (list = []),
    draw(id, x, y, w, h, label, color = '#ff8a4a', on = true) {
      list.push([id, x, y, w, h, on])
      A.g.globalAlpha = on ? 1 : 0.4
      A.box(x, y + 4, w, h, '#00000030', h / 2)
      A.box(x, y, w, h, color, h / 2, '#fff', 3)
      const token = label.match(/^\p{Extended_Pictographic}\uFE0F?/u)?.[0],
        rest = token ? label.slice(token.length).trim() : label
      if (token) A.pic(token, rest ? x + h * 0.62 : x + w / 2, y + h / 2, h * 0.72)
      if (rest)
        A.text(
          rest,
          token ? x + h + (w - h) / 2 - 3 : x + w / 2,
          y + h / 2 + 1,
          Math.min(18, h * 0.5),
          '#fff',
          '#00000040',
        )
      A.g.globalAlpha = 1
    },
    tapped: (x, y) =>
      list.find(([, a, b, w, h, on]) => on && x > a - 4 && x < a + w + 4 && y > b - 5 && y < b + h + 6)?.[0],
    spot: (id) => {
      const q = list.find((q) => q[0] === id)
      return q && [q[1] + q[3] / 2, q[2] + q[4] / 2]
    },
  }
}

// 1. Two pictures with a few differences
const places = [
  ['うみの なか', '#8fe3f5', '#2f7fc4', '#ecd08f', '🐟🐠🐡🐬🦑🐙🦈🐢🪼🐳🦐🦭', '🦀🐚🪸🦞🪨⚓💎🏺🌿🐌🔑🧜'],
  ['こうえん', '#8fd6ff', '#e9f9ff', '#8ed678', '🐦🦋🎈🐝☁️🪁🦆✈️🌞🐞🚁🌈', '🌷🌳🐕🐈⚽🚲🍄🐇🌻🧺🐿️⛲'],
  ['まち', '#9ad2ff', '#f3f8ff', '#b9bfca', '✈️🚁🐦🎈☁️🌞🦋🪁🛸🌈🚀⭐', '🚗🚌🏠🏫🚲🚓🏥🚒🌳🐕🚦🏪'],
  ['のうじょう', '#a6ddff', '#fff6d6', '#a8cf6a', '🐦🦋☁️🌞🐝🎈🦅🌈🐞🪁🦉✈️', '🐄🐖🐑🐓🚜🌽🎃🥕🐎🌻🧺🐇'],
  ['ゆきの ひ', '#a9c8f0', '#eef6ff', '#ffffff', '❄️☁️⭐🐦🎈🌙🦉🎀🔔🎁🎏🪁', '⛄🎄🐧🐻🏠🧤🦌🛷🎿🐇🧣🎁'],
  ['うちゅう', '#1d2156', '#5b43a8', '#8d86c9', '🚀🛸🪐⭐🌍☄️🛰️🌙👾🌟🔭🌕', '👽🤖🪨🔋🚩🧲💎📡🔦🧰🐶🚙'],
  ['おたんじょうび', '#ffd6e4', '#fff3d6', '#f4b183', '🎈🎀⭐🎏🦋🌟🎐🔔❤️🎉🪅🎊', '🎂🎁🧸🍩🍪🧁🍓🍰🍬👑🧃🍭'],
  ['もり', '#a8e0c0', '#f0fbe0', '#7fb566', '🐦🦉🦋🐝🐞🍁🌞🦇🦅🍂🐿️☁️', '🍄🦊🐻🌲🦔🐇🌰🐌🦌🌷🦝🪵'],
]
const sided = new Set(Array.from('🐟🐠🐬🐌🐕🐈🐇🚗🚌🚲🚓🚒🐄🐖🐑🐓🚜🐎🦌🦆🐢🐳🦈🐿🦔🦜🚙🐡✈🚁🦭🦐'))
const split = (s) => [...new Intl.Segmenter().segment(s)].map((q) => q.segment)
function diffGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    PW = 344,
    PH = 264,
    tops = [7, 289]
  A.scene(() => A.shade('#fff3d8', '#ffdfb8'))
  let left = [],
    things = [],
    place,
    idle = 0,
    lock = false,
    wrong = []
  boards(
    c,
    [
      [3, 3, 4],
      [4, 5, 5],
      [5, 6, 7],
    ][d],
    (n, at) => {
      place = varied('place', places)
      const cells = mix(seq(24)),
        up = mix(split(place[4])),
        low = mix(split(place[5])),
        many = [13, 17, 21][d]
      things = cells.slice(0, many).map((q) => {
        const row = Math.floor(q / 6),
          list = row < 2 ? up : low,
          pic = list.shift()
        list.push(pic)
        return {
          pic,
          x: 30 + (q % 6) * 57 + rand(11) - 5,
          y: 34 + row * 64 + rand(9) - 4,
          size: 46 + rand(8),
          flip: rand(2) === 1,
          other: null,
        }
      })
      const kinds = [
        ['gone', 'swap'],
        ['gone', 'swap', 'big'],
        ['gone', 'swap', 'big', 'flip', 'turn'],
      ][d]
      left = mix(things).slice(0, n)
      left.forEach((o, i) => {
        let k = kinds[(i + at) % kinds.length]
        if (k === 'flip' && !sided.has(o.pic.replace('\uFE0F', ''))) k = 'turn'
        // some pictures look the same upside down
        if (k === 'turn' && /🌞|🌕|⚽|❄|🍩|🧭|🍪|🌍|🧲|💎|🔋|🪨|🎊/u.test(o.pic)) k = 'big'
        o.other = { pic: o.pic, size: o.size, flip: o.flip, a: 0 }
        if (k === 'gone') o.other.size = 0
        if (k === 'swap') {
          const pool = split(o.y < 130 ? place[4] : place[5]).filter((t) => t !== o.pic),
            unused = pool.filter((t) => !things.some((q) => q.pic === t))
          o.other.pic = pick(unused.length ? unused : pool)
        }
        if (k === 'big') o.other.size = o.size * (o.size > 49 ? 0.56 : 1.5)
        if (k === 'flip') o.other.flip = !o.flip
        if (k === 'turn') o.other.a = 3.14
        o.side = rand(2)
      })
      idle = 0
      lock = false
      wrong = []
    },
  )
  const show = () =>
    c.progress('🚩 ' + (c.tally.length + 1) + ' / 3　あと ' + left.filter((o) => !o.found).length + 'こ')
  show()
  A.touch((x, y) => {
    if (lock) return
    const top = y < 280 ? tops[0] : tops[1],
      lx = x - 8,
      ly = y - top
    let best = null
    for (const o of left) {
      const far = Math.hypot(o.x - lx, o.y - ly)
      if (!o.found && far < 34 && (!best || far < best.far)) best = { o, far }
    }
    if (best) {
      const o = best.o
      o.found = true
      idle = 0
      well(c, 10)
      sound.coin()
      for (const t of tops) {
        A.burst(8 + o.x, t + o.y, festive, 10)
        A.ring(8 + o.x, t + o.y, '#ff4d6a', 46)
      }
      A.say('みつけた！', 8 + o.x, top + o.y - 20, 24, '#ffe14d', '#b3541e')
      show()
      if (left.every((q) => q.found)) {
        lock = true
        A.say('ぜんぶ みつけた！', 180, 290, 36, '#ffe14d', '#b3541e', 1.3)
        A.party()
        c.cleared(0, 1600)
        c.later(1620, () => c.over || (run === c && show()))
      }
    } else if (!left.some((o) => o.found && Math.hypot(o.x - lx, o.y - ly) < 34)) {
      wrong.push({ x, y, t: 0.7 })
      oops(c)
    }
  })
  c.peek = () => ({ left, tops, at: A })
  c.update = (real) => {
    const dt = A.tick(real)
    idle += dt
    A.begin()
    for (const [side, top] of tops.entries()) {
      const g = A.g
      g.save()
      g.beginPath()
      g.roundRect(8, top, PW, PH, 18)
      g.clip()
      g.translate(8, top)
      const f = g.createLinearGradient(0, 0, 0, 170)
      f.addColorStop(0, place[1])
      f.addColorStop(1, place[2])
      g.fillStyle = f
      g.fillRect(0, 0, PW, PH)
      A.dot(90, 262, 200, place[3], 128)
      A.dot(280, 270, 190, place[3], 130)
      for (const o of things) {
        const q = o.other && o.side === side ? o.other : o
        if (q.size) A.pic(q.pic, o.x, o.y, q.size, q.a || 0, q.flip)
      }
      for (const o of left)
        if (o.found) {
          A.hoop(o.x, o.y, 31, '#fff', 8)
          A.hoop(o.x, o.y, 31, '#ff4d6a', 4.5)
        }
      // After a long wait a soft light points to one of them.
      if (idle > [9, 14, 20][d]) {
        const o = left.find((q) => !q.found)
        if (o) {
          g.globalAlpha = 0.4 + Math.sin(c.elapsed / 180) * 0.35
          A.hoop(o.x + 8, o.y + 5, 46, '#ffe14d', 7)
          g.globalAlpha = 1
        }
      }
      g.restore()
      A.box(8, top, PW, PH, '', 18, '#fff', 5)
    }
    wrong = wrong.filter((w) => (w.t -= dt) > 0)
    for (const w of wrong)
      (A.line(
        [
          [w.x - 12, w.y - 12],
          [w.x + 12, w.y + 12],
        ],
        '#5b6785',
        7,
      ),
        A.line(
          [
            [w.x + 12, w.y - 12],
            [w.x - 12, w.y + 12],
          ],
          '#5b6785',
          7,
        ))
    A.end()
  }
}

// 2. Find the few among the many
const twins = [
  ['🐯', '🦁'],
  ['🥕', '🌽'],
  ['🍉', '🍈'],
  ['🐘', '🦏'],
  ['🌼', '🌻'],
  ['🐟', '🐠'],
  ['🐥', '🐤'],
  ['🐺', '🦊'],
  ['🚌', '🚐'],
  ['🍙', '🍘'],
  ['🍦', '🍨'],
  ['🌎', '🌍'],
  ['🍋', '🍊'],
  ['😃', '😄'],
  ['🐵', '🙉'],
  ['🍎', '🍅'],
  ['🌝', '🌞'],
  ['🍓', '🍒'],
  ['🐶', '🐻'],
  ['🚓', '🚕'],
  ['🌕', '🍪'],
  ['🦆', '🐧'],
  ['🍐', '🍏'],
  ['⏰', '🕰️'],
  ['🎸', '🎻'],
  ['🍔', '🥪'],
  ['👟', '🥾'],
  ['🐬', '🐳'],
  ['🌷', '🌹'],
  ['🍜', '🍲'],
  ['🧦', '🧤'],
  ['🍮', '🧁'],
]
function searchGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    total = [5, 6, 8][d]
  let things = [],
    need,
    target,
    found = 0,
    lock = false,
    idle = 0,
    got = [],
    tint = 0
  A.scene(() => {
    A.shade(
      ...[
        ['#ffe9b8', '#ffd0a8'],
        ['#d2f4e0', '#a8e0d0'],
        ['#dcdcff', '#b9c4f5'],
        ['#ffdbe8', '#f6b8d6'],
      ][tint],
    )
    A.box(8, 74, 344, 480, '#ffffffb8', 24)
  })
  const done = turns(
    c,
    total,
    (i) => {
      let [a, b] = varied('search' + d, twins)
      if (rand(2)) [a, b] = [b, a]
      target = a
      need = Math.min(4, [2, 3, 3][d] + (i > 2 ? 1 : 0))
      const count = [20, 30, 42][d] + Math.min(i, 6) * 2,
        gap = [56, 47, 40][d],
        others = mix(varied('crowd', themes)).filter(
          (t) => t !== a && t !== b && !twins.some((q) => q.includes(a) && q.includes(t)),
        )
      things = []
      for (let k = 0; k < count; k++) {
        let x,
          y,
          ok = false
        for (let t = 0; t < 60 && !ok; t++) {
          x = 36 + rand(289)
          y = 102 + rand(425)
          ok = things.every((o) => Math.hypot(o.x - x, o.y - y) > gap)
        }
        if (!ok && k >= need) continue
        things.push({
          x,
          y,
          pic: k < need ? a : k % [5, 3, 2][d] === 0 ? b : pick(others),
          hit: k < need,
          size: [50, 45, 40][d] * (0.86 + Math.random() * 0.3),
          a: d ? (Math.random() - 0.5) * [0, 0.9, 2.4][d] : 0,
          flip: rand(2) === 1,
          t: -k * 0.012,
        })
      }
      things = mix(things)
      found = 0
      got = []
      lock = false
      idle = 0
      tint = (tint + 1) % 4
      A.redraw()
    },
    1100,
  )
  A.touch((x, y) => {
    if (lock || c.over) return
    let best = null
    for (const o of things) {
      const far = Math.hypot(o.x - x, o.y - y)
      if (!o.gone && far < 32 && (!best || far < best.far)) best = { o, far }
    }
    if (!best) return
    const o = best.o
    if (!o.hit) {
      o.shake = 0.5
      A.say('ちがうよ', o.x, o.y - 20, 20, '#fff', '#5b6785', 0.6)
      return oops(c, 'ちがうよ')
    }
    o.gone = true
    got.push({ x: o.x, y: o.y, t: 0, size: o.size })
    found++
    idle = 0
    sound.pop(found * 3)
    A.burst(o.x, o.y, festive, 12)
    A.ring(o.x, o.y, '#ffb02e', 46)
    gain(c, 5)
    if (found === need) {
      lock = true
      A.say('みつけた！', 180, 300, 44, '#ffe14d', '#b3541e', 1)
      sound.coin()
      done(true, 10)
    }
  })
  c.peek = () => ({ things, at: A })
  c.update = (real) => {
    const dt = A.tick(real)
    idle += dt
    A.begin()
    for (const o of things) {
      if (o.gone) continue
      o.t = Math.min(1, o.t + dt * 3)
      o.shake = Math.max(0, (o.shake || 0) - dt)
      if (o.t <= 0) continue
      const hint = o.hit && idle > [8, 12, 16][d] ? Math.sin(c.elapsed / 90) * 0.14 : 0
      A.pic(
        o.pic,
        o.x + Math.sin(o.shake * 50) * o.shake * 12,
        o.y,
        o.size * ease.back(o.t) * (1 + Math.abs(hint)),
        o.a + hint,
        o.flip,
      )
    }
    A.box(8, 8, 344, 58, '#fff', 22, '#ffb56b', 4)
    A.pic(target, 46, 37, 46)
    A.text('を さがそう', 128, 38, 18, '#5a4a3a', null)
    for (let i = 0; i < need; i++) {
      const x = 212 + i * 36
      A.dot(x, 37, 16, '#f2ead9')
      if (i < got.filter((q) => q.t >= 1).length) A.pic(target, x, 37, 32)
    }
    got.forEach((q, i) => {
      if (q.t >= 1) return
      q.t = Math.min(1, q.t + dt * 2.6)
      const t = ease.inout(q.t)
      A.pic(
        target,
        mid(q.x, 212 + i * 36, t),
        mid(q.y, 37, t) - Math.sin(t * 3.14) * 40,
        mid(q.size * 1.3, 32, t),
      )
    })
    A.end()
  }
}

// 3. Put the picture back by dragging its pieces
function swapGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    S = 340,
    X = 10,
    Y = 150
  let n,
    arr,
    scene,
    art,
    fresh,
    from = null,
    held = null,
    lock = false,
    numbers = false,
    spots = [],
    glow = 0
  A.scene(() => A.shade('#ffe9c4', '#ffd3b0'))
  const draft = () => {
    // The picture is painted once its drawings have loaded.
    art = layer(S, S, 2)
    const g = A.g
    A.g = art
    const f = art.createLinearGradient(0, 0, 0, S)
    f.addColorStop(0, scene.sky)
    f.addColorStop(1, '#fffbe8')
    art.fillStyle = f
    art.fillRect(0, 0, S, S)
    A.cloud(70, 56, 1)
    A.cloud(270, 96, 0.8)
    A.dot(80, 350, 190, scene.land, 110)
    A.dot(270, 360, 190, scene.land2, 130)
    scene.small.forEach(([t, x, y, q]) => A.pic(t, x, y, q))
    A.pic(scene.main, 170, 182, 176)
    A.g = g
    fresh = [scene.main, ...scene.small.map((q) => q[0])].every((t) => picture(pictureURL(t)).complete)
  }
  boards(
    c,
    [
      [2, 2, 3],
      [3, 3, 4],
      [4, 4, 5],
    ][d],
    (size) => {
      n = size
      do arr = mix(seq(n * n))
      while (arr.filter((v, i) => v === i).length > (n === 2 ? 0 : 1))
      const main = varied('swap', [
        '🐘',
        '🚀',
        '🦋',
        '🦕',
        '🐬',
        '🦄',
        '🦁',
        '⛵',
        '🚂',
        '🐧',
        '🐼',
        '🦊',
        '🐢',
        '🦖',
        '🍉',
        '🎂',
        '🚒',
        '🦉',
        '🐳',
        '🤖',
        '🌻',
        '🍩',
        '🐲',
        '🎁',
        '🐻',
        '🐰',
        '🦒',
        '🏰',
        '🐙',
        '🍓',
      ])
      const list = mix([
        '⭐',
        '🍎',
        '🌷',
        '🦋',
        '🍄',
        '🐝',
        '🎈',
        '🐞',
        '🌼',
        '🍓',
        '🐌',
        '🌙',
        '🍀',
        '🐦',
        '🌈',
        '💎',
        '🧁',
        '⚽',
      ]).filter((t) => t !== main)
      scene = {
        main,
        sky: pick(['#8fd6ff', '#ffc2d4', '#c5b8ff', '#9be8d4', '#ffd58a']),
        land: '#9bdd85',
        land2: '#82cf74',
        small: [
          [40, 42],
          [300, 40],
          [38, 150],
          [304, 168],
          [46, 272],
          [296, 286],
          [170, 312],
          [170, 32],
          [108, 96],
        ].map(([x, y], i) => [list[i], x, y, 48]),
      }
      draft()
      spots = seq(n * n, (i) => [0, 0])
      from = held = null
      lock = false
    },
  )
  const size = () => S / n,
    cell = (x, y) => {
      const i = Math.floor((x - X) / size()),
        j = Math.floor((y - Y) / size())
      return i >= 0 && j >= 0 && i < n && j < n ? i + j * n : -1
    },
    left = () => arr.filter((v, i) => v !== i).length
  const show = () => c.progress('🚩 ' + Math.min(3, c.tally.length + 1) + ' / 3　あと ' + left() + 'まい')
  function trade(a, b, dx = 0, dy = 0) {
    const q = size()
    ;[arr[a], arr[b]] = [arr[b], arr[a]]
    // both pieces slide to their new places
    spots[b] = [dx, dy]
    spots[a] = [((b % n) - (a % n)) * q, (Math.floor(b / n) - Math.floor(a / n)) * q]
    c.moves++
    sound.knock()
    for (const i of [a, b])
      if (arr[i] === i) {
        gain(c, 5)
        sound.pop(6)
        A.burst(X + ((i % n) + 0.5) * q, Y + (Math.floor(i / n) + 0.5) * q, ['#ffe14d', '#fff'], 9)
      }
    show()
    if (!left()) {
      lock = true
      glow = 1
      A.say('できた！', 180, 120, 42, '#ffe14d', '#b3541e', 1.3)
      A.party()
      c.cleared(n * n - 1, 1700)
      c.later(1720, () => run === c && show())
    }
  }
  show()
  let start
  A.touch(
    (x, y) => {
      if (lock) return
      if (y < Y - 10) return (numbers = !numbers)
      const i = cell(x, y)
      if (i < 0) return
      start = [x, y]
      held = { i, x, y, dx: 0, dy: 0 }
    },
    (x, y) => {
      if (!held) return
      held.dx = x - start[0]
      held.dy = y - start[1]
      held.x = x
      held.y = y
    },
    () => {
      const h = held
      held = null
      if (!h || lock) return
      if (Math.hypot(h.dx, h.dy) > 12) {
        from = null
        const q = size(),
          to = cell(X + ((h.i % n) + 0.5) * q + h.dx, Y + (Math.floor(h.i / n) + 0.5) * q + h.dy)
        spots[h.i] = [h.dx, h.dy]
        if (to >= 0 && to !== h.i) {
          const ddx = X + (h.i % n) * q + h.dx - (X + (to % n) * q),
            ddy = Math.floor(h.i / n) * q + h.dy - Math.floor(to / n) * q
          trade(h.i, to, ddx, ddy)
        }
      } else if (from === null) {
        from = h.i
        sound.tick()
      } else {
        const a = from
        from = null
        if (a !== h.i)
          trade(a, h.i, ((a % n) - (h.i % n)) * size(), (Math.floor(a / n) - Math.floor(h.i / n)) * size())
      }
    },
  )
  c.peek = () => ({ arr, n, at: A, X, Y, size: size(), scene })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g,
      q = size()
    if (!fresh) draft()
    glow = Math.max(0, glow - dt * 0.7)
    A.begin()
    A.box(112, 6, 136, 136, '#fff', 14, '#ffb56b', 4)
    g.drawImage(art.canvas, 118, 12, 124, 124)
    A.text('みほん', 60, 60, 20, '#fff', '#b3741e')
    A.box(268, 52, 80, 44, numbers ? '#ffb02e' : '#fff', 20, '#ffb56b', 3)
    A.text('１２３', 308, 75, 18, numbers ? '#fff' : '#b3741e', null)
    A.box(X - 5, Y - 5, S + 10, S + 10, '#e5b98b', 12)
    const piece = (i, x, y, k = 1) => {
      const v = arr[i],
        ok = v === i,
        r = ok || !left() ? 0 : 2
      g.save()
      g.translate(x + q / 2, y + q / 2)
      g.scale(k, k)
      if (k > 1) A.box(-q / 2 + 5, -q / 2 + 9, q, q, '#00000038', 8)
      g.drawImage(
        art.canvas,
        (v % n) * q * 2,
        Math.floor(v / n) * q * 2,
        q * 2,
        q * 2,
        -q / 2 + r,
        -q / 2 + r,
        q - r * 2,
        q - r * 2,
      )
      if (!ok)
        A.box(
          -q / 2 + r,
          -q / 2 + r,
          q - r * 2,
          q - r * 2,
          '',
          5,
          i === from ? '#ff7a2e' : '#ffffffd9',
          i === from ? 7 : 3,
        )
      if (numbers && left()) {
        A.dot(-q / 2 + 18, -q / 2 + 18, 13, ok ? '#43c76b' : '#ffffffe6')
        A.text(v + 1, -q / 2 + 18, -q / 2 + 19, 15, ok ? '#fff' : '#5a4a3a', null)
      }
      g.restore()
    }
    const order = seq(n * n).sort((a, b) => Math.hypot(...spots[a]) - Math.hypot(...spots[b]))
    for (const i of order) {
      if (held?.i === i && Math.hypot(held.dx, held.dy) > 6) continue
      const s = spots[i],
        e = Math.exp(-dt * 13)
      s[0] *= e
      s[1] *= e
      piece(i, X + (i % n) * q + s[0], Y + Math.floor(i / n) * q + s[1], Math.hypot(...s) > 8 ? 1.04 : 1)
    }
    if (held && Math.hypot(held.dx, held.dy) > 6) {
      const to = cell(
        X + ((held.i % n) + 0.5) * q + held.dx,
        Y + (Math.floor(held.i / n) + 0.5) * q + held.dy,
      )
      if (to >= 0 && to !== held.i)
        A.box(
          X + (to % n) * q + 3,
          Y + Math.floor(to / n) * q + 3,
          q - 6,
          q - 6,
          '#ffffff66',
          8,
          '#ff7a2e',
          6,
        )
      piece(held.i, X + (held.i % n) * q + held.dx, Y + Math.floor(held.i / n) * q + held.dy, 1.08)
    }
    if (glow) {
      g.globalAlpha = glow * 0.7
      A.box(X, Y, S, S, '#fff', 4)
      g.globalAlpha = 1
    }
    if (!c.moves) A.text('ピースを ゆびで はこんで いれかえよう', 180, 530, 17, '#fff', '#b3741e')
    A.end()
  }
}

// 4. Cards that turn over, three tables in a row
function pairsGame(el, c) {
  const d = c.d,
    A = arena(el, c)
  let cards = [],
    open = [],
    lock = 0,
    combo = 0,
    done = false,
    deal = 0
  A.scene(() => {
    A.shade('#4f9b76', '#2f7658')
    for (let i = 0; i < 60; i++) A.dot(strew(i, 720) - 180, strew(i, 575, 1), 16, '#ffffff0a')
  })
  boards(
    c,
    [
      [3, 4, 6],
      [6, 8, 10],
      [8, 10, 12],
    ][d],
    (n) => {
      const deck = mix(varied('cards', themes)).slice(0, n),
        cols = n < 4 ? 2 : n < 5 ? 2 : n < 9 ? (n === 6 ? 3 : 4) : 4,
        rows = Math.ceil((n * 2) / cols),
        w = Math.min(104, 336 / cols - 8, (500 / rows - 8) / 1.18),
        h = w * 1.18
      cards = mix([...deck, ...deck]).map((pic, i) => ({
        pic,
        x: 180 + ((i % cols) - (cols - 1) / 2) * (w + 8),
        y: 284 + (Math.floor(i / cols) - (rows - 1) / 2) * (h + 8),
        w,
        h,
        turn: 0,
        up: false,
        gone: false,
        t: -i * 0.05,
        jump: 0,
      }))
      open = []
      lock = 0
      done = false
      deal = 0
    },
  )
  const show = () =>
    c.progress(
      '🚩 ' +
        Math.min(3, c.tally.length + 1) +
        ' / 3　あと ' +
        cards.filter((q) => !q.gone).length / 2 +
        'くみ',
    )
  show()
  A.touch((x, y) => {
    if (lock > 0 || done) return
    const q = cards.find((q) => Math.abs(q.x - x) < q.w / 2 + 3 && Math.abs(q.y - y) < q.h / 2 + 3)
    if (!q || q.up || q.gone || q.t < 1) return
    q.up = true
    open.push(q)
    sound.tick()
    if (open.length < 2) return
    c.moves++
    const [a, b] = open
    open = []
    if (a.pic === b.pic) {
      a.gone = b.gone = true
      combo++
      c.later(260, () => {
        for (const o of [a, b]) {
          o.jump = 1
          A.burst(o.x, o.y, ['#ffe14d', '#fff'], 10)
        }
        A.say(
          combo > 1 ? combo + ' れんぞく！' : 'そろった！',
          (a.x + b.x) / 2,
          (a.y + b.y) / 2,
          28,
          '#ffe14d',
          '#1f5a43',
        )
        sound.pop(combo * 2)
        sound.coin()
      })
      well(c, 10 + Math.min(4, combo - 1) * 5)
      show()
      if (cards.every((o) => o.gone)) {
        done = true
        const n = cards.length / 2
        c.later(500, () => {
          A.party()
          A.say('ぜんぶ そろった！', 180, 120, 34, '#ffe14d', '#1f5a43', 1.3)
        })
        c.cleared(Math.ceil(n * 1.6), 2000)
        c.later(2020, () => run === c && show())
      }
    } else {
      combo = 0
      c.miss++
      c.streak = 0
      lock = [1.15, 0.95, 0.8][d]
      c.later(lock * 1000, () => {
        a.up = b.up = false
        note(320, 0.1, 'sine', 0.08, 0, 240)
      })
    }
  })
  c.peek = () => ({ cards, lock, at: A })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    lock -= dt
    A.begin()
    for (const q of cards) {
      q.t = Math.min(1, q.t + dt * 3)
      q.turn += ((q.up ? 1 : 0) - q.turn) * Math.min(1, dt * 13)
      q.jump = Math.max(0, q.jump - dt * 2.4)
      if (q.t <= 0) continue
      const t = ease.out(q.t),
        face = q.turn > 0.5,
        sx = Math.max(0.04, Math.abs(Math.cos(q.turn * 3.14)))
      g.save()
      g.translate(mid(180, q.x, t), mid(640, q.y, t) - Math.sin(q.jump * 3.14) * 16)
      g.rotate((1 - t) * 2 + Math.sin(q.jump * 9) * 0.1)
      g.scale(sx, 1)
      A.box(-q.w / 2 + 2, -q.h / 2 + 5, q.w, q.h, '#00000033', 12)
      if (face) {
        A.box(
          -q.w / 2,
          -q.h / 2,
          q.w,
          q.h,
          q.gone ? '#fff8d8' : '#fff',
          12,
          q.gone ? '#ffc933' : '#dfe6f0',
          3,
        )
        A.pic(q.pic, 0, 0, q.w * 0.76)
      } else {
        A.box(-q.w / 2, -q.h / 2, q.w, q.h, '#7d6bea', 12, '#fff', 3.5)
        A.box(-q.w / 2 + 8, -q.h / 2 + 8, q.w - 16, q.h - 16, '#9383f2', 8)
        A.art('cardstar', star(50, 50, 40, '#ffe27a'), 100, 100, 0, 0, q.w * 0.5)
      }
      g.restore()
    }
    A.end()
  }
}

// 5. Draw constellations with a finger
function traceGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    marksOf = [seq(20, (i) => String(i + 1)), Array.from(kanaRow), Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')]
  A.scene(() => {
    A.shade('#141a4a', '#5a4aa8')
    for (let i = 0; i < 90; i++)
      A.dot(strew(i, 720) - 180, strew(i, 575, 1), 0.6 + (i % 3) * 0.6, '#ffffffa0')
    for (let i = 0; i < 9; i++) A.dot(i * 46, 575, 44, '#1b1f4d', 34)
  })
  let pts = [],
    name,
    at,
    tip,
    marksNow,
    done,
    glow,
    tintNow,
    sky = [],
    wrong = 0
  boards(c, [0, 1, 2], (k) => {
    const [label, points] = varied('stars' + d, outlines[d])
    name = label
    pts = points.map(([x, y]) => [22 + x * 3.16, 112 + y * 3.9])
    if (rand(2)) pts.reverse()
    pts.push(...pts.splice(0, rand(pts.length)))
    at = 0
    tip = null
    done = false
    glow = 0
    tintNow = festive[rand(6)]
    marksNow = marksOf[d ? k % (d + 1) : 0]
    wrong = 0
  })
  const show = () =>
    c.progress('🚩 ' + Math.min(3, c.tally.length + 1) + ' / 3　' + (done ? name : 'つぎは ' + marksNow[at]))
  show()
  function reach(x, y) {
    tip = [x, y]
    if (done) return
    // after the last one the line goes home to the first
    const goal = at === pts.length ? pts[0] : pts[at]
    if (Math.hypot(goal[0] - x, goal[1] - y) < 27) {
      if (at === pts.length) return finish()
      at++
      gain(c, 3)
      note(
        [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 1976][at - 1] ||
          1976,
        0.3,
        'triangle',
        0.14,
      )
      A.burst(...goal, ['#ffe14d', '#fff'], 9, { gravity: 0 })
      A.ring(...goal, '#ffe14d', 34)
      if (at === pts.length) {
        // close the shape by itself
        c.later(160, () => done || finish())
      }
      show()
      return
    }
    const bad = pts.findIndex((p, i) => i > at && Math.hypot(p[0] - x, p[1] - y) < 15)
    if (bad >= 0 && wrong !== bad) {
      wrong = bad
      A.say('つぎは ' + marksNow[at], ...pts[bad], 20, '#fff', '#5b6785', 0.6)
      oops(c)
    }
  }
  function finish() {
    done = true
    tip = null
    show()
    A.say(name + '！', 180, 70, 40, '#ffe14d', '#3a2a7a', 1.9)
    A.party()
    sky.push({ pts, tint: tintNow })
    c.cleared(0, 2300)
    c.later(2320, () => run === c && show())
  }
  A.touch(reach, reach, () => (tip = null))
  c.peek = () => ({ pts, at, done, name, view: A })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    A.begin()
    // what was drawn before stays small in the sky
    sky.slice(0, done ? -1 : undefined).forEach((s, i) => {
      g.save()
      g.translate(12 + i * 62, 12)
      g.scale(0.16, 0.14)
      g.translate(0, -60)
      A.shape(s.pts, s.tint + '90')
      A.line(s.pts, '#fff', 9, true)
      g.restore()
    })
    if (done) {
      glow = Math.min(1, glow + dt * 2)
      g.globalAlpha = glow * 0.85
      A.shape(pts, tintNow)
      g.globalAlpha = 1
    }
    const line = pts.slice(0, at)
    if (line.length) {
      const all = done ? [...pts, pts[0]] : tip ? [...line, tip] : line
      A.line(all, '#ffe14d55', 13)
      A.line(all, '#fff3b0', 5)
    }
    pts.forEach(([x, y], i) => {
      const next = i === at && !done
      if (next) A.hoop(x, y, 22 + Math.sin(c.elapsed / 140) * 4, '#ffe14d', 4)
      if (i < at || done)
        A.art(
          'goldstar',
          star(50, 50, 44, '#ffd23c'),
          100,
          100,
          x,
          y,
          34 + Math.sin(c.elapsed / 200 + i) * 4,
          done ? c.elapsed / 900 : 0,
        )
      else {
        A.dot(x, y, 15, next ? '#ffe14d' : '#ffffffe0')
        A.text(marksNow[i], x, y + 1, marksNow[i].length > 1 ? 14 : 17, '#2b3168', null)
      }
    })
    if (at < 2 && !c.tally.length)
      A.text('ほしから ほしへ ゆびを すべらせよう', 180, 536, 17, '#fff', '#1b1f4d')
    A.end()
  }
}

// 6. Copy a dotted picture with a brush
const bigArt = [
  '01100110/11111111/10111111/11111111/01111110/00111100/00011000/00000000',
  '00033000/03311330/03122130/31222213/03122130/00311300/00044000/04444440',
  '00000000/00555500/05555505/50555555/55555555/05555505/00555500/00000000',
  '00044000/00444400/04414440/00444400/04444140/44444444/00022000/00022000',
  '00011000/00111100/00155100/00155100/01111110/11111111/10111101/00322300',
  '20000002/22000022/22222222/25222252/22222222/21222212/02211220/00222200',
  '00011000/00111100/01111110/11111111/03333330/03553330/03553660/03333660',
  '00033300/00333330/00353330/22333330/00333333/03333333/03333330/00022020',
  '00666600/06666660/66066066/66066066/66666666/66666666/66666666/60660660',
  '00111100/01111110/11111111/03333330/02222220/00222200/00022000/00022000',
  '00000000/30033003/33033033/33333333/31335313/33333333/33333333/00000000',
  '04400440/40444404/44444444/44444444/41111114/44444444/04444440/44000044',
]
function pixelGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    S = 320,
    X = 20,
    Y = 152
  A.scene(() => A.shade('#e3ecff', '#c9d8fb'))
  let n,
    goal,
    now,
    hues,
    color = 1,
    pop = [],
    lock = false,
    last = -1
  boards(
    c,
    [
      [0, 0, 1],
      [1, 1, 2],
      [2, 2, 3],
    ][d],
    (k) => {
      const art = k === 3 ? varied('pixelBig', bigArt) : varied('pixel' + k, pixelArt[k])
      goal = art.split('/').flatMap((row) => Array.from(row, Number))
      n = Math.sqrt(goal.length)
      if (rand(2)) goal = seq(n * n, (i) => goal[Math.floor(i / n) * n + n - 1 - (i % n)])
      now = seq(n * n, () => 0)
      pop = seq(n * n, () => 0)
      hues = [...new Set(goal)].filter(Boolean).sort()
      color = hues[0]
      lock = false
      c.moves0 = c.moves
    },
  )
  const left = () => goal.filter((v, i) => v !== now[i]).length,
    show = () => c.progress('🚩 ' + Math.min(3, c.tally.length + 1) + ' / 3　あと ' + left() + 'マス'),
    chips = () =>
      [...hues, 0].map((v, i, a) => ({
        v,
        x: 180 + (i - (a.length - 1) / 2) * Math.min(66, 330 / a.length),
        y: 518,
      }))
  show()
  function dab(x, y) {
    const i = Math.floor((x - X) / (S / n)),
      j = Math.floor((y - Y) / (S / n))
    if (lock || i < 0 || j < 0 || i >= n || j >= n) return
    const q = i + j * n
    if (q === last || now[q] === color) return
    last = q
    now[q] = color
    pop[q] = 1
    c.moves++
    note(300 + color * 90 + j * 12, 0.08, 'triangle', 0.12)
    if (color === goal[q])
      A.burst(X + ((i + 0.5) * S) / n, Y + ((j + 0.5) * S) / n, color ? palette[color - 1] : '#fff', 4, {
        power: 90,
        size: 6,
      })
    show()
    if (!left()) {
      lock = true
      A.say('そっくり！', 180, 310, 50, '#ffe14d', '#3f5aa8', 1.5)
      A.party()
      c.cleared(goal.filter(Boolean).length, 1900)
      c.later(1920, () => run === c && show())
    }
  }
  A.touch(
    (x, y) => {
      last = -1
      const chip = chips().find((q) => Math.hypot(q.x - x, q.y - y) < 31)
      if (chip) {
        color = chip.v
        return sound.pop(chip.v)
      }
      dab(x, y)
    },
    dab,
    () => (last = -1),
  )
  c.peek = () => ({ goal, now, n, X, Y, S, chips: chips(), at: A })
  c.update = (real) => {
    const dt = A.tick(real),
      q = S / n
    A.begin()
    A.box(112, 6, 138, 138, '#fff', 12, '#7d9be6', 4)
    goal.forEach(
      (v, i) =>
        v &&
        A.box(
          118 + ((i % n) * 126) / n,
          12 + (Math.floor(i / n) * 126) / n,
          126 / n + 0.4,
          126 / n + 0.4,
          palette[v - 1],
          0,
        ),
    )
    A.text('みほん', 58, 76, 20, '#fff', '#5674c2')
    A.box(X - 6, Y - 6, S + 12, S + 12, '#9fb4e8', 12)
    now.forEach((v, i) => {
      pop[i] = Math.max(0, pop[i] - dt * 5)
      const x = X + (i % n) * q,
        y = Y + Math.floor(i / n) * q,
        r = (lock ? 0 : 1.5) - pop[i] * 4 + (lock ? Math.sin(c.elapsed / 120 + (i % n)) * 1.2 : 0)
      A.box(x + r, y + r, q - 2 * r, q - 2 * r, v ? palette[v - 1] : '#fff', lock ? 0 : 5)
    })
    for (const s of chips()) {
      const on = s.v === color
      A.dot(s.x, s.y + 3, on ? 28 : 23, '#00000026')
      A.dot(s.x, s.y, on ? 28 : 23, '#fff')
      if (s.v) A.dot(s.x, s.y, on ? 23 : 18, palette[s.v - 1])
      else A.pic('🧽', s.x, s.y, on ? 40 : 32)
      if (on) A.hoop(s.x, s.y, 31, '#ff7a2e', 4)
    }
    if (c.moves < 2)
      (A.text('いろを えらんで', 304, 62, 15, '#fff', '#5674c2'),
        A.text('ゆびで ぬろう', 304, 86, 15, '#fff', '#5674c2'))
    A.end()
  }
}

// 7. A frog crosses moving lily pads
function pondGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    shore = varied('shore', [
      '🌷',
      '🍓',
      '🎁',
      '🦋',
      '👑',
      '🍎',
      '🍰',
      '⭐',
      '🐞',
      '🍒',
      '🧁',
      '💎',
      '🎈',
      '🐤',
      '🍀',
      '🍉',
    ]),
    start = 508
  let rows = [],
    frog,
    gapY,
    count,
    done = false,
    flies = []
  A.scene(() => {
    A.shade('#58b9e6', '#3a92cf')
    for (let i = 0; i < 24; i++)
      A.line(
        [
          [(i * 83) % 360, 90 + ((i * 61) % 400)],
          [((i * 83) % 360) + 22, 90 + ((i * 61) % 400)],
        ],
        '#ffffff40',
        3,
      )
    A.box(A.x0 - 12, A.y0 - 12, 800, 72 - A.y0, '#8ed678', 0)
    A.box(A.x0 - 12, 58, 800, 8, '#6fbb5c', 0)
    A.box(A.x0 - 12, 478, 800, 200, '#8ed678', 0)
    A.box(A.x0 - 12, 474, 800, 8, '#6fbb5c', 0)
    for (let i = 0; i < 9; i++) A.pic(['🌼', '🌿', '🍄'][i % 3], 20 + i * 42, i % 2 ? 544 : 22, 22)
  })
  function home() {
    frog = { x: 180, y: start, row: 0, from: [180, start], to: [180, start], t: 1, face: 0, wet: 0, on: null }
  }
  boards(
    c,
    [
      [3, 3, 4],
      [4, 4, 5],
      [5, 5, 6],
    ][d],
    (n, at) => {
      count = n
      gapY = (start - 36) / (n + 1)
      rows = seq(n, (i) => {
        const log = i % 2 === 1,
          w = log ? [120, 104, 92][d] : [76, 68, 60][d],
          v = (i % 2 ? -1 : 1) * ([26, 38, 52][d] + rand(18) + at * 5),
          space = w + [52, 66, 80][d] + rand(20),
          m = Math.ceil(430 / space) + 1
        return {
          log,
          w,
          v,
          y: start - gapY * (i + 1),
          span: m * space,
          dive: d === 2 && i % 3 === 2,
          pads: seq(m, (k) => ({ x: k * space + rand(16) - 40, a: rand(7) })),
        }
      })
      flies = rows.filter((_, i) => i % 2 === 0).map((r) => ({ r, p: pick(r.pads), got: false }))
      done = false
      home()
    },
  )
  const show = () => c.progress('🚩 ' + Math.min(3, c.tally.length + 1) + ' / 3　' + shore + ' まで いこう')
  show()
  const under = (r) => {
    const t = (c.elapsed / 1000) % 5
    return r.dive ? (t > 3.9 ? 1 : t > 3.2 ? 0.5 : 0) : 0
  }
  function hop(dx, dy) {
    if (frog.t < 1 || frog.wet || done || c.over) return
    const row = frog.row + dy
    if (row < 0) return
    frog.from = [frog.x, frog.y]
    frog.row = Math.min(count + 1, row)
    frog.to = [between(frog.x + dx * 58, 22, 338), start - gapY * frog.row]
    frog.t = 0
    frog.on = null
    frog.face = dx ? dx * 1.57 : dy < 0 ? 3.14 : 0
    c.moves++
    sound.hop()
  }
  function land() {
    if (frog.row === 0) return
    if (frog.row === count + 1) {
      done = true
      well(c, 20)
      A.say('とうちゃく！', 180, 250, 46, '#ffe14d', '#2a7a4a', 1.4)
      A.party()
      c.cleared(0, 1700)
      c.later(1720, () => run === c && show())
      return
    }
    const r = rows[frog.row - 1],
      p = r.pads.find((p) => Math.abs(p.x - frog.x) < r.w / 2 + 9)
    if (!p || under(r) === 1) return splash()
    frog.on = [r, p, frog.x - p.x]
    sound.drop()
    const f = flies.find((f) => f.p === p && !f.got && Math.abs(frog.on[2]) < 40)
    if (f) {
      f.got = true
      gain(c, 10)
      A.say('ぱくっ！ +10', frog.x, frog.y - 30, 22, '#ffe14d', '#2a7a4a')
      sound.coin()
    }
  }
  function splash() {
    frog.wet = 1
    sound.splash()
    A.burst(frog.x, frog.y, ['#fff', '#bdeaff'], 18, { round: true, power: 230 })
    A.say('ぽちゃん！', frog.x, frog.y - 30, 28)
    oops(c)
    c.later(800, () => done || home())
  }
  let p0, used
  A.touch(
    (x, y) => {
      p0 = [x, y]
      used = false
    },
    (x, y) => {
      const dx = x - p0[0],
        dy = y - p0[1]
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return
      if (!used) Math.abs(dx) > Math.abs(dy) ? hop(Math.sign(dx), 0) : hop(0, dy < 0 ? 1 : -1)
      used = true
    },
    () => used || hop(0, 1),
  )
  c.on(document, 'keydown', (e) => {
    const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
    if (v && !e.repeat) {
      e.preventDefault()
      hop(...v)
    }
  })
  c.peek = () => ({ rows, frog, count, done, under })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    for (const r of rows)
      for (const p of r.pads) {
        p.x += r.v * dt
        if (r.v > 0 && p.x > 360 + r.w) p.x -= r.span
        if (r.v < 0 && p.x < -r.w) p.x += r.span
      }
    if (frog.t < 1) {
      frog.t = Math.min(1, frog.t + dt * 5.6)
      frog.x = mid(frog.from[0], frog.to[0], frog.t)
      frog.y = mid(frog.from[1], frog.to[1], frog.t)
      if (frog.t === 1) land()
    } else if (frog.on && !frog.wet) {
      frog.x = frog.on[1].x + frog.on[2]
      if (frog.x < -6 || frog.x > 366 || under(frog.on[0]) === 1) splash()
    }
    A.begin()
    A.dot(180, 36, 30, '#fff8', 14)
    A.pic(shore, 180, 26 + Math.sin(c.elapsed / 300) * 3, 46)
    for (const r of rows)
      for (const p of r.pads) {
        const u = under(r)
        if (u === 1) continue
        g.globalAlpha = u ? 0.55 : 1
        if (r.log) {
          A.box(p.x - r.w / 2, r.y - 17, r.w, 36, '#00000025', 17)
          A.box(p.x - r.w / 2, r.y - 20, r.w, 36, '#a8693a', 17)
          A.box(p.x - r.w / 2 + 12, r.y - 13, r.w - 36, 5, '#c98c56', 3)
          A.dot(p.x + r.w / 2 - 13, r.y - 2, 11, '#e0b07a', 15)
          A.dot(p.x + r.w / 2 - 13, r.y - 2, 5, '#a8693a', 7)
        } else {
          A.dot(p.x + 2, r.y + 4, r.w / 2, '#00000025', r.w * 0.37)
          g.fillStyle = r.dive ? '#8fc34a' : '#4fb35c'
          g.beginPath()
          g.moveTo(p.x, r.y)
          g.ellipse(p.x, r.y, r.w / 2, r.w * 0.38, 0, 0.5 + p.a, 6.2 + p.a)
          g.fill()
          for (let i = 0; i < 5; i++)
            A.line(
              [
                [p.x, r.y],
                [p.x + Math.cos(1 + p.a + i) * r.w * 0.36, r.y + Math.sin(1 + p.a + i) * r.w * 0.27],
              ],
              '#ffffff38',
              2,
            )
        }
        g.globalAlpha = 1
      }
    for (const f of flies)
      if (!f.got && !under(f.r))
        A.pic('🪰', f.p.x + Math.sin(c.elapsed / 130) * 3, f.r.y - 14 + Math.cos(c.elapsed / 90) * 3, 26)
    if (!frog.wet) {
      const up = Math.sin(frog.t * 3.14)
      A.dot(frog.x, frog.y + 8, 18, '#00000030', 7)
      // a frog seen from above, turned to where it hops
      g.save()
      g.translate(frog.x, frog.y - up * 24)
      g.rotate(frog.face + 3.14 * (frog.face === 0 || frog.face === 3.14 ? 0 : 0))
      g.scale(1 + up * 0.18, 1 + up * 0.18)
      for (const s of [-1, 1]) {
        A.line(
          [
            [s * 8, 6],
            [s * 21, 2 + up * 14],
            [s * 15, 17 + up * 15],
          ],
          '#3f9a4b',
          7,
        )
        A.line(
          [
            [s * 8, -5],
            [s * 18, -13 - up * 5],
          ],
          '#3f9a4b',
          6,
        )
      }
      A.dot(0, 2, 16, '#62c65a', 18)
      A.dot(0, 5, 9, '#a3e38a', 11)
      for (const s of [-1, 1]) {
        A.dot(s * 8, -14, 6.5, '#62c65a')
        A.dot(s * 8, -15, 4.5, '#fff')
        A.dot(s * 8, -16, 2.3, '#26324a')
      }
      g.restore()
    }
    if (c.moves < 3) A.text('タッチで まえに ジャンプ。よこは はらう', 180, 546, 16, '#fff', '#3f8a45')
    A.end()
  }
}

// 8. Lights of a house
function lightGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    keysOn = buttonsOn(A)
  A.scene(() => {
    A.shade('#141a46', '#4a3f8f')
    for (let i = 0; i < 60; i++) A.dot(strew(i, 720) - 180, strew(i, 300, 1), 0.8 + (i % 3) * 0.5, '#fff')
    A.dot(312, 52, 24, '#ffe9a0')
    A.dot(302, 46, 21, '#1d2354')
    A.box(A.x0 - 12, 486, 800, 200, '#26365c', 0)
  })
  let n,
    on = [],
    path,
    glow = [],
    lock = false,
    hint = -1,
    par = 0
  const near = (i) =>
    [i, i - 1, i + 1, i + n, i - n].filter((j) => j >= 0 && j < n * n && Math.abs((i % n) - (j % n)) <= 1)
  function toggle(i) {
    for (const j of near(i)) on[j] = !on[j]
    path.has(i) ? path.delete(i) : path.add(i)
  }
  boards(
    c,
    [
      [
        [3, 1],
        [3, 2],
        [3, 2],
        [3, 3],
      ],
      [
        [3, 3],
        [4, 3],
        [4, 4],
        [4, 5],
      ],
      [
        [4, 4],
        [4, 5],
        [5, 6],
        [5, 7],
      ],
    ][d],
    ([size, press]) => {
      n = size
      on = seq(n * n, () => true)
      path = new Set()
      glow = seq(n * n, () => 0)
      do {
        for (const i of mix(seq(n * n)).slice(0, press)) toggle(i)
      } while (on.every(Boolean))
      par = press
      lock = false
      hint = -1
    },
  )
  const show = () =>
      c.progress(
        '🚩 ' + Math.min(4, c.tally.length + 1) + ' / 4　あと ' + on.filter((x) => !x).length + 'こ',
      ),
    W = () => Math.min(84, 300 / n),
    X = () => 180 - (n * W()) / 2,
    Y = () => 470 - n * W() - 16
  show()
  A.touch((x, y) => {
    if (lock) return
    if (keysOn.tapped(x, y) === 'hint') {
      hint = [...path][0]
      return sound.pop()
    }
    const i = Math.floor((x - X()) / W()),
      j = Math.floor((y - Y()) / W())
    if (i < 0 || j < 0 || i >= n || j >= n) return
    const q = i + j * n
    toggle(q)
    hint = -1
    c.moves++
    for (const k of near(q)) glow[k] = 1
    on[q] ? note(660, 0.16, 'triangle', 0.14) : note(330, 0.16, 'triangle', 0.14)
    A.ring(X() + (i + 0.5) * W(), Y() + (j + 0.5) * W(), '#ffe14d', W())
    show()
    if (on.every(Boolean)) {
      lock = true
      A.say('ぜんぶ ついた！', 180, 90, 40, '#ffe14d', '#2b2a6a', 1.5)
      for (let k = 0; k < 4; k++)
        c.later(
          k * 260,
          () => (
            A.burst(60 + rand(240), 60 + rand(110), pick(festive), 26, {
              power: 230,
              gravity: 160,
              life: 1,
              round: true,
            }),
            noise(500, 0.2, 0.08)
          ),
        )
      c.cleared(par, 1900)
      c.later(1920, () => run === c && show())
    }
  })
  c.peek = () => ({
    on,
    path,
    n,
    spot: (q) => [X() + ((q % n) + 0.5) * W(), Y() + (Math.floor(q / n) + 0.5) * W()],
    at: A,
  })
  c.update = (real) => {
    const dt = A.tick(real),
      w = W(),
      x0 = X(),
      y0 = Y()
    A.begin()
    A.shape(
      [
        [x0 - 34, y0 - 14],
        [180, y0 - 84],
        [x0 + n * w + 34, y0 - 14],
      ],
      '#c2504a',
    )
    A.shape(
      [
        [x0 - 34, y0 - 14],
        [x0 + n * w + 34, y0 - 14],
        [x0 + n * w + 26, y0 - 4],
        [x0 - 26, y0 - 4],
      ],
      '#93372f',
    )
    A.box(x0 - 15, y0 - 14, n * w + 30, n * w + 34, '#e9c9a0', 8)
    A.box(x0 - 15, 484, n * w + 30, 10, '#8a6a4a', 0)
    for (let q = 0; q < n * n; q++) {
      glow[q] = Math.max(0, glow[q] - dt * 4)
      const x = x0 + (q % n) * w + 5 - glow[q] * 2,
        y = y0 + Math.floor(q / n) * w + 5 - glow[q] * 2,
        s = w - 10 + glow[q] * 4
      if (on[q]) A.box(x - 4, y - 4, s + 8, s + 8, '#ffe98a66', 12)
      A.box(x, y, s, s, on[q] ? '#ffe27a' : '#2c3561', 8, '#7a5a3c', 4)
      if (on[q]) A.pic('💡', x + s / 2, y + s / 2, s * 0.62)
      else {
        A.line(
          [
            [x + s / 2, y + 3],
            [x + s / 2, y + s - 3],
          ],
          '#47518a',
          3,
        )
        A.line(
          [
            [x + 3, y + s / 2],
            [x + s - 3, y + s / 2],
          ],
          '#47518a',
          3,
        )
      }
      if (q === hint)
        A.box(x - 3, y - 3, s + 6, s + 6, '', 11, Math.floor(c.elapsed / 200) % 2 ? '#ff5f9a' : '#fff', 7)
    }
    keysOn.clear()
    keysOn.draw('hint', 118, 506, 124, 42, '💡 ヒント', '#ff8a4a', !lock)
    if (!c.moves) A.text('おすと まわりも かわるよ', 180, y0 - 100, 18, '#fff', '#2b2a6a')
    A.end()
  }
}

// 9. Turn pipes and watch the water run
function pipeGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    keysOn = buttonsOn(A),
    dirs = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ]
  A.scene(() => {
    A.shade('#bfe6c2', '#8ed0a0')
    A.box(8, 52, 344, 446, '#c89a6c', 18, '#a87c50', 4)
    for (let i = 0; i < 70; i++) A.dot(20 + ((i * 67) % 322), 66 + ((i * 101) % 420), 3, '#b58658')
  })
  let n,
    goals,
    masks,
    tiles,
    turnAt,
    lock = false,
    hint = -1,
    hintT = 0,
    flow = [],
    flower
  const spin = (x) => ((x * 2) % 16) + (x >> 3),
    step = (i, k) => {
      const x = (i % n) + dirs[k][0],
        y = Math.floor(i / n) + dirs[k][1]
      return x < 0 || y < 0 || x >= n || y >= n ? -1 : x + y * n
    }
  boards(
    c,
    [
      [
        [3, 1],
        [4, 1],
        [4, 2],
      ],
      [
        [4, 1],
        [5, 2],
        [5, 2],
      ],
      [
        [5, 2],
        [6, 2],
        [6, 3],
      ],
    ][d],
    ([size, k]) => {
      n = size
      flower = varied('pipeflower', ['🌷', '🌻', '🌹', '🌼', '🌺'])
      goals = [n * n - 1, n - 1, n * (n - 1)].slice(0, k)
      masks = seq(n * n, () => 0)
      const tree = new Set([0])
      for (const g of goals) {
        // a wandering way from the flower to the pipes that are already there
        let at = g
        const way = [g]
        while (!tree.has(at)) {
          const list = [0, 1, 2, 3]
            .map((k) => step(at, k))
            .filter((j) => j >= 0 && !(goals.includes(j) && j !== g))
          const to = pick(list)
          const back = way.indexOf(to)
          if (back >= 0) way.length = back + 1
          else way.push(to)
          at = to
        }
        way.forEach((i, j) => {
          tree.add(i)
          if (!j) return
          const k = dirs.findIndex((_, k) => step(way[j - 1], k) === i)
          masks[way[j - 1]] |= 1 << k
          masks[i] |= 1 << ((k + 2) % 4)
        })
      }
      tiles = masks.map((m) => {
        let t = m || pick([3, 5, 3])
        for (let i = rand(4); i; i--) t = spin(t)
        return t
      })
      if (goals.every((g) => wet().has(g)))
        tiles[0] = spin(tiles[0]) === masks[0] ? spin(spin(tiles[0])) : spin(tiles[0])
      turnAt = tiles.map(() => 0)
      flow = []
      lock = false
      hint = -1
    },
  )
  function wet() {
    const from = new Map([[0, -1]])
    for (const [i] of from)
      for (let k = 0; k < 4; k++) {
        const j = step(i, k)
        if (j >= 0 && tiles[i] & (1 << k) && tiles[j] & (1 << ((k + 2) % 4)) && !from.has(j)) from.set(j, i)
      }
    return from
  }
  const show = () =>
    c.progress(
      '🚩 ' +
        Math.min(3, c.tally.length + 1) +
        ' / 3　💧 → ' +
        flower +
        (goals.length > 1 ? '×' + goals.length : ''),
    )
  show()
  const Q = () => 330 / n,
    OY = () => 276 - 165
  A.touch((x, y) => {
    if (lock) return
    if (keysOn.tapped(x, y) === 'hint') {
      hint = masks.findIndex((m, i) => m && m !== tiles[i])
      hintT = 2
      return sound.pop()
    }
    const i = Math.floor((x - 15) / Q()),
      j = Math.floor((y - OY()) / Q())
    if (i < 0 || j < 0 || i >= n || j >= n) return
    const q = i + j * n
    tiles[q] = spin(tiles[q])
    turnAt[q] = 1
    hint = -1
    c.moves++
    sound.knock()
    const w = wet()
    if (w.has(q)) noise(1400, 0.16, 0.05, 'bandpass', 700)
    if (goals.every((g) => w.has(g))) {
      lock = true
      const list = [...w.keys()]
      flow = list
      noise(900, 1.2, 0.1, 'bandpass', 2200)
      goals.forEach((g) => {
        A.burst(15 + ((g % n) + 0.5) * Q(), OY() + (Math.floor(g / n) + 0.5) * Q(), ['#7fd3ff', '#fff'], 16, {
          round: true,
        })
      })
      A.say('おはなが さいた！', 180, 270, 38, '#ffe14d', '#2a7a4a', 1.5)
      A.party()
      c.cleared(masks.filter(Boolean).length * 2, 1900)
      c.later(1920, () => run === c && show())
    }
  })
  c.peek = () => ({
    masks,
    tiles,
    n,
    spot: (q) => [15 + ((q % n) + 0.5) * Q(), OY() + (Math.floor(q / n) + 0.5) * Q()],
    at: A,
  })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g,
      w = wet(),
      q = Q()
    hintT -= dt
    A.begin()
    for (let i = 0; i < n * n; i++) {
      turnAt[i] = Math.max(0, turnAt[i] - dt * 7)
      const x = 15 + ((i % n) + 0.5) * q,
        y = OY() + (Math.floor(i / n) + 0.5) * q,
        on = w.has(i)
      A.box(x - q / 2 + 2, y - q / 2 + 2, q - 4, q - 4, '#00000014', 9)
      g.save()
      g.translate(x, y)
      g.rotate(-turnAt[i] * 1.57)
      for (const [width, color] of [
        [q * 0.36, '#5d6f86'],
        [q * 0.27, on ? '#2f9df0' : '#c7d3e0'],
        ...(on ? [[q * 0.09, '#a6deff']] : []),
      ])
        for (let k = 0; k < 4; k++)
          if (tiles[i] & (1 << k))
            A.line(
              [
                [0, 0],
                [dirs[k][0] * q * 0.47, dirs[k][1] * q * 0.47],
              ],
              color,
              width,
            )
      g.restore()
      if (on)
        for (let k = 0; k < 4; k++)
          if (tiles[i] & (1 << k)) {
            const t = (c.elapsed / 420 + i * 0.3) % 1
            A.dot(x + dirs[k][0] * q * 0.45 * t, y + dirs[k][1] * q * 0.45 * t, q * 0.045, '#fff')
          }
      if (i === 0) A.pic('🚰', x, y, q * 0.6)
      if (goals.includes(i))
        A.pic(
          on ? flower : '🌱',
          x,
          y - (lock ? Math.abs(Math.sin(c.elapsed / 150)) * 6 : 0),
          q * (on ? 0.78 : 0.56),
        )
      if (i === hint && hintT > 0)
        A.box(
          x - q / 2 + 2,
          y - q / 2 + 2,
          q - 4,
          q - 4,
          '',
          9,
          Math.floor(c.elapsed / 180) % 2 ? '#ff5f9a' : '#fff',
          6,
        )
    }
    keysOn.clear()
    keysOn.draw('hint', 118, 508, 124, 42, '💡 ヒント', '#ff8a4a', !lock)
    A.text(c.moves ? '' : 'タッチで パイプが まわるよ', 180, 82, 18, '#fff', '#8a6238')
    A.end()
  }
}

// 10. Flick things from the belt into their boxes
function sortGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    n = d + 2,
    groups = mix([0, 1, 2, 3, 4, 6]).slice(0, n),
    icon = ['🍙', '🐰', '🌳', '👃', '🚗', '', '🏠'],
    tintsOf = ['#ff8a5c', '#4fa8ee', '#4fbf6c', '#a77be8'],
    total = [14, 20, 28][d],
    bank = groups.map((t) => mix(words.filter((w) => w.type === t && w.en !== 'queen'))),
    wide = 344 / n
  let queue = [],
    flying = [],
    jump = seq(n, () => 0),
    belt = 0,
    left = total,
    slide = 1,
    since = 0,
    grab = null
  for (let i = 0; i < total; i++) {
    const k = rand(n)
    bank[k].push(bank[k][0])
    queue.push({ k, w: bank[k].shift() })
  }
  c.tries = total
  c.goal = total * 10
  A.scene(() => {
    A.shade('#e8f1ff', '#c9dcf7')
    A.box(118, A.y0 - 12, 124, 262 - A.y0, '#6b7690', 0)
    A.box(A.x0 - 12, 372, 800, 300, '#aebfda', 0)
  })
  const show = () => c.progress('あと ' + left + 'こ'),
    boxX = (i) => 8 + (i + 0.5) * wide
  show()
  function send(i) {
    const o = queue[0]
    if (!o || slide < 0.75) return
    const from = grab ? [grab.x, grab.y] : [180, 196]
    grab = null
    if (o.k !== i) {
      oops(c)
      A.shake(6)
      A.say('「' + types[groups[o.k]] + '」だよ', 180, 320, 22, '#fff', '#5b6785', 1)
      flying.push({ pic: o.w.pic, from, to: [boxX(i), 420], t: 0, back: true })
      return
    }
    queue.shift()
    left--
    slide = 0
    const quick = c.elapsed - since < [2600, 2000, 1600][d]
    since = c.elapsed
    well(c, quick ? 15 : 10)
    sound.swish()
    flying.push({ pic: o.w.pic, from, to: [boxX(i), 440], t: 0, i, quick })
    show()
    if (!left) {
      c.later(700, () => {
        A.say('かたづいた！', 180, 220, 46, '#ffe14d', '#3a5a9a', 1.4)
        A.party()
        jingle()
      })
      c.later(2200, c.end)
    }
  }
  let p0
  A.touch(
    (x, y) => {
      p0 = [x, y]
      if (y > 372) return send(between(Math.floor((x - 8) / wide), 0, n - 1))
      grab = { x: 180, y: 196 }
    },
    (x, y) => {
      if (grab) {
        grab.x = 180 + x - p0[0]
        grab.y = 196 + y - p0[1]
      }
    },
    (x, y) => {
      if (!grab) return
      const dx = x - p0[0],
        dy = y - p0[1]
      // The box lies where the flick points to.
      if (Math.hypot(dx, dy) < 24 || dy < 4) return (grab = null)
      const tx = grab.y > 360 ? grab.x : 180 + (dx / Math.max(dy, 20)) * 250
      send(between(Math.floor((tx - 8) / wide), 0, n - 1))
    },
  )
  c.groups = groups
  c.peek = () => ({ now: queue[0], send, slide, at: A, boxX })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    slide = Math.min(1, slide + dt * 4)
    if (slide < 1) belt += dt * 300
    A.begin()
    for (let y = -40 + (belt % 32); y < 244; y += 32) if (y > A.y0 - 20) A.box(122, y, 116, 5, '#8792ad', 2)
    A.dot(180, 250, 62, '#57617c', 15)
    A.dot(180, 246, 62, '#7f8aa6', 13)
    queue
      .slice(1, 4)
      .reverse()
      .forEach((o, i, a) => {
        const k = a.length - i,
          y = 196 - k * 76 + (1 - ease.out(slide)) * -76
        if (y > A.y0 - 40) A.pic(o.w.pic, 180, y, 52)
      })
    for (let i = 0; i < n; i++) {
      jump[i] = Math.max(0, jump[i] - dt * 4)
      const x = 8 + i * wide + 4,
        w = wide - 8,
        y = 410 - jump[i] * 9,
        aim = grab && grab.y > 250 && Math.floor((grab.x - 8) / wide) === i
      A.box(x + 3, y + 8, w, 130, '#00000022', 14)
      A.box(x + 5, y - 15, w - 10, 30, '#00000055', 8)
      for (const f of flying) if (f.i === i && f.t > 0.75) A.pic(f.pic, boxX(i), y - 6, 44)
      A.box(x, y, w, 130, tintsOf[i], 14, aim ? '#fff' : '#ffffff99', aim ? 6 : 3)
      A.pic(icon[groups[i]], x + w / 2, y + 48, Math.min(62, w * 0.66))
      const name = types[groups[i]].split('・')
      name.forEach((t, j) =>
        A.text(
          t,
          x + w / 2,
          y + 96 + (j - (name.length - 1) / 2) * 19,
          Math.min(17, (w - 8) / t.length),
          '#fff',
          '#00000050',
        ),
      )
    }
    const o = queue[0]
    if (o) {
      const t = ease.out(slide),
        x = grab ? grab.x : 180,
        y = grab ? grab.y : mid(120, 196, t)
      A.pic(
        o.w.pic,
        x,
        y,
        (grab ? 92 : mid(52, 86, t)) * 1,
        grab ? (x - 180) / 400 : Math.sin(c.elapsed / 400) * 0.05,
      )
    }
    flying = flying.filter((f) => {
      f.t += dt * 3.4
      if (f.back) {
        if (f.t > 1) return false
        const t = Math.sin(f.t * 3.14) * 0.7
        g.globalAlpha = 0.6
        A.pic(f.pic, mid(f.from[0], f.to[0], t), mid(f.from[1], f.to[1], t), 70)
        g.globalAlpha = 1
        return true
      }
      if (f.t >= 1) {
        jump[f.i] = 1
        sound.pop(Math.min(12, c.streak))
        A.burst(f.to[0], 400, [tintsOf[f.i], '#fff'], 9)
        A.say(
          f.quick ? 'はやい！ +15' : '+10',
          f.to[0],
          380,
          22,
          f.quick ? '#ffe14d' : '#fff',
          '#3a5a9a',
          0.6,
        )
        return false
      }
      if (f.t < 0.75) {
        const t = f.t / 0.75
        A.pic(
          f.pic,
          mid(f.from[0], f.to[0], t),
          mid(f.from[1], f.to[1] - 40, t) - Math.sin(t * 3.14) * 30,
          mid(86, 46, t),
          t * 5,
        )
      }
      return true
    })
    if (left === total) A.text('あう はこへ はらおう！', 180, 318, 22, '#fff', '#3a5a9a')
    A.end()
  }
}

// 11. Dress a guest by dragging clothes
const closet = [
  ['🎩', '👒', '🧢', '👑', '🎓', '⛑️', '🪖', '🎀'],
  ['👕', '👗', '🥋', '🧥', '👚', '👔', '🥼', '👘', '🦺', '🎽'],
  ['👟', '👠', '🥾', '🩴', '👢', '👡', '🥿', '🩰', '⛸️', '🛼'],
  ['👜', '🎒', '💼', '👛', '🧳', '🛍️', '🎁', '☂️', '🧸', '💐'],
]
function dressGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    kinds = d + 2,
    total = [4, 5, 6][d],
    trayY = 424,
    slots = [
      [0, -148, 78],
      [0, -20, 104],
      [0, 76, 66],
      [70, 4, 58],
    ]
  A.scene(() => {
    A.shade('#ffe1ec', '#ffc7da')
    for (let i = 0; i < 9; i++) A.box(i * 44 - 20, A.y0 - 12, 22, 380 - A.y0, '#ffffff38', 0)
    A.box(A.x0 - 12, 366, 800, 300, '#e8b98c', 0)
    A.dot(132, 372, 96, '#ff8fb3', 20)
    A.dot(132, 368, 96, '#ffb3cc', 18)
    A.box(6, 398, 348, 156, '#fff8ef', 22, '#d99a6a', 4)
    // the mirror
    A.box(262, 130, 82, 190, '#d9f1ff', 40, '#ffd27a', 7)
    A.line(
      [
        [284, 180],
        [318, 158],
      ],
      '#ffffff',
      6,
    )
  })
  let guest,
    wish,
    tray,
    on,
    held = null,
    lock,
    shown,
    nod = 0,
    shy = 0,
    parade = [],
    walk = 0,
    finale = 0
  const done = turns(
    c,
    total,
    () => {
      guest = { face: varied('guest', faces), skin: pick(['#62b6e8', '#8fcf7a', '#f2b85c', '#c79be8']) }
      const sets = closet.slice(0, kinds).map((a) => mix(a).slice(0, 3))
      wish = sets.map(pick)
      on = []
      const per = d === 0 ? 3 : d === 1 ? 5 : 6
      tray = mix(sets.flatMap((a, k) => a.map((pic) => ({ pic, k })))).map((o, i, a) => {
        const row = Math.floor(i / per),
          m = Math.min(per, a.length - row * per)
        return {
          ...o,
          hx: 180 + ((i % per) - (m - 1) / 2) * (330 / per),
          hy: trayY + 16 + row * 70,
          x: 180,
          y: 600,
          used: false,
        }
      })
      lock = false
      shown = 0
      walk = 0
    },
    1700,
  )
  function wear(o) {
    if (o.pic !== wish[o.k]) {
      shy = 0.7
      oops(c)
      A.say('それじゃ ないよ', 132, 60, 24, '#fff', '#5b6785')
      return
    }
    o.used = true
    on[o.k] = o.pic
    sound.coin()
    A.burst(132 + slots[o.k][0], 262 + slots[o.k][1], ['#ffe14d', '#fff', '#ff8fb3'], 12)
    gain(c, 2)
    nod = 1
    if (on.filter(Boolean).length === kinds) {
      lock = true
      parade.push({ ...guest, on: [...on] })
      A.say('すてき！', 180, 90, 50, '#ffe14d', '#c2337a', 1.3)
      A.party()
      jingle()
      c.later(500, () => (A.say('📸'.slice(0, 0) + 'パシャ！', 250, 220, 30), (A.flash = 0.6)))
      if (parade.length === total) finale = 1
      done(true, 10)
    }
  }
  A.touch(
    (x, y) => {
      if (lock) return
      if (x > 20 && y < 92) return void (shown = 0)
      held = tray.find((o) => !o.used && Math.hypot(o.x - x, o.y - y) < 32) || null
      if (held) {
        held.sx = x
        held.sy = y
        held.moved = false
        sound.pop()
      }
    },
    (x, y) => {
      if (!held) return
      if (Math.hypot(x - held.sx, y - held.sy) > 10) held.moved = true
      if (held.moved) {
        held.x = x
        held.y = y - 42
      }
    },
    () => {
      const o = held
      held = null
      if (!o || lock) return
      if (!o.moved || (Math.abs(o.x - 132) < 120 && o.y < 384)) wear(o)
    },
  )
  c.peek = () => ({ tray, wish, lock, at: A })
  const doll = (x, y, q, who, clothes, lean = 0) => {
    const g = A.g
    g.save()
    g.translate(x, y)
    g.rotate(lean)
    g.scale(q, q)
    for (const s of [-1, 1]) {
      A.line(
        [
          [s * 15, 30],
          [s * 16, 74],
        ],
        who.skin,
        17,
      )
      A.dot(s * 20, 82, 14, who.skin, 9)
      const wave = lock && s > 0 && who === guest ? Math.sin(c.elapsed / 90) * 14 - 52 : 0
      A.line(
        [
          [s * 32, -40],
          [s * 56, 0 + wave],
        ],
        who.skin,
        15,
      )
      A.dot(s * 57, 3 + wave, 10, who.skin)
    }
    A.box(-35, -56, 70, 96, who.skin, 30)
    A.dot(0, -4, 22, '#ffffff70', 28)
    if (clothes[2]) for (const s of [-1, 1]) A.pic(clothes[2], s * 21, 76, 46, 0, s > 0)
    if (clothes[1]) A.pic(clothes[1], 0, -8, 112)
    A.pic(who.face, 0, -100, 104)
    if (clothes[0]) A.pic(clothes[0], 0, clothes[0] === '🎀' ? -144 : -150, 78)
    if (clothes[3]) A.pic(clothes[3], 62, 20, 58)
    g.restore()
  }
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    shown += dt
    walk = Math.min(1, walk + dt * 1.8)
    nod = Math.max(0, nod - dt * 3)
    shy = Math.max(0, shy - dt)
    A.begin()
    if (finale && lock) {
      // everyone shows the clothes of the day
      finale += dt
      parade.forEach((p, i) =>
        doll(
          180 + (i - (parade.length - 1) / 2) * (330 / total),
          300 - Math.abs(Math.sin(c.elapsed / 170 + i)) * 16,
          0.62 * Math.min(1, finale / 1.4),
          p,
          p.on,
        ),
      )
    } else {
      doll(
        mid(-90, 132, ease.out(walk)),
        262 + Math.sin(nod * 3.14) * -12,
        1,
        guest,
        on,
        Math.sin(shy * 26) * shy * 0.16,
      )
      const hide = d === 2 && shown > 4.5
      A.box(18, 8, 324, 68, '#fff', 24, '#ff9dbd', 4)
      A.shape(
        [
          [110, 74],
          [138, 74],
          [124, 92],
        ],
        '#fff',
      )
      if (hide) {
        A.text('なんだっけ？（タッチで みる）', 180, 43, 18, '#b0577f', null)
      } else
        wish.forEach((t, i) => {
          const x = 180 + (i - (kinds - 1) / 2) * 70
          A.g.globalAlpha = on[i] ? 0.35 : 1
          A.pic(t, x, 42, 54)
          A.g.globalAlpha = 1
          if (on[i]) A.pic('✅', x + 16, 56, 24)
        })
    }
    for (const o of tray) {
      if (o !== held || !o.moved) {
        o.x += (o.hx - o.x) * Math.min(1, dt * 12)
        o.y += (o.hy - o.y) * Math.min(1, dt * 12)
      }
      if (o.used) continue
      A.dot(o.x, o.y + 24, 20, '#00000014', 5)
      if (o !== held) A.pic(o.pic, o.x, o.y, [60, 52, 48][d])
    }
    if (held) A.pic(held.pic, held.x, held.y, 84)
    if (A.flash > 0) {
      g.globalAlpha = A.flash
      g.fillStyle = '#fff'
      g.fillRect(A.x0, A.y0, 900, 700)
      g.globalAlpha = 1
      A.flash -= dt * 3
    }
    A.end()
  }
}

// 12. Spread cream, place the toppings, light the candles
function cakeGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    total = [3, 3, 4][d],
    creams = ['#ff9db5', '#8a5a44', '#a7d68a', '#b79bef', '#ffd35c', '#8fd0f2', '#fff6e4'],
    X = 180,
    Y = 292,
    RX = 122,
    RY = 56,
    DEEP = 78
  let phase, tubes, cream, want, slots, tray, held, cover, drops, smear, candles, glow
  A.scene(() => {
    A.shade('#fff0d6', '#ffd9b5')
    for (let i = 0; i < 8; i++) A.dot(24 + i * 46, A.y0 + 4, 26, i % 2 ? '#ff9db5' : '#fff', 30)
    A.box(A.x0 - 12, 406, 800, 300, '#c98a5c', 0)
    A.box(A.x0 - 12, 400, 800, 10, '#e0a878', 0)
  })
  const ring = (n) =>
    seq(n, (i) => [
      X + Math.cos((i * 6.283) / n - 1.57) * RX * 0.68,
      Y + Math.sin((i * 6.283) / n - 1.57) * RY * 0.62,
    ])
  const done = turns(
    c,
    total,
    () => {
      phase = 'cream'
      tubes = mix(creams).slice(0, 3 + (d > 0))
      want = { cream: pick(tubes) }
      cream = null
      const kinds = mix([
        '🍓',
        '🍒',
        '🥝',
        '🍊',
        '🍫',
        '🫐',
        '🍌',
        '🍇',
        '🍑',
        '🍪',
        '🍬',
        '🍡',
        '🌰',
        '🌸',
        '❤️',
        '⭐',
      ]).slice(0, 3 + d)
      slots = ring([5, 6, 8][d]).map(([x, y]) => ({ x, y, pic: null }))
      want.top = slots.map((_, i) => kinds[i % kinds.length])
      if (d) want.top = mix(want.top)
      tray = kinds
      held = null
      cover = new Set()
      smear = []
      drops = []
      candles = seq([3, 4, 5][d], (i, a) => ({ x: X + (i - ([3, 4, 5][d] - 1) / 2) * 30, lit: false }))
      glow = 0
    },
    1900,
  )
  const cells = []
  for (let i = -3; i <= 3; i++)
    for (let j = -2; j <= 2; j++)
      if ((i / 3.4) ** 2 + (j / 2.5) ** 2 < 1) cells.push([X + i * 34, Y + j * 20])
  function spread(x, y) {
    if (!cream) return
    smear.push([x, y])
    for (const [i, [a, b]] of cells.entries())
      if (!cover.has(i) && Math.hypot((a - x) / 34, (b - y) / 26) < 1) {
        cover.add(i)
        gain(c, 0)
        note(360 + cover.size * 12, 0.06, 'sine', 0.07)
      }
    if (cover.size >= cells.length * 0.92) {
      phase = 'top'
      sound.coin()
      A.say('つやつや！', 180, 200, 34, '#ffe14d', '#b3541e')
      A.burst(X, Y, [cream, '#fff'], 18)
    }
  }
  const trayX = (i) => 180 + (i - (tray.length - 1) / 2) * (330 / tray.length)
  function put(pic, x, y) {
    let best = null
    slots.forEach((s, i) => {
      const far = Math.hypot(s.x - x, (s.y - y) * 1.3)
      if (!s.pic && far < 46 && (!best || far < best.far)) best = { i, s, far }
    })
    if (!best) return
    if (want.top[best.i] !== pic) {
      // another empty place nearby may be the right one
      const other = slots.findIndex(
        (s, i) => !s.pic && want.top[i] === pic && Math.hypot(s.x - x, (s.y - y) * 1.3) < 46,
      )
      if (other < 0) {
        oops(c)
        A.shake(4)
        return A.say('みほんを みてね', 180, 200, 26, '#fff', '#5b6785')
      }
      best = { i: other, s: slots[other] }
    }
    best.s.pic = pic
    best.s.t = 0
    gain(c, 2)
    sound.pop(slots.filter((s) => s.pic).length)
    A.burst(best.s.x, best.s.y, '#fff', 6, { power: 110 })
    if (slots.every((s) => s.pic)) {
      phase = 'fire'
      sound.coin()
    }
  }
  function light(x, y) {
    for (const q of candles)
      if (!q.lit && Math.abs(q.x - x) < 17 && Math.abs(Y - 74 - y) < 54) {
        q.lit = true
        noise(1800, 0.14, 0.09, 'bandpass', 600)
        A.burst(q.x, Y - 92, ['#ffb02e', '#ffe14d'], 7, { gravity: -60 })
      }
    if (phase === 'fire' && candles.every((q) => q.lit)) {
      phase = 'end'
      A.say('できあがり！', 180, 176, 48, '#ffe14d', '#c2337a', 1.5)
      A.party()
      jingle()
      done(true, 10)
    }
  }
  A.touch(
    (x, y) => {
      if (phase === 'cream') {
        if (y > 420) {
          const i = between(Math.floor((x - 15) / (330 / tubes.length)), 0, tubes.length - 1)
          if (tubes[i] !== want.cream) {
            oops(c)
            return A.say('みほんの いろは どれ？', 180, 200, 24, '#fff', '#5b6785')
          }
          cream = tubes[i]
          sound.pop()
        } else spread(x, y)
      } else if (phase === 'top') {
        const i = tray.findIndex((_, i) => Math.abs(trayX(i) - x) < 30 && y > 420)
        if (i >= 0) {
          held = { pic: tray[i], x, y: y - 44 }
          sound.pop()
        }
      } else if (phase === 'fire') {
        held = { pic: '🔥', x, y: y - 40 }
        light(x, y - 40)
      }
    },
    (x, y) => {
      if (phase === 'cream') return spread(x, y)
      if (!held) return
      held.x = x
      held.y = y - 44
      if (phase === 'fire') light(held.x, held.y)
    },
    () => {
      if (held && phase === 'top') put(held.pic, held.x, held.y)
      held = null
    },
  )
  c.peek = () => ({ phase, tubes, want, slots, tray, trayX, candles, cells, at: A, Y })
  const body = (x, y, q, color, tops, full) => {
    const g = A.g
    g.save()
    g.translate(x, y)
    g.scale(q, q)
    A.dot(0, DEEP + 8, RX + 26, '#00000022', RY + 8)
    A.dot(0, DEEP, RX + 20, '#fff', RY + 4)
    A.dot(0, DEEP - 3, RX + 12, '#eef2f8', RY - 2)
    g.fillStyle = '#eeb06d'
    g.beginPath()
    g.ellipse(0, DEEP - 8, RX, RY, 0, 0, 3.1416)
    g.lineTo(-RX, 0)
    g.ellipse(0, 0, RX, RY, 0, 3.1416, 0, true)
    g.fill()
    A.hoop(0, DEEP / 2 - 6, RX - 1, '#fff6e4', 9, RY, 0.02, 3.12)
    A.hoop(0, DEEP / 2 - 6, RX - 1, '#ff8a9a', 3, RY, 0.02, 3.12)
    A.dot(0, 0, RX, '#f6c98a', RY)
    if (full) {
      A.dot(0, 0, RX, color, RY)
      for (let i = 0; i < 11; i++) {
        const a = 0.12 + (i * 2.9) / 10
        A.box(Math.cos(a) * RX * 0.97 - 11, Math.sin(a) * RY - 4, 22, 16 + ((i * 7) % 3) * 9, color, 11)
      }
      A.dot(-34, -16, 46, '#ffffff38', 14)
    }
    tops.forEach(([t, a, b, s]) => A.pic(t, a - X, b - Y, s))
    g.restore()
  }
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    A.begin()
    A.box(206, 12, 146, 134, '#fff', 18, '#ffb56b', 4)
    A.text('みほん', 246, 30, 15, '#b3741e', null)
    body(
      279,
      76,
      0.48,
      want.cream,
      slots.map((s, i) => [want.top[i], s.x, s.y - 8, 50]),
      true,
    )
    const ready = phase !== 'cream'
    body(X, Y, 1, cream, [], ready)
    if (!ready && cream) {
      g.save()
      g.beginPath()
      g.ellipse(X, Y, RX, RY, 0, 0, 7)
      g.clip()
      for (const [x, y] of smear) A.dot(x, y, 30, cream, 22)
      g.restore()
    }
    if (phase === 'top')
      slots.forEach((s, i) => {
        if (s.pic) return
        A.hoop(s.x, s.y, 17, '#ffffffd0', 3, 11)
        if (!d || held) {
          g.globalAlpha = held && want.top[i] === held.pic ? 0.5 : d ? 0 : 0.25
          if (g.globalAlpha) A.pic(want.top[i], s.x, s.y - 8, 40)
          g.globalAlpha = 1
        }
      })
    for (const s of [...slots].sort((a, b) => a.y - b.y))
      if (s.pic) {
        s.t = Math.min(1, s.t + dt * 4)
        A.pic(s.pic, s.x, s.y - 10 - (1 - ease.out(s.t)) * 30, 48)
      }
    if (phase === 'fire' || phase === 'end')
      for (const [i, q] of candles.entries()) {
        A.box(q.x - 5, Y - 66, 10, 58, festive[i], 4, '#fff', 2)
        if (q.lit)
          A.pic('🔥', q.x, Y - 84 + Math.sin(c.elapsed / 80 + i) * 2, 34 + Math.sin(c.elapsed / 60 + i) * 3)
        else
          A.line(
            [
              [q.x, Y - 66],
              [q.x, Y - 74],
            ],
            '#5a4a3a',
            3,
          )
      }
    A.box(8, 424, 344, 92, '#fff8ef', 24, '#b3744a', 4)
    if (phase === 'cream') {
      tubes.forEach((t, i) => {
        const x = 15 + (i + 0.5) * (330 / tubes.length)
        A.dot(x, 470, t === cream ? 33 : 28, t, t === cream ? 33 : 28)
        A.hoop(x, 470, t === cream ? 33 : 28, t === cream ? '#ff7a2e' : '#d8c3ae', 4)
        A.dot(x - 9, 460, 8, '#ffffff80', 5)
      })
      A.text(
        cream ? 'ケーキを こすって ぬろう！' : 'みほんと おなじ クリームは？',
        180,
        538,
        18,
        '#fff',
        '#8a4f2c',
      )
    } else if (phase === 'top') {
      tray.forEach((t, i) => A.pic(t, trayX(i), 470, 54))
      A.text('みほんと おなじ ばしょに のせよう', 180, 538, 17, '#fff', '#8a4f2c')
    } else if (phase === 'fire') {
      A.pic('🔥', 180, 470, 50)
      A.text('ろうそくに ひを つけよう！', 180, 538, 18, '#fff', '#8a4f2c')
    } else A.text('🎂'.slice(0, 0) + 'おめでとう！', 180, 472, 34, '#ff7a9c', '#fff')
    if (held) A.pic(held.pic, held.x, held.y, 64)
    A.end()
  }
}

// 13. Paint a tune on a grid that keeps playing
function musicGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    keysOn = buttonsOn(A),
    cols = [8, 12, 16][d],
    scale = [
      ['ド', 523],
      ['ラ', 440],
      ['ソ', 392],
      ['ミ', 330],
      ['レ', 294],
      ['ド', 262],
    ],
    rows = scale.length + 2,
    need = [6, 10, 14][d],
    X = 36,
    Y = 88,
    W = 312 / cols,
    H = 42,
    band = mix(faces).slice(0, 5),
    tints = ['#ff6b86', '#ff9a3d', '#ffc933', '#43c76b', '#3ea6ff', '#9b73e8', '#5b6785', '#8a94ad'],
    tools = [
      ['🎹', 'triangle', 0.3],
      ['🎸', 'sawtooth', 0.22],
      ['🔔', 'sine', 0.6],
      ['👾', 'square', 0.16],
    ]
  let grid = seq(rows * cols, () => false),
    lit = seq(rows * cols, () => 0),
    beat = -1,
    clock = 0,
    playing = true,
    fast = 1,
    tool = 0,
    brush = true,
    hop = 0,
    ending = 0
  A.scene(() => {
    A.shade('#3a2f7a', '#8f5ac0')
    A.box(6, 80, 348, rows * H + 16, '#ffffff18', 16)
  })
  const count = () => grid.filter(Boolean).length,
    show = () =>
      c.progress(
        count() < need ? 'おと あと ' + (need - count()) + 'こ' : 'いい きょく！ 「できた」を おそう',
      )
  show()
  const sing = (r, loud = 1) => {
    if (r === 6) return sound.kick()
    if (r === 7) return noise(5000, 0.06, 0.12 * loud, 'highpass')
    const [, type, time] = tools[tool]
    note(scale[r][1], time, type, (type === 'square' || type === 'sawtooth' ? 0.05 : 0.13) * loud)
  }
  function paint(x, y, first) {
    const i = Math.floor((x - X) / W),
      j = Math.floor((y - Y) / H)
    if (i < 0 || j < 0 || i >= cols || j >= rows || ending) return
    const q = i + j * cols
    if (first) brush = !grid[q]
    if (grid[q] === brush) return
    grid[q] = brush
    lit[q] = 1
    c.moves++
    if (brush) sing(j)
    show()
  }
  A.touch(
    (x, y) => {
      const k = keysOn.tapped(x, y)
      if (k === 'play') playing = !playing
      else if (k === 'tool') {
        tool = (tool + 1) % tools.length
        sing(2)
      } else if (k === 'fast') fast = fast === 1 ? 1.5 : fast === 1.5 ? 0.7 : 1
      else if (k === 'clear') {
        grid.fill(false)
        show()
      } else if (k === 'done') finish()
      else paint(x, y, true)
    },
    (x, y) => paint(x, y, false),
  )
  function finish() {
    if (ending || count() < need) return
    // one more time from the top, with everybody dancing
    ending = 1
    playing = true
    beat = -1
    clock = 1
    c.progress('🎵 はっぴょうかい')
    A.party()
  }
  c.peek = () => ({ grid, cols, rows, need, at: A, X, Y, W, H, spot: keysOn.spot })
  c.update = (real) => {
    const dt = A.tick(real)
    hop = Math.max(0, hop - dt * 4)
    if (playing && (clock += dt * 3.6 * fast) >= 1) {
      clock %= 1
      beat++
      if (beat === cols) {
        beat = 0
        if (ending && ++ending > 2) {
          playing = false
          c.score = count() * 10
          c.hits = count()
          c.rating = 3
          A.say('ブラボー！', 180, 250, 54, '#ffe14d', '#5b2a8a', 1.5)
          A.party()
          jingle()
          c.later(1600, c.end)
        }
      }
      if (playing) {
        hop = beat % 2 ? 0.6 : 1
        for (let r = 0; r < rows; r++)
          if (grid[beat + r * cols]) {
            sing(r)
            lit[beat + r * cols] = 1
            A.burst(X + (beat + 0.5) * W, Y + (r + 0.5) * H, tints[r], 3, { power: 90 })
          }
      }
    }
    A.begin()
    band.forEach((f, i) =>
      buddy(A, 48 + i * 66, 76 - hop * (i % 2 ? 14 : 6), 62, f, festive[i], {
        left: 0.6 + hop * 1.4,
        right: 0.6 + hop * 1.4,
        step: ending ? c.elapsed / 80 : 0,
      }),
    )
    for (let r = 0; r < rows; r++) {
      if (r < 6) A.text(scale[r][0], 21, Y + (r + 0.5) * H, 14, '#fff', null)
      else A.pic(r === 6 ? '🥁' : '🪇', 21, Y + (r + 0.5) * H, 24)
      for (let i = 0; i < cols; i++) {
        const q = i + r * cols
        lit[q] = Math.max(0, lit[q] - dt * 4)
        const s = lit[q] * 3
        A.box(
          X + i * W + 1.5 - s,
          Y + r * H + 2 - s,
          W - 3 + s * 2,
          H - 4 + s * 2,
          grid[q] ? tints[r] : Math.floor(i / 4) % 2 ? '#ffffff1c' : '#ffffff33',
          7,
          grid[q] ? '#ffffffb0' : '',
          2,
        )
      }
    }
    if (playing && beat >= 0) A.box(X + beat * W, Y - 4, W, rows * H + 8, '#ffffff38', 6)
    keysOn.clear()
    const y = Y + rows * H + 18
    keysOn.draw('play', 10, y, 62, 44, playing ? '⏸️' : '▶️', '#3ea6ff')
    keysOn.draw('tool', 79, y, 62, 44, tools[tool][0], '#9b73e8')
    keysOn.draw('fast', 148, y, 62, 44, fast === 1 ? '🐕' : fast > 1 ? '🐇' : '🐢', '#43a86b')
    keysOn.draw('clear', 217, y, 62, 44, '🧽', '#8a94ad', count() > 0)
    keysOn.draw('done', 286, y, 66, 44, 'できた', '#ff6b4a', count() >= need && !ending)
    if (!c.moves) A.text('マスを なぞると おとが なるよ', 180, 250, 21, '#fff', '#3a2f7a')
    A.end()
  }
}

// 14. Lay the track through the stations, then watch the train run
function trainGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    keysOn = buttonsOn(A),
    engine = varied('engine', ['🚂', '🚃', '🚄', '🚅', '🚇', '🚋', '🚈', '🚞'])
  A.scene(() => {
    A.shade('#a9e29a', '#86cf80')
    for (let i = 0; i < 50; i++) A.dot(strew(i, 720) - 180, strew(i, 575, 1), 12, '#ffffff14')
  })
  let n,
    stops,
    hills,
    answer,
    path,
    runAt = -1,
    riders = [],
    hint = 0,
    lock = false,
    say = ''
  const touchOf = (a, b) =>
    Math.abs((a % n) - (b % n)) + Math.abs(Math.floor(a / n) - Math.floor(b / n)) === 1
  boards(
    c,
    [
      [
        [4, 3],
        [5, 3],
        [5, 4],
      ],
      [
        [5, 3],
        [6, 4],
        [6, 5],
      ],
      [
        [6, 4],
        [7, 5],
        [7, 6],
      ],
    ][d],
    ([size, k]) => {
      n = size
      // A way that never crosses itself, with the stations along it.
      const want = Math.round(n * n * 0.52)
      answer = []
      for (let t = 0; t < 400 && answer.length < want; t++) {
        let at = rand(n * n)
        const way = [at],
          seen = new Set(way)
        while (way.length < want) {
          const list = [at - 1, at + 1, at - n, at + n].filter(
            (j) => j >= 0 && j < n * n && touchOf(at, j) && !seen.has(j),
          )
          if (!list.length) break
          at = pick(list)
          way.push(at)
          seen.add(at)
        }
        if (way.length > answer.length) answer = way
      }
      stops = seq(k, (i) => answer[Math.round(((i + 1) * (answer.length - 1)) / k)])
      const free = mix(seq(n * n).filter((i) => !answer.includes(i)))
      hills = new Map(
        free
          .slice(0, Math.round(free.length * [0.3, 0.4, 0.45][d]))
          .map((i) => [i, pick(['🌲', '⛰️', '🏠', '🌳', '🐄'])]),
      )
      path = [answer[0]]
      runAt = -1
      riders = []
      lock = false
      hint = 0
    },
  )
  const Q = () => 336 / n,
    OY = () => 262 - 168 + 14,
    spotOf = (i) => [12 + ((i % n) + 0.5) * Q(), OY() + (Math.floor(i / n) + 0.5) * Q()],
    nextStop = () => stops.findIndex((s) => !path.includes(s)),
    show = () =>
      c.progress(
        '🚩 ' +
          Math.min(3, c.tally.length + 1) +
          ' / 3　' +
          (lock ? 'しゅっぱつ！' : 'つぎは ' + (nextStop() + 1) + ' ばんえき'),
      )
  show()
  function add(i) {
    if (lock || i < 0) return
    const back = path.indexOf(i)
    if (back >= 0) {
      if (back < path.length - 1) {
        path.length = back + 1
        sound.tick()
        show()
      }
      return
    }
    if (!touchOf(path.at(-1), i) || hills.has(i)) return
    const s = stops.indexOf(i)
    if (s >= 0 && s !== nextStop()) {
      if (say !== i) {
        A.say('さきに ' + (nextStop() + 1) + ' ばん！', ...spotOf(i), 22, '#fff', '#5b6785')
        oops(c)
      }
      say = i
      return
    }
    say = ''
    path.push(i)
    c.moves++
    hint = 0
    note(240 + path.length * 14, 0.06, 'triangle', 0.12)
    if (s >= 0) {
      sound.coin()
      gain(c, 5)
      A.burst(...spotOf(i), ['#ffe14d', '#fff'], 10)
    }
    if (nextStop() < 0) {
      lock = true
      runAt = 0
      A.say('しゅっぱつ しんこう！', 180, 60, 30, '#ffe14d', '#2a7a4a', 1.2)
      note(880, 0.4, 'square', 0.05)
      note(1100, 0.4, 'square', 0.05)
    }
    show()
  }
  const cell = (x, y) => {
    const i = Math.floor((x - 12) / Q()),
      j = Math.floor((y - OY()) / Q())
    return i < 0 || j < 0 || i >= n || j >= n ? -1 : i + j * n
  }
  let lastP
  const follow = (x, y) => {
    const [a, b] = lastP || [x, y],
      m = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 10))
    for (let i = 1; i <= m; i++) add(cell(mid(a, x, i / m), mid(b, y, i / m)))
    lastP = [x, y]
  }
  A.touch(
    (x, y) => {
      const k = keysOn.tapped(x, y)
      if (k === 'hint') {
        // keep what is right and show the next pieces
        let same = 0
        while (same < path.length && path[same] === answer[same]) same++
        path.length = Math.max(1, same)
        hint = 3
        show()
        return sound.pop()
      }
      if (k === 'back') {
        path.length = 1
        show()
        return sound.drop()
      }
      lastP = null
      follow(x, y)
    },
    (x, y) => lastP && follow(x, y),
    () => (lastP = null),
  )
  c.peek = () => ({ answer, path, spot: spotOf, at: A })
  c.update = (real) => {
    const dt = A.tick(real),
      q = Q(),
      g = A.g
    A.begin()
    A.box(8, OY() - 4, 344, 344, '#ffffff30', 14)
    for (let i = 0; i < n * n; i++) {
      const [x, y] = spotOf(i)
      A.box(
        x - q / 2 + 1.5,
        y - q / 2 + 1.5,
        q - 3,
        q - 3,
        (i + Math.floor(i / n)) % 2 ? '#ffffff26' : '#ffffff40',
        7,
      )
      if (hills.has(i)) A.pic(hills.get(i), x, y, q * 0.78)
    }
    const line = path.map(spotOf)
    if (line.length > 1) {
      for (let i = 1; i < line.length; i++)
        for (let k = 0; k < 4; k++) {
          const t = (k + 0.5) / 4,
            [ax, ay] = line[i - 1],
            [bx, by] = line[i],
            x = mid(ax, bx, t),
            y = mid(ay, by, t),
            across = ax === bx
          A.box(
            x - (across ? 13 : 2.5),
            y - (across ? 2.5 : 13),
            across ? 26 : 5,
            across ? 5 : 26,
            '#8a5a33',
            2,
          )
        }
      A.line(line, '#5b6785', 17)
      A.line(line, '#a8dd9a', 11)
      for (let i = 1; i < line.length; i++) {
        const [ax, ay] = line[i - 1],
          [bx, by] = line[i]
        for (let k = 0; k < 3; k++) {
          const t = (k + 0.5) / 3
          A.box(
            mid(ax, bx, t) - (ax === bx ? 9 : 2),
            mid(ay, by, t) - (ax === bx ? 2 : 9),
            ax === bx ? 18 : 4,
            ax === bx ? 4 : 18,
            '#8a5a33',
            1,
          )
        }
      }
    }
    if (hint > 0) {
      hint -= dt
      const list = answer.slice(path.length - 1, path.length + 4).map(spotOf)
      g.globalAlpha = 0.5 + Math.sin(c.elapsed / 120) * 0.4
      A.line(list, '#ff5f9a', 9)
      g.globalAlpha = 1
    }
    stops.forEach((s, i) => {
      const [x, y] = spotOf(s),
        got = path.includes(s),
        next = i === nextStop()
      if (next) A.hoop(x, y, q * 0.44 + Math.sin(c.elapsed / 140) * 3, '#ffe14d', 5)
      A.dot(x, y, q * 0.35, got ? '#43c76b' : '#ff7a5c')
      A.dot(x, y, q * 0.27, '#fff')
      A.text(i + 1, x, y + 1, q * 0.34, got ? '#2f9a4f' : '#d2482c', null)
      if (!riders.includes(i)) A.pic(faces[(i + n) % faces.length], x + q * 0.28, y - q * 0.28, q * 0.42)
    })
    let at = line.length > 1 && !lock ? line[0] : line[0],
      dir = -1
    if (lock) {
      runAt += dt * 5.5
      const max = line.length - 1,
        k = Math.min(max - 0.001, runAt),
        pos = (t) => {
          const a = Math.max(0, Math.min(max - 0.001, t)),
            i = Math.floor(a)
          return [mid(line[i][0], line[i + 1][0], a - i), mid(line[i][1], line[i + 1][1], a - i)]
        }
      at = pos(k)
      dir = pos(k + 0.1)[0] >= at[0] - 0.01 ? 1 : -1
      stops.forEach((s, i) => {
        if (!riders.includes(i) && path.indexOf(s) <= runAt) {
          riders.push(i)
          sound.pop(i * 2)
          A.burst(...spotOf(s), festive, 9)
        }
      })
      if (rand(3) === 0)
        A.burst(at[0], at[1] - q * 0.3, '#ffffffc0', 1, { gravity: -90, power: 30, round: true, size: 13 })
      if (Math.floor(runAt * 2) !== Math.floor((runAt - dt * 5.5) * 2)) noise(1200, 0.05, 0.06, 'bandpass')
      riders.forEach((r, i) => {
        const [x, y] = pos(k - (i + 1) * 0.66)
        A.box(x - q * 0.25, y - q * 0.06, q * 0.5, q * 0.28, festive[i % 6], 5, '#fff', 2)
        A.pic(faces[(r + n) % faces.length], x, y - q * 0.16, q * 0.44)
      })
      if (runAt >= max + 0.3 && lock !== 2) {
        lock = 2
        A.say('しゅうてん！', 180, 250, 46, '#ffe14d', '#2a7a4a', 1.5)
        A.party()
        c.cleared(0, 1700)
        c.later(1720, () => run === c && show())
      }
    }
    A.pic(engine, at[0], at[1] - q * 0.08, q * 0.86, 0, dir > 0)
    keysOn.clear()
    keysOn.draw('back', 34, 476, 136, 44, '🧽 けす', '#8a94ad', !lock && path.length > 1)
    keysOn.draw('hint', 190, 476, 136, 44, '💡 ヒント', '#ff8a4a', !lock)
    if (!c.moves) A.text('でんしゃから なぞって せんろを しこう', 180, 56, 17, '#fff', '#2a7a4a')
    A.end()
  }
}

// 15. A garden that grows while you care for it
function gardenGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    cols = d ? 3 : 2,
    rows = d === 2 ? 3 : 2,
    crops = [
      '🌻',
      '🌷',
      '🌹',
      '🌼',
      '🍓',
      '🍅',
      '🥕',
      '🌽',
      '🍆',
      '🍉',
      '🎃',
      '🍇',
      '🥒',
      '🍍',
      '🥔',
      '🥦',
      '🥬',
      '🫑',
      '🍈',
      '🪻',
    ],
    tools = [
      ['🌱', 'たね'],
      ['💧', 'みず'],
      ['🧤', 'むしとり'],
      ['🧺', 'しゅうかく'],
    ],
    w = 320 / cols,
    h = [168, 168, 116][d]
  c.limit = 60
  c.goal = [220, 270, 310][d]
  A.scene(() => {
    A.shade('#9bdcff', '#dff6ff', A.y0, 70)
    A.cloud(70, 34, 0.7)
    A.cloud(286, 26, 0.6)
    A.box(A.x0 - 12, 62, 800, 700, '#8fd27a', 0)
    for (let i = 0; i < 12; i++) A.box(i * 34 - 8, 44, 9, 34, '#fff', 3)
    A.box(A.x0 - 12, 54, 800, 7, '#fff', 3)
  })
  let plots = seq(cols * rows, (i) => ({
      x: 20 + (i % cols) * w,
      y: 88 + Math.floor(i / cols) * (h + 6),
      stage: 0,
      need: 0,
      grow: 0,
      crop: pick(crops),
      pop: 0,
      wait: i * 0.25,
    })),
    tool = 0,
    hand = null,
    basket = []
  c.progress('🧺 0こ しゅうかく')
  function care(x, y) {
    for (const p of plots) {
      if (x < p.x || x > p.x + w || y < p.y || y > p.y + h || p.need !== tool || p.need < 0) continue
      p.pop = 1
      const cx = p.x + w / 2,
        cy = p.y + h / 2
      if (tool === 3) {
        well(c, p.gold ? 30 : 20)
        basket.push(p.crop)
        sound.coin()
        A.burst(cx, cy, festive, 14)
        A.say(p.gold ? 'きんいろ！ +30' : '+20', cx, cy - 20, 28, '#ffe14d', '#3f7a35')
        c.progress('🧺 ' + basket.length + 'こ しゅうかく')
        Object.assign(p, { stage: 0, need: 0, grow: 0, crop: pick(crops), gold: rand(7) === 0 })
        continue
      }
      gain(c, 2)
      if (tool === 1) {
        sound.splash()
        A.burst(cx, cy - 20, ['#7fd3ff', '#fff'], 12, { round: true })
      } else if (tool === 2) {
        sound.pop(6)
        A.burst(cx, cy, '#fff', 4)
        A.burst(cx, cy, '#fff', 2, { token: '🐛', size: 26, power: 260, life: 0.9 })
      } else {
        sound.drop()
        A.burst(cx, cy + 20, ['#8a5a33'], 8)
      }
      p.need = -1
      p.grow = 0
      if (tool === 0) {
        p.stage = 1
        p.need = 1
      }
    }
  }
  const toolAt = (x, y) => (y > 462 ? between(Math.floor((x - 10) / 85), 0, 3) : -1)
  A.touch(
    (x, y) => {
      const k = toolAt(x, y)
      if (k >= 0) {
        tool = k
        sound.tick()
        hand = { x, y: y - 46, from: true }
      } else {
        hand = { x, y }
        care(x, y)
      }
    },
    (x, y) => {
      if (!hand) return
      hand.x = x
      hand.y = hand.from ? y - 46 : y
      care(hand.x, hand.y)
    },
    () => (hand = null),
  )
  c.peek = () => ({ plots, tool, w, h, at: A })
  c.update = (real) => {
    const dt = A.tick(real)
    A.begin()
    for (const p of plots) {
      p.pop = Math.max(0, p.pop - dt * 4)
      if (p.need < 0) {
        p.grow += dt / [1.5, 1.8, 1.9][d]
        if (p.grow >= 1) {
          p.grow = 0
          p.stage++
          p.pop = 1
          p.need = p.stage >= 4 ? 3 : d && rand(3) === 0 ? 2 : pick([1, 1, 2])
          sound.pop(p.stage)
        }
      }
      const cx = p.x + w / 2,
        by = p.y + h - 24
      A.dot(cx, by, w * 0.42, '#7a4c2b', 23)
      A.dot(cx, by - 4, w * 0.39, p.need === 1 && p.stage ? '#a87446' : '#8d5a34', 19)
      const q = 1 + Math.sin(p.pop * 3.14) * 0.18,
        size = Math.min(w, h) * [0, 0.34, 0.5, 0.66, 0.8][p.stage]
      if (p.stage) {
        const sway = Math.sin(c.elapsed / 500 + p.x) * 0.05,
          pic = p.stage === 4 ? p.crop : p.stage === 1 ? '🌱' : p.stage === 2 ? '🌿' : '🪴'
        if (p.stage === 4 && p.gold) A.pic('✨', cx, by - size * 0.5, size * 1.4)
        A.pic(pic, cx, by - size * 0.42, size * q, sway)
        if (p.need === 2)
          for (let i = 0; i < 2; i++)
            A.pic(
              '🐛',
              cx + (i * 2 - 1) * 22 + Math.sin(c.elapsed / 200 + i) * 5,
              by - size * 0.4 + i * 10,
              26,
            )
      }
      if (p.need >= 0) {
        // a bubble asks for the next thing
        const bx = p.x + w - 24,
          yy = p.y + 24 + Math.sin(c.elapsed / 260 + p.x) * 3,
          on = p.need === tool
        A.dot(bx, yy, 21, '#fff')
        A.hoop(bx, yy, 21, on ? '#ff7a2e' : '#c9d5e3', on ? 4 : 2)
        A.pic(tools[p.need][0], bx, yy, 28)
      }
    }
    A.box(8, 462, 344, 92, '#fff8ef', 22, '#c99a6a', 4)
    tools.forEach(([t, name], i) => {
      const x = 10 + 85 * (i + 0.5)
      if (i === tool) A.box(x - 39, 467, 78, 82, '#ffe0b8', 16, '#ff7a2e', 4)
      A.pic(t, x, 498, i === tool ? 48 : 40)
      A.text(name, x, 535, 13, '#6b4a2b', null)
    })
    basket.slice(-9).forEach((t, i) => A.pic(t, 24 + i * 24, 34, 28))
    if (hand) A.pic(tools[tool][0], hand.x + 4, hand.y - 12, 62, Math.sin(c.elapsed / 90) * 0.2)
    if (c.elapsed < 6000 && !c.hits) A.text('どうぐを はたけまで うごかそう', 180, 440, 18, '#fff', '#3f7a35')
    A.end()
  }
}

// 16. Dig for treasure with the help of the numbers
function digGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    n = [4, 5, 6][d],
    amount = [1, 2, 3][d],
    total = [4, 4, 5][d],
    spades = [7, 11, 16][d],
    Q = 332 / n,
    Y = 120
  let soil, left, use, lock, pickAt
  A.scene(() => {
    A.shade('#9fdcff', '#e6f8ff', A.y0, 100)
    A.cloud(70, 48, 0.8)
    A.box(A.x0 - 12, 92, 800, 700, '#9a6238', 0)
    A.box(A.x0 - 12, 88, 800, 14, '#76c95f', 0)
    for (let i = 0; i < 40; i++) A.dot((i * 91) % 372, 110 + ((i * 67) % 460), 4, '#85522c')
    A.box(10, Y - 4, 340, 340, '#6e4322', 12)
  })
  const gapTo = (a, b) => Math.abs((a % n) - (b % n)) + Math.abs(Math.floor(a / n) - Math.floor(b / n))
  const done = turns(
    c,
    total,
    () => {
      const at = mix(seq(n * n)).slice(0, amount)
      soil = seq(n * n, (i) => ({
        open: false,
        t: 0,
        near: 0,
        prize: at.includes(i) ? varied('treasure', treasures) : '',
      }))
      left = amount
      use = spades
      lock = false
      pickAt = null
    },
    1600,
  )
  const spot = (i) => [14 + ((i % n) + 0.5) * Q, Y + ((Math.floor(i / n) + 0.5) * 332) / n]
  const count = () =>
    soil.forEach(
      (s, i) =>
        s.open &&
        !s.prize &&
        (s.near = Math.min(...soil.map((q, j) => (q.prize && !q.open ? gapTo(i, j) : 99)))),
    )
  A.touch((x, y) => {
    if (lock) return
    const i = Math.floor((x - 14) / Q),
      j = Math.floor((y - Y) / (332 / n))
    if (i < 0 || j < 0 || i >= n || j >= n) return
    const s = soil[i + j * n]
    if (s.open) return
    s.open = true
    s.t = 1
    use--
    c.moves++
    const [px, py] = spot(i + j * n)
    pickAt = { x: px, y: py, t: 0 }
    sound.thud()
    A.shake(3)
    A.burst(px, py, ['#8a5a33', '#b57d4c', '#6e4322'], 14, { power: 190 })
    if (s.prize) {
      left--
      gain(c, 10)
      sound.coin()
      A.say('はっけん！', px, py - 30, 30, '#ffe14d', '#8a4a1e')
      A.burst(px, py, '#ffe14d', 9, { token: '⭐', size: 18 })
      A.ring(px, py, '#ffe14d', 70)
    }
    count()
    if (!s.prize)
      note([0, 760, 620, 500, 400, 320, 260, 220, 200, 180][s.near] || 180, 0.12, 'triangle', 0.13)
    if (!left) {
      lock = true
      A.party()
      jingle()
      A.say('ぜんぶ みつけた！', 180, 260, 36, '#ffe14d', '#8a4a1e', 1.3)
      done(true, 10 + use)
    } else if (!use) {
      lock = true
      soil.forEach((q) => {
        if (q.prize && !q.open) q.ghost = true
      })
      A.say('スコップが なくなった', 180, 260, 28, '#fff', '#5b6785', 1.2)
      done(false)
    }
  })
  c.peek = () => ({ soil, spot, n, at: A })
  c.update = (real) => {
    const dt = A.tick(real),
      h = 332 / n
    A.begin()
    soil.forEach((s, i) => {
      const [x, y] = spot(i)
      s.t = Math.max(0, s.t - dt * 4)
      if (!s.open) {
        A.box(
          x - Q / 2 + 2,
          y - h / 2 + 2,
          Q - 4,
          h - 4,
          (i + Math.floor(i / n)) % 2 ? '#c48a55' : '#b97f4b',
          9,
        )
        A.box(x - Q / 2 + 2, y - h / 2 + 2, Q - 4, 9, '#dca873', 5)
        A.pic('🌱', x, y + 1, Q * 0.42, Math.sin(c.elapsed / 600 + i) * 0.1)
        if (s.ghost) A.pic(s.prize, x, y, Q * 0.6)
        return
      }
      const warm = s.prize
        ? '#ffe9a0'
        : s.near === 1
          ? '#ff8a70'
          : s.near === 2
            ? '#ffb45c'
            : s.near === 3
              ? '#ffe07a'
              : s.near < 6
                ? '#bfe3a8'
                : '#a9d3f2'
      A.box(x - Q / 2 + 3, y - h / 2 + 3, Q - 6, h - 6, '#4f2f16', 9)
      A.box(x - Q / 2 + 5, y - h / 2 + 6, Q - 10, h - 11, warm, 8)
      if (s.prize)
        A.pic(s.prize, x, y - Math.abs(Math.sin(c.elapsed / 300 + i)) * 3, Q * 0.74 * (1 + s.t * 0.5))
      else if (s.near < 99) A.text(s.near, x, y + 1, Q * 0.46 * (1 + s.t * 0.4), '#5a3a1e', '#ffffffa0')
    })
    if (pickAt && (pickAt.t += real * 5) < 1)
      A.pic('⛏️', pickAt.x + 22, pickAt.y - 24, 62, mid(-0.9, 0.5, ease.out(pickAt.t)))
    A.box(12, 20, 160, 46, '#fff', 22, '#c99a6a', 3)
    A.pic('💎', 40, 43, 32)
    A.text('あと ' + left + 'こ', 108, 44, 20, '#6b4a2b', null)
    A.box(188, 20, 160, 46, use < 3 ? '#ffe0d6' : '#fff', 22, '#c99a6a', 3)
    A.pic('⛏️', 216, 43, 32)
    A.text('あと ' + use + 'かい', 290, 44, 19, use < 3 ? '#d2482c' : '#6b4a2b', null)
    A.text('すうじは いちばん ちかい たからまでの ほすう', 180, 488, 15, '#fff', '#6e4322')
    A.text('あかいほど ちかいよ！', 180, 514, 17, '#ffe14d', '#6e4322')
    A.end()
  }
}
