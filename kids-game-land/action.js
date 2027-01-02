// Quick games redrawn on the shared canvas. The registries live in games.js and plus.js.
// 1. Catch the fruit
function fruitGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    kinds = mix(themes[1]).slice(0, 5 + d * 2),
    me = { x: 180, y: 430, last: 180, lean: 0, bump: 0 }
  A.scene(() => {
    A.shade('#7fd2ff', '#fdf7d8')
    A.cloud(70, 80, 1)
    A.cloud(292, 140, 0.8)
    for (const [x, r] of [
      [20, 120],
      [330, 150],
      [170, 130],
    ])
      A.dot(x, 560, r, '#a5e08a', r * 0.62)
    A.box(A.x0 - 12, 470, A.x1 - A.x0 + 24, 200, '#8cd476', 0)
    for (const x of [42, 318]) {
      A.box(x - 9, 330, 18, 150, '#a8733f', 6)
      for (const [a, b, r] of [
        [-26, 318, 36],
        [26, 320, 36],
        [0, 288, 42],
      ])
        A.dot(x + a, b, r, '#5dbb5a')
    }
  })
  let items = [],
    next = 0.3,
    fever = 0,
    full = [],
    wind = 0
  c.limit = 45
  c.goal = [400, 460, 580][d]
  A.drag(me, [34, 430, 326, 430], 1.45)
  c.progress(d ? '🌶️ は よけよう' : '🍓 あつめよう')
  c.peek = () => ({ me, items, at: A })
  c.update = (real) => {
    const dt = A.tick(real)
    fever = Math.max(0, fever - dt)
    wind += dt
    if (!c.over && (next -= dt) <= 0) {
      const r = Math.random(),
        late = Math.min(1, c.elapsed / 45000)
      next = (fever ? 0.19 : mid([1.15, 0.8, 0.58][d], [0.85, 0.56, 0.4][d], late)) / c.pace
      let k = 'fruit'
      if (!fever) {
        if (r < [0, 0.16, 0.24][d]) k = 'hot'
        else if (r > 0.95 && c.elapsed > 6000) k = 'star'
        else if (r > 0.86) k = 'big'
      }
      items.push({
        k,
        pic: { hot: '🌶️', star: '⭐', big: '🍉' }[k] || pick(kinds),
        x: 32 + rand(297),
        y: A.y0 - 30,
        v: (k === 'star' ? 150 : [128, 168, 215][d]) * (0.85 + Math.random() * 0.4) * c.pace,
        sway: d && rand(3) === 0 ? 46 : 0,
        a: rand(7),
        s: Math.random() * 4 - 2,
        size: k === 'big' ? 66 : 44,
        free: fever > 0,
      })
    }
    const v = (me.x - me.last) / Math.max(dt, 0.008)
    me.last = me.x
    me.lean += (between(v / 1400, -0.3, 0.3) - me.lean) * Math.min(1, dt * 14)
    me.bump = Math.max(0, me.bump - dt * 5)
    items = items.filter((o) => {
      const before = o.y
      o.y += o.v * dt
      o.a += o.s * dt
      if (o.sway) o.x = between(o.x + Math.cos(c.elapsed / 420 + o.a) * o.sway * dt, 24, 336)
      if (before < 412 && o.y >= 404 && Math.abs(o.x - me.x) < [52, 46, 42][d] + (o.k === 'big' ? 8 : 0)) {
        me.bump = 1
        if (o.k === 'hot') {
          sound.crash()
          A.shake(9)
          A.say('からい！', me.x, 360, 28, '#ff5a3c', '#fff')
          A.burst(me.x, 400, ['#ff5a3c', '#ffb02e'], 14)
          full = full.slice(0, -3)
          oops(c, 'からい！')
        } else {
          const points = { fruit: 10, big: 20, star: 30 }[o.k]
          well(c, points)
          A.burst(o.x, 410, ['#fff', '#ffe27a'], 6, { power: 130 })
          A.say('+' + points, o.x, 384, o.k === 'fruit' ? 20 : 28, '#fff', '#2a8a4a', 0.6)
          sound.pop(Math.min(c.streak, 12))
          full.push(o.pic)
          if (o.k === 'star') {
            fever = 4.5
            jingle()
            A.say('フィーバー！', 180, 200, 46, '#ffe14d', '#d4487b', 1.3)
            A.party()
          }
        }
        return false
      }
      if (o.y > 478) {
        if (o.k !== 'hot') {
          c.streak = 0
          A.burst(o.x, 474, ['#8a5a33', '#fff'], 5, { power: 90 })
          if (c.endless && o.k === 'fruit' && !o.free) c.award(false, 0, 'おとした！')
        }
        return false
      }
      return true
    })
    A.begin()
    if (fever) {
      A.g.globalAlpha = 0.28
      for (let i = 0; i < 12; i++) {
        const a = wind * 0.5 + (i * 6.283) / 12
        A.shape(
          [
            [180, 240],
            [180 + Math.cos(a) * 520, 240 + Math.sin(a) * 520],
            [180 + Math.cos(a + 0.26) * 520, 240 + Math.sin(a + 0.26) * 520],
          ],
          festive[i % 6],
        )
      }
      A.g.globalAlpha = 1
    }
    for (const o of items) {
      A.dot(o.x, 480, 15 * between(o.y / 470, 0.2, 1), '#2f6b3a30', 4)
      A.pic(o.pic, o.x, o.y, o.size, o.a * 0.5)
    }
    const g = A.g
    A.dot(me.x, 482, 46, '#2f6b3a3a', 8)
    g.save()
    g.translate(me.x, me.y + 18)
    g.rotate(me.lean)
    g.scale(1 + me.bump * 0.12, 1 - me.bump * 0.12)
    // the last ones caught pile up in the basket
    full
      .slice(-7)
      .forEach((t, i) =>
        A.pic(t, [-26, 0, 26, -14, 14, 0, -30][i], [-26, -28, -26, -44, -44, -60, -46][i], 34),
      )
    A.shape(
      [
        [-47, -24],
        [47, -24],
        [36, 26],
        [-36, 26],
      ],
      '#c98742',
    )
    for (let i = 0; i < 4; i++)
      A.line(
        [
          [-44 + i * 2.6, -12 + i * 11],
          [44 - i * 2.6, -12 + i * 11],
        ],
        '#a5682d',
        3,
      )
    for (let i = -2; i <= 2; i++)
      A.line(
        [
          [i * 17, -20],
          [i * 13, 24],
        ],
        '#dda25c',
        3,
      )
    A.box(-51, -31, 102, 13, '#e0a55f', 7, '#a5682d', 2)
    g.restore()
    A.text('← ゆびは ここ →', 180, 530, 16, '#ffffff', '#5d9a50')
    A.end()
  }
}

// 2. Pop the balloons
function balloonGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    hues = mix(Object.keys(balloonColors)).slice(0, d ? 4 : 5)
  A.scene(() => {
    A.shade('#6ec8ff', '#fff3d2')
    A.cloud(66, 120, 1)
    A.cloud(296, 74, 0.9)
    A.cloud(250, 300, 0.7)
    for (let i = 0; i < 7; i++) A.dot(i * 62, 566, 62, i % 2 ? '#9adf86' : '#86d174', 40)
  })
  let items = [],
    next = 0,
    target = 0,
    change = 0,
    chain = 0
  c.limit = 45
  c.goal = [560, 540, 700][d]
  function aim() {
    target = (target + 1 + rand(hues.length - 1)) % hues.length
    items.forEach((o) => (o.old = true))
    change = d === 2 ? c.elapsed + 9000 : Infinity
    c.progress(d ? hues[target] + ' を タッチ！' : 'ぜんぶ われるよ！')
  }
  function add(k, x, y, i = rand(hues.length), v) {
    const r = { small: 21, normal: 34, giant: 66, gift: 34, bird: 26 }[k]
    items.push({
      k,
      x,
      y,
      i,
      r,
      hp: k === 'giant' ? 4 : 1,
      v:
        v ||
        [88, 112, 150][d] * (k === 'small' ? 1.5 : k === 'giant' ? 0.6 : 1) * (0.85 + Math.random() * 0.35),
      a: rand(7),
      pop: 0,
      dir: rand(2) ? 1 : -1,
    })
  }
  function burst(o) {
    o.gone = true
    const color = balloonColors[hues[o.i]]
    A.burst(o.x, o.y, [color, color, '#fff'], o.k === 'giant' ? 30 : 13, {
      power: o.k === 'giant' ? 330 : 210,
    })
    A.ring(o.x, o.y, color, o.r * 1.7)
    noise(1900, 0.1, 0.2, 'lowpass', 300)
    sound.pop(Math.min(12, c.streak))
  }
  c.on(A.area, 'pointerdown', (e) => {
    const [x, y] = A.at(e)
    let best = null
    for (const o of items) {
      const far = Math.hypot(o.x - x, o.y - y) - o.r
      if (far < 15 && (!best || far < best.far)) best = { o, far }
    }
    if (!best) return
    const o = best.o
    o.pop = 1
    if (o.k === 'bird') {
      o.gone = true
      A.burst(o.x, o.y, '#fff', 8)
      A.say('とりさん ごめんね！', 180, 230, 26, '#fff', '#5b6785')
      return oops(c, 'とりさんは だめ！')
    }
    if (o.k === 'giant' && --o.hp > 0) {
      o.r *= 0.9
      sound.drop()
      A.say('あと ' + o.hp, o.x, o.y - 30, 24)
      return
    }
    if (d && o.k !== 'giant' && o.k !== 'gift' && o.i !== target) {
      o.gone = true
      A.burst(o.x, o.y, '#c5ccd9', 8)
      A.say('ちがう いろ！', o.x, o.y, 22, '#fff', '#5b6785')
      return oops(c, 'ちがう いろ！')
    }
    burst(o)
    const points = { normal: 10, small: 20, giant: 40, gift: 30 }[o.k]
    well(c, points)
    A.say('+' + points, o.x, o.y, o.k === 'normal' ? 22 : 32, '#fff', '#2b4168', 0.6)
    if (o.k === 'giant') {
      A.shake(12)
      for (let i = 0; i < 5; i++)
        add(
          'small',
          between(o.x - 70 + i * 35, 24, 336),
          o.y + rand(40) - 20,
          d ? target : rand(hues.length),
          60 + rand(60),
        )
    }
    if (o.k === 'gift') {
      // A present pops everything around it.
      A.party()
      jingle()
      for (const q of items)
        if (!q.gone && q.k !== 'bird' && Math.hypot(q.x - o.x, q.y - o.y) < 150) {
          burst(q)
          gain(c, 10)
        }
    }
  })
  c.peek = () => ({ items, hues, target, at: A })
  c.update = (real) => {
    const dt = A.tick(real)
    if (c.elapsed >= change) aim()
    if (!c.over && (next -= dt) <= 0) {
      next = [0.72, 0.52, 0.38][d] / c.pace
      const r = Math.random(),
        x = 34 + rand(293)
      if (r > 0.95) add('gift', x, A.y1 + 40)
      else if (r > 0.9 && !items.some((o) => o.k === 'giant')) add('giant', 80 + rand(200), A.y1 + 70)
      else if (r > 0.84 && d) add('bird', rand(2) ? -30 : 390, 90 + rand(260))
      else add(r < 0.18 ? 'small' : 'normal', x, A.y1 + 40, d && rand(5) < 2 ? target : undefined)
    }
    items = items.filter((o) => {
      if (o.gone) return false
      o.pop = Math.max(0, o.pop - dt * 5)
      if (o.k === 'bird') {
        o.from ??= o.x < 180 ? 1 : -1
        o.x += o.from * o.v * 0.9 * dt
        o.y += Math.sin(c.elapsed / 160 + o.a) * 0.9
        return o.x > -50 && o.x < 410
      }
      o.y -= o.v * dt * c.pace
      o.x = between(o.x + Math.sin(c.elapsed / 620 + o.a) * 0.55, o.r * 0.7, 360 - o.r * 0.7)
      if (o.y > A.y0 - o.r - 20) return true
      if (c.endless && o.k === 'normal' && (!d || (o.i === target && !o.old)))
        c.award(false, 0, 'にげちゃった！')
      if (!d || o.i === target) c.streak = 0
      return false
    })
    A.begin()
    for (const o of items) {
      if (o.k === 'bird') {
        A.pic('🐦', o.x, o.y, 54, Math.sin(c.elapsed / 120) * 0.12, o.from > 0)
        continue
      }
      const g = A.g,
        r = o.r * (1 + o.pop * 0.16),
        color = balloonColors[hues[o.i]],
        sway = Math.sin(c.elapsed / 420 + o.a)
      g.strokeStyle = '#ffffffc0'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(o.x, o.y + r)
      g.quadraticCurveTo(o.x + sway * 12, o.y + r * 1.6, o.x - sway * 5, o.y + r * 2.1)
      g.stroke()
      g.save()
      g.translate(o.x, o.y)
      g.rotate(sway * 0.07)
      A.shape(
        [
          [-r * 0.16, r * 1.13],
          [r * 0.16, r * 1.13],
          [0, r * 0.92],
        ],
        color,
      )
      A.dot(0, 0, r * 0.9, color, r * 1.04)
      A.dot(r * 0.16, r * 0.2, r * 0.66, '#0000000d', r * 0.76)
      g.save()
      g.rotate(0.5)
      A.dot(-r * 0.5, -r * 0.32, r * 0.13, '#ffffffc9', r * 0.27)
      g.restore()
      if (o.k === 'gift') A.pic('🎁', 0, 0, r * 1.15)
      else {
        for (const s of [-1, 1]) A.dot(s * r * 0.27, -r * 0.02, r * 0.075, '#33304d', r * 0.11)
        A.hoop(0, r * 0.13, r * 0.15, '#33304d', r * 0.06, r * 0.12, 0.2, 2.94)
        if (o.k === 'giant') A.text('×' + o.hp, 0, r * 0.55, 24)
      }
      g.restore()
    }
    A.end()
  }
}

