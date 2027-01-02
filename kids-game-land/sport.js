// Sports with real swings, throws and steering. The registry lives in plus.js.
const faces = ['🐻', '🐰', '🐱', '🐶', '🐼', '🦊', '🐷', '🐸', '🐵', '🐯', '🦁', '🐨']
// A small standing friend: x, y is the spot between the feet.
function buddy(A, x, y, h, face, shirt, o = {}) {
  const g = A.g,
    k = h / 100
  g.save()
  g.translate(x, y)
  g.rotate(o.lean || 0)
  g.scale(k, k)
  const skin = '#f7cfa4',
    swing = o.step ? Math.sin(o.step) * 12 : 0
  A.line(
    [
      [-9, -24],
      [-11 - swing, -3],
    ],
    o.pants || '#3d4f86',
    12,
  )
  A.line(
    [
      [9, -24],
      [11 + swing, -3],
    ],
    o.pants || '#3d4f86',
    12,
  )
  A.dot(-13 - swing, -2, 9, '#fff', 5)
  A.dot(13 + swing, -2, 9, '#fff', 5)
  for (const [side, a] of [
    [-1, o.left ?? 0.7],
    [1, o.right ?? 0.7],
  ]) {
    const hand = [side * (16 + Math.sin(a) * 27), -47 + Math.cos(a) * 27]
    A.line([[side * 14, -47], hand], shirt, 10)
    A.dot(...hand, o.glove ? 11 : 6, o.glove || skin)
  }
  A.box(-18, -58, 36, 38, shirt, 13)
  A.dot(-7, -50, 5, '#ffffff55', 3)
  A.pic(face, 0, -77, 52)
  g.restore()
}
// A number of turns; each one ends with done(ok, points, message).
function turns(c, n, init, wait = 950) {
  let step = 0,
    busy = false
  c.goal = n * 10
  function next() {
    busy = false
    c.progress(c.endless ? step + 1 + ' かいめ' : step + 1 + ' / ' + n)
    init(step)
  }
  next()
  return (ok, points = 10, msg = '') => {
    if (busy) return
    busy = true
    if (ok) well(c, points)
    else oops(c, msg)
    step++
    c.later(wait, () => c.over || (step === n && !c.endless ? c.end() : next()))
  }
}
function pitch(A, horizon) {
  A.shade('#7fd2ff', '#e6f9ff', A.y0, horizon)
  A.cloud(70, horizon - 74, 0.8)
  A.cloud(300, horizon - 92, 0.62)
  for (let x = A.x0 - 10; x < A.x1 + 20; x += 15)
    A.dot(x, horizon - 9, 9, festive[Math.abs(Math.round(x / 15) * 7) % 6] + 'bb')
  A.box(A.x0 - 12, horizon - 6, A.x1 - A.x0 + 24, 8, '#fff', 0)
  let y = horizon
  for (let i = 0; y < A.y1; i++) {
    const h = 9 + i * 6.5
    A.box(A.x0 - 12, y, A.x1 - A.x0 + 24, h + 1, i % 2 ? '#6ccb6b' : '#7dd879', 0)
    y += h
  }
}

// 1. Shoot by drawing the way of the ball
function kickGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    home = [180, 468],
    post = [52, 308, 96, 206]
  A.scene(() => {
    pitch(A, 176)
    A.line(
      [
        [16, 560],
        [60, 206],
        [300, 206],
        [344, 560],
      ],
      '#ffffffb0',
      4,
    )
    const [l, r, t, b] = post
    A.shape(
      [
        [l, t],
        [r, t],
        [r - 12, t - 12],
        [l + 12, t - 12],
      ],
      '#ffffff66',
    )
    A.box(l, t, r - l, b - t, '#1f5b3a44', 0)
    for (let x = l + 12; x < r; x += 13)
      A.line(
        [
          [x, t],
          [x, b],
        ],
        '#ffffff70',
        1.3,
      )
    for (let y = t + 11; y < b; y += 12)
      A.line(
        [
          [l, y],
          [r, y],
        ],
        '#ffffff70',
        1.3,
      )
    A.line(
      [
        [l, b],
        [l, t],
        [r, t],
        [r, b],
      ],
      '#fff',
      9,
    )
    A.line(
      [
        [l + 2, b],
        [l + 2, t + 3],
      ],
      '#c8d6e6',
      2,
    )
  })
  let gk, ball, wall, prize, trail, hint, face, shirt, style
  const reach = [24, 27, 30][d]
  const done = turns(c, [7, 8, 10][d], (i) => {
    face = varied('gk', faces)
    shirt = pick(['#ff7d4d', '#8a63e8', '#f2b41f', '#2f9be8'])
    style = i % 3
    gk = { x: 180, lean: 0, wait: 0, goal: null }
    ball = { at: home, size: 46, spin: 0, t: -1 }
    trail = []
    hint = c.elapsed
    // A wall of friends to bend the ball around.
    wall = d && i % 3 === 2 ? { x: pick([118, 180, 242]), n: d + 1, faces: mix(faces).slice(0, d + 1) } : null
    prize = i % 2 || !d ? { x: pick([78, 282]), y: pick([124, 172]), gone: false } : null
  })
  function shoot(path) {
    const p0 = path[0],
      p1 = path.at(-1),
      dx = p1[0] - p0[0],
      dy = p1[1] - p0[1]
    if (dy > -36) return
    let bend = 0
    const len = Math.hypot(dx, dy)
    for (const p of path) {
      const q = ((p[0] - p0[0]) * -dy + (p[1] - p0[1]) * dx) / len
      if (Math.abs(q) > Math.abs(bend)) bend = q
    }
    // Ending on the goal aims exactly there; a short swipe is carried on in its direction.
    let to = p1[1] < 232 ? [p1[0], Math.max(106, Math.min(198, p1[1]))] : null
    if (!to) {
      const y = 166
      to = [home[0] + (dx / dy) * (y - home[1]), y]
    }
    to[0] = between(to[0], 4, 356)
    if (Math.abs(bend) < 9) bend = 0
    const nx = -(to[1] - home[1]),
      ny = to[0] - home[0],
      q = Math.hypot(nx, ny),
      curve = between(bend * 2.4, -190, 190)
    ball.t = 0
    ball.to = to
    ball.via = [(home[0] + to[0]) / 2 + (nx / q) * curve, (home[1] + to[1]) / 2 + (ny / q) * curve]
    ball.bend = bend
    gk.wait = [0.38, 0.3, 0.24][d]
    gk.goal = to
    c.moves++
    sound.kick()
    A.burst(home[0], home[1] + 16, ['#7fdd78', '#58b457'], 10, { power: 130, angle: -1.57, spread: 2 })
  }
  const way = (t) => {
    const u = 1 - t
    return [0, 1].map((i) => u * u * home[i] + 2 * u * t * ball.via[i] + t * t * ball.to[i])
  }
  let path = null
  A.touch(
    (x, y) => {
      if (ball.t < 0 && !c.over) path = [[x, y]]
    },
    (x, y) => path?.push([x, y]),
    () => {
      if (path && path.length > 1 && ball.t < 0) shoot(path)
      path = null
    },
  )
  function land() {
    const [x, y] = ball.to,
      [l, r, t] = post,
      far = Math.abs(gk.x - x),
      high = y < 132 ? 0.72 : 1
    ball.end = 0
    if (x < l + 7 || x > r - 7 || y < t + 6) {
      const near = Math.min(Math.abs(x - l), Math.abs(x - r)) < 12
      ball.state = near ? 'post' : 'wide'
      near ? sound.knock() : sound.swish()
      A.say(near ? 'ポスト！' : 'はずれ！', 180, 250, 30, '#fff', '#5b6785')
      return done(false, 0, 'はずれ！')
    }
    if (far < reach * high + 9) {
      ball.state = 'saved'
      sound.thud()
      A.shake(6)
      A.burst(x, y, ['#fff', '#ffe27a'], 10)
      A.say('とめられた！', 180, 250, 30, '#fff', '#5b6785')
      return done(false, 0, 'セーブ！')
    }
    ball.state = 'in'
    let points = 10,
      word = 'ゴール！'
    if (prize && Math.hypot(prize.x - x, prize.y - y) < 32) {
      prize.gone = true
      points += 10
      word = 'ねらいどおり！ +20'
      A.burst(prize.x, prize.y, '#ffd23c', 14, { token: '⭐', size: 16 })
    } else if (Math.abs(ball.bend) > 20) {
      points += 5
      word = 'カーブシュート！ +15'
    }
    A.say(word, 180, 250, 32, '#ffe14d', '#b3541e', 1.1)
    A.party()
    A.shake(7)
    jingle()
    noise(1400, 0.9, 0.06, 'bandpass', 2400)
    done(true, points)
  }
  c.peek = () => ({ gk, ball, wall, prize, at: A, post })
  c.update = (real) => {
    const dt = A.tick(real)
    if (ball.t < 0) {
      const u = c.elapsed * [0.0011, 0.0017, 0.0024][d] * c.pace
      gk.x =
        180 +
        [72, 84, 94][d] *
          (style === 0
            ? Math.sin(u)
            : style === 1
              ? Math.sin(u) * Math.cos(u * 0.6)
              : Math.sin(u + Math.sin(u * 1.7) * 0.5))
      gk.lean = 0
    } else if (ball.t < 1) {
      ball.t = Math.min(1, ball.t + dt / [0.86, 0.78, 0.7][d])
      ball.at = way(ball.t)
      ball.spin += dt * (12 + ball.bend * 0.3)
      trail.push([...ball.at, ball.size])
      if (trail.length > 9) trail.shift()
      if ((gk.wait -= dt) < 0) {
        const v = gk.goal[0] - gk.x,
          s = [100, 135, 168][d] * (1 + (c.pace - 1) * 0.5) * dt
        gk.x += between(v, -s, s)
        gk.lean += (between(v / 60, -1, 1) * 1.15 - gk.lean) * Math.min(1, dt * 9)
      }
      // The wall stands a little way in front of the ball.
      if (
        wall &&
        !wall.hit &&
        ball.at[1] < 318 &&
        ball.at[1] > 292 &&
        Math.abs(ball.at[0] - wall.x) < wall.n * 15 + 12
      ) {
        wall.hit = true
        ball.state = 'wall'
        ball.end = 0
        ball.t = 1
        sound.thud()
        A.shake(5)
        A.say('かべに あたった！', 180, 250, 28, '#fff', '#5b6785')
        done(false, 0, 'おしい！')
      } else if (ball.t === 1) land()
    } else {
      ball.end += dt
      const e = Math.min(1, ball.end * 2)
      if (ball.state === 'in') ball.at = [ball.to[0], mid(ball.to[1], 200, e * e)]
      else if (ball.state === 'saved' || ball.state === 'wall')
        ball.at = [ball.at[0] + (ball.at[0] < 180 ? -90 : 90) * dt, ball.at[1] + 150 * dt]
      else ball.at = [ball.at[0] + (ball.to[0] - 180) * dt * 1.4, ball.at[1] - 60 * dt]
    }
    A.begin()
    if (prize && !prize.gone) {
      const q = 1 + Math.sin(c.elapsed / 180) * 0.08
      A.hoop(prize.x, prize.y, 21 * q, '#ffd63d', 4)
      A.pic('⭐', prize.x, prize.y, 30 * q)
    }
    const behind = ball.state === 'in'
    const drawBall = () => {
      const [x, y] = ball.at,
        p = between((home[1] - y) / 290, 0, 1)
      ball.size = mid(46, 21, ball.t < 0 ? 0 : p)
      if (ball.t < 1) {
        trail.forEach((q, i) => {
          A.g.globalAlpha = (i / trail.length) * 0.35
          A.dot(q[0], q[1], (q[2] / 2) * (i / trail.length), Math.abs(ball.bend) > 20 ? '#ffd84a' : '#fff')
        })
        A.g.globalAlpha = 1
      }
      const lift = ball.t > 0 && ball.t < 1 ? Math.sin(ball.t * 3.14) * 26 : 0
      A.dot(
        x,
        Math.max(y + ball.size * 0.46, ball.t >= 0 ? mid(y + 20, 208, p) : 0),
        ball.size * 0.4,
        '#00000030',
        ball.size * 0.13,
      )
      A.pic('⚽', x, y - lift, ball.size, ball.spin)
    }
    if (behind) drawBall()
    A.dot(gk.x, 208, 24, '#0000002b', 6)
    const up = Math.abs(gk.lean)
    buddy(A, gk.x - Math.sin(gk.lean) * 14, 208 - up * 12, 82, face, shirt, {
      lean: gk.lean,
      glove: '#ffe14d',
      left: mid(1.1 + Math.sin(c.elapsed / 160) * 0.2, 2.7, Math.min(1, up)),
      right: mid(1.1 - Math.sin(c.elapsed / 160) * 0.2, 2.7, Math.min(1, up)),
      step: ball.t < 0 ? c.elapsed / 90 : 0,
    })
    if (wall)
      wall.faces.forEach((f, i) => {
        const x = wall.x + (i - (wall.n - 1) / 2) * 31
        A.dot(x, 322, 17, '#0000002b', 5)
        buddy(A, x, 322, 78, f, '#4d7fe0', { left: 0.1, right: 0.1 })
      })
    if (!behind) drawBall()
    if (path && path.length > 1) A.line(path, '#ffffffc0', 7)
    else if (ball.t < 0 && c.elapsed - hint > 900 && c.moves < 3) {
      // A finger shows the first shots.
      const t = ((c.elapsed - hint) / 1300) % 1,
        x = mid(180, gk.x > 180 ? 100 : 260, t)
      A.line([home, [x, mid(440, 150, t)]], '#ffffff90', 6)
      A.pic('👆', x + 8, mid(440, 150, t) + 20, 40)
    }
    A.end()
  }
}