// 3. Moles with helmets, a golden one and the king at the end
function moleGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    rows = d === 2 ? 4 : 3,
    holes = seq(rows * 3, (i) => ({
      x: 64 + (i % 3) * 116,
      y: [176, 158][+(rows === 4)] + Math.floor(i / 3) * [134, 108][+(rows === 4)],
      m: null,
    })),
    friends = mix(['🐰', '🐱', '🐶', '🐥', '🐼', '🐸', '🐨', '🐵']).slice(0, 2)
  let next = 0.4,
    hammer = null,
    king = null,
    ended = false
  const limit = [35, 45, 50][d]
  c.limit = limit
  c.goal = [360, 600, 800][d]
  A.scene(() => {
    A.shade('#8fdc7d', '#6ac15f')
    for (let i = 0; i < 40; i++) {
      const x = (i * 97) % 380,
        y = 60 + ((i * 151) % 500)
      A.line(
        [
          [x, y],
          [x + 3, y - 8],
        ],
        '#57ab4f',
        3,
      )
      A.line(
        [
          [x + 5, y],
          [x + 7, y - 6],
        ],
        '#57ab4f',
        3,
      )
    }
    for (const h of holes) {
      A.dot(h.x, h.y + 4, 53, '#a87443', 24)
      A.dot(h.x, h.y, 45, '#4b2d1c', 18)
    }
  })
  c.progress(d ? friends.join('') + ' は ともだち' : 'もぐらを たたこう')
  function pop() {
    const free = holes.filter((h) => !h.m)
    if (!free.length) return
    const r = Math.random(),
      h = pick(free),
      k = d && r < 0.19 ? 'friend' : r > 0.93 ? 'gold' : r > 0.74 && c.elapsed > 7000 ? 'hat' : 'mole'
    h.m = {
      k,
      pic: pick(friends),
      hp: k === 'hat' ? 2 : 1,
      up: 0,
      t: ([1.9, 1.25, 0.95][d] * (k === 'gold' ? 0.72 : k === 'hat' ? 1.35 : 1)) / c.pace,
      hit: 0,
      state: 'up',
    }
  }
  function strike(x, y) {
    hammer = { x, y, t: 0 }
    if (king && !king.done && Math.hypot(king.x - x, king.y - y) < 92) {
      king.hp--
      king.hit = 1
      gain(c, 5)
      sound.kick()
      A.shake(6)
      A.burst(x, y, ['#ffe14d', '#fff'], 7)
      if (king.hp <= 0) {
        king.done = true
        well(c, 50)
        A.say('ボスを やっつけた！ +50', 180, 150, 28, '#ffe14d', '#a8442c', 1.5)
        A.party()
        A.shake(16)
        jingle()
        ended = true
        c.later(1500, c.end)
      }
      return
    }
    const h = holes.find(
      (h) => h.m && h.m.state !== 'down' && Math.abs(h.x - x) < 56 && y > h.y - 82 && y < h.y + 34,
    )
    if (!h) return
    const m = h.m
    if (m.k === 'friend') {
      m.state = 'down'
      m.hit = 1
      sound.crash()
      A.say('ともだちだよ！', 180, 90, 28, '#fff', '#5b6785')
      return oops(c, 'ともだちだよ！')
    }
    m.hit = 1
    m.hp--
    A.freeze = 0.035
    A.shake(4)
    A.burst(h.x, h.y - 40, ['#ffe14d', '#fff'], 9, { power: 180 })
    if (m.hp > 0) {
      sound.knock()
      A.burst(h.x, h.y - 66, '#ffb02e', 4, { token: '⛑️', size: 20 })
      return
    }
    m.state = 'down'
    sound.kick()
    sound.pop(Math.min(c.streak, 12))
    const points = { mole: 10, hat: 20, gold: 30 }[m.k]
    well(c, points)
    A.say(
      '+' + points,
      h.x,
      h.y - 70,
      m.k === 'mole' ? 24 : 32,
      m.k === 'gold' ? '#ffe14d' : '#fff',
      '#8a4a24',
      0.6,
    )
  }
  c.on(A.area, 'pointerdown', (e) => !ended && !c.over && strike(...A.at(e)))
  c.peek = () => ({ holes, king, at: A })
  const body = (m, x, y, size, mad) => {
    A.art('mole', group(60, 50, mole()), 120, 100, x, y, size, mad ? Math.sin(c.elapsed / 40) * 0.1 : 0)
  }
  c.update = (real) => {
    const dt = A.tick(real),
      left = limit - c.elapsed / 1000
    if (!c.endless && left < 9 && !king) {
      king = { x: 180, y: 330, hp: [10, 18, 26][d], full: [10, 18, 26][d], up: 0, hit: 0 }
      holes.forEach((h) => h.m && (h.m.state = 'down'))
      A.say('ボスもぐら とうじょう！', 180, 130, 30, '#ffe14d', '#a8442c', 1.4)
      c.progress('ボスを れんだ！')
      sound.crash()
    }
    if (!king && !c.over && (next -= dt) <= 0) {
      pop()
      if (d && rand(3) === 0) pop()
      next =
        (mid([0.95, 0.62, 0.46][d], [0.6, 0.42, 0.31][d], Math.min(1, c.elapsed / 40000)) *
          (0.75 + Math.random() * 0.5)) /
        c.pace
    }
    A.begin()
    for (const h of holes) {
      const m = h.m
      if (!m) continue
      m.hit = Math.max(0, m.hit - dt * 4)
      if (m.state === 'up') {
        m.up = Math.min(1, m.up + dt * 7)
        if (m.up === 1 && (m.t -= dt) <= 0) {
          m.state = 'down'
          if (m.k !== 'friend') {
            c.streak = 0
            if (c.endless && m.k === 'mole') c.award(false, 0, 'にげちゃった！')
          }
        }
      } else if (m.hit < 0.6 && (m.up -= dt * 6) <= 0) {
        h.m = null
        continue
      }
      const g = A.g,
        y = h.y + 46 - 78 * ease.out(Math.max(0, m.up)) + m.hit * 14
      g.save()
      g.beginPath()
      g.rect(h.x - 60, h.y - 130, 120, 130)
      g.ellipse(h.x, h.y, 44, 17, 0, 0, 3.15)
      g.clip()
      if (m.k === 'friend') A.pic(m.pic, h.x, y - 4, 72, 0, false, 1 + m.hit * 0.15, 1 - m.hit * 0.2)
      else {
        body(m, h.x, y + 2, 102 * (1 + m.hit * 0.1), m.hit)
        if (m.k === 'hat' && m.hp > 1) A.pic('⛑️', h.x, y - 32, 52)
        if (m.k === 'gold') A.pic('👑', h.x, y - 36, 44)
      }
      g.restore()
      if (m.hit > 0.2 && m.state === 'down' && m.k !== 'friend')
        for (let i = 0; i < 3; i++)
          A.pic(
            '⭐',
            h.x + Math.cos(c.elapsed / 120 + i * 2.1) * 34,
            h.y - 62 + Math.sin(c.elapsed / 120 + i * 2.1) * 8,
            18,
          )
    }
    if (king) {
      king.up = Math.min(1, king.up + dt * 2)
      king.hit = Math.max(0, king.hit - dt * 6)
      if (!king.done) king.x = 180 + Math.sin(c.elapsed / 600) * [20, 50, 78][d]
      const q = ease.back(king.up)
      // one big mound covers the small holes
      A.shade('#8fdc7d', '#6ac15f')
      for (let i = 0; i < 14; i++)
        A.line(
          [
            [strew(i, 350), 130 + strew(i, 400, 2)],
            [strew(i, 350) + 4, 120 + strew(i, 400, 2)],
          ],
          '#57ab4f',
          3,
        )
      A.dot(king.x, 424, 112, '#a87443', 36)
      body(king, king.x, king.y, 250 * q * (1 - king.hit * 0.07), king.hit || king.done)
      A.pic('👑', king.x, king.y - 92 * q, 84 * q, king.done ? 0.5 : 0)
      A.box(80, 84, 200, 15, '#00000045', 8)
      A.box(82, 86, (196 * Math.max(0, king.hp)) / king.full, 11, '#ff5a4d', 6)
    }
    if (hammer) {
      hammer.t += real * 6
      if (hammer.t > 1.3) hammer = null
      else A.pic('🔨', hammer.x + 26, hammer.y - 26, 74, mid(0.5, -0.75, Math.min(1, hammer.t * 2)))
    }
    A.end()
  }
}