// 2. Gloves against balls that come closer
function saveGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    glove = { x: 180, y: 360, hit: 0 },
    total = [10, 14, 18][d],
    size = [50, 43, 37][d]
  A.scene(() => {
    pitch(A, 150)
    A.line(
      [
        [60, 560],
        [128, 190],
        [232, 190],
        [300, 560],
      ],
      '#ffffff99',
      4,
    )
    A.box(A.x0 - 12, 196, A.x1 - A.x0 + 24, 13, '#fff', 0, '#c9d5e3', 2)
    for (const x of [A.x0 + 2, A.x1 - 16]) A.box(x, 196, 14, 400, '#fff', 4, '#c9d5e3', 2)
  })
  let balls = [],
    step = 0,
    kicker = { face: pick(faces), run: 0 },
    wait = 0.5,
    settled = 0
  c.goal = total * 10
  A.drag(glove, [30, 232, 330, 520], 1.5)
  const count = () => c.progress(c.endless ? step + 1 + ' かいめ' : Math.min(step + 1, total) + ' / ' + total)
  count()
  function launch(late = 0) {
    const fire = step > 2 && rand(d ? 4 : 6) === 0,
      from = [180 + (kicker.x0 || 0), 186]
    balls.push({
      from,
      to: [50 + rand(261), 262 + rand(230)],
      bend: d ? (Math.random() - 0.5) * [0, 150, 260][d] : 0,
      t: -late,
      fire,
      T: ([1.55, 1.18, 0.9][d] * (fire ? 0.72 : 1)) / (1 + (c.pace - 1) * 0.6),
      a: 0,
    })
  }
  c.peek = () => ({ balls, glove, at: A })
  c.update = (real) => {
    const dt = A.tick(real)
    glove.hit = Math.max(0, glove.hit - real * 4)
    if (!balls.length && !c.over && (step < total || c.endless)) {
      wait -= dt
      kicker.run = Math.max(0, 1 - wait / 0.5)
      if (wait <= 0) {
        sound.kick()
        launch()
        if (d && step > 3 && rand(d === 2 ? 3 : 5) === 0 && (c.endless || step < total - 1)) launch(0.5)
      }
    }
    for (const b of balls) {
      b.t += dt / b.T
      b.a += dt * 9
      if (b.t < 1 || b.done) continue
      b.done = true
      step++
      const far = Math.hypot(glove.x - b.to[0], glove.y - b.to[1])
      if (far < size + 10) {
        const neat = far < size * 0.45,
          points = (neat ? 15 : 10) + (b.fire ? 5 : 0)
        b.state = 'saved'
        b.u = (b.to[0] - glove.x) * 7 + (rand(2) ? 90 : -90)
        b.v = -330
        glove.hit = 1
        well(c, points)
        sound.thud()
        A.freeze = 0.05
        A.shake(b.fire ? 12 : 6)
        A.ring(b.to[0], b.to[1], neat ? '#ffe14d' : '#fff', 74)
        A.burst(b.to[0], b.to[1], b.fire ? ['#ff7a2e', '#ffd23c'] : ['#fff', '#ffe27a'], 14, { power: 240 })
        A.say(
          neat ? 'ナイスキャッチ！' : c.streak > 2 ? c.streak + ' れんぞく！' : 'とめた！',
          180,
          240,
          30,
          neat ? '#ffe14d' : '#fff',
        )
      } else {
        b.state = 'in'
        A.say('いれられた…', 180, 240, 28, '#fff', '#5b6785')
        oops(c, 'ゴールされた！')
      }
      count()
    }
    balls = balls.filter((b) => {
      if (!b.done) return true
      b.end = (b.end || 0) + dt
      if (b.state === 'saved') {
        b.v += 900 * dt
        b.to[0] += b.u * dt
        b.to[1] += b.v * dt
      }
      return b.end < 0.55
    })
    if (!balls.length && wait <= 0) {
      wait = 0.5
      kicker.face = pick(faces)
      kicker.x0 = (Math.random() - 0.5) * 120
    }
    if (!c.endless && step >= total && !balls.length && !settled) {
      settled = 1
      c.later(500, c.end)
    }
    A.begin()
    const kx = 180 + (kicker.x0 || 0)
    A.dot(kx - 22 + 16 * kicker.run, 192, 14, '#0000002b', 4)
    buddy(A, kx - 22 + 16 * kicker.run, 192, 56, kicker.face, '#ff6b5e', {
      step: c.elapsed / 70,
      left: 1,
      right: 1,
    })
    if (!balls.length) A.pic('⚽', kx, 186, 11)
    // Where the ball is going
    for (const b of balls) {
      if (b.done || b.t < [0, 0.12, 0.3][d]) continue
      const t = between(b.t, 0, 1)
      A.g.globalAlpha = 0.35 + t * 0.5
      A.hoop(...b.to, mid(70, 27, t), b.fire ? '#ff5a36' : '#fff', 4)
      A.dot(...b.to, 7, b.fire ? '#ff5a36' : '#fff')
      A.g.globalAlpha = 1
    }
    for (const b of [...balls].sort((a, z) => a.t - z.t)) {
      if (b.t < 0) continue
      const t = Math.min(1, b.t),
        p = t * t * 0.62 + t * 0.38,
        x = mid(b.from[0], b.to[0], p) + Math.sin(p * 3.14) * b.bend,
        y = mid(b.from[1], b.to[1], p) - Math.sin(p * 3.14) * 46,
        q = mid(11, 62, t * t) * (b.state === 'in' ? 1 + (b.end || 0) * 2.6 : 1)
      if (b.state === 'in') A.g.globalAlpha = Math.max(0, 1 - b.end * 2)
      if (b.fire && !b.done) A.pic('🔥', x, y - q * 0.5, q * 1.5)
      A.pic('⚽', b.done ? b.to[0] : x, b.done ? b.to[1] : y, q, b.a)
      A.g.globalAlpha = 1
    }
    const q = size * (1 + glove.hit * 0.22)
    A.dot(glove.x, glove.y + q * 0.9, q * 0.8, '#00000022', 7)
    A.pic('🧤', glove.x, glove.y, q * 2.1, (glove.x - 180) / 900)
    A.end()
    if (c.elapsed < 5000 && !c.moves)
      A.text('← ゆびで てぶくろを うごかそう →', 180, 540, 16, '#fff', '#3a6c3f')
  }
}