// 4. A line into the deep: steer, hook and reel in
const sealife = [
  ['🐟', 5, 38, 0],
  ['🐠', 5, 38, 0],
  ['🦐', 10, 32, 0.16],
  ['🐡', 10, 46, 0.2],
  ['🦑', 15, 50, 0.34],
  ['🐢', 20, 58, 0.42],
  ['🐙', 25, 58, 0.58],
  ['🦈', 40, 84, 0.7],
  ['🐋', 50, 104, 0.82],
]
function fishGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    top = 128,
    deep = [1500, 2100, 2800][d],
    room = [3, 4, 5][d],
    casts = [4, 5, 5][d],
    hook = { x: 180, y: 0 },
    face = pick(['🐱', '🐻', '🐧', '🐼', '🐰'])
  let state = 'wait',
    depth = 0,
    fish = [],
    caught = [],
    cast = 0,
    cam = 0,
    zap = 0,
    speed = 0,
    flying = [],
    bucket = []
  A.scene(() => A.shade('#8fdcff', '#eafaff'))
  c.goal = [130, 210, 270][d]
  function stock() {
    fish = []
    for (let y = 130; y < deep; y += [62, 58, 52][d]) {
      const q = y / deep
      const r = Math.random()
      if (q > 0.12 && r < [0.07, 0.15, 0.22][d]) fish.push({ k: 'jelly', pic: '🪼', size: 52 })
      else if (r > 0.95) fish.push({ k: 'junk', pic: pick(['🥾', '🥫', '🧦']), size: 36, points: 0 })
      else {
        const [pic, points, size] = pick(sealife.filter((f) => f[3] <= q).slice(-4))
        fish.push({ k: 'fish', pic, points, size })
      }
      Object.assign(fish.at(-1), {
        y,
        x: 20 + rand(321),
        v: (26 + rand(50)) * (rand(2) ? 1 : -1) * (1 + d * 0.3),
        a: rand(7),
      })
    }
    fish.push({ k: 'fish', pic: '💎', points: 60, size: 48, y: deep - 30, x: 60 + rand(240), v: 0, a: 0 })
  }
  function ready() {
    state = 'wait'
    depth = 0
    caught = []
    hook.x = 180
    speed = 0
    stock()
    c.progress(c.endless ? cast + 1 + ' かいめ' : cast + 1 + ' / ' + casts + '　いとを たらそう')
  }
  ready()
  let tap = null
  A.drag(hook, [22, 0, 338, 0], 1.5)
  c.on(A.area, 'pointerdown', (e) => {
    if (c.over) return
    if (state === 'wait') {
      state = 'down'
      sound.splash()
      c.progress('🎣 0 / ' + room)
      tap = null
    } else tap = [e.clientX, c.elapsed]
  })
  // A short tap reels in early.
  c.on(window, 'pointerup', (e) => {
    if (state === 'down' && tap && Math.abs(e.clientX - tap[0]) < 7 && c.elapsed - tap[1] < 260) reel()
    tap = null
  })
  function reel() {
    state = 'up'
    sound.hop()
  }
  c.peek = () => ({ state, hook, fish, caught, depth, at: A, room })
  c.update = (real) => {
    const dt = A.tick(real)
    zap = Math.max(0, zap - dt)
    if (state === 'down') {
      speed += ([165, 205, 245][d] * c.pace - speed) * Math.min(1, dt * 3)
      depth += speed * dt
      if (depth >= deep) {
        depth = deep
        reel()
      }
    } else if (state === 'up') {
      speed += (-[330, 380, 430][d] - speed) * Math.min(1, dt * 3.4)
      depth += speed * dt
      if (depth <= 0) {
        depth = 0
        state = 'land'
        cast++
        land()
      }
    }
    const hy = top + depth
    cam += (Math.max(0, hy - 250) - cam) * Math.min(1, dt * 8)
    for (const f of fish) {
      if (f.got) continue
      f.x += f.v * dt
      if (f.x < 12 || f.x > 348) {
        f.v *= -1
        f.x = between(f.x, 12, 348)
      }
      if (state !== 'down' && state !== 'up') continue
      const far = Math.hypot(f.x - hook.x, top + f.y - hy - 8)
      if (far > f.size * 0.36 + 13) continue
      if (f.k === 'jelly') {
        if (zap || state === 'up') continue
        zap = 0.8
        sound.crash()
        A.shake(10)
        A.say('ビリビリ！', hook.x, hy - cam - 40, 30, '#ffe14d', '#6a3ab0')
        const lost = caught.pop()
        if (lost) lost.free = 1
        oops(c, 'ビリビリ！')
        reel()
      } else if (caught.length < room) {
        f.got = true
        caught.push(f)
        sound.pop(caught.length * 2)
        A.burst(hook.x, hy - cam, ['#fff', '#bdeaff'], 8, { round: true, power: 130 })
        A.say(
          f.k === 'junk' ? 'ゴミだ！' : '+' + f.points,
          hook.x,
          hy - cam - 30,
          f.points > 20 ? 34 : 24,
          f.points > 20 ? '#ffe14d' : '#fff',
          '#175a93',
          0.7,
        )
        c.progress('🎣 ' + caught.length + ' / ' + room)
        if (caught.length === room && state === 'down') {
          A.say('いっぱい！ あがるよ', 180, 120, 28, '#ffe14d', '#175a93')
          reel()
        }
      }
    }
    fish = fish.filter((f) => !f.got)
    A.begin()
    const y0 = top - cam,
      g = A.g
    // sky, boat and sea scroll with the hook
    if (y0 > A.y0 - 60) {
      A.cloud(84, y0 - 82, 0.9)
      A.cloud(300, y0 - 62, 0.7)
      A.dot(330, y0 + 6, 70, '#7ccf7e', 22)
    }
    const dark = Math.min(1, cam / 2400)
    const f = g.createLinearGradient(0, Math.max(A.y0, y0), 0, A.y1)
    f.addColorStop(0, `hsl(${199 + dark * 22} 78% ${58 - dark * 34}%)`)
    f.addColorStop(1, `hsl(${206 + dark * 28} 72% ${38 - dark * 25}%)`)
    g.fillStyle = f
    g.fillRect(A.x0 - 12, Math.max(A.y0 - 12, y0), A.x1 - A.x0 + 24, 700)
    for (let i = 0; i < 12; i++) {
      const y = ((((i * 97 - cam * 0.8 - c.elapsed / 30) % 640) + 640) % 640) + y0 * 0
      if (y > y0) A.dot((i * 67) % 360, y, 2 + (i % 3), '#ffffff3d')
    }
    for (let m = 1; m * 300 < deep + 200; m++) {
      const y = y0 + m * 300
      if (y > 0 && y < A.y1) {
        A.line(
          [
            [A.x0, y],
            [A.x0 + 26, y],
          ],
          '#ffffff70',
          3,
        )
        A.text(m * 10 + 'm', A.x0 + 48, y, 15, '#ffffffc0', null)
      }
    }
    const bed = y0 + deep + 46
    if (bed < A.y1 + 30) {
      A.box(A.x0 - 12, bed, 600, 300, '#d9b87a', 0)
      for (let i = 0; i < 6; i++) A.pic(['🪸', '🪨', '🌿'][i % 3], 20 + i * 66, bed - 6, 46)
    }
    for (const q of fish) {
      const y = y0 + q.y
      if (y < A.y0 - 60 || y > A.y1 + 60) continue
      A.dot(q.x, y, q.size * 0.66, '#ffffff2e', q.size * 0.56)
      A.pic(q.pic, q.x, y + Math.sin(c.elapsed / 300 + q.a) * 5, q.size, 0, q.v > 0)
    }
    // line and hook
    const tipX = 226,
      tipY = y0 - 46,
      hx = state === 'wait' || state === 'land' ? 226 : hook.x,
      sy = state === 'wait' || state === 'land' ? y0 + 8 : hy - cam
    g.strokeStyle = zap ? '#ffe14d' : '#ffffffd9'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(tipX, Math.max(tipY, A.y0 - 20))
    g.quadraticCurveTo(tipX + (hx - tipX) * 0.2, (Math.max(tipY, A.y0 - 20) + sy) / 2, hx, sy)
    g.stroke()
    caught.forEach((q, i) => {
      const a = Math.sin(c.elapsed / 70 + i) * 0.25
      A.pic(q.pic, hx + ((i % 2) * 2 - 1) * 13 * Math.min(1, i), sy + 20 + i * 17, q.size * 0.82, 1.57 + a)
    })
    A.hoop(hx, sy + 6, 9, '#3b4663', 5, 9, -0.2, 3.4)
    A.hoop(hx, sy + 6, 9, '#dfe7f2', 2.5, 9, -0.2, 3.4)
    A.dot(hx, sy - 5, 6, '#ff5a4d')
    if (y0 > A.y0 - 30) {
      const bob = Math.sin(c.elapsed / 500) * 3
      g.save()
      g.translate(150, y0 + bob)
      g.rotate(Math.sin(c.elapsed / 700) * 0.03)
      bucket.slice(-7).forEach((t, i) => A.pic(t, -62 + (i % 4) * 17, -24 - Math.floor(i / 4) * 15, 28, i))
      buddy(A, 20, -4, 84, face, '#ff8a3c', { right: 1.7, left: 0.5 })
      A.line(
        [
          [44, -44],
          [76, -46 - bob],
        ],
        '#8a5a33',
        4,
      )
      A.shape(
        [
          [-92, -22],
          [92, -22],
          [66, 18],
          [-70, 18],
        ],
        '#e0574a',
      )
      A.box(-96, -28, 192, 11, '#fff', 5)
      g.restore()
      const w = []
      for (let x = A.x0 - 10; x < A.x1 + 12; x += 12)
        w.push([x, y0 + 8 + Math.sin(x / 24 + c.elapsed / 400) * 3])
      A.line(w, '#ffffffd0', 5)
    }
    flying = flying.filter((q) => {
      q.t += dt * 1.5
      if (q.t < 0) return true
      if (q.t >= 1) {
        bucket.push(q.pic)
        sound.coin()
        if (q.points) {
          well(c, q.points)
          A.say('+' + q.points, 110, y0 - 60, 30, '#ffe14d', '#175a93', 0.6)
        }
        return false
      }
      const t = ease.inout(q.t)
      A.pic(q.pic, mid(226, 100, t), mid(y0 + 20, y0 - 20, t) - Math.sin(t * 3.14) * 110, q.size, t * 7)
      return true
    })
    if (state === 'wait' && !c.over) {
      A.g.globalAlpha = 0.6 + Math.sin(c.elapsed / 220) * 0.4
      A.text('タッチで いとを たらす', 180, 330, 26, '#fff', '#175a93')
      A.g.globalAlpha = 1
      A.text('ふかい ところに おおきい さかな！', 180, 372, 17, '#fff', '#175a93')
    } else if (state === 'down' && depth < 420)
      A.text('← ゆびで うごかす →　タッチで ひきあげ', 180, 520, 15, '#fff', '#175a93')
    A.end()
  }
  function land() {
    const got = caught.slice()
    if (!got.length) A.say('からっぽ…', 180, 250, 30, '#fff', '#5b6785')
    else if (got.length === room) {
      A.say('たいりょう！', 180, 260, 42, '#ffe14d', '#175a93', 1.4)
      A.party()
    }
    got.forEach((q, i) => flying.push({ ...q, t: -i * 0.4 }))
    caught = []
    c.later(900 + got.length * 300, () => {
      if (c.over) return
      if (cast === casts && !c.endless) return c.end()
      ready()
    })
  }
}