// 3. Table tennis against a friend
function pongGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    need = [3, 4, 5][d],
    half = [0.36, 0.29, 0.23][d],
    rival = { x: 0, face: pick(faces), swing: 0, sad: 0 },
    bat = { x: 180, y: 0, swing: 0 },
    tally = [0, 0]
  // Table units: u across from -1 to 1, v from the far edge 0 to the near edge 1, z above it.
  const spot = (u, v, z = 0) => {
    const q = v * v * 0.35 + v * 0.65,
      w = mid(84, 158, q)
    return [180 + u * w, mid(168, 448, q) - z * mid(0.62, 1, q)]
  }
  A.scene(() => {
    A.shade('#5d7fd6', '#9fc3ff', A.y0, 150)
    for (let x = A.x0 - 8; x < A.x1 + 20; x += 21)
      A.pic(faces[Math.abs(Math.round(x / 21) * 5) % 12], x, 110 + (Math.round(x / 21) % 2) * 8, 28)
    A.box(A.x0 - 12, 131, A.x1 - A.x0 + 24, 26, '#31539f', 0)
    A.shade('#d98c56', '#b96b3c', 156, A.y1)
    A.shape(
      [spot(-1, 0), spot(1, 0), spot(1, 1), spot(-1, 1)].map(([x, y]) => [x, y + 16]),
      '#00000030',
    )
    A.shape(
      [
        [338, 448],
        [22, 448],
        [22, 462],
        [338, 462],
      ],
      '#155c77',
    )
    A.shape([spot(-1, 0), spot(1, 0), spot(1, 1), spot(-1, 1)], '#1f86a8')
    A.line([spot(-1, 0), spot(1, 0), spot(1, 1), spot(-1, 1)], '#fff', 4, true)
    A.line([spot(0, 0), spot(0, 1)], '#ffffffa0', 2)
  })
  let ball,
    rally = 0,
    power = 0,
    pause = 1.5
  c.goal = [80, 150, 240][d]
  const show = () =>
    c.progress(c.endless ? 'ラリー ' + rally : 'きみ ' + tally[0] + ' ー ' + tally[1] + ' ' + rival.face)
  show()
  A.drag(bat, [14, -900, 346, 900], 1.45)
  const at = () => (bat.x - 180) / 158
  function serve() {
    rally = 0
    hitTo(-1, pick([-0.5, 0, 0.5]) * [0.7, 1, 1.2][d], 0)
  }
  // dir -1: towards the player. dir 1: towards the rival.
  function hitTo(dir, to, from) {
    const fast = Math.max(0.62, 0.975 ** rally)
    ball = {
      dir,
      from,
      to,
      t: 0,
      T: ([1.3, 1.06, 0.88][d] * fast) / (1 + (c.pace - 1) * 0.5),
      fire: false,
      bounced: false,
      trail: [],
    }
  }
  function point(mine) {
    tally[mine ? 0 : 1]++
    pause = 1.1
    if (mine) {
      well(c, 20)
      rival.sad = 1
      A.say('ポイント！', 180, 260, 36, '#ffe14d', '#b3541e', 1)
      A.party()
      jingle()
    } else {
      A.say('とられた！', 180, 260, 30, '#fff', '#5b6785')
      oops(c, 'おしい！')
      power = 0
    }
    ball.out = 0
    show()
    if (!c.endless && Math.max(...tally) >= need) {
      const gap = tally[0] - tally[1]
      c.rating = gap > 0 ? 3 : gap >= -2 ? 2 : 1
      c.manualEnd = true
      c.later(1300, c.end)
    }
  }
  c.peek = () => ({ ball, bat, at: A, tally, half })
  c.update = (real) => {
    const dt = A.tick(real)
    bat.swing = Math.max(0, bat.swing - real * 5)
    rival.swing = Math.max(0, rival.swing - real * 5)
    rival.sad = Math.max(0, rival.sad - real)
    if (!ball || ball.out !== undefined) {
      if (ball) ball.out += dt
      if (!c.manualEnd && !c.over && (pause -= dt) <= 0) serve()
    } else {
      ball.t += dt / ball.T
      if (!ball.bounced && ball.t > 0.6) {
        ball.bounced = true
        sound.knock()
      }
      if (ball.dir === 1) {
        const v = ball.to + (ball.slip || 0) - rival.x,
          s = [0.5, 0.72, 0.98][d] * (ball.fire ? 0.5 : 1) * dt
        rival.x += between(v, -s, s)
        if (ball.t >= 1) {
          if (!ball.slip && Math.abs(rival.x - ball.to) < 0.25) {
            rival.swing = 1
            sound.knock()
            const wide = [0.5, 0.78, 0.95][d]
            hitTo(-1, between((Math.random() * 2 - 1) * wide, -wide, wide), ball.to)
          } else point(true)
        }
      } else {
        rival.x += between(-rival.x, -0.4 * dt, 0.4 * dt)
        if (ball.t >= 1) {
          const off = (ball.to - at()) / half
          if (Math.abs(off) <= 1.12) {
            bat.swing = 1
            rally++
            power++
            well(c, 5)
            show()
            const smash = power >= 5
            hitTo(1, between(off * 0.95, -0.95, 0.95), ball.to)
            const [x, y] = spot(ball.from, 1.03, 20)
            A.ring(x, y, smash ? '#ff7a2e' : '#fff', smash ? 70 : 40)
            // the rival gets tired in a long rally
            if (Math.random() < [0.14, 0.08, 0.05][d] + rally * 0.016) ball.slip = pick([-0.45, 0.45])
            if (smash) {
              power = 0
              ball.fire = true
              ball.T *= 0.62
              sound.crash()
              A.shake(10)
              A.freeze = 0.06
              A.say('スマッシュ！', 180, 330, 36, '#ffe14d', '#d23c1e')
              A.burst(x, y, ['#ff7a2e', '#ffd23c'], 16, { power: 260 })
            } else sound.kick()
          } else {
            A.burst(...spot(ball.to, 1.1, 0), '#fff', 6)
            point(false)
          }
        }
      }
    }
    A.begin()
    A.dot(180 + rival.x * 84, 168, 20, '#00000022', 5)
    buddy(A, 180 + rival.x * 84, 176, 92, rival.face, '#ff9a3d', {
      left: 0.5,
      right: 1.5 + rival.swing * 1.2,
      step: c.elapsed / 120,
      lean: rival.sad * Math.sin(c.elapsed / 60) * 0.12,
    })
    A.pic('🏓', 180 + rival.x * 84 + 27, 124 - rival.swing * 9, 30, -0.3 - rival.swing, true)
    // the near half of the table hides the rival's feet
    A.shape([spot(-1, 0), spot(1, 0), spot(1, 0.12), spot(-1, 0.12)], '#1f86a8')
    A.line([spot(-1, 0.12), spot(-1, 0), spot(1, 0), spot(1, 0.12)], '#fff', 4)
    const net = () => {
      const [l, y] = spot(-1.05, 0.5),
        [r] = spot(1.05, 0.5)
      A.box(l, y - 27, r - l, 27, '#ffffff4d', 0)
      A.box(l, y - 30, r - l, 5, '#fff', 2)
      for (let x = l + 8; x < r; x += 9)
        A.line(
          [
            [x, y - 26],
            [x, y],
          ],
          '#ffffff80',
          1,
        )
    }
    const drawBall = () => {
      if (!ball) return
      const t = ball.t + (ball.out || 0) * 0.9,
        v = ball.dir === -1 ? mid(0.02, 1.03, t) : mid(1.03, 0.02, t),
        u = mid(ball.from, ball.to, t),
        z =
          t < 0.6
            ? mid(24, 0, t / 0.6) + Math.sin((t / 0.6) * 3.14) * 26
            : Math.sin(((t - 0.6) / 0.62) * 3.14) * 34,
        [x, y] = spot(u, v, Math.max(0, z)),
        [sx, sy] = spot(u, v),
        q = mid(6, 11, between(v, 0, 1.2))
      ball.trail.push([x, y, q])
      if (ball.trail.length > 8) ball.trail.shift()
      if (v < 1.02 && v > 0) A.dot(sx, sy, q, '#00000038', q * 0.4)
      ball.trail.forEach((p, i) => {
        A.g.globalAlpha = (i / 8) * (ball.fire ? 0.8 : 0.3)
        A.dot(p[0], p[1], p[2] * (i / 8) * (ball.fire ? 1.7 : 1), ball.fire ? '#ff8a2e' : '#fff')
      })
      A.g.globalAlpha = 1
      A.dot(x, y, q, ball.fire ? '#ffe14d' : '#fff')
      A.dot(x - q * 0.25, y - q * 0.3, q * 0.4, '#ffffffcc')
      return v
    }
    const far = ball && (ball.dir === -1 ? ball.t < 0.5 : ball.t > 0.5)
    if (far) (drawBall(), net())
    else (net(), drawBall())
    const q = half * 158,
      by = 462 - bat.swing * 20
    A.dot(bat.x, 486, q * 0.9, '#00000030', 8)
    A.g.save()
    A.g.translate(bat.x, by)
    A.g.rotate((bat.x - 180) / 700 - bat.swing * 0.25)
    A.box(-7, 20, 14, 40, '#c98a4e', 6)
    A.dot(0, 0, q + 3, '#b02a2f', 31)
    A.dot(0, -2, q, power >= 4 ? '#ff8a2e' : '#f0484d', 28)
    A.dot(-q * 0.35, -11, q * 0.3, '#ffffff45', 7)
    A.g.restore()
    // five returns fill the smash gauge
    for (let i = 0; i < 5; i++) A.box(112 + i * 28, 528, 24, 9, i < power ? '#ffb02e' : '#ffffff66', 4)
    A.text(
      power >= 4 ? 'つぎは スマッシュ！' : 'スマッシュまで あと ' + (5 - power),
      180,
      512,
      15,
      '#fff',
      '#7a4326',
    )
    A.end()
  }
}