// 5. A running adventure: jump, stomp, bounce
function runGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    floor = 436,
    base = [190, 232, 276][d],
    goal = base * [34, 40, 44][d],
    hero = { x: 92, y: floor, v: 0, jumps: 0, hurt: 0, star: 0, a: 0, ground: true },
    face = varied('hero', [
      '🐇',
      '🐕',
      '🐈',
      '🐖',
      '🐑',
      '🐘',
      '🦘',
      '🦔',
      '🐿️',
      '🐓',
      '🐒',
      '🐅',
      '🦙',
      '🦊',
    ]),
    foes = ['🐌', '🦀', '🐛', '🪲', '🐢']
  A.scene(() => {
    A.shade('#78ceff', '#fdf6d6')
  })
  let dist = 0,
    things = [],
    pits = [],
    next = 560,
    hold = false,
    lives = 3,
    done = false,
    last = ''
  c.goal = [150, 230, 320][d]
  function jump() {
    if (done || c.over) return
    if (hero.jumps < (d === 2 ? 2 : 1)) {
      hero.v = -560
      hero.jumps++
      hero.ground = false
      sound.hop()
      A.burst(hero.x, hero.y, '#fff', 5, { power: 90, round: true, gravity: 0 })
    }
  }
  holding(
    A.area,
    c,
    () => {
      hold = true
      jump()
    },
    () => (hold = false),
  )
  const coins = (x, list) => list.forEach(([a, b]) => things.push({ k: 'coin', x: x + a, y: floor - b }))
  function piece() {
    const list = d
      ? ['rock', 'foe', 'pit', 'spring', 'cloud', 'bird', 'two', 'foes']
      : ['rock', 'foe', 'pit', 'spring', 'cloud']
    let k = pick(list.filter((x) => x !== last))
    last = k
    const x = next
    if (k === 'rock' || k === 'two') {
      things.push({ k: 'rock', x: x + 90, y: floor - 16, pic: pick(['🪨', '🌵', '🪵']) })
      if (k === 'two') things.push({ k: 'rock', x: x + 126, y: floor - 16, pic: '🪨' })
      coins(x, [
        [36, 74],
        [68, 112],
        [104, 122],
        [140, 112],
        [172, 74],
      ])
      next += 300
    } else if (k === 'foe' || k === 'foes') {
      things.push({ k: 'foe', x: x + 130, y: floor - 17, pic: pick(foes) })
      if (k === 'foes') things.push({ k: 'foe', x: x + 240, y: floor - 17, pic: pick(foes) })
      next += k === 'foes' ? 380 : 290
    } else if (k === 'pit') {
      const w = [84, 104, 128][d]
      pits.push([x + 80, x + 80 + w])
      coins(x + 80 + w / 2, [
        [-40, 84],
        [0, 112],
        [40, 84],
      ])
      next += 320
    } else if (k === 'spring') {
      things.push({ k: 'spring', x: x + 90, y: floor - 16, squash: 0 })
      coins(x, [
        [130, 170],
        [160, 220],
        [196, 246],
        [232, 246],
        [268, 220],
        [298, 170],
      ])
      if (rand(3) === 0) things.push({ k: 'star', x: x + 214, y: floor - 290 })
      next += 430
    } else if (k === 'cloud') {
      things.push({ k: 'cloud', x: x + 150, y: floor - 92, w: 150 })
      coins(x + 90, [
        [10, 122],
        [44, 122],
        [78, 122],
        [112, 122],
      ])
      things.push({ k: 'rock', x: x + 170, y: floor - 16, pic: '🌵' })
      next += 400
    } else if (k === 'bird') {
      things.push({ k: 'bird', x: x + 210, y: floor - 104, a: rand(7) })
      coins(x + 130, [
        [0, 20],
        [34, 20],
        [68, 20],
        [102, 20],
      ])
      next += 340
    }
    next += rand(50)
  }
  function hurt(msg) {
    if (hero.hurt > 0 || hero.star > 0) return
    hero.hurt = 1.5
    sound.crash()
    A.shake(10)
    A.burst(hero.x, hero.y - 20, ['#ffd23c', '#fff'], 10, { token: '⭐', size: 14 })
    if (d && !c.endless) lives--
    oops(c, msg)
    if (!lives && !done) {
      done = true
      A.say('ここまで！', 180, 200, 40)
      c.rating = dist > goal * 0.5 ? 2 : 1
      c.later(1100, c.end)
    }
  }
  c.peek = () => ({ hero, things, pits, dist, floor, goal })
  c.update = (real) => {
    const dt = A.tick(real)
    while (next < dist + 700 && (c.endless || next < goal - 260)) piece()
    const speed =
      base * (hero.hurt > 1 ? 0.55 : hero.star > 0 ? 1.2 : 1) * (1 + (c.pace - 1) * 0.5) * (done ? 0 : 1)
    dist += speed * dt
    hero.hurt -= dt
    hero.star -= dt
    const x = dist + hero.x,
      before = hero.y
    if (!hero.ground) hero.v += (hold && hero.v < 0 ? 980 : 1750) * dt
    hero.y += hero.v * dt
    const pit = pits.some(([a, b]) => x > a + 8 && x < b - 8)
    let under = pit ? Infinity : floor
    for (const o of things)
      if (o.k === 'cloud' && Math.abs(o.x - x) < o.w / 2 + 6 && before <= o.y - 9)
        under = Math.min(under, o.y - 10)
    if (hero.v >= 0 && hero.y >= under && before <= under + 12) {
      if (!hero.ground && hero.v > 200)
        A.burst(hero.x, under, '#fff', 4, { power: 70, round: true, gravity: 0 })
      hero.y = under
      hero.v = 0
      hero.jumps = 0
      hero.ground = true
    } else if (hero.y < under) {
      hero.ground = false
      if (!hero.jumps && before < hero.y) hero.jumps = hero.jumps || 0
    }
    if (hero.y > A.y1 + 30) {
      // A bubble lifts a fallen runner out of the pit.
      hero.hurt = 0
      hero.star = 0
      hurt('おっこちた！')
      hero.y = 200
      hero.v = 0
      dist += 90
    }
    for (const o of things) {
      o.sx = o.x - dist
      if (o.k === 'foe' && !o.flat) o.x -= 26 * dt
      if (o.done || done || o.k === 'cloud') continue
      const dx = Math.abs(o.sx - hero.x),
        dy = hero.y - 20 - o.y
      if (o.k === 'coin') {
        if (dx < 27 && Math.abs(dy) < 34) {
          o.done = o.gone = true
          gain(c, 5)
          c.streak++
          sound.coin()
          A.burst(o.sx, o.y, '#ffd23c', 5, { power: 90 })
        }
      } else if (o.k === 'star' && dx < 32 && Math.abs(dy) < 44) {
        o.done = o.gone = true
        hero.star = 5
        well(c, 20)
        jingle()
        A.say('むてき！', 180, 190, 40, '#ffe14d', '#d4487b')
      } else if (o.k === 'spring' && dx < 32 && hero.v >= 0 && hero.y > floor - 36) {
        hero.v = -830
        hero.ground = false
        hero.jumps = 1
        o.squash = 1
        o.done = true
        sound.hop()
        A.say('びよーん！', hero.x + 30, 330, 24)
      } else if (o.k === 'foe' && dx < 32 && dy > -44) {
        if (hero.star > 0 || (hero.v > 60 && hero.y < o.y + 10)) {
          o.done = o.flat = true
          hero.v = -430
          hero.ground = false
          hero.jumps = 1
          well(c, 10)
          sound.thud()
          A.say('ふんだ！ +10', o.sx, o.y - 40, 22, '#ffe14d', '#8a4a24', 0.6)
          A.burst(o.sx, o.y, '#fff', 8)
        } else if (dy > -18) {
          o.done = true
          hurt('ぶつかった！')
        }
      } else if (o.k === 'rock' && dx < 27 && dy > -30) {
        o.done = true
        if (hero.star > 0) {
          o.gone = true
          gain(c, 5)
          A.burst(o.sx, o.y, '#9a8f86', 12)
          sound.crash()
        } else hurt('ぶつかった！')
      } else if (o.k === 'bird' && dx < 28 && Math.abs(dy) < 30) {
        o.done = true
        hurt('ぶつかった！')
      }
    }
    things = things.filter((o) => o.x - dist > -120 && !o.gone)
    pits = pits.filter((p) => p[1] - dist > -40)
    const pole = goal - dist
    if (!c.endless && !done && pole <= hero.x) {
      done = true
      const high = between((floor - hero.y) / 150, 0, 1)
      well(c, 20 + Math.round(high * 8) * 10)
      A.say(high > 0.7 ? 'さいこうの ゴール！' : 'ゴール！', 180, 190, 36, '#ffe14d', '#2a7a4a', 1.5)
      A.party()
      jingle()
      c.rating = c.miss < 2 ? 3 : c.miss < 5 ? 2 : 1
      c.later(1700, c.end)
    }
    c.progress(
      c.endless
        ? Math.floor(dist / 20) + ' m'
        : (d ? '❤️'.repeat(lives) : '🏁') +
            ' ' +
            Math.min(100, Math.floor((dist / (goal - hero.x)) * 100)) +
            '%',
    )
    A.begin()
    const sun = Math.min(1, dist / goal)
    A.dot(300, 92, 34, '#fff2a8')
    for (let i = 0; i < 4; i++) A.cloud(A.x1 + 60 - ((dist * 0.1 + i * 145) % 580), 84 + (i % 3) * 44, 0.9)
    for (const [q, y, r, color] of [
      [0.18, 420, 130, '#bfe7ae'],
      [0.38, 446, 92, '#9ddb8d'],
    ])
      for (let i = -1; i < 7; i++)
        A.dot(
          i * r - ((dist * q) % r) + 30,
          y,
          r * 0.78,
          color,
          r * (0.72 + ((((i + Math.floor((dist * q) / r)) % 3) + 3) % 3) * 0.1),
        )
    // ground with its holes
    let from = A.x0 - 20
    const cut = [...pits.map(([a, b]) => [a - dist, b - dist]), [A.x1 + 20, A.x1 + 20]].filter(
      (p) => p[0] < A.x1 + 21,
    )
    for (const [a, b] of cut) {
      if (a > from) {
        A.box(from, floor, a - from, 220, '#c98a55', 0)
        A.box(from, floor - 2, a - from, 20, '#73cf5e', 5)
        A.box(from, floor + 14, a - from, 5, '#58b348', 0)
      }
      from = Math.max(from, b)
    }
    for (let i = 0; i < 9; i++) {
      const wx = Math.floor((dist + A.x0) / 60) * 60 + i * 60,
        sx = wx - dist
      if (!pits.some(([a, b]) => wx > a - 12 && wx < b + 12))
        A.dot(sx, floor + 48 + ((wx * 7) % 40), 7, '#a96c3c', 5)
    }
    for (const o of things) {
      if (o.sx > A.x1 + 120) continue
      if (o.k === 'cloud') {
        for (let i = 0; i < 5; i++) A.dot(o.sx - o.w / 2 + 15 + i * 30, o.y + 4, 21, '#fff', 15)
        A.box(o.sx - o.w / 2, o.y - 9, o.w, 16, '#fff', 8)
      } else if (o.k === 'coin') A.pic('🪙', o.sx, o.y, 30, 0, false, Math.cos(c.elapsed / 180 + o.x / 40))
      else if (o.k === 'star') A.pic('🌟', o.sx, o.y, 46 + Math.sin(c.elapsed / 120) * 5)
      else if (o.k === 'foe')
        A.pic(
          o.pic,
          o.sx,
          o.y + (o.flat ? 12 : 0),
          42,
          0,
          false,
          1,
          o.flat ? 0.25 : 1 + Math.sin(c.elapsed / 110) * 0.06,
        )
      else if (o.k === 'bird') A.pic('🐦', o.sx, o.y + Math.sin(c.elapsed / 220 + o.a) * 6, 44)
      else if (o.k === 'spring') {
        o.squash = Math.max(0, o.squash - dt * 4)
        A.pic('🍄', o.sx, o.y - 4 + o.squash * 10, 50, 0, false, 1 + o.squash * 0.3, 1 - o.squash * 0.45)
      } else A.pic(o.pic, o.sx, o.y, 44)
    }
    if (!c.endless && pole < A.x1 + 80) {
      A.box(pole - 4, floor - 190, 8, 190, '#f5f7fb', 4, '#93a2bd', 1.5)
      A.dot(pole, floor - 194, 9, '#ffd23c')
      A.shape(
        [
          [pole + 4, floor - 184],
          [pole + 58, floor - 166],
          [pole + 4, floor - 146],
        ],
        '#ff5a4d',
      )
    }
    const blink = hero.hurt > 0 && Math.floor(hero.hurt * 12) % 2
    if (!blink) {
      if (hero.star > 0)
        for (let i = 0; i < 3; i++)
          A.hoop(hero.x, hero.y - 24, 30 + i * 5, festive[(Math.floor(c.elapsed / 70) + i) % 6], 4)
      const hop = hero.ground && !done ? Math.abs(Math.sin(dist / 24)) * 7 : 0
      A.dot(hero.x, Math.min(floor, pit ? 999 : floor) + 2, 20, '#3a5a3330', 5)
      A.pic(
        face,
        hero.x,
        hero.y - 23 - hop,
        54,
        hero.ground ? Math.sin(dist / 24) * 0.1 : between(hero.v / 1500, -0.35, 0.35),
        true,
        hero.ground ? 1 : 0.94,
        hero.ground ? 1 : 1.08,
      )
    }
    if (c.elapsed < 4600)
      A.text(
        d === 2 ? 'タッチで ジャンプ（２かい できるよ）' : 'タッチで ジャンプ。ながく おすと たかいよ',
        180,
        528,
        16,
        '#fff',
        '#8a5a33',
      )
    A.end()
  }
}