// 4. Bowling with pins that knock each other over
const racks = [
  ['ピラミッド', [0, 0], [-1, 1], [1, 1], [-2, 2], [0, 2], [2, 2], [-3, 3], [-1, 3], [1, 3], [3, 3]],
  ['ブイのじ', [0, 0], [-1, 1], [1, 1], [-2, 2], [2, 2], [-3, 3], [3, 3]],
  ['よこいちれつ', [-3, 1], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 1]],
  ['ふたつの やま', [-2, 0], [-3, 1], [-1, 1], [2, 0], [1, 1], [3, 1]],
  ['ダイヤ', [0, 0], [-1, 1], [1, 1], [-2, 2], [0, 2], [2, 2], [-1, 3], [1, 3], [0, 4]],
  ['ななめ', [-3, 0], [-2, 1], [-1, 2], [0, 3], [1, 2], [2, 1], [3, 0]],
]
function bowlGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    L = 64,
    R = 296,
    start = [180, 470],
    total = [5, 6, 8][d]
  A.scene(() => {
    A.shade('#4b3f8f', '#7b62bb')
    A.box(L - 26, A.y0 - 9, 26, 620, '#34405f', 0)
    A.box(R, A.y0 - 9, 26, 620, '#34405f', 0)
    for (let i = 0; i < 12; i++)
      A.box(L + ((R - L) / 12) * i, A.y0 - 9, (R - L) / 12 + 0.5, 620, i % 2 ? '#f6cf92' : '#fbdba7', 0)
    if (!d) for (const x of [L - 9, R - 3]) A.box(x, 60, 12, 440, '#ff7d9c', 6, '#fff', 2)
    A.line(
      [
        [L, 412],
        [R, 412],
      ],
      '#c4603a',
      3,
    )
    for (let i = -2; i <= 2; i++)
      A.shape(
        [
          [180 + i * 36, 300 + Math.abs(i) * 12],
          [172 + i * 36, 318 + Math.abs(i) * 12],
          [188 + i * 36, 318 + Math.abs(i) * 12],
        ],
        '#d98a4f',
      )
    A.box(L - 26, A.y0 - 12, R - L + 52, 56 - A.y0, '#2b2353', 0)
    A.text('ころころボウリング', 180, 22, 20, '#ffe14d', '#6b2fb0')
  })
  let pins = [],
    ball,
    frame = -1,
    throws = 0,
    settle = 0,
    down = 0,
    sweep = 0,
    sum = 0,
    full = 0,
    name = ''
  c.goal = total * 10
  function rack() {
    frame++
    throws = 0
    const r = frame === 0 || frame === total - 1 ? racks[0] : varied('rack', racks.slice(d ? 0 : 0))
    name = r[0]
    pins = r
      .slice(1)
      .map(([a, b]) => ({ x: 180 + a * 29, y: 186 - b * 27, u: 0, v: 0, up: true, a: 0, s: 0, h: -30 }))
    full += pins.length
    c.progress(frame + 1 + ' / ' + total + '　' + name)
    fresh()
  }
  function fresh() {
    ball = { x: start[0], y: start[1], u: 0, v: 0, a: 0, spin: 0, state: 'hold', r: 23 }
    settle = 0
  }
  rack()
  let path = []
  A.touch(
    (x, y) => {
      path = ball.state === 'hold' ? [[x, y, c.elapsed]] : []
    },
    (x, y) => {
      if (!path.length || ball.state !== 'hold') return
      const [px] = path.at(-1)
      path.push([x, y, c.elapsed])
      // Slide sideways to choose the place, then flick up.
      if (y > path[0][1] - 18) ball.x = between(ball.x + (x - px), L + 22, R - 22)
    },
    (x, y) => {
      if (path.length < 2 || ball.state !== 'hold') return (path = [])
      const recent = path.slice(-9),
        [x0, y0] = recent[0],
        dx = x - x0,
        dy = y - y0
      if (path[0][1] - y < 34) return (path = [])
      const way = dy < -4 ? dx / -dy : (x - path[0][0]) / (path[0][1] - y)
      // A bent finger path makes the ball curve.
      const m = path[Math.floor(path.length / 2)],
        bend = m[0] - (path[0][0] + x) / 2
      roll(between(way, -0.55, 0.55), between(-bend * 7, -190, 190))
      path = []
    },
  )
  function roll(way, spin = 0) {
    if (ball.state !== 'hold' || c.over) return
    ball.state = 'roll'
    ball.v = -560
    ball.u = way * 560
    ball.spin = spin
    c.moves++
    down = pins.filter((p) => !p.up).length
    noise(260, 1.1, 0.16, 'lowpass', 170)
  }
  c.on(document, 'keydown', (e) => e.code === 'Space' && roll(0))
  function clash(a, b, ma, mb, bounce) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      far = Math.hypot(dx, dy) || 1,
      nx = dx / far,
      ny = dy / far,
      q = (a.u - b.u) * nx + (a.v - b.v) * ny
    if (q <= 0) return 0
    const j = ((1 + bounce) * q) / (1 / ma + 1 / mb)
    a.u -= (j / ma) * nx
    a.v -= (j / ma) * ny
    b.u += (j / mb) * nx
    b.v += (j / mb) * ny
    return q
  }
  function fall(p, speed) {
    if (!p.up || speed < 40) return
    p.up = false
    p.s = (Math.random() * 6 + 5) * (p.u < 0 ? -1 : 1)
    sound.knock()
    A.burst(p.x, p.y - 12, ['#fff', '#ffe27a'], 4, { power: 120 })
  }
  function result() {
    const now = pins.filter((p) => !p.up).length,
      got = now - down,
      all = now === pins.length
    throws++
    gain(c, got)
    if (all) {
      const strike = throws === 1
      gain(c, strike ? 10 : 5)
      A.say(strike ? 'ストライク！！' : 'スペア！', 180, 280, strike ? 42 : 36, '#ffe14d', '#c2339a', 1.3)
      A.party()
      A.shake(strike ? 14 : 8)
      jingle()
    } else A.say(got ? got + 'ほん たおれた！' : 'あれれ？', 180, 290, 30)
    const last = all || throws === 2
    sum += got
    c.later(last ? 1250 : 850, () => {
      if (!last) {
        pins = pins.filter((p) => p.up)
        A.say('もう １きゅう！', 180, 320, 26)
        return fresh()
      }
      if (frame + 1 === total) {
        const q = sum / full
        c.rating = q > 0.8 ? 3 : q > 0.55 ? 2 : 1
        return c.end()
      }
      sweep = 1
      rack()
    })
  }
  c.peek = () => ({ pins, ball, at: A, roll })
  c.update = (real) => {
    const dt = A.tick(real),
      n = 5,
      h = dt / n
    for (let i = 0; i < n; i++) {
      if (ball.state === 'roll') {
        ball.u += ball.spin * h
        ball.x += ball.u * h
        ball.y += ball.v * h
        ball.a += h * 14
        if (ball.x < L + ball.r - 6 || ball.x > R - ball.r + 6) {
          if (!d) {
            ball.u *= -0.9
            ball.x = between(ball.x, L + ball.r - 6, R - ball.r + 6)
            sound.knock()
          } else if (ball.y > 205) {
            ball.state = 'gutter'
            ball.x = ball.x < 180 ? L - 13 : R + 13
            ball.u = ball.spin = 0
            sound.thud()
          }
        }
        for (const p of pins) {
          if (Math.hypot(p.x - ball.x, p.y - ball.y) < ball.r + 8) {
            const q = clash(ball, p, 6, 1, 0.55)
            fall(p, q)
            if (q > 200) A.shake(5)
          }
        }
        if (ball.y < 30) ball.state = 'gone'
      } else if (ball.state === 'gutter') {
        ball.y += ball.v * h
        if (ball.y < 30) ball.state = 'gone'
      }
      for (const p of pins) {
        if (p.up) continue
        p.x += p.u * h
        p.y += p.v * h
        p.a += p.s * h
        const q = Math.exp(-h * 1.5)
        p.u *= q
        p.v *= q
        p.s *= q
        if (p.x < L + 5 || p.x > R - 5) {
          p.u *= -0.6
          p.x = between(p.x, L + 5, R - 5)
        }
        if (Math.hypot(p.u, p.v) > 45)
          for (const o of pins)
            if (o !== p && Math.hypot(o.x - p.x, o.y - p.y) < 23) fall(o, clash(p, o, 1, 1, 0.6))
      }
    }
    for (const p of pins) p.h += (0 - p.h) * Math.min(1, dt * 10)
    if (ball.state === 'gone' && (settle += dt) > 0.75) {
      ball.state = 'wait'
      result()
    }
    sweep = Math.max(0, sweep - dt * 2)
    A.begin()
    for (const p of [...pins].sort((a, b) => a.y - b.y)) {
      if (p.y < 52 || p.y > 420) continue
      A.dot(p.x, p.y + 2, 10, '#00000026', 5)
      const g = A.g
      g.save()
      g.translate(p.x, p.y + p.h - (p.up ? 0 : 6))
      if (!p.up) g.rotate(p.a)
      else g.translate(0, 0)
      const oy = p.up ? 0 : 18
      g.beginPath()
      g.moveTo(-6, oy)
      g.bezierCurveTo(-13, oy - 14, -4, oy - 20, -4.5, oy - 28)
      g.bezierCurveTo(-7, oy - 42, 7, oy - 42, 4.5, oy - 28)
      g.bezierCurveTo(4, oy - 20, 13, oy - 14, 6, oy)
      g.closePath()
      g.fillStyle = '#fff'
      g.fill()
      g.lineWidth = 1.6
      g.strokeStyle = '#8a84ad'
      g.stroke()
      A.line(
        [
          [-4.4, oy - 25],
          [4.4, oy - 25],
        ],
        '#f0484d',
        2.6,
      )
      A.line(
        [
          [-5, oy - 21],
          [5, oy - 21],
        ],
        '#f0484d',
        1.8,
      )
      g.restore()
    }
    A.box(L - 26, A.y0 - 12, R - L + 52, 52 - A.y0, '#2b2353', 0)
    A.text('のこり ' + pins.filter((p) => p.up).length + ' ほん', 180, 24, 20, '#ffe14d', '#6b2fb0')
    if (sweep) A.box(L, 46 + (1 - sweep) * 150, R - L, 12, '#6b5bb5', 4)
    if (ball.state !== 'gone' && ball.state !== 'wait') {
      const g = A.g
      A.dot(ball.x + 2, ball.y + 9, ball.r, '#00000030', ball.r * 0.6)
      const q = ball.state === 'gutter' ? 0.72 : 1
      shiny(g, ball.x, ball.y, ball.r * q, ['#3f7bea', '#e5484d', '#7b4bd6'][d])
      for (let i = 0; i < 3; i++) {
        const a = ball.a + i * 0.7
        if (Math.cos(a) > -0.2) A.dot(ball.x + [-5, 4, 0][i], ball.y - Math.sin(a) * 9, 2.6, '#00000066')
      }
      if (ball.state === 'hold' && c.moves < 3) {
        const t = (c.elapsed / 1100) % 1
        for (let i = 0; i < 3; i++) {
          A.g.globalAlpha = 1 - t
          const y = ball.y - 40 - i * 22 - t * 26
          A.line(
            [
              [ball.x - 12, y + 10],
              [ball.x, y],
              [ball.x + 12, y + 10],
            ],
            '#ff7a2e',
            6,
          )
        }
        A.g.globalAlpha = 1
        A.text('うえに はらって なげよう！', 180, 528, 18, '#fff', '#6b4a2b')
      }
    }
    A.end()
  }
}