// 6. Five gadgets to stop at the right moment
function stopGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    total = [6, 8, 10][d]
  A.scene(() => {
    A.shade('#ffe9a8', '#ffc9a8')
    for (let i = 0; i < 14; i++) {
      const a = (i * 6.283) / 14
      A.shape(
        [
          [180, 290],
          [180 + Math.cos(a) * 700, 290 + Math.sin(a) * 700],
          [180 + Math.cos(a + 0.22) * 700, 290 + Math.sin(a + 0.22) * 700],
        ],
        '#ffffff40',
      )
    }
    A.box(24, 110, 312, 330, '#ffffffe0', 30, '#ffb56b', 5)
  })
  let kind,
    t,
    v,
    center,
    half,
    locked,
    fall,
    step = 0,
    press = 0,
    score,
    word
  const drink = [
    ['#ffa63d', 'オレンジ'],
    ['#ff6682', 'いちご'],
    ['#9373e4', 'ぶどう'],
    ['#61cd82', 'メロン'],
  ]
  let flavour
  const names = {
    bar: 'ほしを みどりで とめよう',
    dial: 'はりを みどりで とめよう',
    balloon: 'せんの おおきさで とめよう',
    juice: 'せんまで いれよう',
    drop: 'まとの うえで おとそう',
  }
  const done = turns(
    c,
    total,
    () => {
      kind = varied('gadget', Object.keys(names))
      flavour = pick(drink)
      half = Math.max(0.045, [0.15, 0.1, 0.07][d] - Math.min(step, 14) * 0.002)
      center = {
        bar: 0.2 + Math.random() * 0.6,
        dial: Math.random(),
        balloon: 0.5 + Math.random() * 0.36,
        juice: 0.45 + Math.random() * 0.4,
        drop: 0.25 + Math.random() * 0.5,
      }[kind]
      t = 0
      v = 0
      locked = false
      fall = 0
      score = 0
      word = ''
    },
    1250,
  )
  const speed = () => [0.42, 0.58, 0.8][d] * (1 + Math.min(step, 12) * 0.035) * c.pace
  function stop() {
    if (locked || c.over) return
    press = 1
    if (t < 0.12) return
    locked = true
    let off = Math.abs(v - center)
    if (kind === 'dial') off = Math.min(off, 1 - off)
    step++
    const judge = () => {
      const perfect = off < half * 0.28
      if (off <= half) {
        word = perfect ? 'ぴったり！！' : 'おみごと！'
        A.say(word, 180, 84, perfect ? 42 : 34, '#ffe14d', '#d4487b', 1.1)
        perfect ? A.party() : A.burst(180, 290, festive, 18, { power: 280 })
        A.shake(perfect ? 9 : 4)
        perfect ? jingle() : sound.coin()
        done(true, perfect ? 15 : 10)
      } else {
        const near = off < half * 1.7
        A.say(near ? 'おしい！' : 'ざんねん！', 180, 84, 34, '#fff', '#5b6785', 1)
        done(false, 0, near ? 'おしい！' : 'ざんねん！')
      }
    }
    sound.knock()
    if (kind === 'drop') c.later(430, judge)
    else judge()
  }
  c.on(A.area, 'pointerdown', stop)
  c.on(document, 'keydown', (e) => e.code === 'Space' && !e.repeat && stop())
  c.peek = () => ({ kind, v, center, half, locked, stop })
  const green = '#43c76b',
    draws = {
      bar() {
        A.box(50, 262, 260, 44, '#e6ebf5', 22, '#b9c5da', 3)
        A.box(50 + 260 * (center - half), 262, 520 * half, 44, green, 10)
        A.box(50 + 260 * (center - half * 0.28), 262, 520 * half * 0.28, 44, '#a5f0b6', 4)
        A.pic('⭐', 50 + 260 * v, 284, 56, t * 2)
      },
      dial() {
        const g = A.g,
          at = (q) => q * 6.283 - 1.571
        A.dot(180, 278, 118, '#e6ebf5')
        g.fillStyle = green
        g.beginPath()
        g.moveTo(180, 278)
        g.arc(180, 278, 118, at(center - half), at(center + half))
        g.fill()
        g.fillStyle = '#a5f0b6'
        g.beginPath()
        g.moveTo(180, 278)
        g.arc(180, 278, 118, at(center - half * 0.28), at(center + half * 0.28))
        g.fill()
        A.hoop(180, 278, 118, '#8fa0bf', 7)
        for (let i = 0; i < 12; i++)
          A.dot(180 + Math.cos(i * 0.5236) * 104, 278 + Math.sin(i * 0.5236) * 104, 4, '#8fa0bf')
        const a = at(v)
        A.line(
          [
            [180 - Math.cos(a) * 20, 278 - Math.sin(a) * 20],
            [180 + Math.cos(a) * 96, 278 + Math.sin(a) * 96],
          ],
          '#ff5a4d',
          10,
        )
        A.dot(180, 278, 15, '#ff5a4d')
        A.dot(180, 278, 6, '#fff')
      },
      balloon() {
        const r = 24 + v * 104
        A.hoop(180, 276, 24 + center * 104, green, half * 208, undefined)
        A.g.globalAlpha = 0.9
        A.dot(180, 276, r, '#ff6b86')
        A.g.globalAlpha = 1
        A.dot(180 - r * 0.38, 276 - r * 0.42, r * 0.14, '#ffffffc0', r * 0.22)
        for (const s of [-1, 1]) A.dot(180 + s * r * 0.26, 276, r * 0.06 + 1, '#33304d', r * 0.1 + 1)
        A.hoop(180, 276 + r * 0.16, r * 0.14, '#33304d', 3, r * 0.1, 0.2, 2.94)
        A.hoop(180, 276, 24 + center * 104, '#1f9a4a', 3)
      },
      juice() {
        const y = (q) => 408 - q * 216
        A.box(110, 190, 140, 222, '#f2f7ff', 14)
        A.box(116, y(v), 128, 408 - y(v), flavour[0], 8)
        if (!locked) A.box(172, 128, 16, y(v) - 126, flavour[0], 6)
        for (let i = 0; i < 5; i++)
          A.dot(
            130 + i * 24,
            y(v) + 14 + ((c.elapsed / 30 + i * 31) % Math.max(20, 400 - y(v))) * 0.5,
            3,
            '#ffffff80',
          )
        A.box(110, y(center + half), 140, half * 432, green + '66', 0)
        A.line(
          [
            [104, y(center)],
            [256, y(center)],
          ],
          '#1f9a4a',
          4,
        )
        A.box(110, 184, 140, 228, '', 16, '#8fb3d9', 7)
        A.box(150, 116, 60, 20, '#8fa0bf', 8)
      },
      drop() {
        const x = 50 + 260 * v,
          tx = 50 + 260 * center
        A.box(40, 404, 280, 10, '#c98a55', 5)
        A.dot(tx, 402, 260 * half, green, 9)
        A.dot(tx, 402, 260 * half * 0.3, '#fff', 5)
        A.pic('🚁', x, 168, 72)
        A.pic('🎁', locked ? x : x, 212 + 172 * fall * fall, 40)
        if (!locked)
          A.line(
            [
              [x, 196],
              [x, 212],
            ],
            '#5b6785',
            3,
          )
      },
    }
  c.update = (real) => {
    const dt = A.tick(real)
    press = Math.max(0, press - real * 5)
    if (!locked && !c.over) {
      t += dt * speed()
      if (kind === 'bar' || kind === 'drop') v = (1 - Math.cos(t * 3.4)) / 2
      else if (kind === 'dial') v = (t * 0.72) % 1
      else {
        // It fills up, and starts again when it is too full.
        v = t * 0.78
        if (v > 1.02) {
          kind === 'balloon'
            ? (noise(1900, 0.12, 0.2), A.burst(180, 276, '#ff6b86', 20, { power: 300 }))
            : sound.splash()
          t = v = 0
        }
      }
    } else if (kind === 'drop' && locked) fall = Math.min(1, fall + dt * 2.5)
    A.begin()
    draws[kind]()
    A.text(names[kind], 180, 140 - (kind === 'juice' || kind === 'drop' ? 66 : 0), 20, '#5a4a3a', null)
    const y = 482 + press * 7
    A.box(70, 462, 220, 66, '#c2502c', 33)
    A.box(70, y - 30, 220, 60, locked ? '#ffb08f' : '#ff7a45', 30)
    A.text('ストップ！', 180, y, 27, '#fff', '#c2502c')
    A.end()
  }
}

// 7. Drums for two, three or four lanes, with long notes
function beatGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    lanes = d + 2,
    wide = 340 / lanes,
    line = 438,
    windowMs = [300, 190, 135][d],
    tints = ['#ff6b86', '#ffc22e', '#43c76b', '#3ea6ff'],
    flash = seq(lanes, () => 0),
    fall = [0.2, 0.27, 0.34][d],
    drums = ['🐻', '🐰', '🐸', '🐼']
  const [name, melody, lengths] = varied('tunes', tunes),
    count = [28, 52, 76][d],
    known = lengths.length === melody.length
  let beats = [],
    time = 2400,
    perfect = 0,
    combo = 0,
    best = 0,
    held = new Map(),
    pulse = 0
  for (let i = 0; i < count; i++) {
    const p = +melody[i % melody.length],
      beat = lengths[i % lengths.length],
      gap = known
        ? Math.max([820, 470, 330][d], beat * [860, 660, 540][d])
        : Math.max([820, 470, 330][d], beat * [900, 640, 500][d])
    let lane = Math.min(lanes - 1, Math.floor((p / 8) * lanes))
    if (beats.length && beats.at(-1).lane === lane && beats.at(-1).p !== p) lane = (lane + 1) % lanes
    beats.push({ time, lane, p, hold: d && beat >= 1.5 && gap > 620 ? gap - 260 : 0, state: '' })
    // the hard level adds a second drum now and then
    if (d === 2 && i % 8 === 7)
      beats.push({ time, lane: (lane + 2) % lanes, p: (p + 2) % 8, hold: 0, state: '' })
    time += gap
  }
  const notesTotal = beats.length
  c.goal = notesTotal * 10
  c.progress('🎵 ' + name)
  A.scene(() => {
    A.shade('#4b2f8f', '#c65fb8')
    for (let i = 0; i < 50; i++) A.dot((i * 83) % 372, (i * 137) % 430, 1 + (i % 3), '#ffffff80')
    for (let i = 0; i < lanes; i++) A.box(10 + i * wide + 2, A.y0 - 10, wide - 4, 640, tints[i] + '30', 10)
  })
  const mid0 = (i) => 10 + (i + 0.5) * wide
  function judge(b, off) {
    const fine = off < windowMs * 0.4
    if (fine) perfect++
    combo++
    best = Math.max(best, combo)
    well(c, fine ? 12 : 8)
    c.streak = combo
    A.say(
      fine ? 'ぴったり！' : 'いいね！',
      mid0(b.lane),
      line - 52,
      21,
      fine ? '#ffe14d' : '#fff',
      '#5b2a8a',
      0.5,
    )
    A.burst(mid0(b.lane), line, [tints[b.lane], '#fff'], fine ? 12 : 6)
    A.ring(mid0(b.lane), line, tints[b.lane], 58)
  }
  function hit(lane, id) {
    flash[lane] = 1
    noise(260, 0.09, 0.16)
    const b = beats.find((b) => b.lane === lane && !b.state && b.time - c.elapsed < windowMs)
    if (!b) return sound.drop()
    const off = Math.abs(b.time - c.elapsed)
    note(notes[b.p], b.hold ? 0.5 : 0.3, 'triangle', 0.18)
    judge(b, off)
    b.state = b.hold ? 'held' : 'done'
    if (b.hold) held.set(id, b)
  }
  function lift(id) {
    const b = held.get(id)
    if (!b) return
    held.delete(id)
    if (b.state !== 'held') return
    b.state = 'done'
    if (c.elapsed > b.time + b.hold * 0.6) {
      gain(c, 6)
      A.say('ながーい！', mid0(b.lane), line - 70, 21, '#ffe14d', '#5b2a8a', 0.5)
    }
  }
  c.on(A.area, 'pointerdown', (e) => {
    const [x] = A.at(e)
    hit(between(Math.floor((x - 10) / wide), 0, lanes - 1), e.pointerId)
  })
  for (const type of ['pointerup', 'pointercancel']) c.on(window, type, (e) => lift(e.pointerId))
  c.on(document, 'keydown', (e) => {
    const i = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'].indexOf(e.code)
    if (i >= 0 && i < lanes && !e.repeat) hit(i, e.code)
  })
  c.on(document, 'keyup', (e) => lift(e.code))
  let ending = false
  c.peek = () => ({ beats, lanes, at: A, mid: mid0 })
  c.update = (real) => {
    A.tick(real)
    for (let i = 0; i < lanes; i++) flash[i] = Math.max(0, flash[i] - real * 5)
    pulse = Math.max(0, pulse - real * 3)
    for (const b of beats) {
      if (!b.rung && b.time <= c.elapsed) {
        b.rung = true
        pulse = 1
        note(notes[b.p] / 4, 0.2, 'sine', 0.12)
      }
      if (!b.state && c.elapsed > b.time + windowMs) {
        b.state = 'miss'
        combo = c.streak = 0
        // keep the tune going, softly
        note(notes[b.p], 0.16, 'sine', 0.04)
      }
      if (b.state === 'held') {
        if (rand(4) === 0) A.burst(mid0(b.lane), line, tints[b.lane], 1, { power: 120 })
        if (c.elapsed > b.time + b.hold) {
          b.state = 'done'
          gain(c, 6)
          A.say('ながーい！', mid0(b.lane), line - 70, 21, '#ffe14d', '#5b2a8a', 0.5)
        }
      }
    }
    if (!ending && beats.every((b) => b.state && b.state !== 'held')) {
      ending = true
      const got = beats.filter((b) => b.state === 'done').length,
        q = got / notesTotal
      c.rating = q > 0.85 ? 3 : q > 0.5 ? 2 : 1
      A.say(
        got === notesTotal ? 'ぜんぶ たたけた！' : 'さいこう ' + best + ' れんぞく！',
        180,
        240,
        32,
        '#ffe14d',
        '#5b2a8a',
        1.6,
      )
      A.party()
      jingle()
      c.later(1800, c.end)
    }
    A.begin()
    for (let i = 0; i < lanes; i++)
      if (flash[i]) {
        A.g.globalAlpha = flash[i] * 0.5
        A.box(10 + i * wide + 2, A.y0 - 10, wide - 4, line - A.y0 + 10, tints[i], 10)
        A.g.globalAlpha = 1
      }
    A.box(10, line - 4, 340, 8, '#ffffffc0', 4)
    const r = Math.min(34, wide * 0.38)
    for (const b of [...beats].reverse()) {
      if (b.state === 'done' || b.state === 'miss') continue
      const x = mid0(b.lane),
        y = b.state === 'held' ? line : line - (b.time - c.elapsed) * fall
      if (y < A.y0 - 60) continue
      if (b.hold) {
        const end = line - (b.time + b.hold - c.elapsed) * fall
        A.box(x - 13, end, 26, Math.max(0, y - end), tints[b.lane] + 'c0', 13, '#fff', 2)
      }
      A.dot(x, y + 3, r, '#00000033')
      A.dot(x, y, r, tints[b.lane])
      A.dot(x, y, r * 0.72, '#ffffffd9')
      A.pic('🎵', x, y, r * 0.95)
    }
    for (let i = 0; i < lanes; i++) {
      const x = mid0(i),
        q = r * (1.12 + pulse * 0.06) * (1 - flash[i] * 0.14)
      A.hoop(x, line, r + 5, '#fff', 4)
      A.box(x - q, 474, q * 2, 46, tints[i], 9, '#ffffff', 3)
      A.dot(x, 476, q, '#fff', 13)
      A.pic(drums[i], x, 506, 42 * (1 + flash[i] * 0.25))
    }
    if (combo > 2) {
      A.text(combo, 180, 96, 46, '#ffe14d', '#5b2a8a')
      A.text('れんぞく', 180, 130, 17, '#fff', '#5b2a8a')
    }
    if (c.elapsed < 3200) A.text('まるが せんに きたら たたこう！', 180, 220, 21, '#fff', '#5b2a8a')
    A.end()
  }
}