// 5. A dolphin that dives and leaps
function swimGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    sea = 232,
    length = [7200, 9000, 11000][d],
    hero = { x: 104, y: 300, v: 0, boost: 0, slow: 0, a: 0, air: false, flip: 0 },
    rivals = mix(['🐳', '🦈', '🐢', '🦭', '🐋', '🐧', '🦦', '🚤']).slice(0, 2),
    pace = [
      [172, 158],
      [222, 204],
      [272, 254],
    ][d]
  A.scene(() => {
    A.shade('#6fd0ff', '#e9fbff', A.y0, sea)
    A.cloud(80, 76, 1)
    A.cloud(286, 118, 0.8)
    A.shade('#39b6ea', '#14589b', sea, A.y1)
  })
  let dist = 0,
    hold = false,
    things = [],
    next = 420,
    place = 0,
    others = rivals.map((face, i) => ({ face, x: 0, v: pace[i], y: 300 + i * 130 }))
  c.goal = 200
  holding(
    A.area,
    c,
    () => (hold = true),
    () => (hold = false),
  )
  function course() {
    // Each stretch of sea is a short, readable piece.
    const x = next
    const kind = varied(
      'swim' + d,
      d ? ['leap', 'leap', 'dive', 'boat', 'jelly', 'wave'] : ['leap', 'leap', 'dive', 'wave', 'jelly'],
    )
    if (kind === 'leap') {
      things.push({ k: 'ring', x: x + 90, y: 372 })
      for (let i = 0; i < 3; i++) things.push({ k: 'fish', x: x + 160 + i * 34, y: 330 - i * 46 })
      things.push({ k: 'ring', x: x + 320, y: 138 })
      next += 520
    } else if (kind === 'dive') {
      for (let i = 0; i < 5; i++)
        things.push({ k: 'fish', x: x + i * 44, y: 300 + Math.sin((i / 4) * 3.14) * 170 })
      things.push({ k: 'ring', x: x + 88, y: 470 })
      next += 400
    } else if (kind === 'boat') {
      things.push({ k: 'boat', x: x + 130, y: sea - 12 })
      things.push({ k: 'ring', x: x + 130, y: 380 })
      next += 400
    } else if (kind === 'jelly') {
      const up = rand(2)
      things.push({ k: 'jelly', x: x + 80, y: up ? 300 : 440, a: rand(7) })
      things.push({ k: 'ring', x: x + 80, y: up ? 440 : 292 })
      if (d) things.push({ k: 'jelly', x: x + 260, y: up ? 450 : 300, a: rand(7) })
      next += d ? 440 : 330
    } else {
      for (let i = 0; i < 7; i++) things.push({ k: 'fish', x: x + i * 46, y: 350 + Math.sin(i * 0.9) * 62 })
      next += 430
    }
  }
  c.peek = () => ({ hero, things, dist, sea, others, hold })
  c.update = (real) => {
    const dt = A.tick(real),
      over = place > 0
    while (next < dist + 620 && next < length - 420) course()
    if (!over) {
      const speed = [196, 236, 284][d] * (hero.slow > 0 ? 0.5 : hero.boost > 0 ? 1.42 : 1)
      dist += speed * dt
      hero.boost -= dt
      hero.slow -= dt
    } else dist += 120 * dt
    const wet = hero.y > sea
    if (wet) {
      hero.v += (hold && !over ? 1120 : -880) * dt
      hero.v *= Math.exp(-dt * (hold ? 2 : 1.35))
      if (hero.air) {
        hero.air = false
        hero.flip = 0
        sound.splash()
        A.burst(hero.x, sea, ['#fff', '#bdeaff'], 14, { power: 250, angle: -1.57, spread: 1.6, round: true })
      }
    } else {
      hero.v += 820 * dt
      if (!hero.air) {
        hero.air = true
        sound.splash()
        A.burst(hero.x, sea, ['#fff', '#bdeaff'], 12, { power: 220, angle: -1.57, spread: 1.4, round: true })
      }
    }
    hero.y += hero.v * dt
    if (hero.y > 520) {
      hero.y = 520
      hero.v = Math.min(0, hero.v)
    }
    hero.a += (between(hero.v / 420, -1, 1) - hero.a) * Math.min(1, dt * 12)
    for (const o of things) {
      o.sx = o.x - dist + hero.x
      if (o.k === 'jelly') o.dy = Math.sin(c.elapsed / 500 + o.a) * 16
      if (o.done || over) continue
      const dx = Math.abs(o.sx - hero.x),
        dy = Math.abs(o.y + (o.dy || 0) - hero.y)
      if (o.k === 'ring' && dx < 12 && dy < 52) {
        o.done = true
        hero.boost = 1.15
        well(c, 10)
        sound.coin()
        A.ring(hero.x, o.y, '#ffe14d', 64)
        A.burst(hero.x, o.y, ['#ffe14d', '#fff'], 12)
        A.say(hero.y < sea ? 'ナイスジャンプ！' : 'スピードアップ！', 190, 90, 26, '#ffe14d', '#175a93', 0.7)
      } else if (o.k === 'fish' && dx < 26 && dy < 32) {
        o.done = true
        o.eaten = true
        gain(c, 2)
        sound.pop(rand(6))
        A.burst(hero.x + 20, hero.y, '#fff', 4, { power: 90, round: true })
      } else if ((o.k === 'jelly' && dx < 30 && dy < 34) || (o.k === 'boat' && dx < 46 && dy < 36)) {
        o.done = true
        hero.slow = 1
        hero.boost = 0
        oops(c)
        sound.crash()
        A.shake(9)
        A.say(o.k === 'boat' ? 'ごつん！' : 'しびれた！', 190, 90, 26, '#fff', '#5b6785', 0.7)
      }
    }
    things = things.filter((o) => o.sx > -70 && !o.eaten)
    others.forEach((o) => (o.x += o.v * dt * (1 + Math.sin(c.elapsed / 900 + o.v) * 0.08)))
    const rank = 1 + others.filter((o) => o.x > dist).length
    if (!over) c.progress(rank + 'い　あと ' + Math.max(0, Math.ceil((length - dist) / 100)) + 'm')
    if (!over && dist >= length) {
      place = rank
      c.rating = 4 - rank
      well(c, [60, 30, 10][rank - 1])
      A.say(rank + 'い で ゴール！', 180, 130, 40, '#ffe14d', '#175a93', 1.8)
      A.party()
      jingle()
      c.later(1900, c.end)
    }
    A.begin()
    // moving light and islands give the speed
    for (let i = 0; i < 4; i++) {
      const x = A.x1 + 60 - ((dist * 0.25 + i * 170) % 680)
      A.dot(x, sea + 4, 46, '#7ccf7e', 20 + (i % 2) * 14)
    }
    A.box(A.x0 - 12, sea, A.x1 - A.x0 + 24, 400, '#1c7ec8', 0)
    A.shade('#35b3ea', '#14589b', sea + 12, A.y1 - 12)
    for (let i = 0; i < 9; i++) {
      const x = A.x1 + 40 - ((dist * (0.6 + (i % 3) * 0.2) + i * 97) % (A.x1 - A.x0 + 90))
      A.dot(x, 290 + ((i * 83) % 240), 2 + (i % 3) * 1.6, '#ffffff55')
    }
    for (let i = 0; i < 6; i++) {
      const x = A.x1 + 60 - ((dist + i * 128) % 768)
      A.pic(['🪸', '🪨', '🌿'][i % 3], x, A.y1 - 16, 44)
    }
    for (const o of others) {
      const x = hero.x + (o.x - dist)
      if (x > -50 && x < A.x1 + 50) {
        const y = o.y + Math.sin(c.elapsed / 300 + o.v) * 14
        A.g.globalAlpha = 0.85
        A.pic(o.face, x, y, 52, 0, true)
        A.g.globalAlpha = 1
      }
    }
    for (const o of things) {
      if (o.k === 'ring' && !o.done) {
        A.hoop(o.sx, o.y, 15, '#c98b12', 9, 47, 1.57, 4.72)
        A.hoop(o.sx, o.y, 15, '#ffdf4d', 5, 47, 1.57, 4.72)
      } else if (o.k === 'fish') A.pic('🐟', o.sx, o.y, 26)
      else if (o.k === 'jelly') A.pic('🪼', o.sx, o.y + o.dy, 54)
      else if (o.k === 'boat') A.pic('⛵', o.sx, o.y - 10 + Math.sin(c.elapsed / 400) * 3, 84)
    }
    if (length - dist < 500) {
      const x = length - dist + hero.x
      for (let i = 0; i < 20; i++)
        (A.box(x + (i % 2) * 12, sea - 90 + i * 18, 12, 18, '#fff', 0),
          A.box(x + ((i + 1) % 2) * 12, sea - 90 + i * 18, 12, 18, '#333a55', 0))
    }
    if (hero.boost > 0) {
      for (let i = 1; i < 4; i++) {
        A.g.globalAlpha = 0.28 - i * 0.07
        A.pic('🐬', hero.x - i * 17, hero.y - hero.v * i * 0.02, 66, hero.a * 0.9 + 0.35, true)
      }
      A.g.globalAlpha = 1
    }
    A.pic(
      '🐬',
      hero.x,
      hero.y,
      68,
      hero.a * 0.9 + 0.35 + (hero.slow > 0 ? Math.sin(c.elapsed / 30) * 0.2 : 0),
      true,
    )
    for (const o of things)
      if (o.k === 'ring' && !o.done) {
        A.hoop(o.sx, o.y, 15, '#c98b12', 9, 47, -1.57, 1.57)
        A.hoop(o.sx, o.y, 15, '#ffdf4d', 5, 47, -1.57, 1.57)
      }
    // the surface
    const wave = []
    for (let x = A.x0 - 10; x <= A.x1 + 12; x += 12) wave.push([x, sea + Math.sin((x + dist) / 26) * 3.5])
    A.line(wave, '#ffffffd0', 5)
    // who is ahead
    A.box(30, 22, 300, 9, '#ffffff99', 5)
    for (const [x, face, s] of [...others.map((o) => [o.x, o.face, 24]), [dist, '🐬', 30]])
      A.pic(face, 30 + 300 * Math.min(1, x / length), 25, s, 0, true)
    A.pic('🏁', 336, 20, 26)
    if (c.elapsed < 5200 && c.elapsed > 500)
      A.text(hold ? 'はなすと ジャンプ！' : 'おしている あいだ もぐるよ', 180, 190, 20, '#fff', '#175a93')
    A.end()
  }
}