// 8. A small shooting trip with a boss at the end
function spaceGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    ship = { x: 180, y: 440, power: 1, safe: 0, last: 180, lean: 0 },
    craft = varied('craft', ['🚀', '🛸', '🚀']),
    span = [30, 36, 42][d]
  A.scene(() => {
    A.shade('#1b1d4d', '#5a3f9e')
    A.dot(300, 110, 46, '#ff9f7a')
    A.hoop(300, 110, 68, '#ffd9a8', 6, 15)
    A.dot(300, 96, 42, '#ff9f7a', 30)
    A.dot(56, 330, 24, '#7ad0ff')
  })
  let shots = [],
    foes = [],
    items = [],
    bullets = [],
    gun = 0,
    next = 0.8,
    boss = null,
    clock = 0,
    down = 0,
    over = false
  c.goal = [260, 420, 600][d]
  c.progress('じどうで うつよ')
  A.drag(ship, [24, 250, 336, 520], 1.45)
  function crash(msg) {
    if (ship.safe > 0 || over) return
    ship.safe = 1.7
    ship.power = Math.max(1, ship.power - 1)
    sound.crash()
    A.shake(12)
    A.burst(ship.x, ship.y, ['#ff7a2e', '#ffd23c', '#fff'], 18)
    A.say('いてっ！', ship.x, ship.y - 50, 26)
    oops(c, msg)
  }
  function broke(f) {
    f.gone = true
    down++
    well(c, f.points)
    sound.thud()
    A.burst(f.x, f.y, f.k === 'rock' ? ['#b6a79a', '#fff'] : ['#ffd23c', '#ff7a9c', '#fff'], 12, {
      power: 220,
    })
    A.say('+' + f.points, f.x, f.y, 20, '#ffe14d', '#3a2a7a', 0.5)
    if (f.k === 'rock' && f.r > 27)
      for (const s of [-1, 1])
        foes.push({
          k: 'rock',
          x: f.x + s * 12,
          y: f.y,
          r: 17,
          hp: 1,
          v: f.v * 1.15,
          u: s * 55,
          a: 0,
          points: 5,
          hit: 0,
        })
    else if (rand(7) === 0 || f.k === 'ufo')
      items.push({ k: !boss && ship.power < 4 && rand(2) ? 'power' : 'star', x: f.x, y: f.y })
  }
  c.peek = () => ({ ship, foes, bullets, items, boss, at: A })
  c.update = (real) => {
    const dt = A.tick(real)
    clock += dt
    ship.safe -= dt
    ship.lean +=
      (between((ship.x - ship.last) / Math.max(dt, 0.008) / 900, -0.4, 0.4) - ship.lean) *
      Math.min(1, dt * 10)
    ship.last = ship.x
    if (!over && !c.over && (gun -= dt) <= 0) {
      gun = 0.21
      note(1100, 0.05, 'square', 0.018, 0, 500)
      const spread = [[0], [-9, 9], [-12, 0, 12], [-18, -6, 6, 18]][ship.power - 1]
      for (const q of spread) shots.push({ x: ship.x + q, y: ship.y - 32, u: q * (ship.power > 2 ? 4 : 0.5) })
    }
    if (!boss && !over && !c.over && (next -= dt) <= 0) {
      const late = Math.min(1, clock / span)
      next = (mid([1.0, 0.75, 0.56][d], [0.66, 0.48, 0.36][d], late) * (0.7 + Math.random() * 0.6)) / c.pace
      const r = Math.random()
      if (r < 0.24)
        foes.push({
          k: 'ufo',
          x: 40 + rand(280),
          y: -30,
          x0: 0,
          r: 24,
          hp: 2,
          v: [70, 90, 115][d],
          a: rand(7),
          fire: 0.9 + Math.random(),
          points: 20,
          hit: 0,
        })
      else
        foes.push({
          k: 'rock',
          x: 24 + rand(312),
          y: -40,
          r: pick([18, 18, 32]),
          v: [95, 130, 168][d] * (0.8 + Math.random() * 0.5),
          u: (Math.random() - 0.5) * 40,
          a: rand(7),
          points: 10,
          hit: 0,
        })
      const f = foes.at(-1)
      if (f.k === 'rock') f.hp = f.r > 27 ? 3 : 1
      if (!c.endless && clock > span) {
        boss = { x: 180, y: -90, hp: [34, 60, 90][d], full: [34, 60, 90][d], fire: 1.6, hit: 0, t: 0 }
        A.say('ボスが きた！', 180, 220, 40, '#ff7a6b', '#2a1a5a', 1.5)
        sound.crash()
        c.progress('ボスを たおそう！')
      }
    }
    for (const s of shots) {
      s.y -= 620 * dt
      s.x += s.u * dt
      for (const f of foes)
        if (!f.gone && !s.gone && Math.hypot(f.x - s.x, f.y - s.y) < f.r + 6) {
          s.gone = true
          f.hit = 1
          if (--f.hp <= 0) broke(f)
          else A.burst(s.x, s.y, '#fff', 3, { power: 90 })
        }
      if (
        boss &&
        !over &&
        !s.gone &&
        boss.y > 40 &&
        Math.abs(boss.x - s.x) < 62 &&
        Math.abs(boss.y - s.y) < 46
      ) {
        s.gone = true
        boss.hit = 1
        boss.hp--
        gain(c, 1)
        if (rand(3) === 0) A.burst(s.x, s.y, '#ffe14d', 2, { power: 110 })
        if (boss.hp <= 0) {
          over = true
          boss.t = 0
          bullets = []
          foes = []
          well(c, 60)
          A.speed = 0.35
          c.later(700, () => (A.speed = 1))
          A.say('やった！ +60', 180, 250, 46, '#ffe14d', '#3a2a7a', 1.8)
          jingle()
          c.rating = c.miss < 2 ? 3 : c.miss < 5 ? 2 : 1
          c.later(2500, c.end)
        }
      }
    }
    shots = shots.filter((s) => !s.gone && s.y > A.y0 - 20)
    for (const f of foes) {
      f.hit = Math.max(0, f.hit - dt * 6)
      f.y += f.v * dt
      if (f.k === 'rock') {
        f.x += f.u * dt
        f.a += dt * 1.6
      } else {
        f.x = between(f.x + Math.cos(clock * 2 + f.a) * 90 * dt, 26, 334)
        if (d && (f.fire -= dt) <= 0 && f.y < 330) {
          f.fire = 1.9
          const a = Math.atan2(ship.y - f.y, ship.x - f.x)
          bullets.push({ x: f.x, y: f.y + 16, u: Math.cos(a) * 150, v: Math.sin(a) * 150 })
          sound.drop()
        }
      }
      if (!f.gone && Math.hypot(f.x - ship.x, f.y - ship.y) < f.r + 15) {
        if (ship.safe <= 0) f.gone = true
        crash('ぶつかった！')
      }
    }
    foes = foes.filter((f) => !f.gone && f.y < A.y1 + 50)
    if (boss && !over) {
      boss.t += dt
      boss.hit = Math.max(0, boss.hit - dt * 8)
      boss.y += (128 - boss.y) * Math.min(1, dt * 1.5)
      boss.x = 180 + Math.sin(boss.t * 0.9) * 98
      if (boss.y > 90 && (boss.fire -= dt) <= 0) {
        boss.fire = [1.9, 1.45, 1.1][d]
        const n = [3, 4, 6][d],
          a0 = Math.atan2(ship.y - boss.y, ship.x - boss.x)
        for (let i = 0; i < n; i++) {
          const a = a0 + (i - (n - 1) / 2) * 0.34
          bullets.push({
            x: boss.x,
            y: boss.y + 40,
            u: Math.cos(a) * [115, 145, 170][d],
            v: Math.sin(a) * [115, 145, 170][d],
          })
        }
        sound.swish()
      }
      if (boss.t > 7 && ship.power < 3 && !items.length && rand(160) === 0)
        items.push({ k: 'power', x: 40 + rand(280), y: -20 })
      if (boss.t > 50) {
        // It gives up, so the trip always ends.
        over = true
        A.say('ボスが にげた！', 180, 250, 36)
        c.rating = c.miss < 5 ? 2 : 1
        c.later(1500, c.end)
      }
    }
    for (const b of bullets) {
      b.x += b.u * dt
      b.y += b.v * dt
      if (Math.hypot(b.x - ship.x, b.y - ship.y) < 20) {
        b.gone = true
        crash('あたった！')
      }
    }
    bullets = bullets.filter((b) => !b.gone && b.y < A.y1 + 20 && b.x > -20 && b.x < 380 && b.y > -20)
    for (const o of items) {
      const dx = ship.x - o.x,
        dy = ship.y - o.y,
        far = Math.hypot(dx, dy)
      o.y += 105 * dt
      if (far < 90) {
        o.x += (dx / far) * 230 * dt
        o.y += (dy / far) * 230 * dt
      }
      if (far < 32) {
        o.gone = true
        if (o.k === 'power') {
          ship.power = Math.min(4, ship.power + 1)
          A.say('パワーアップ！', 180, 300, 32, '#7df0c0', '#1a4a6a')
          A.ring(ship.x, ship.y, '#7df0c0', 80)
          jingle()
        } else {
          well(c, 10)
          sound.coin()
        }
      }
    }
    items = items.filter((o) => !o.gone && o.y < A.y1 + 30)
    A.begin()
    for (let i = 0; i < 46; i++) {
      const q = 1 + (i % 3)
      A.dot((i * 89) % 372, ((i * 137 + clock * 40 * q) % 600) - 20, q * 0.7, '#ffffffb0')
    }
    for (const s of shots) A.box(s.x - 3, s.y - 11, 6, 20, '#9df7ff', 3)
    for (const o of items) {
      A.hoop(o.x, o.y, 20 + Math.sin(clock * 8) * 2, o.k === 'power' ? '#7df0c0' : '#ffe14d', 3)
      A.pic(o.k === 'power' ? '🔋' : '⭐', o.x, o.y, 30)
    }
    for (const f of foes)
      A.pic(
        f.k === 'rock' ? '🪨' : '👾',
        f.x,
        f.y,
        f.r * 2.5 * (1 + f.hit * 0.12),
        f.k === 'rock' ? f.a : Math.sin(clock * 5 + f.a) * 0.15,
      )
    if (boss) {
      if (over && boss.hp <= 0) {
        boss.t += real
        if (boss.t < 1.6 && rand(3) === 0) {
          A.burst(boss.x + rand(120) - 60, boss.y + rand(80) - 40, ['#ff7a2e', '#ffd23c', '#fff'], 12, {
            power: 260,
          })
          sound.thud()
          A.shake(9)
        }
      } else if (over) boss.y -= 200 * dt
      const gone = over && boss.hp <= 0 ? Math.max(0, 1 - boss.t) : 1
      if (gone)
        A.pic(
          '👾',
          boss.x,
          boss.y,
          150 * gone * (1 + boss.hit * 0.05),
          boss.hit ? Math.sin(c.elapsed / 25) * 0.05 : 0,
        )
      if (!over) {
        A.box(70, 26, 220, 14, '#ffffff33', 7)
        A.box(72, 28, (216 * boss.hp) / boss.full, 10, '#ff6b6b', 5)
      }
    }
    for (const b of bullets) {
      A.dot(b.x, b.y, 9, '#ff4d7a')
      A.dot(b.x, b.y, 5, '#fff')
    }
    if (!(ship.safe > 0 && Math.floor(ship.safe * 12) % 2)) {
      A.shape(
        [
          [ship.x - 8, ship.y + 22],
          [ship.x + 8, ship.y + 22],
          [ship.x, ship.y + 40 + Math.random() * 14],
        ],
        '#ffb02e',
      )
      A.pic(craft, ship.x, ship.y, 60, ship.lean - (craft === '🚀' ? 0.785 : 0))
    }
    if (clock < 4) A.text('← ゆびで うごかそう。たまは じどう →', 180, 540, 15, '#fff', '#3a2a7a')
    if (!boss && !c.endless) {
      A.box(70, 26, 220, 7, '#ffffff33', 4)
      A.box(70, 26, 220 * Math.min(1, clock / span), 7, '#9df7ff', 4)
      A.pic('👾', 300, 29, 24)
    }
    A.end()
  }
}