// 6. Skiing seen from behind, with gates, ramps and trees
function skiGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    gates = [20, 28, 36][d],
    me = { x: 180, y: 0, pos: 0, v: 0, lean: 0, z: 0, up: 0, fall: 0, turn: 0 },
    near = 60,
    face = pick(['🐧', '🐰', '🐻', '🐼', '🦊', '🐱']),
    wood = varied('slope', ['🌲', '🎄', '⛄', '🪨', '🌲'])
  A.scene(() => {
    A.shade('#6ec3ff', '#eaf8ff', A.y0, 150)
    for (const [x, h, w] of [
      [40, 92, 120],
      [170, 66, 150],
      [310, 84, 130],
      [-60, 76, 130],
      [430, 70, 130],
    ]) {
      A.shape(
        [
          [x - w, 152],
          [x, 152 - h],
          [x + w, 152],
        ],
        '#a9cbe8',
      )
      A.shape(
        [
          [x - w * 0.34, 152 - h * 0.66],
          [x, 152 - h],
          [x + w * 0.34, 152 - h * 0.66],
          [x + 8, 152 - h * 0.56],
          [x - 10, 152 - h * 0.6],
        ],
        '#fff',
      )
    }
  })
  let dist = 0,
    things = [],
    made = 0,
    seen = 0,
    next = 950,
    center = 0,
    finish = Infinity,
    done = false
  const speedOf = () => [300, 385, 470][d] * (1 + Math.min(0.35, dist / 40000)) * (1 + (c.pace - 1) * 0.5)
  let speed = 0
  c.goal = gates * 10
  A.drag(me, [30, -9999, 330, 9999], 1.4)
  // z is the way ahead, x the place across the slope.
  const spot = (x, z, h = 0) => {
    const q = near / (near + z * 0.32)
    return [180 + (x - me.pos * 0.55) * q, 152 + 288 * q - h * q, q]
  }
  function row() {
    if (made >= gates && !c.endless) return
    made++
    center = between(center + (Math.random() * 2 - 1) * [90, 125, 150][d], -112, 112)
    const gap = [56, 46, 38][d]
    things.push({ k: 'gate', x: center, gap, z: next, i: made })
    const free = [-130, -85, -40, 0, 40, 85, 130].filter((x) => Math.abs(x - center) > gap + 24)
    for (const x of mix(free).slice(0, d + 1)) things.push({ k: 'tree', x, z: next - 120 - rand(90) })
    if (made % 4 === 2) {
      things.push({ k: 'ramp', x: center, z: next + 150 })
      for (let i = 0; i < 4; i++)
        things.push({ k: 'coin', x: center, z: next + 210 + i * 46, h: [40, 62, 62, 36][i] })
      next += 190
    } else if (made % 2)
      for (let i = 0; i < 3; i++)
        things.push({ k: 'coin', x: center + (i - 1) * 8, z: next + 90 + i * 50, h: 4 })
    next += [430, 450, 470][d]
    if (made === gates && !c.endless) finish = next
  }
  // trees beside the slope
  const border = seq(16, (i) => ({ x: (i % 2 ? 1 : -1) * (205 + rand(70)), z: i * 75 }))
  c.peek = () => ({ me, things, dist, at: A })
  c.update = (real) => {
    const dt = A.tick(real)
    while (next < dist + 1500 && (c.endless || made < gates)) row()
    me.fall = Math.max(0, me.fall - dt)
    speed += ((me.fall > 0.25 ? 70 : done ? 120 : speedOf()) - speed) * Math.min(1, dt * 2.6)
    dist += speed * dt
    const want = (me.x - 180) * 0.95,
      old = me.pos
    me.v += (want - me.pos) * dt * 90 - me.v * dt * 13
    if (me.fall <= 0) me.pos = between(me.pos + me.v * dt, -150, 150)
    me.lean +=
      (between((me.pos - old) / Math.max(dt, 0.001) / 420, -0.6, 0.6) - me.lean) * Math.min(1, dt * 12)
    if (me.z > 0 || me.up > 0) {
      me.up -= 330 * dt
      me.z += me.up * dt
      me.turn += dt * 7.4
      if (me.z <= 0) {
        me.z = me.up = me.turn = 0
        sound.thud()
        A.burst(180 + me.pos * 0.45, 440, '#fff', 14, { power: 190, angle: -1.57, spread: 2.4, round: true })
      }
    } else if (Math.abs(me.lean) > 0.2 && rand(3) === 0)
      A.burst(180 + me.pos * 0.45, 446, '#fff', 2, {
        power: 130,
        angle: me.lean > 0 ? -2.6 : -0.5,
        spread: 0.8,
        round: true,
        size: 7,
      })
    for (const o of things) {
      const z = o.z - dist
      if (o.done || z > 8) continue
      o.done = true
      if (done || z < -60) continue
      const dx = Math.abs(o.x - me.pos)
      if (o.k === 'gate') {
        seen++
        if (dx < o.gap) {
          o.ok = true
          well(c, 10)
          note(620 + Math.min(c.streak, 10) * 42, 0.14, 'triangle', 0.14)
          A.say(c.streak > 2 ? c.streak + ' れんぞく！' : 'ナイス！', 180, 250, 28, '#ffe14d', '#2a5c93', 0.6)
        } else {
          A.say('はずれ！', 180, 250, 26, '#fff', '#5b6785', 0.6)
          oops(c, 'はたの あいだを とおろう')
        }
      } else if (o.k === 'tree' && dx < 24 && me.z < 26 && me.fall <= 0) {
        me.fall = 0.95
        sound.crash()
        A.shake(12)
        A.burst(180 + me.pos * 0.45, 410, '#fff', 20, { round: true, size: 12 })
        oops(c, 'ころんだ！')
      } else if (o.k === 'ramp' && dx < 40 && me.z <= 0) {
        me.up = 190
        me.z = 1
        sound.hop()
        A.say('ジャンプ！', 180, 230, 30, '#fff', '#2a5c93', 0.7)
      } else if (o.k === 'coin' && dx < 32 && Math.abs(me.z - o.h) < 34) {
        o.got = true
        gain(c, 3)
        sound.coin()
        A.burst(180 + me.pos * 0.45, 400 - me.z, '#ffd23c', 6)
      }
    }
    things = things.filter((o) => o.z - dist > -40 && !o.got)
    if (!done && dist > finish) {
      done = true
      A.say('ゴール！', 180, 220, 46, '#ffe14d', '#2a5c93', 1.6)
      A.party()
      jingle()
      c.later(1700, c.end)
    }
    c.progress(
      c.endless ? 'はた ' + c.streak + ' れんぞく' : '🚩 ' + Math.min(gates, seen + 1) + ' / ' + gates,
    )
    A.begin()
    A.shade('#dff1ff', '#ffffff', 152, A.y1)
    // soft bands rush towards the skier
    for (let i = 0; i < 26; i++) {
      const z = i * 62 - (dist % 124)
      if (i % 2 || z < -14) continue
      const [, y1] = spot(0, z),
        [, y2] = spot(0, z + 62)
      A.box(A.x0 - 12, y2, A.x1 - A.x0 + 24, y1 - y2, '#cfe6f8', 0)
    }
    for (const side of [-1, 1]) {
      const a = spot(side * 172, 2200),
        b = spot(side * 172, -18)
      A.line([a, b], '#9cc7e8', 3)
    }
    const list = things.map((o) => [o.z - dist, o])
    for (const b of border) {
      while (b.z < dist - 20) b.z += 1200
      list.push([b.z - dist, { k: 'side', x: b.x }])
    }
    if (finish < Infinity) list.push([finish - dist, { k: 'finish', x: 0 }])
    list.sort((a, b) => b[0] - a[0])
    let shown = false
    const hero = () => {
      shown = true
      const x = 180 + me.pos * 0.45,
        y = 440 - me.z
      A.dot(x, 446, 25 - me.z * 0.12, '#33557a33', 7)
      const g = A.g
      g.save()
      g.translate(x, y)
      g.rotate(me.fall > 0 ? Math.sin(me.fall * 9) * 1.3 : me.lean * 0.75)
      if (me.z > 0) g.scale(Math.cos(me.turn), 1)
      for (const side of [-1, 1]) {
        A.line(
          [
            [side * 11, 6],
            [side * 9, -16],
          ],
          '#ff5f7a',
          6,
        )
        A.line(
          [
            [side * 22, 4],
            [side * 19, -40],
          ],
          '#50608c',
          3,
        )
      }
      buddy(A, 0, 2, 82, face, '#ff8a3c', { left: 0.9, right: 0.9, pants: '#3157a8' })
      A.box(-12, -62, 24, 7, '#3ea6ff', 4)
      g.restore()
    }
    for (const [z, o] of list) {
      if (z > 1450) continue
      if (!shown && z < 0) hero()
      const [x, y, q] = spot(o.x, Math.max(z, -28))
      A.g.globalAlpha = between((1450 - z) / 300, 0, 1)
      if (o.k === 'gate') {
        const color = o.i % 2 ? '#f0484d' : '#3478e8'
        for (const side of [-1, 1]) {
          const fx = x + side * o.gap * q * 1.05
          A.line(
            [
              [fx, y],
              [fx, y - 66 * q],
            ],
            '#5b6785',
            5 * q,
          )
          A.shape(
            [
              [fx, y - 66 * q],
              [fx - side * 34 * q, y - 54 * q],
              [fx, y - 40 * q],
            ],
            o.ok ? '#ffd23c' : color,
          )
        }
      } else if (o.k === 'tree' || o.k === 'side') {
        A.dot(x, y, 24 * q, '#33557a2b', 6 * q)
        A.pic(o.k === 'side' ? '🌲' : wood, x, y - 36 * q, (o.k === 'side' ? 104 : 80) * q)
      } else if (o.k === 'coin') A.pic('🪙', x, y - (o.h + 20) * q, 30 * q)
      else if (o.k === 'ramp') {
        A.shape(
          [
            [x - 44 * q, y],
            [x + 44 * q, y],
            [x + 36 * q, y - 26 * q],
            [x - 36 * q, y - 26 * q],
          ],
          '#58a9ef',
        )
        A.shape(
          [
            [x - 10 * q, y - 6 * q],
            [x, y - 20 * q],
            [x + 10 * q, y - 6 * q],
          ],
          '#fff',
        )
      } else if (o.k === 'finish') {
        const w = 165 * q
        A.line(
          [
            [x - w, y],
            [x - w, y - 120 * q],
            [x + w, y - 120 * q],
            [x + w, y],
          ],
          '#f0484d',
          9 * q,
        )
        for (let i = 0; i < 20; i++)
          A.box(x - w + (i * w) / 10, y - 120 * q + (i % 2) * 13 * q, w / 10, 13 * q, '#333a55', 0)
        A.text('ゴール', x, y - 92 * q, 26 * q, '#fff', '#f0484d')
      }
      A.g.globalAlpha = 1
    }
    if (!shown) hero()
    if (c.elapsed < 4200) A.text('← ゆびを よこに うごかそう →', 180, 522, 18, '#fff', '#3a75ad')
    A.end()
  }
}