// 9. Blocks that lose what sticks out
function towerGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    total = [10, 16, 24][d],
    H = 32
  let pile = [{ x: 180, w: 150, color: '#8a94ad' }],
    scraps = [],
    now,
    cam = 0,
    combo = 0,
    falls = 0,
    done = false,
    sway = 0
  c.goal = c.endless ? 100 : total * 10
  A.scene(() => {})
  const level = (i) => 470 - i * H
  function block() {
    const last = pile.at(-1)
    now = {
      w: last.w,
      t: Math.random() < 0.5 ? 0 : 3.14,
      x: 0,
      y: 0,
      color: `hsl(${(pile.length * 31) % 360} 78% 62%)`,
    }
    c.progress(c.endless ? c.hits + ' だん' : c.hits + ' / ' + total)
  }
  function drop() {
    if (done || c.over || !now || now.fall) return
    now.fall = true
    sound.drop()
  }
  function place() {
    const last = pile.at(-1),
      off = now.x - last.x,
      side = Math.sign(off),
      over = Math.abs(off)
    if (over >= last.w * 0.5 + now.w * 0.5 - 4) {
      scraps.push({
        x: now.x,
        y: level(pile.length),
        w: now.w,
        color: now.color,
        u: side * 50,
        v: 0,
        a: 0,
        s: side * 2.4,
      })
      sound.crash()
      A.say('おちちゃった！', 180, 240, 30, '#fff', '#5b6785')
      combo = 0
      oops(c, 'おちちゃった！')
      falls++
      if (!c.endless && falls === 5) {
        done = true
        now = null
        A.say('ここまで！', 180, 300, 40)
        c.rating = c.hits > total * 0.6 ? 2 : 1
        c.later(1500, c.end)
      } else if (!c.over) {
        block()
        // a wider one helps after a fall
        now.w = Math.max(now.w, 64)
      }
      return
    }
    let w = now.w,
      x = now.x
    const fine = over < [14, 11, 9][d] + Math.max(0, (now.w - last.w) / 2)
    if (fine) {
      x = last.x
      combo++
      if (combo > 1) w = Math.min(150, w + 10)
      A.say(
        combo > 1 ? 'ぴったり ' + combo + ' れんぞく！' : 'ぴったり！',
        180,
        200,
        30,
        '#ffe14d',
        '#d4487b',
        0.8,
      )
      A.ring(x, level(pile.length) - cam * 0, '#fff', w * 0.8)
      for (const s of [-1, 1]) A.burst(x + (s * w) / 2, level(pile.length) + 12 + cam, ['#ffe14d', '#fff'], 8)
      note(520 + Math.min(combo, 10) * 70, 0.25, 'triangle', 0.16)
    } else {
      combo = 0
      // Easy keeps more of the block.
      const cut = over * [0.55, 0.8, 1][d]
      w = now.w - cut
      x = now.x - (side * cut) / 2
      scraps.push({
        x: x + side * (w / 2 + cut / 2),
        y: level(pile.length),
        w: cut,
        color: now.color,
        u: side * 70,
        v: -30,
        a: 0,
        s: side * 4,
      })
      if (w < 14) w = 14
      sound.thud()
    }
    A.shake(fine ? 3 : 5)
    sway = side * Math.min(0.02, over / 1500)
    pile.push({ x, w, color: now.color, land: 1 })
    well(c, fine ? 15 : 10)
    if (!c.endless && c.hits >= total) {
      done = true
      now = null
      c.progress(total + ' / ' + total)
      A.say('かんせい！', 180, 230, 50, '#ffe14d', '#d4487b', 1.6)
      A.party()
      jingle()
      c.rating = c.miss + (pile.at(-1).w < 40 ? 1 : 0) === 0 ? 3 : c.miss < 4 ? 2 : 1
      c.later(1900, c.end)
    } else block()
  }
  block()
  c.on(A.area, 'pointerdown', drop)
  c.on(document, 'keydown', (e) => e.code === 'Space' && !e.repeat && drop())
  c.peek = () => ({ now, last: pile.at(-1), pile })
  c.update = (real) => {
    const dt = A.tick(real)
    const want = Math.max(0, (pile.length - 6) * H)
    cam += (want - cam) * Math.min(1, dt * 4)
    sway *= Math.exp(-dt * 2)
    if (now && !c.over) {
      if (now.fall) {
        now.y += dt * 620
        if (now.y >= 62) place()
      } else {
        now.t += dt * ([1.15, 1.45, 1.8][d] + Math.min(c.hits, 40) * 0.022) * (1 + (c.pace - 1) * 0.3)
        now.x = mid(180, pile.at(-1).x, 0.8) + Math.sin(now.t - 1.57) * (172 - now.w * 0.35)
      }
    }
    A.begin()
    // from the street up to the stars
    const g = A.g,
      high = Math.min(1, cam / 1100),
      f = g.createLinearGradient(0, A.y0, 0, A.y1)
    f.addColorStop(0, `hsl(${205 + high * 35} ${80 - high * 20}% ${74 - high * 56}%)`)
    f.addColorStop(1, `hsl(${200 + high * 60} 80% ${92 - high * 46}%)`)
    g.fillStyle = f
    g.fillRect(A.x0 - 12, A.y0 - 12, A.x1 - A.x0 + 24, A.y1 - A.y0 + 24)
    if (high > 0.3)
      for (let i = 0; i < 40; i++)
        A.dot((i * 83) % 370, (i * 131 + cam * 0.1) % 560, 1.4, `rgba(255,255,255,${(high - 0.3) * 1.3})`)
    for (let i = 0; i < 8; i++) A.cloud((i * 133) % 380, 120 - i * 130 + cam * 0.55, 0.9 + (i % 3) * 0.25)
    if (high > 0.5) A.pic('🪐', 292, 60 + (cam - 700) * 0.1, 70)
    for (let i = 0; i < 9; i++) {
      const h = 60 + ((i * 47) % 90)
      A.box(i * 46 - 16, 486 - h + cam * 0.7, 40, h + 300, i % 2 ? '#b8cbe6' : '#a5bbdb', 4)
      for (let j = 0; j < 4; j++)
        A.box(i * 46 - 8 + (j % 2) * 15, 498 - h + Math.floor(j / 2) * 18 + cam * 0.7, 9, 11, '#fff6c9', 2)
    }
    A.box(A.x0 - 12, 502 + cam, 700, 300, '#7ccf6e', 0)
    const slab = (b, x, y, a = 0) => {
      g.save()
      g.translate(x, y + H / 2)
      g.rotate(a)
      const q = b.land ? 1 + b.land * 0.1 : 1
      g.scale(q, 2 - q)
      A.box(-b.w / 2, -H / 2, b.w, H - 1, b.color, 5)
      A.box(-b.w / 2, -H / 2, b.w, 8, '#ffffff66', 5)
      A.box(-b.w / 2, H / 2 - 7, b.w, 6, '#00000022', 4)
      for (let i = 0; i < Math.floor(b.w / 22); i++) A.box(-b.w / 2 + 8 + i * 22, -3, 11, 10, '#ffffffa8', 2)
      g.restore()
    }
    pile.forEach((b, i) => {
      b.land = Math.max(0, (b.land || 0) - dt * 5)
      const y = level(i) + cam
      if (y < A.y1 + 40) slab(b, b.x + Math.sin(c.elapsed / 90) * sway * i * 60, y)
    })
    for (const s of scraps) {
      s.v += 900 * dt
      s.x += s.u * dt
      s.y += s.v * dt
      s.a += s.s * dt
      slab(s, s.x, s.y + cam, s.a)
    }
    scraps = scraps.filter((s) => s.y + cam < A.y1 + 80)
    if (now && !c.over) {
      const y = level(pile.length) - 62 + now.y + cam
      if (!now.fall) {
        A.line(
          [
            [now.x, A.y0 - 10],
            [now.x, y - 16],
          ],
          '#5b6785',
          3,
        )
        A.line(
          [
            [now.x - now.w * 0.35, y],
            [now.x, y - 18],
            [now.x + now.w * 0.35, y],
          ],
          '#5b6785',
          3,
        )
        A.box(now.x - now.w / 2, level(pile.length) + cam, now.w, H, '#ffffff38', 5)
      }
      slab(now, now.x, y)
    }
    if (pile.length === 1) A.text('うえに きたら タッチ！', 180, 530, 20, '#fff', '#4a8a45')
    A.end()
  }
}

// 10. Sort the rubbish of the sea
const rubbish = [
  ['かん・びん', '#4f8fe8', '🥫', '🍾', '🥫', '🫙', '🍾'],
  ['プラスチック', '#f0963a', '🧴', '🥤', '🛍️', '🪥', '🪣'],
  ['もえる ゴミ', '#e8604f', '📰', '📦', '🧻', '🧦', '👕', '🥢'],
]
function cleanGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    bins = rubbish.slice(3 - (d ? 3 : 2)),
    total = [12, 18, 26][d],
    wide = 340 / bins.length
  let items = [],
    left = total,
    held = null,
    murk = 1,
    friends = seq(4 + d, (i) => ({
      pic: pick(['🐠', '🐢', '🐬', '🐙', '🐡', '🦀', '🐟', '🦭']),
      x: rand(360),
      y: 190 + i * 62,
      v: (22 + rand(30)) * (rand(2) ? 1 : -1),
    })),
    done = false,
    jump = seq(bins.length, () => 0)
  c.tries = total
  c.goal = total * 10
  A.scene(() => {
    A.shade('#9fe3ff', '#dff7ff', A.y0, 124)
    A.shade('#45c3ee', '#155f9f', 124, A.y1)
    for (let i = 0; i < 9; i++) A.dot(i * 48 - 6, A.y1 + 4, 42, i % 2 ? '#e3c486' : '#d8b673', 30)
    for (const [x, t] of [
      [40, '🪸'],
      [300, '🪸'],
      [170, '🌿'],
    ])
      A.pic(t, x, A.y1 - 34, 54)
  })
  function add() {
    if (items.length >= left) return
    const k = rand(bins.length),
      fresh = items.length < total
    items.push({
      k,
      pic: pick(bins[k].slice(2)),
      x: 36 + rand(290),
      y: 190 + rand(300),
      u: (Math.random() - 0.5) * [14, 30, 46][d],
      a: rand(7),
      size: 48,
      born: 0,
    })
    return fresh
  }
  const most = [5, 6, 8][d]
  for (let i = 0; i < most; i++) {
    add()
    // spread the first ones out
    for (let k = 0; k < 20; k++) {
      const o = items.at(-1)
      if (!items.slice(0, -1).some((q) => Math.hypot(q.x - o.x, q.y - o.y) < 74)) break
      o.x = 36 + rand(290)
      o.y = 190 + rand(300)
    }
  }
  const show = () => c.progress('あと ' + left + 'こ')
  show()
  const lift = 46
  A.touch(
    (x, y) => {
      if (done) return
      let best = null
      for (const o of items) {
        const far = Math.hypot(o.x - x, o.y - y)
        if (far < 46 && (!best || far < best.far)) best = { o, far }
      }
      held = best?.o || null
      if (held) {
        sound.pop()
        held.home = [held.x, held.y]
        held.to = [x, y - 20]
      }
    },
    (x, y) => held && (held.to = [x, y - lift]),
    () => {
      const o = held
      held = null
      if (!o) return
      if (o.y < 156) {
        const i = between(Math.floor((o.x - 10) / wide), 0, bins.length - 1)
        if (i === o.k) {
          items.splice(items.indexOf(o), 1)
          left--
          jump[i] = 1
          well(c, 10)
          sound.coin()
          A.burst(10 + (i + 0.5) * wide, 78, ['#fff', bins[i][1]], 12)
          A.say(
            c.streak > 2 ? c.streak + ' れんぞく！' : 'せいかい！',
            180,
            210,
            28,
            '#ffe14d',
            '#175a93',
            0.7,
          )
          show()
          if (left >= most) add()
          if (!left) {
            done = true
            A.say('うみが ピカピカ！', 180, 290, 40, '#ffe14d', '#175a93', 1.7)
            A.party()
            jingle()
            c.later(1900, c.end)
          }
        } else {
          A.say('「' + bins[o.k][0] + '」だよ', 180, 210, 26, '#fff', '#5b6785', 1.2)
          oops(c)
          A.shake(5)
          o.back = true
        }
      } else if (o.y < 180) o.y = 180
    },
  )
  c.peek = () => ({ items, bins, wide, at: A, lift })
  c.update = (real) => {
    const dt = A.tick(real)
    murk += (left / total - murk) * Math.min(1, dt * 2)
    A.begin()
    for (const f of friends) {
      f.x += f.v * dt
      if (f.x < -30 || f.x > 390) f.v *= -1
      A.pic(f.pic, f.x, f.y + Math.sin(c.elapsed / 500 + f.y) * 8, 40, 0, f.v > 0)
    }
    // the water gets clearer with every piece
    A.g.globalAlpha = murk * 0.62
    A.shade('#5d7a55', '#43563d', 136, A.y1)
    A.g.globalAlpha = 1
    if (murk < 0.5)
      for (let i = 0; i < 7; i++)
        A.pic(
          '✨',
          (i * 71) % 350,
          190 + ((i * 113) % 320),
          24 * (0.5 - murk) * (1 + Math.sin(c.elapsed / 200 + i)),
        )
    const w = []
    for (let x = A.x0 - 10; x < A.x1 + 12; x += 12) w.push([x, 134 + Math.sin(x / 24 + c.elapsed / 400) * 3])
    A.line(w, '#ffffffc0', 5)
    for (let i = 0; i < bins.length; i++) {
      jump[i] = Math.max(0, jump[i] - dt * 3.5)
      const x = 10 + i * wide + 5,
        on = held && held.y < 156 && Math.floor((held.x - 10) / wide) === i,
        y = 44 - jump[i] * 10 - (on ? 5 : 0)
      A.box(x, y, wide - 10, 82, bins[i][1], 12, on ? '#fff' : '#ffffff90', on ? 6 : 3)
      A.box(x - 2, y - 11 - (on ? 8 : 0), wide - 6, 15, bins[i][1], 7, '#fff', 3)
      A.pic(bins[i][2], x + (wide - 10) / 2, y + 32, 38)
      A.text(bins[i][0], x + (wide - 10) / 2, y + 66, wide > 130 ? 17 : 14, '#fff', '#00000055')
    }
    for (const o of items) {
      o.born = Math.min(1, o.born + dt * 2)
      if (o === held) {
        o.x += (o.to[0] - o.x) * Math.min(1, dt * 24)
        o.y += (o.to[1] - o.y) * Math.min(1, dt * 24)
      } else {
        if (o.y < 178) {
          o.y += 260 * dt
          o.back = false
        }
        o.x = between(o.x + o.u * dt, 26, 334)
        if (o.x <= 26 || o.x >= 334) o.u *= -1
      }
    }
    for (const o of [...items].sort((a, b) => (a === held) - (b === held)))
      A.pic(
        o.pic,
        o.x,
        o.y + (o === held ? 0 : Math.sin(c.elapsed / 600 + o.a) * 5),
        o.size * ease.out(o.born) * (o === held ? 1.3 : 1),
        Math.sin(c.elapsed / 800 + o.a) * 0.3,
      )
    if (left === total && !held) A.text('ゴミを うえの はこへ はこぼう！', 180, 530, 18, '#fff', '#175a93')
    A.end()
  }
}

// 11. Pour, flip and top pancakes
function cookGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    extras = ['🍓', '🍌', '🫐', '🍫', '🍨', '🍒', '🥝', '🍑', '🍇', '🍊', '🍪', '🧈', '🍯', '🍋'],
    px = 180,
    py = 330
  let phase, size, want, heat, side, tint, air, guest, order, choice, marks, pouring, top, stack, x, y0
  A.scene(() => {
    A.shade('#ffe3b8', '#ffc98f')
    for (let x = A.x0 - 20; x < A.x1 + 40; x += 40)
      for (let y = 0; y < 5; y++) A.box(x + (y % 2) * 20, A.y0 + y * 34, 38, 32, '#ffffff38', 3)
    A.box(A.x0 - 12, 200, 800, 460, '#b9c2cf', 0)
    A.box(A.x0 - 12, 196, 800, 12, '#98a3b5', 0)
    A.box(168, 440, 24, 160, '#4b3a34', 10)
    A.dot(px, py + 8, 132, '#00000030', 124)
    A.dot(px, py, 130, '#3d4454', 122)
    A.dot(px, py, 116, '#59627a', 108)
    A.dot(px, py, 110, '#4a5268', 102)
  })
  const color = (q) => `hsl(${42 - q * 16} ${78 - q * 12}% ${86 - q * 62}%)`
  const done = turns(
    c,
    [3, 4, 5][d],
    () => {
      phase = 'pour'
      size = 0
      want = 62 + rand(30)
      side = 0
      tint = [0, 0]
      air = 0
      marks = []
      pouring = false
      guest = varied('diner', faces)
      order = pick(extras)
      choice = mix([order, ...mix(extras.filter((t) => t !== order)).slice(0, 2)])
      heat = 1 / [4.4, 3.5, 2.8][d]
      top = null
    },
    1500,
  )
  const words = ['まだ はやい！', 'いいね！', 'きつねいろ！', 'こげちゃった！']
  function grade(q) {
    return q < 0.4 ? 0 : q < 0.52 ? 1 : q < 0.7 ? 2 : q < 0.8 ? 1 : 3
  }
  function flip() {
    const q = tint[side],
      m = grade(q)
    if (q < 0.22) return
    marks.push(m === 2 ? 2 : m === 1 ? 1 : 0)
    A.say(words[m], 180, 180, 30, m === 2 ? '#ffe14d' : '#fff', '#a8562c', 0.9)
    if (m === 2) A.burst(px, py, '#ffe14d', 14, { power: 240 })
    sound.hop()
    noise(500, 0.3, 0.06)
    air = 0.001
    phase = side ? 'serve' : 'flip'
    c.moves++
  }
  A.touch(
    (a, b) => {
      x = a
      y0 = b
      if (phase === 'pour') {
        pouring = true
        sound.splash()
      } else if (phase === 'top') {
        const i = between(Math.floor((a - 30) / 100), 0, 2)
        if (b > 440) {
          top = { pic: choice[i], t: 0 }
          const good = choice[i] === order
          marks.push(good ? 2 : 0)
          phase = 'end'
          good ? sound.coin() : note(200, 0.2, 'triangle', 0.14, 0, 130)
          const sum = marks.reduce((p, q) => p + q, 0)
          c.later(480, () => {
            A.say(
              sum >= 7 ? 'さいこう！' : sum >= 4 ? 'おいしい！' : 'ちょっと しっぱい',
              180,
              190,
              38,
              sum >= 4 ? '#ffe14d' : '#fff',
              '#a8562c',
              1,
            )
            if (sum >= 7) {
              A.party()
              jingle()
            }
            done(sum >= 4, sum >= 7 ? 15 : 10)
          })
        }
      }
    },
    (a, b) => {
      // A flick up turns the pancake.
      if (phase === 'cook' && y0 - b > 42) {
        flip()
        y0 = -999
      }
    },
    () => {
      if (phase === 'pour' && pouring && size > 22) {
        pouring = false
        const off = Math.abs(size - want),
          m = off < 6 ? 2 : off < 15 ? 1 : 0
        marks.push(m)
        A.say(
          ['おおきさが ちがう', 'いいね！', 'ぴったり！'][m],
          180,
          180,
          30,
          m === 2 ? '#ffe14d' : '#fff',
          '#a8562c',
          0.8,
        )
        phase = 'cook'
        sound.thud()
      }
      pouring = false
    },
  )
  c.peek = () => ({ phase, size, want, tint, side, order, choice, at: A })
  c.update = (real) => {
    const dt = A.tick(real)
    if (phase === 'pour' && pouring) {
      size = Math.min(104, size + [34, 44, 56][d] * dt)
      if (rand(5) === 0) noise(900, 0.05, 0.03)
    }
    if (phase === 'cook') {
      tint[side] = Math.min(1, tint[side] + dt * heat)
      if (rand(9) === 0) {
        noise(3600, 0.05, 0.03, 'highpass')
        A.burst(px + rand(160) - 80, py - 20, '#ffffff90', 1, {
          gravity: -120,
          power: 30,
          round: true,
          life: 0.9,
        })
      }
    }
    if (air > 0 && (phase === 'flip' || phase === 'serve')) {
      air += dt * 1.5
      if (air >= 1) {
        air = 0
        sound.thud()
        A.shake(4)
        if (phase === 'flip') {
          side = 1
          phase = 'cook'
        } else phase = 'top'
      }
    }
    A.begin()
    // the guest and the wish
    buddy(A, 62, 196, 118, guest, '#62b6e8', { left: 0.9 + Math.sin(c.elapsed / 300) * 0.2, right: 0.9 })
    A.box(118, 46, 222, 74, '#fff', 22, '#e8a25a', 3)
    A.shape(
      [
        [124, 88],
        [124, 106],
        [104, 106],
      ],
      '#fff',
    )
    A.pic('🥞', 160, 83, 48)
    A.text('＋', 199, 83, 24, '#a8562c', null)
    A.pic(order, 238, 83, 48)
    A.text('ください', 300, 84, 15, '#6b4a2b', null)
    const cake = (x, y, r, q, squash = 1, a = 0) => {
      const g = A.g
      g.save()
      g.translate(x, y)
      g.rotate(a)
      A.dot(0, 7 * Math.sign(squash || 1), r, color(Math.min(1, q + 0.12)), r * 0.92 * Math.abs(squash))
      A.dot(0, 0, r, color(q * 0.5), r * 0.92 * Math.abs(squash))
      A.dot(0, 0, r * 0.86, color(q), r * 0.78 * Math.abs(squash))
      g.restore()
    }
    if (phase === 'pour') {
      A.hoop(px, py, want, '#ffffffd9', 5, want * 0.92)
      A.hoop(px, py, want, '#43c76b', 2.5, want * 0.92)
      if (size) cake(px, py, size, 0)
      if (pouring) {
        A.box(px - 7, 190, 14, py - 190, '#fbe7b5', 7)
        A.pic('🥣', px + 26, 190, 76, -0.9)
      }
      A.text(
        pouring ? 'せんまで きたら はなす！' : 'おしている あいだ きじを ながす',
        180,
        500,
        20,
        '#fff',
        '#5a4a3a',
      )
    } else if (phase === 'cook') {
      // The top shows the other side; its rim tells how far the bottom is.
      const q = tint[side]
      A.dot(px, py + 7, size, color(q), size * 0.92)
      A.dot(px, py, size * 0.97, color(side ? tint[0] : 0), size * 0.88)
      if (!side)
        for (let i = 0; i < 9 * Math.min(1, q * 1.9); i++)
          A.dot(
            px + Math.cos(i * 2.4) * size * 0.16 * (1 + (i % 4)),
            py + Math.sin(i * 2.4) * size * 0.15 * (1 + (i % 4)),
            3.4,
            '#e9cf95',
          )
      else if (marks[1] === 2) A.pic('😋', px, py, size * 0.62)
      A.box(56, 462, 248, 22, '#fff8', 11)
      A.box(56, 462, 99, 22, '#f5e6bd', 11)
      A.box(155, 462, 30, 22, '#f3c15e', 0)
      A.box(185, 462, 45, 22, '#e8962e', 0)
      A.box(230, 462, 25, 22, '#b0662a', 0)
      A.box(255, 462, 49, 22, '#5b3a25', 11)
      A.pic('⭐', 207, 473, 20)
      A.line(
        [
          [56 + 248 * q, 454],
          [56 + 248 * q, 492],
        ],
        '#2b4168',
        6,
      )
      const now = grade(q) === 2
      A.text(
        now
          ? side
            ? 'いまだ！ おさらへ はらう'
            : 'いまだ！ うえに はらう'
          : side
            ? 'もう いちど まってね'
            : 'きつねいろまで まとう',
        180,
        518,
        now ? 25 : 19,
        now ? '#ffe14d' : '#fff',
        '#5a4a3a',
      )
      if (now) {
        const t = (c.elapsed / 420) % 1
        A.pic('👆', 282, 420 - t * 46, 46)
      }
    } else if (phase === 'flip' || phase === 'serve') {
      const t = air,
        up = Math.sin(t * 3.14),
        s = Math.cos(t * 3.14 * 3)
      A.dot(px, py, size * (1 - up * 0.4), '#00000035', size * 0.9 * (1 - up * 0.4))
      cake(px, py - up * 190, size * (1 + up * 0.2), s > 0 ? tint[0] : side ? tint[1] : 0, s)
    } else {
      A.dot(px, py + 14, 112, '#00000022', 92)
      A.dot(px, py, 112, '#fff', 92)
      A.dot(px, py, 92, '#eef3fa', 74)
      for (let i = 0; i < 3; i++) cake(px, py + 12 - i * 13, size * 0.86, tint[1] || 0.5, 0.72)
      A.dot(px, py - 20, size * 0.46, '#f6b93bcc', size * 0.27)
      if (top) {
        top.t = Math.min(1, top.t + dt * 3)
        for (let i = 0; i < 3; i++)
          A.pic(top.pic, px + (i - 1) * 32, mid(-40, py - 32 - (i === 1 ? 12 : 0), ease.out(top.t)), 44)
      }
      if (phase === 'top') {
        A.box(20, 440, 320, 84, '#fffdf7', 24, '#e8a25a', 3)
        choice.forEach((t, i) => A.pic(t, 80 + i * 100, 482, 58 + Math.sin(c.elapsed / 200 + i) * 3))
        A.text('のせるのは どれ？', 180, 424, 20, '#fff', '#5a4a3a')
      }
    }
    A.end()
  }
}
