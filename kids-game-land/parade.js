// Easy fun and a few harder classics.
// 1. Fireworks
const sparks = {
  ball: (i, n) => [Math.cos((i * 6.283) / n), Math.sin((i * 6.283) / n)],
  heart: (i, n) => {
    const a = (i * 6.283) / n
    return [
      (16 * Math.sin(a) ** 3) / 16,
      -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16,
    ]
  },
  star: (i, n) => {
    const a = (i * 6.283) / n,
      r = 0.62 + 0.38 * Math.cos(5 * a)
    return [Math.sin(a) * r, -Math.cos(a) * r]
  },
  flower: (i, n) => {
    const a = (i * 6.283) / n,
      r = 0.55 + 0.45 * Math.abs(Math.cos(3 * a))
    return [Math.cos(a) * r, Math.sin(a) * r]
  },
  smile: (i, n) => {
    if (i < n * 0.6) return [Math.cos((i * 6.283) / (n * 0.6)), Math.sin((i * 6.283) / (n * 0.6))]
    const k = (i - n * 0.6) / (n * 0.4)
    return k < 0.2
      ? [-0.36, -0.28]
      : k < 0.4
        ? [0.36, -0.28]
        : [Math.cos(0.5 + ((k - 0.4) / 0.6) * 2.14) * 0.55, Math.sin(0.5 + ((k - 0.4) / 0.6) * 2.14) * 0.55]
  },
}
function hanabiGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    total = [14, 22, 32][d],
    kinds = Object.keys(sparks)
  A.scene(() => {
    A.shade('#0c1238', '#3d2c6e')
    for (let i = 0; i < 70; i++)
      A.dot(strew(i, 720) - 180, strew(i, 380, 1), 0.7 + (i % 3) * 0.4, '#ffffffb0')
    for (let i = 0; i < 12; i++) A.box(i * 36 - 20, 470 - strew(i, 60), 34, 200, '#151a3d', 2)
    A.box(A.x0 - 12, 506, 800, 200, '#0f1430', 0)
    for (let i = 0; i < 15; i++) (A.dot(i * 27 - 4, 522, 12, '#1d2350'), A.dot(i * 27 - 4, 506, 7, '#1d2350'))
  })
  let shells = [],
    fire = [],
    sent = 0,
    next = 0.6,
    ending = false
  c.goal = total * 10
  const show = () => c.progress('🎆 あと ' + (total - sent) + 'ぱつ')
  show()
  function launch(x = 46 + rand(269), dt = 0) {
    sent++
    shells.push({
      x,
      y: 500 + dt,
      to: 110 + rand(150),
      v: -[150, 190, 235][d] * (0.9 + Math.random() * 0.25),
      hue: rand(360),
      kind: pick(kinds),
      a: rand(7),
    })
    note(300, 0.9, 'sine', 0.035, 0, 1100)
    show()
  }
  function bloom(s, q) {
    s.gone = true
    const n = [46, 30, 18][q],
      r = [150, 105, 60][q],
      multi = q === 0
    for (const [k, size] of multi
      ? [
          [1, 1],
          [0.55, 0.9],
        ]
      : [[1, 1]])
      for (let i = 0; i < n * k; i++) {
        const [u, v] = sparks[q === 2 ? 'ball' : s.kind](i, n * k)
        fire.push({
          x: s.x,
          y: s.y,
          u: u * r * k * 1.9,
          v: v * r * k * 1.9,
          t: 1.5 * (0.85 + Math.random() * 0.3),
          T: 1.5,
          hue: k < 1 ? s.hue + 150 : s.hue,
          r: 3.6 * size,
          trail: [],
        })
      }
    noise(260, 0.7, [0.3, 0.2, 0.1][q], 'lowpass', 60)
    noise(4200, 0.8, 0.03, 'highpass', 0, 0.25)
    A.shake([9, 5, 2][q])
  }
  A.touch((x, y) => {
    let best = null
    for (const s of shells) {
      if (s.gone) continue
      const far = Math.abs(s.x - x) + Math.abs(s.y - y) * 0.35
      if (Math.abs(s.x - x) < 70 && (!best || far < best.far)) best = { s, far }
    }
    if (!best) {
      // an empty place still gives a small sparkle
      A.burst(x, y, festive, 12, { round: true, gravity: 90, life: 0.8 })
      return sound.pop()
    }
    const s = best.s,
      off = Math.abs(s.y - s.to),
      q = off < 17 ? 0 : off < 46 ? 1 : 2
    bloom(s, q)
    const points = [15, 10, 4][q]
    well(c, points)
    if (q === 2) c.streak = 0
    A.say(
      ['たまやー！ +15', 'きれい！ +10', 'ちいさめ +4'][q],
      s.x < 90 ? 110 : s.x > 270 ? 250 : s.x,
      s.y + 74,
      q ? 22 : 30,
      q ? '#fff' : '#ffe14d',
      '#2b1d5e',
      0.9,
    )
  })
  c.peek = () => ({ shells })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    if (sent < total && (next -= dt) <= 0) {
      const many = sent > total * 0.45 && rand(3) === 0 ? 2 + (d > 0 && rand(2)) : 1
      if (many > 1)
        for (let i = 0; i < many && sent < total; i++) launch(180 + (i - (many - 1) / 2) * 120, i * 30)
      else launch()
      next = [1.7, 1.25, 0.95][d] * (many > 1 ? 1.7 : 1)
    }
    A.begin()
    for (const s of shells) {
      s.y += s.v * dt
      s.a += dt * 9
      const near = Math.abs(s.y - s.to) < 17
      A.hoop(s.x, s.to, near ? 27 : 23, near ? '#ffe14d' : '#ffffff90', near ? 5 : 3)
      for (let i = 1; i < 6; i++)
        A.dot(s.x + Math.sin(s.a + i) * 2, s.y + i * 9, 4 - i * 0.6, `hsla(40 100% 70% / ${0.8 - i * 0.13})`)
      A.dot(s.x, s.y, 6, '#fff3c4')
      if (s.y < s.to - 90 && !s.gone) {
        s.gone = true
        c.streak = 0
        A.burst(s.x, s.y, '#8a94ad', 6, { power: 60 })
      }
    }
    shells = shells.filter((s) => !s.gone)
    g.globalCompositeOperation = 'lighter'
    for (const p of fire) {
      p.t -= dt
      const q = Math.exp(-dt * 2.3)
      p.u *= q
      p.v = p.v * q + 26 * dt
      p.trail.push([p.x, p.y])
      if (p.trail.length > 5) p.trail.shift()
      p.x += p.u * dt
      p.y += p.v * dt
      const k = Math.max(0, p.t / p.T)
      g.globalAlpha = Math.min(1, k * 1.6) * (k < 0.35 && rand(3) === 0 ? 0.3 : 1)
      if (p.trail.length > 1)
        A.line([p.trail[0], [p.x, p.y]], `hsl(${p.hue} 100% ${50 + k * 22}%)`, p.r * 0.7)
      A.dot(p.x, p.y, p.r * (0.4 + k * 0.6), `hsl(${p.hue} 100% ${62 + k * 30}%)`)
    }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
    fire = fire.filter((p) => p.t > 0)
    if (sent === total && !shells.length && !ending) {
      ending = true
      for (let i = 0; i < 7; i++)
        c.later(300 + i * 230, () =>
          bloom({ x: 50 + rand(260), y: 100 + rand(190), hue: rand(360), kind: pick(kinds) }, rand(2)),
        )
      c.later(900, () => A.say('だいかいじょう！', 180, 420, 40, '#ffe14d', '#2b1d5e', 1.8))
      c.later(3000, c.end)
    }
    if (sent < 3 && !c.hits) A.text('まるに かさなったら タッチ！', 180, 440, 20, '#fff', '#2b1d5e')
    A.end()
  }
}

// 2. A hole that swallows the town
const townThings = [
  ['🌷', 13, 2, 26],
  ['🍄', 13, 2, 26],
  ['⚽', 14, 2, 28],
  ['🐈', 18, 3, 36],
  ['🐕', 20, 3, 40],
  ['🪑', 21, 4, 40],
  ['🚲', 27, 5, 52],
  ['🛵', 29, 6, 56],
  ['🌳', 36, 8, 72],
  ['🚗', 40, 10, 78],
  ['🚌', 54, 15, 106],
  ['🏠', 66, 20, 128],
  ['🏫', 84, 30, 164],
  ['🗼', 92, 40, 190],
]
function holeGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    S = 1100,
    me = { x: S / 2, y: S / 2, r: 24, show: 24 },
    rivals = seq([0, 1, 2][d], (i) => ({ x: i ? 200 : 900, y: i ? 880 : 220, r: 22, tx: 500, ty: 500, t: 0 }))
  c.limit = 60
  c.goal = [560, 560, 680][d]
  A.scene(() => A.shade('#b9e3a0', '#b9e3a0'))
  let things = [],
    drag = null,
    dir = [0, 0],
    zoom = 1,
    eaten = 0,
    level = 1
  const roads = [220, 550, 880]
  function put(k, x, y) {
    things.push({ pic: k[0], need: k[1], points: k[2], size: k[3], x, y, t: 0, in: null, a: 0 })
  }
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 9; j++) {
      const x = 60 + i * 122 + rand(60) - 30,
        y = 60 + j * 122 + rand(60) - 30,
        edge = Math.hypot(x - S / 2, y - S / 2) / 700,
        r = Math.random()
      const k = Math.min(13, Math.floor((edge * 0.55 + r * 0.62) * 12))
      if (Math.hypot(x - S / 2, y - S / 2) < 90 && k > 5) put(townThings[rand(4)], x, y)
      else put(townThings[k], x, y)
      for (let m = 0; m < 2; m++)
        put(
          townThings[rand(5)],
          between(x + rand(110) - 55, 20, S - 20),
          between(y + rand(110) - 55, 20, S - 20),
        )
    }
  c.progress('🕳️ おおきさ 1')
  A.touch(
    (x, y) => (drag = [x, y]),
    (x, y) => {
      if (!drag) return
      const dx = x - drag[0],
        dy = y - drag[1],
        l = Math.hypot(dx, dy)
      if (l < 6) return
      dir = [dx / l, dy / l, Math.min(1, l / 42)]
      // the finger pulls its centre along, so turning is quick
      if (l > 54) drag = [x - (dx / l) * 54, y - (dy / l) * 54]
    },
    () => {
      drag = null
      dir = [0, 0]
    },
  )
  c.on(document, 'keydown', (e) => {
    const v = { ArrowLeft: [-1, 0, 1], ArrowRight: [1, 0, 1], ArrowUp: [0, -1, 1], ArrowDown: [0, 1, 1] }[
      e.key
    ]
    if (v) {
      e.preventDefault()
      dir = v
    }
  })
  function swallow(o, h) {
    o.in = h
    o.t = 0
    if (h !== me) {
      h.r = Math.min(70, h.r + o.points * 0.09)
      return
    }
    eaten++
    well(c, o.points)
    me.r = Math.min(150, me.r + o.points * 0.24 * (30 / (me.r + 6)) ** 0.45)
    sound.drop()
    sound.pop(Math.min(12, o.points))
    if (state.buzz && o.points > 7) navigator.vibrate?.(12)
    const now = 1 + Math.floor((me.r - 24) / 12)
    if (now > level) {
      level = now
      A.say('おおきくなった！', 180, 170, 32, '#ffe14d', '#2b4168', 0.9)
      A.ring(180, 280, '#ffe14d', 120, 0.6)
      jingle()
      c.progress('🕳️ おおきさ ' + level)
    }
  }
  c.peek = () => ({ me, things })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    const v = [170, 190, 205][d] * (1 + me.r / 260) * (dir[2] || 0)
    me.x = between(me.x + (dir[0] || 0) * v * dt, me.r, S - me.r)
    me.y = between(me.y + (dir[1] || 0) * v * dt, me.r, S - me.r)
    for (const h of rivals) {
      if ((h.t -= dt) < 0) {
        h.t = 1.5 + Math.random() * 2
        const o = pick(things.filter((o) => !o.in && o.need < h.r))
        if (o) [h.tx, h.ty] = [o.x, o.y]
      }
      const l = Math.hypot(h.tx - h.x, h.ty - h.y)
      if (l > 4) {
        h.x += ((h.tx - h.x) / l) * 105 * dt
        h.y += ((h.ty - h.y) / l) * 105 * dt
      }
      // a clearly bigger hole swallows a smaller one
      if (me.r > h.r * 1.15 && Math.hypot(me.x - h.x, me.y - h.y) < me.r) {
        well(c, 40)
        me.r += 5
        A.say('ライバルを のみこんだ！ +40', 180, 200, 24, '#ffe14d', '#2b4168', 1.2)
        A.party()
        sound.crash()
        Object.assign(h, { x: rand(2) ? 80 : S - 80, y: rand(2) ? 80 : S - 80, r: 20, t: 0 })
      }
    }
    for (const o of things) {
      if (o.in) {
        o.t += dt * 3.2
        o.x += (o.in.x - o.x) * Math.min(1, dt * 9)
        o.y += (o.in.y - o.y) * Math.min(1, dt * 9)
        continue
      }
      for (const h of [me, ...rivals]) {
        const far = Math.hypot(o.x - h.x, o.y - h.y)
        if (far < h.r * 0.86 && o.need <= h.r) {
          swallow(o, h)
          break
        }
        // too big: it only shakes
        if (h === me && far < h.r && o.need > h.r) o.a = Math.sin(c.elapsed / 30) * 0.08
      }
    }
    things = things.filter((o) => o.t < 1)
    me.show += (me.r - me.show) * Math.min(1, dt * 6)
    const wantZoom = between(44 / (me.r + 14), 0.5, 1.12)
    zoom += (wantZoom - zoom) * Math.min(1, dt * 2)
    A.begin()
    g.save()
    g.translate(180, 290)
    g.scale(zoom, zoom)
    g.translate(-me.x, -me.y)
    A.box(-400, -400, S + 800, S + 800, '#7fc8e8', 0)
    A.box(-18, -18, S + 36, S + 36, '#e9d7a8', 40)
    A.box(0, 0, S, S, '#b4df98', 30)
    for (const r of roads) {
      A.box(0, r - 30, S, 60, '#a9b1c0', 0)
      A.box(r - 30, 0, 60, S, '#a9b1c0', 0)
    }
    for (const r of roads)
      for (let i = 0; i < 28; i++)
        (A.box(i * 40 + 6, r - 2, 20, 4, '#ffffffc0', 1), A.box(r - 2, i * 40 + 6, 4, 20, '#ffffffc0', 1))
    const pit = (h, r, rim) => {
      A.dot(h.x, h.y, r + 4, rim)
      A.dot(h.x, h.y, r, '#1a1f33')
      A.dot(h.x, h.y + r * 0.12, r * 0.86, '#0b0e1c')
    }
    for (const h of rivals) pit(h, h.r, '#ff6b7f')
    pit(me, me.show, '#5bd3ff')
    for (const o of things.filter((o) => o.in)) {
      g.save()
      g.beginPath()
      g.arc(o.in.x, o.in.y, o.in.r, 0, 7)
      g.clip()
      A.pic(o.pic, o.x, o.y + o.t * 20, o.size * (1 - o.t * 0.8), o.t * 3)
      g.restore()
    }
    const w = 200 / zoom,
      hh = 320 / zoom
    for (const o of things
      .filter((o) => !o.in && Math.abs(o.x - me.x) < w + 90 && Math.abs(o.y - me.y) < hh + 90)
      .sort((a, b) => a.y - b.y)) {
      A.dot(o.x, o.y + o.size * 0.3, o.size * 0.36, '#2b4a3030', o.size * 0.12)
      A.pic(o.pic, o.x, o.y - o.size * 0.16, o.size, o.a)
      if (o.need <= me.r && o.need > me.r - 9 && o.points > 4)
        A.text('▼', o.x, o.y - o.size * 0.8, 16, '#ffe14d', '#b3541e')
      o.a *= 0.9
    }
    g.restore()
    if (c.elapsed < 4500) A.text('ゆびで ひっぱって うごかそう', 180, 520, 19, '#fff', '#3f7a45')
    A.end()
  }
}

// 3. Brush the teeth
function teethGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    guests = [
      ['#8ecf7a', '🦖', '#6fb35d'],
      ['#9bb0dc', '🦛', '#7f95c6'],
      ['#f2b35c', '🦁', '#d8963e'],
      ['#e08bb0', '🐷', '#c97098'],
      ['#7ac0e0', '🦈', '#5fa5c8'],
      ['#b48ae0', '🐲', '#9a70c8'],
    ]
  A.scene(() => {
    A.shade('#d9f4ff', '#a9def2')
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 20; j++) A.box(A.x0 + i * 44, A.y0 + j * 44, 41, 41, '#ffffff4d', 5)
  })
  let guest,
    teeth = [],
    germs = [],
    brush = { x: 180, y: 480, on: false, s: 0 },
    phase = 'brush',
    water = 0,
    foam = [],
    lock = false
  boards(c, seq([3, 3, 4][d]), (i) => {
    guest = varied('toothguest', guests)
    const n = [5, 6, 7][d],
      w = 282 / n
    teeth = seq(n * 2, (k) => ({
      x: 39 + ((k % n) + 0.5) * w,
      y: k < n ? 220 : 372,
      w: w - 5,
      h: 78,
      up: k < n,
      spots: seq([2, 3, 4][d], () => ({
        x: rand(w - 20) - (w - 20) / 2,
        y: rand(50) - 25,
        dirt: 1,
        r: 11 + rand(6),
        hue: pick(['#b98a3c', '#8fae45', '#9a6a4a']),
      })),
      shine: 0,
    }))
    germs = seq([2, 4, 6][d] + i, () => ({
      x: 60 + rand(240),
      y: 230 + rand(130),
      a: rand(7),
      hp: 1,
      v: [26, 40, 58][d],
    }))
    phase = 'brush'
    water = 0
    foam = []
    lock = false
    show()
  })
  function show() {
    const all = teeth.flatMap((t) => t.spots),
      left = all.filter((s) => s.dirt > 0).length + germs.length
    c.progress(
      '🦷 ' + Math.min([3, 3, 4][d], c.tally.length + 1) + ' / ' + [3, 3, 4][d] + '　よごれ あと ' + left,
    )
    return left
  }
  function scrub(x, y, far) {
    if (phase !== 'brush' || lock) return
    for (const t of teeth) {
      if (Math.abs(t.x - x) > t.w / 2 + 26 || Math.abs(t.y - y) > 62) continue
      const was = t.spots.some((s) => s.dirt > 0)
      for (const s of t.spots)
        if (s.dirt > 0 && Math.hypot(t.x + s.x - x, t.y + s.y - y) < 36) {
          s.dirt -= far / [90, 130, 170][d]
          if (s.dirt <= 0) {
            gain(c, 2)
            sound.pop(rand(8))
          }
        }
      if (was && !t.spots.some((s) => s.dirt > 0)) {
        t.shine = 1
        sound.coin()
        A.burst(t.x, t.y, '#fff', 3, { token: '✨', size: 20, gravity: 0, power: 110 })
      }
    }
    for (const q of germs)
      if (Math.hypot(q.x - x, q.y - y) < 32 && (q.hp -= far / 70) <= 0) {
        gain(c, 4)
        A.burst(q.x, q.y, ['#8fd24a', '#c8f08a'], 12)
        sound.crash()
      }
    germs = germs.filter((q) => q.hp > 0)
    if (far > 3) {
      foam.push({ x: x + rand(40) - 20, y: y + rand(40) - 20, r: 5 + rand(10), t: 1 })
      if (foam.length > 90) foam.shift()
      if (rand(4) === 0) noise(3000, 0.05, 0.05, 'bandpass')
    }
    if (!show()) {
      phase = 'rinse'
      A.say('つぎは うがい！', 180, 120, 34, '#ffe14d', '#2a6a9a')
      sound.coin()
    }
  }
  let last = null
  A.touch(
    (x, y) => {
      if (phase === 'rinse') {
        brush.on = true
        return sound.splash()
      }
      last = [x, y]
      brush.on = true
      brush.x = x
      brush.y = y - 34
    },
    (x, y) => {
      if (!last || phase !== 'brush') return
      const far = Math.hypot(x - last[0], y - last[1])
      last = [x, y]
      brush.x = x
      brush.y = y - 34
      brush.s += far
      scrub(brush.x, brush.y, far)
    },
    () => {
      last = null
      brush.on = false
    },
  )
  c.peek = () => ({ teeth, germs, phase })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    if (phase === 'rinse' && brush.on && !lock && (water += dt / 1.5) >= 1) {
      lock = true
      foam = []
      teeth.forEach((t) => (t.shine = 1))
      A.say('ぴかぴか！', 180, 120, 54, '#ffe14d', '#2a6a9a', 1.6)
      A.party()
      phase = 'done'
      c.cleared(0, 2000)
    }
    A.begin()
    // a big open mouth
    A.dot(180, 296, 190, guest[0], 224)
    A.dot(100, 82, 44, guest[0])
    A.dot(260, 82, 44, guest[0])
    for (const s of [-1, 1]) {
      A.dot(180 + s * 80, 80, 27, '#fff')
      A.dot(180 + s * 80 + Math.sin(c.elapsed / 900) * 6, phase === 'done' ? 74 : 86, 13, '#2b3168')
      A.dot(180 + s * 80 + Math.sin(c.elapsed / 900) * 6 - 4, phase === 'done' ? 69 : 81, 4, '#fff')
    }
    A.dot(150, 140, 8, guest[2])
    A.dot(210, 140, 8, guest[2])
    A.box(20, 162, 320, 276, '#8e2f45', 90)
    A.dot(180, 396, 96, '#f2788f', 40)
    A.line(
      [
        [180, 372],
        [180, 424],
      ],
      '#d85f78',
      4,
    )
    A.box(28, 166, 304, 34, '#f58fa3', 22)
    A.box(28, 400, 304, 34, '#f58fa3', 22)
    for (const t of teeth) {
      t.shine = Math.max(0, t.shine - dt * (phase === 'done' ? 0.25 : 0.8))
      A.box(t.x - t.w / 2, t.y - t.h / 2, t.w, t.h, '#fffef6', 13, '#e3ddc8', 2.5)
      A.box(t.x - t.w / 2 + 6, t.y - t.h / 2 + 8, 6, t.h - 26, '#ffffff', 3)
      for (const s of t.spots)
        if (s.dirt > 0) {
          g.globalAlpha = Math.min(1, s.dirt) * 0.85
          A.dot(t.x + s.x, t.y + s.y, s.r, s.hue, s.r * 0.8)
          g.globalAlpha = 1
        }
      if (t.shine > 0)
        A.pic(
          '✨',
          t.x + t.w * 0.2,
          t.y - 16,
          30 * Math.min(1, t.shine * 2) * (1 + Math.sin(c.elapsed / 120 + t.x) * 0.15),
        )
    }
    for (const q of germs) {
      q.x = between(q.x + Math.cos(c.elapsed / 700 + q.a) * q.v * dt, 44, 316)
      q.y = between(q.y + Math.sin(c.elapsed / 560 + q.a * 2) * q.v * dt, 196, 400)
      A.pic('🦠', q.x, q.y, 42 * (0.7 + q.hp * 0.3), Math.sin(c.elapsed / 200 + q.a) * 0.3)
      for (const s of [-1, 1])
        (A.dot(q.x + s * 6, q.y - 2, 4, '#fff'), A.dot(q.x + s * 6, q.y - 1, 2, '#22352a'))
    }
    for (const f of foam) {
      f.t -= dt * 0.16
      A.dot(f.x, f.y, f.r * Math.max(0, Math.min(1, f.t * 1.4)), '#ffffffe0')
      A.dot(f.x - f.r * 0.3, f.y - f.r * 0.3, f.r * 0.25 * Math.max(0, f.t), '#cfefff')
    }
    foam = foam.filter((f) => f.t > 0)
    if (phase === 'rinse') {
      A.box(60, 430 - 230 * water, 240, 230 * water, '#7fd3ffb0', 40)
      A.pic('🥛', 180, 500, 84 + (brush.on ? Math.sin(c.elapsed / 40) * 4 : 0))
      A.text('おしたまま ブクブク！', 180, 452, 24, '#fff', '#2a6a9a')
    } else if (phase === 'brush') {
      const x = brush.x,
        y = brush.on ? brush.y : 492
      g.save()
      g.translate(x, y)
      g.rotate(0.5)
      A.box(-9, -4, 18, 110, '#ff7a5c', 9, '#fff', 2)
      A.box(-15, -34, 30, 46, '#ffb39c', 10)
      for (let i = 0; i < 4; i++) A.box(-13 + i * 7, -31, 5, 40, '#fff', 2)
      g.restore()
      if (!c.hits) A.text('はブラシで ゴシゴシ こすろう！', 180, 470, 18, '#fff', '#2a6a9a')
    }
    A.end()
  }
}

// 4. Follow the cup
function cupsGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    total = [5, 7, 9][d]
  A.scene(() => {
    A.shade('#7b2f5a', '#3b1d4f')
    for (let i = 0; i < 9; i++) A.box(A.x0 + i * 56, A.y0 - 12, 28, 150, '#a33a6a', 0)
    A.box(A.x0 - 12, 126, 800, 12, '#ffd23c', 0)
    A.box(-20, 360, 400, 220, '#b06a3c', 20)
    A.box(-20, 356, 400, 16, '#d38a52', 8)
    A.dot(180, 330, 250, '#ffffff12', 190)
  })
  let cups, prize, swaps, phase, t, swap, speed, chosen2, lift
  const spot = (i) => 180 + (i - (cups.length - 1) / 2) * (cups.length === 3 ? 108 : 86)
  const done = turns(
    c,
    total,
    (i) => {
      const n = d === 2 || (d === 1 && i > 3) ? 4 : 3
      cups = seq(n, (k) => ({ ball: false, at: k, x: 0, dy: 0 }))
      pick(cups).ball = true
      cups.forEach((q) => (q.x = spot(q.at)))
      prize = varied('cupprize', ['⚽', '🍎', '🐥', '💎', '🍓', '⭐', '🍪', '🐹'])
      swaps = [3, 4, 5][d] + Math.min(i, 7)
      speed = [1.7, 2.3, 2.9][d] * (1 + Math.min(i, 9) * 0.1)
      phase = 'show'
      t = 0
      swap = null
      chosen2 = null
      lift = 1
    },
    2000,
  )
  A.touch((x, y) => {
    if (phase !== 'pick') return
    const q = cups.find((q) => Math.abs(q.x - x) < 46 && y > 220 && y < 440)
    if (!q) return
    phase = 'open'
    chosen2 = q
    t = 0
    sound.knock()
    c.later(620, () => {
      if (q.ball) {
        A.say('あたり！', 180, 200, 50, '#ffe14d', '#c2337a', 1.2)
        A.party()
        sound.coin()
        jingle()
        done(true, 10)
      } else {
        A.say('ざんねん！', 180, 200, 38, '#fff', '#5b6785', 1.2)
        sound.drop()
        done(false, 0, 'ざんねん！')
      }
    })
  })
  c.peek = () => ({ cups, phase })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    t += dt
    if (phase === 'show' && t > 1.5) {
      phase = 'cover'
      t = 0
      sound.thud()
    } else if (phase === 'cover' && t > 0.5) {
      phase = 'mix'
      t = 0
    } else if (phase === 'mix') {
      if (!swap) {
        if (!swaps) phase = 'pick'
        else {
          swaps--
          const [a, b] = mix(cups).slice(0, 2)
          swap = { a, b, t: 0, from: a.at, to: b.at, up: rand(2) ? 1 : -1 }
          sound.swish()
        }
      } else {
        swap.t = Math.min(1, swap.t + dt * speed)
        const q = ease.inout(swap.t),
          x0 = spot(swap.from),
          x1 = spot(swap.to),
          bow = Math.sin(q * 3.14) * 34 * swap.up
        swap.a.x = mid(x0, x1, q)
        swap.b.x = mid(x1, x0, q)
        swap.a.dy = bow
        swap.b.dy = -bow
        if (swap.t === 1) {
          swap.a.at = swap.to
          swap.b.at = swap.from
          swap.a.dy = swap.b.dy = 0
          swap = null
        }
      }
    }
    lift = phase === 'show' ? 1 : phase === 'cover' ? Math.max(0, 1 - t * 2.4) : 0
    A.begin()
    for (const q of [...cups].sort((a, b) => a.dy - b.dy)) {
      const open =
          phase === 'open'
            ? q === chosen2
              ? Math.min(1, t * 2.6)
              : Math.max(0, Math.min(1, (t - 0.8) * 2.6))
            : q.ball
              ? lift
              : 0,
        x = q.x,
        y = 396 + q.dy * 0.7,
        k = 1 + q.dy / 220
      A.dot(x, y + 6, 40 * k, '#00000045', 10)
      if (q.ball && open > 0.02) A.pic(prize, x, y - 18, 42 * k)
      g.save()
      g.translate(x, y - ease.out(open) * 92)
      g.rotate(open * 0.16)
      g.scale(k, k)
      const w = cups.length === 3 ? 1 : 0.88
      A.shape(
        [
          [-30 * w, -96],
          [30 * w, -96],
          [42 * w, 2],
          [-42 * w, 2],
        ],
        '#ff5f6e',
      )
      A.shape(
        [
          [-35 * w, -56],
          [35 * w, -56],
          [38.5 * w, -28],
          [-38.5 * w, -28],
        ],
        '#fff',
      )
      A.dot(0, -96, 30 * w, '#ff8a95', 7)
      A.dot(0, 2, 42 * w, '#e0434f', 9)
      A.shape(
        [
          [-22 * w, -92],
          [-14 * w, -92],
          [-22 * w, -2],
          [-32 * w, -2],
        ],
        '#ffffff38',
      )
      g.restore()
      if (phase === 'pick')
        A.text('？', x, y - 126 + Math.sin(c.elapsed / 200 + x) * 5, 34, '#ffe14d', '#5b2a5a')
    }
    A.text(
      {
        show: 'よく みてね！',
        cover: 'かくすよ',
        mix: 'シャッフル！',
        pick: 'どれに はいってる？',
        open: '',
      }[phase],
      180,
      500,
      25,
      '#fff',
      '#5b2a1a',
    )
    A.end()
  }
}

// 5. Push the boxes home
function sokoGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    keysOn = buttonsOn(A)
  A.scene(() => A.shade('#dfe9f7', '#b9cbe6'))
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
  let w,
    h,
    wall,
    goals,
    boxes,
    me,
    first,
    undo = [],
    par = 1,
    face = pick(faces),
    lock = false,
    hint = null,
    look = 1,
    show2 = { x: 0, y: 0 },
    slid = []
  const key = (x, y) => x + y * w
  // Breadth first over the places of boxes and the worker; gives the list of steps.
  function solve(boxList, at, cap = 60000) {
    const code = (b, m) => [...b].sort((p, q) => p - q).join() + '|' + m,
      start = { b: boxList, m: at, from: null, k: -1 },
      seen = new Set([code(boxList, at)]),
      line = [start]
    for (let i = 0; i < line.length && line.length < cap; i++) {
      const s = line[i]
      if (s.b.every((p) => goals.includes(p))) {
        const steps = []
        for (let q = s; q.from; q = q.from) steps.unshift(q.k)
        return steps
      }
      dirs.forEach(([x, y], k) => {
        const o = x + y * w,
          m = s.m + o
        if (wall.has(m)) return
        let b = s.b
        const j = b.indexOf(m)
        if (j >= 0) {
          const to = m + o
          if (wall.has(to) || b.includes(to)) return
          // a box in a corner never comes out
          if (
            !goals.includes(to) &&
            (wall.has(to - 1) || wall.has(to + 1)) &&
            (wall.has(to - w) || wall.has(to + w))
          )
            return
          b = b.slice()
          b[j] = to
        }
        const q = code(b, m)
        if (seen.has(q)) return
        seen.add(q)
        line.push({ b, m, from: s, k })
      })
    }
    return null
  }
  function make(size, n, least) {
    let best = null
    for (let t = 0; t < 60; t++) {
      w = size[0]
      h = size[1]
      wall = new Set()
      for (let x = 0; x < w; x++)
        for (let y = 0; y < h; y++) if (!x || !y || x === w - 1 || y === h - 1) wall.add(key(x, y))
      const inner = []
      for (let x = 1; x < w - 1; x++) for (let y = 1; y < h - 1; y++) inner.push(key(x, y))
      for (const q of mix(inner).slice(0, Math.floor(inner.length * 0.17))) wall.add(q)
      const free = mix(inner.filter((q) => !wall.has(q)))
      goals = free.slice(0, n)
      // pull the boxes away from their places, walking backwards
      let b = goals.slice(),
        m = free[n]
      if (m === undefined) continue
      for (let i = 0; i < 220; i++) {
        const o = pick(dirs),
          s = o[0] + o[1] * w,
          to = m + s
        if (wall.has(to) || b.includes(to)) continue
        const j = b.indexOf(m - s)
        if (j >= 0 && Math.random() < 0.75) b[j] = m
        m = to
      }
      if (b.some((q) => goals.includes(q)) && t < 40) continue
      const steps = solve(b, m)
      if (!steps || !steps.length) continue
      if (!best || steps.length > best.steps.length) best = { wall, goals, b, m, steps, w, h }
      if (best.steps.length >= least) break
    }
    return best
  }
  boards(
    c,
    [
      [
        [[6, 6], 1, 7],
        [[6, 6], 1, 10],
        [[6, 7], 2, 12],
      ],
      [
        [[6, 7], 2, 12],
        [[7, 7], 2, 16],
        [[7, 8], 2, 20],
      ],
      [
        [[7, 7], 2, 18],
        [[7, 8], 2, 24],
        [[7, 7], 3, 22],
      ],
    ][d],
    ([size, n, least]) => {
      const q = make(size, n, least)
      ;({ w, h, wall, goals } = q)
      boxes = q.b.slice()
      me = q.m
      first = [q.b.slice(), q.m]
      par = q.steps.length
      undo = []
      lock = false
      hint = null
      show2 = { x: me % w, y: Math.floor(me / w) }
      slid = boxes.map((b) => [b % w, Math.floor(b / w)])
      show()
    },
  )
  function show() {
    c.progress(
      '📦 ' +
        Math.min(3, c.tally.length + 1) +
        ' / 3　のこり ' +
        boxes.filter((b) => !goals.includes(b)).length +
        'こ',
    )
  }
  function step(k) {
    if (lock || c.over) return
    const o = dirs[k][0] + dirs[k][1] * w,
      to = me + o,
      j = boxes.indexOf(to)
    if (dirs[k][0]) look = dirs[k][0]
    if (wall.has(to) || (j >= 0 && (wall.has(to + o) || boxes.includes(to + o)))) return sound.tick()
    undo.push([boxes.slice(), me])
    me = to
    c.moves++
    hint = null
    if (j >= 0) {
      boxes[j] = to + o
      if (goals.includes(to + o)) {
        sound.coin()
        gain(c, 5)
        const [x, y] = at(to + o)
        A.burst(x, y, ['#ffe14d', '#fff'], 12)
      } else sound.thud()
      show()
      if (boxes.every((b) => goals.includes(b))) {
        lock = true
        A.say('ぜんぶ おけた！', 180, 270, 40, '#ffe14d', '#3a5a9a', 1.4)
        A.party()
        // walking a bit more than needed is fine
        c.cleared(Math.round(par * 1.4), 1800)
      }
    } else note(300, 0.04, 'triangle', 0.07)
  }
  const Q = () => Math.min(344 / w, 420 / h),
    at = (i) => [180 + ((i % w) - (w - 1) / 2) * Q(), 236 + (Math.floor(i / w) - (h - 1) / 2) * Q()]
  let p0, used
  A.touch(
    (x, y) => {
      const k = keysOn.tapped(x, y)
      p0 = null
      if (lock) return
      if (k === 'undo') {
        const u = undo.pop()
        if (u) [boxes, me] = u
        sound.drop()
        return show()
      }
      if (k === 'again') {
        boxes = first[0].slice()
        me = first[1]
        undo = []
        sound.drop()
        return show()
      }
      if (k === 'hint') {
        const s = solve(boxes, me)
        hint = s ? s.slice(0, 3) : 'x'
        if (hint === 'x') A.say('もどすか やりなおそう', 180, 236, 24, '#fff', '#5b6785', 1.3)
        return sound.pop()
      }
      p0 = [x, y]
      used = false
    },
    (x, y) => {
      if (!p0) return
      const dx = x - p0[0],
        dy = y - p0[1]
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 27) return
      step(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : dy > 0 ? 2 : 3)
      p0 = [x, y]
      used = true
    },
    (x, y) => {
      if (!p0 || used) return
      // a tap beside the worker walks there
      const [a, b] = at(me),
        dx = x - a,
        dy = y - b
      if (Math.hypot(dx, dy) > Q() * 0.45)
        step(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : dy > 0 ? 2 : 3)
    },
  )
  c.on(document, 'keydown', (e) => {
    const k = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].indexOf(e.key)
    if (k >= 0) {
      e.preventDefault()
      step(k)
    }
  })
  c.peek = () => ({ boxes, me, lock, solve: () => solve(boxes, me), step, dirs })
  c.update = (real) => {
    const dt = A.tick(real),
      q = Q()
    A.begin()
    for (let i = 0; i < w * h; i++) {
      const [x, y] = at(i)
      if (wall.has(i)) {
        A.box(x - q / 2, y - q / 2 + 3, q, q, '#4f6591', 6)
        A.box(x - q / 2, y - q / 2, q, q - 6, '#7d95c4', 6)
        A.box(x - q / 2 + 5, y - q / 2 + 4, q - 10, 5, '#a5b8dd', 3)
      } else {
        A.box(
          x - q / 2 + 0.5,
          y - q / 2 + 0.5,
          q - 1,
          q - 1,
          (i + Math.floor(i / w)) % 2 ? '#fdf3dc' : '#f7e9cb',
          3,
        )
        if (goals.includes(i)) {
          A.hoop(x, y, q * 0.3, '#ff7a5c', 4)
          A.dot(x, y, q * 0.13, '#ff7a5c')
        }
      }
    }
    const k = Math.min(1, dt * 20)
    boxes.forEach((b, i) => {
      slid[i][0] += ((b % w) - slid[i][0]) * k
      slid[i][1] += (Math.floor(b / w) - slid[i][1]) * k
      const x = 180 + (slid[i][0] - (w - 1) / 2) * q,
        y = 236 + (slid[i][1] - (h - 1) / 2) * q,
        home = goals.includes(b)
      A.dot(x, y + q * 0.38, q * 0.38, '#00000028', q * 0.1)
      if (home) A.box(x - q * 0.45, y - q * 0.45, q * 0.9, q * 0.9, '#ffe14d90', 8)
      A.pic('📦', x, y, q * 0.9)
      if (home) A.pic('✅', x + q * 0.26, y - q * 0.26, q * 0.4)
    })
    show2.x += ((me % w) - show2.x) * k
    show2.y += (Math.floor(me / w) - show2.y) * k
    const x = 180 + (show2.x - (w - 1) / 2) * q,
      y = 236 + (show2.y - (h - 1) / 2) * q
    buddy(A, x, y + q * 0.42, q * 1.12, face, '#ff8a3c', {
      left: 1.2,
      right: 1.2,
      lean: look * 0.04,
      step: Math.hypot((me % w) - show2.x, Math.floor(me / w) - show2.y) > 0.05 ? c.elapsed / 40 : 0,
    })
    if (Array.isArray(hint)) {
      let p = me
      hint.forEach((s, i) => {
        const o = dirs[s]
        p += o[0] + o[1] * w
        const [a, b] = at(p)
        A.g.globalAlpha = 0.95 - i * 0.25
        A.text(['→', '←', '↓', '↑'][s], a, b, q * 0.6, '#ff3d7a', '#fff')
        A.g.globalAlpha = 1
      })
    }
    keysOn.clear()
    keysOn.draw('undo', 12, 476, 108, 46, '↶ もどす', '#8a94ad', undo.length > 0 && !lock)
    keysOn.draw('again', 126, 476, 108, 46, 'さいしょ', '#8a94ad', undo.length > 0 && !lock)
    keysOn.draw('hint', 240, 476, 108, 46, '💡 ヒント', '#ff8a4a', !lock)
    if (!c.moves) A.text('ゆびを はらって あるこう', 180, 544, 16, '#fff', '#3a5a9a')
    A.end()
  }
}

// 6. Picture sudoku
function sudokuGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    X = 20,
    Y = 64,
    S = 320
  A.scene(() => A.shade('#e9e3ff', '#cdd6ff'))
  let n,
    bw,
    bh,
    full,
    now,
    fixed,
    pics,
    sel = -1,
    pop = [],
    lock = false,
    bad = -1,
    badT = 0
  const mate = (a, b) =>
    Math.floor(a / n) === Math.floor(b / n) ||
    a % n === b % n ||
    (Math.floor((a % n) / bw) === Math.floor((b % n) / bw) &&
      Math.floor(Math.floor(a / n) / bh) === Math.floor(Math.floor(b / n) / bh))
  const fits = (g, i, v) => g.every((q, j) => q !== v || j === i || !mate(i, j))
  // counts the answers, but never more than two
  function count(g, limit = 2) {
    let best = -1,
      list = null
    for (let i = 0; i < g.length; i++) {
      if (g[i]) continue
      const o = seq(n, (v) => v + 1).filter((v) => fits(g, i, v))
      if (!list || o.length < list.length) {
        best = i
        list = o
        if (o.length < 2) break
      }
    }
    if (best < 0) return 1
    let sum = 0
    for (const v of list) {
      g[best] = v
      sum += count(g, limit - sum)
      g[best] = 0
      if (sum >= limit) break
    }
    return sum
  }
  function fill(g, i = 0) {
    if (i === n * n) return true
    for (const v of mix(seq(n, (v) => v + 1)))
      if (fits(g, i, v)) {
        g[i] = v
        if (fill(g, i + 1)) return true
        g[i] = 0
      }
    return false
  }
  boards(
    c,
    [
      [
        [4, 4],
        [4, 6],
        [4, 8],
      ],
      [
        [4, 9],
        [6, 12],
        [6, 15],
      ],
      [
        [6, 15],
        [6, 18],
        [6, 21],
      ],
    ][d],
    ([size, holes]) => {
      n = size
      bw = n === 4 ? 2 : 3
      bh = 2
      full = seq(n * n, () => 0)
      fill(full)
      now = full.slice()
      let left = holes
      for (const i of mix(seq(n * n))) {
        if (!left) break
        const v = now[i]
        now[i] = 0
        if (count(now.slice()) === 1) left--
        else now[i] = v
      }
      fixed = now.map(Boolean)
      pics = mix(
        varied('sudokupics', [
          ['🐶', '🐱', '🐰', '🐼', '🐸', '🦊'],
          ['🍓', '🍌', '🍇', '🍊', '🥝', '🍉'],
          ['🚗', '🚀', '🚂', '🚢', '🚁', '🚲'],
          ['⭐', '🌙', '🌷', '🌈', '🔥', '💧'],
          ['🍩', '🍦', '🍰', '🍪', '🍭', '🧁'],
        ]),
      ).slice(0, n)
      sel = now.indexOf(0)
      pop = now.map(() => 0)
      lock = false
      show()
    },
  )
  function show() {
    c.progress(
      '🚩 ' + Math.min(3, c.tally.length + 1) + ' / 3　あと ' + now.filter((v) => !v).length + 'マス',
    )
  }
  const q = () => S / n,
    chip = (v) => [180 + (v - 1 - (n - 1) / 2) * (336 / n), 450]
  function enter(v) {
    if (sel < 0 || fixed[sel] || lock) return
    c.moves++
    if (full[sel] !== v) {
      bad = now.findIndex((w, j) => w === v && j !== sel && mate(sel, j))
      badT = 1.1
      oops(c)
      A.shake(4)
      A.say(bad >= 0 ? 'おなじ えが あるよ' : 'ここじゃ ないよ', 180, 410, 22, '#fff', '#5b6785', 1)
      return
    }
    now[sel] = v
    fixed[sel] = true
    pop[sel] = 1
    gain(c, 3)
    sound.pop(v * 2)
    A.burst(X + ((sel % n) + 0.5) * q(), Y + (Math.floor(sel / n) + 0.5) * q(), festive, 9)
    const i = now.indexOf(0)
    if (i < 0) {
      lock = true
      sel = -1
      A.say('かんせい！', 180, 220, 54, '#ffe14d', '#5b4ab0', 1.5)
      A.party()
      c.cleared(0, 1800)
    } else {
      // go on to an empty place nearby
      sel = now
        .map((w, j) => [
          w ? 99 : Math.abs((j % n) - (sel % n)) + Math.abs(Math.floor(j / n) - Math.floor(sel / n)),
          j,
        ])
        .sort((a, b) => a[0] - b[0])[0][1]
    }
    show()
  }
  let held = null
  A.touch(
    (x, y) => {
      if (lock) return
      for (let v = 1; v <= n; v++) {
        const [a, b] = chip(v)
        if (Math.abs(a - x) < 168 / n && Math.abs(b - y) < 36)
          return void (held = { v, x, y, moved: false, x0: x, y0: y })
      }
      const i = Math.floor((x - X) / q()),
        j = Math.floor((y - Y) / q())
      if (i >= 0 && j >= 0 && i < n && j < n && !now[i + j * n]) {
        sel = i + j * n
        sound.tick()
      }
    },
    (x, y) => {
      if (!held) return
      if (Math.hypot(x - held.x0, y - held.y0) > 14) held.moved = true
      held.x = x
      held.y = y - (held.moved ? 40 : 0)
      const i = Math.floor((held.x - X) / q()),
        j = Math.floor((held.y - Y) / q())
      if (held.moved && i >= 0 && j >= 0 && i < n && j < n && !now[i + j * n]) sel = i + j * n
    },
    () => {
      const o = held
      held = null
      if (o && (!o.moved || o.y < Y + S + 6)) enter(o.v)
    },
  )
  c.on(document, 'keydown', (e) => +e.key >= 1 && +e.key <= n && enter(+e.key))
  c.peek = () => ({ now, full, n, X, Y, q: q(), chip, lock })
  c.update = (real) => {
    const dt = A.tick(real),
      s = q()
    badT = Math.max(0, badT - dt)
    A.begin()
    A.box(X - 6, Y - 6, S + 12, S + 12, '#6a5bc4', 14)
    for (let i = 0; i < n * n; i++) {
      const x = X + (i % n) * s,
        y = Y + Math.floor(i / n) * s,
        block = (Math.floor((i % n) / bw) + Math.floor(Math.floor(i / n) / bh)) % 2,
        near = sel >= 0 && mate(sel, i)
      pop[i] = Math.max(0, pop[i] - dt * 3)
      A.box(
        x + 1.5,
        y + 1.5,
        s - 3,
        s - 3,
        i === sel ? '#ffe27a' : near ? (block ? '#f3ecff' : '#fff4dd') : block ? '#e6defb' : '#fff',
        5,
      )
      if (now[i])
        A.pic(
          pics[now[i] - 1],
          x + s / 2,
          y + s / 2,
          s * 0.72 * (1 + Math.sin(pop[i] * 3.14) * 0.3),
          lock ? Math.sin(c.elapsed / 130 + i) * 0.15 : 0,
        )
      if (i === sel) A.box(x + 2, y + 2, s - 4, s - 4, '', 6, '#ff8a2e', 4)
      if (i === bad && badT > 0) A.box(x + 2, y + 2, s - 4, s - 4, '', 6, '#ff3d5a', 5)
    }
    for (let k = 1; k < n / bw; k++) A.box(X + k * bw * s - 2, Y, 4, S, '#6a5bc4', 0)
    for (let k = 1; k < n / bh; k++) A.box(X, Y + k * bh * s - 2, S, 4, '#6a5bc4', 0)
    for (let v = 1; v <= n; v++) {
      const [x, y] = chip(v),
        r = Math.min(33, 158 / n),
        full2 = now.filter((w) => w === v).length === n
      A.dot(x, y + 4, r, '#00000025')
      A.dot(x, y, r, full2 ? '#d5dae6' : '#fff')
      A.hoop(x, y, r, full2 ? '#b9c1d3' : '#8f7fe0', 4)
      A.pic(pics[v - 1], x, y, r * 1.35)
      if (full2) A.pic('✅', x + r * 0.6, y - r * 0.6, 20)
    }
    if (held?.moved) A.pic(pics[held.v - 1], held.x, held.y, 62)
    A.text('たて・よこ・わくで おなじ えは １つだけ', 180, 36, 16, '#fff', '#5b4ab0')
    A.text('したの えを タッチ', 180, 512, 17, '#fff', '#5b4ab0')
    A.end()
  }
}

// 7. Pinball
function pinballGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    R = 9,
    G = [560, 660, 760][d],
    gap = [30, 37, 44][d]
  const wallsOf = [
    [
      [20, 560],
      [20, 110],
    ],
    [
      [20, 110],
      [60, 46],
    ],
    [
      [60, 46],
      [130, 22],
    ],
    [
      [130, 22],
      [230, 22],
    ],
    [
      [230, 22],
      [300, 46],
    ],
    [
      [300, 46],
      [340, 110],
    ],
    [
      [340, 110],
      [340, 560],
    ],
    [
      [20, 408],
      [84, 458],
    ],
    [
      [340, 408],
      [276, 458],
    ],
    // slingshots
    [
      [62, 330],
      [62, 384],
    ],
    [
      [62, 384],
      [100, 410],
    ],
    [
      [298, 330],
      [298, 384],
    ],
    [
      [298, 384],
      [260, 410],
    ],
  ]
  const kickers = [
    [
      [62, 330],
      [100, 410],
    ],
    [
      [298, 330],
      [260, 410],
    ],
  ]
  const bumpers = [
    { x: 110, y: 150, r: 27, pic: '🐸', hue: '#43c76b', hit: 0 },
    { x: 250, y: 150, r: 27, pic: '🐷', hue: '#ff8ab0', hit: 0 },
    { x: 180, y: 222, r: 30, pic: '👑', hue: '#ffc933', hit: 0 },
  ]
  const stars2 = [
    [70, 250],
    [290, 250],
    [180, 92],
    [120, 300],
    [240, 300],
  ].map(([x, y]) => ({ x, y, got: false }))
  const flips = [
    { x: 84, y: 462, len: 86 - gap * 0.35, rest: 0.5, up: -0.52, a: 0.5, v: 0, on: false },
    { x: 276, y: 462, len: 86 - gap * 0.35, rest: 2.64, up: 3.66, a: 2.64, v: 0, on: false },
  ]
  let balls = [],
    left = 3,
    wait = 0.6,
    save = 0,
    fever = 0,
    over = false
  c.goal = [1000, 1400, 1200][d]
  A.scene(() => {
    A.shade('#2a2360', '#5a2f86')
    A.box(20, 20, 320, 560, '#3a2f7d', 40)
    for (let i = 0; i < 46; i++) A.dot(30 + strew(i, 300), 30 + strew(i, 500, 1), 1.5, '#ffffff70')
    A.hoop(180, 190, 118, '#ffffff22', 5)
    A.shape(
      [
        [62, 330],
        [62, 384],
        [100, 410],
      ],
      '#ff6b9a',
    )
    A.shape(
      [
        [298, 330],
        [298, 384],
        [260, 410],
      ],
      '#ff6b9a',
    )
    for (const w of wallsOf) A.line(w, '#8fd8ff', 8)
    A.box(A.x0 - 12, A.y0 - 12, 20 - A.x0 + 8, 700, '#1a1640', 0)
    A.box(344, A.y0 - 12, 500, 700, '#1a1640', 0)
  })
  function serve(x = 180) {
    balls.push({ x: x + rand(30) - 15, y: 60, u: rand(160) - 80, v: 30 })
    save = [9, 6, 4][d]
  }
  const show = () => c.progress('🔴'.repeat(Math.max(0, left)) + (fever > 0 ? '　フィーバー ×2' : ''))
  show()
  function score(n, x, y) {
    const v = n * (fever > 0 ? 2 : 1)
    well(c, v)
    A.say('+' + v, x, y, 20, fever > 0 ? '#ffe14d' : '#fff', '#2a2360', 0.5)
  }
  const held = new Map()
  const press = (i, on) => {
    if (flips[i].on === on) return
    flips[i].on = on
    if (on) sound.knock()
  }
  const refresh2 = () => {
    const list = [...held.values()]
    press(0, list.includes(0))
    press(1, list.includes(1))
  }
  c.on(A.area, 'pointerdown', (e) => {
    held.set(e.pointerId, A.at(e)[0] < 180 ? 0 : 1)
    refresh2()
  })
  for (const type of ['pointerup', 'pointercancel'])
    c.on(window, type, (e) => {
      held.delete(e.pointerId)
      refresh2()
    })
  for (const [type, on] of [
    ['keydown', true],
    ['keyup', false],
  ])
    c.on(document, type, (e) => {
      const i = ['ArrowLeft', 'ArrowRight'].indexOf(e.key)
      if (i < 0) return
      on ? held.set(e.key, i) : held.delete(e.key)
      refresh2()
    })
  function hitLine(b, [p, q], bounce, r = R, surface = null) {
    const dx = q[0] - p[0],
      dy = q[1] - p[1],
      t = between(((b.x - p[0]) * dx + (b.y - p[1]) * dy) / (dx * dx + dy * dy), 0, 1),
      cx = p[0] + dx * t,
      cy = p[1] + dy * t,
      ex = b.x - cx,
      ey = b.y - cy,
      far = Math.hypot(ex, ey)
    if (far >= r || !far) return false
    const nx = ex / far,
      ny = ey / far,
      [su, sv] = surface ? surface(cx, cy) : [0, 0],
      k = (b.u - su) * nx + (b.v - sv) * ny
    b.x = cx + nx * r
    b.y = cy + ny * r
    if (k < 0) {
      b.u -= (1 + bounce) * k * nx
      b.v -= (1 + bounce) * k * ny
    }
    return -k
  }
  c.peek = () => ({ balls, flips })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    save -= dt
    if (fever > 0 && (fever -= dt) <= 0) {
      // the stars come back when the fever is over
      stars2.forEach((q) => (q.got = false))
      show()
    }
    if (!balls.length && !over && (wait -= dt) <= 0) serve()
    const n = 8,
      h = dt / n
    for (let i = 0; i < n; i++) {
      for (const f of flips) {
        const to = f.on ? f.up : f.rest,
          before = f.a
        f.a += between(to - f.a, -17 * h, 17 * h)
        f.v = h ? (f.a - before) / h : 0
      }
      for (const b of balls) {
        b.v += G * h
        b.x += b.u * h
        b.y += b.v * h
        for (const w of wallsOf) hitLine(b, w, 0.42, R + 3)
        for (const k of kickers)
          if (hitLine(b, k, 0.9, R + 3) > 50 && !(b.cool > c.elapsed)) {
            b.cool = c.elapsed + 160
            b.u += (k[0][0] < 180 ? 1 : -1) * 190
            b.v -= 120
            sound.hop()
            score(3, b.x, b.y)
          }
        for (const f of flips) {
          const tip = [f.x + Math.cos(f.a) * f.len, f.y + Math.sin(f.a) * f.len]
          hitLine(b, [[f.x, f.y], tip], 0.32, R + 8, (x, y) => [-(y - f.y) * f.v, (x - f.x) * f.v])
        }
        for (const o of bumpers) {
          const dx = b.x - o.x,
            dy = b.y - o.y,
            far = Math.hypot(dx, dy)
          if (far < o.r + R) {
            b.x = o.x + (dx / far) * (o.r + R)
            b.y = o.y + (dy / far) * (o.r + R)
            const s = Math.max(330, Math.hypot(b.u, b.v) * 0.9)
            b.u = (dx / far) * s
            b.v = (dy / far) * s
            o.hit = 1
            A.shake(4)
            sound.pop(rand(10))
            score(o.pic === '👑' ? 20 : 10, o.x, o.y - 30)
            A.burst(b.x, b.y, [o.hue, '#fff'], 6)
          }
        }
        for (const s of stars2)
          if (!s.got && Math.hypot(s.x - b.x, s.y - b.y) < 22) {
            s.got = true
            sound.coin()
            score(15, s.x, s.y)
            A.burst(s.x, s.y, '#ffe14d', 9)
            if (stars2.every((q) => q.got)) {
              fever = 15
              A.say('フィーバー！ ボールが ふえた！', 180, 270, 24, '#ffe14d', '#c2337a', 1.5)
              A.party()
              jingle()
              c.later(300, () => over || balls.length > 2 || serve(180))
              show()
            }
          }
        // never rest inside a slingshot or on top of something
        const side = b.x < 180 ? 1 : -1,
          deep = (b.x - 180) * side + 118
        if (b.y > 334 && b.y < 408 && deep > 0 && deep < (b.y - 330) * 0.47) b.x += side * 16
        const v = Math.hypot(b.u, b.v)
        b.still = v < 24 && b.y < 440 ? (b.still || 0) + h : 0
        if (b.still > 0.7) {
          b.u = rand(200) - 100
          b.v = -260
          b.still = 0
        }
        if (v > 900) {
          b.u *= 900 / v
          b.v *= 900 / v
        }
      }
    }
    for (const b of balls)
      if (b.y > 590) {
        b.gone = true
        if (save > 0 && balls.length === 1) {
          A.say('もういちど！', 180, 300, 32)
          b.again = true
        }
      }
    if (balls.some((b) => b.gone)) {
      const again = balls.some((b) => b.again)
      balls = balls.filter((b) => !b.gone)
      if (!balls.length) {
        wait = 0.8
        if (!again) {
          left--
          sound.drop()
          show()
          if (left > 0) A.say('のこり ' + left, 180, 300, 36)
          else {
            over = true
            A.say('おわり！', 180, 280, 48, '#ffe14d', '#2a2360', 1.4)
            c.later(1500, c.end)
          }
        }
      }
    }
    // a long session ends by itself
    if (!over && c.elapsed > 240000) {
      over = true
      c.later(800, c.end)
    }
    A.begin()
    for (const s of stars2) {
      A.g.globalAlpha = s.got ? 0.22 : 1
      A.pic('⭐', s.x, s.y, 32 + Math.sin(c.elapsed / 220 + s.x) * 2)
      A.g.globalAlpha = 1
    }
    for (const o of bumpers) {
      o.hit = Math.max(0, o.hit - dt * 5)
      const r = o.r * (1 + o.hit * 0.2)
      A.dot(o.x, o.y + 4, r, '#00000040')
      A.dot(o.x, o.y, r, o.hit ? '#fff' : o.hue)
      A.hoop(o.x, o.y, r - 3, '#ffffffc0', 4)
      A.pic(o.pic, o.x, o.y, r * 1.25)
    }
    for (const f of flips) {
      const tip = [f.x + Math.cos(f.a) * f.len, f.y + Math.sin(f.a) * f.len]
      A.line(
        [
          [f.x, f.y + 3],
          [tip[0], tip[1] + 3],
        ],
        '#00000045',
        17,
      )
      A.line([[f.x, f.y], tip], '#ffb02e', 16)
      A.line(
        [
          [f.x, f.y - 3],
          [tip[0], tip[1] - 3],
        ],
        '#ffe08a',
        4,
      )
      A.dot(f.x, f.y, 5, '#8a4a1e')
    }
    for (const b of balls) {
      A.dot(b.x + 3, b.y + 5, R, '#00000040')
      shiny(g, b.x, b.y, R + 0.5, fever > 0 ? '#ffd23c' : '#e8eef8')
    }
    if (c.elapsed < 5000) {
      A.text('← ひだり', 74, 530, 17, '#fff', '#2a2360')
      A.text('みぎ →', 286, 530, 17, '#fff', '#2a2360')
    }
    A.end()
  }
}

// 8. Reversi against the robot, or for two
function reversiGame(el, c) {
  const d = c.d,
    two = c.versus === 'two',
    A = arena(el, c),
    n = two ? 8 : [6, 6, 8][d],
    S = 340,
    X = 10,
    Y = 94,
    Q = S / n,
    mine = ['🐰', '🐻'],
    tintsOf = ['#ff7a8c', '#4a8ff0']
  A.scene(() => {
    A.shade('#dff2d8', '#b6dcb4')
    A.box(X - 6, Y - 6, S + 12, S + 12, '#3f6b45', 14)
  })
  let cells = seq(n * n, () => -1),
    turn = 0,
    spin = seq(n * n, () => 1),
    was = cells.slice(),
    lock = false,
    think = 0,
    last = -1,
    over = false
  const m = n / 2
  cells[m - 1 + (m - 1) * n] = cells[m + m * n] = 1
  cells[m + (m - 1) * n] = cells[m - 1 + m * n] = 0
  was = cells.slice()
  c.goal = 100
  const ways = [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((x) => [x, y])).filter(([x, y]) => x || y)
  function flipsOf(b, i, who) {
    if (b[i] !== -1) return []
    const out = [],
      x0 = i % n,
      y0 = Math.floor(i / n)
    for (const [dx, dy] of ways) {
      const line = []
      let x = x0 + dx,
        y = y0 + dy
      while (x >= 0 && y >= 0 && x < n && y < n && b[x + y * n] === 1 - who) {
        line.push(x + y * n)
        x += dx
        y += dy
      }
      if (line.length && x >= 0 && y >= 0 && x < n && y < n && b[x + y * n] === who) out.push(...line)
    }
    return out
  }
  const options = (b, who) => seq(n * n).filter((i) => flipsOf(b, i, who).length),
    count = (b, who) => b.filter((v) => v === who).length
  const show = () =>
    c.progress(
      '<b style="color:' +
        tintsOf[0] +
        '">' +
        (two ? 'あか' : 'きみ') +
        ' ' +
        count(cells, 0) +
        '</b>　ー　<b style="color:' +
        tintsOf[1] +
        '">' +
        count(cells, 1) +
        ' ' +
        (two ? 'あお' : 'ロボ') +
        '</b>',
    )
  show()
  const worth = (i) => {
    const x = Math.min(i % n, n - 1 - (i % n)),
      y = Math.min(Math.floor(i / n), n - 1 - Math.floor(i / n))
    return x + y === 0 ? 60 : x + y === 1 || (x === 1 && y === 1) ? -18 : x === 0 || y === 0 ? 9 : 1
  }
  const value = (b, who) =>
    b.reduce((a, v, i) => a + (v === who ? worth(i) : v === 1 - who ? -worth(i) : 0), 0) +
    (options(b, who).length - options(b, 1 - who).length) * 3
  function play(b, i, who) {
    const o = b.slice()
    for (const j of flipsOf(b, i, who)) o[j] = who
    o[i] = who
    return o
  }
  function search2(b, who, me2, deep) {
    if (!deep) return value(b, me2)
    const list = options(b, who)
    if (!list.length)
      return options(b, 1 - who).length
        ? search2(b, 1 - who, me2, deep - 1)
        : (count(b, me2) - count(b, 1 - me2)) * 50
    const all = list.map((i) => search2(play(b, i, who), 1 - who, me2, deep - 1))
    return who === me2 ? Math.max(...all) : Math.min(...all)
  }
  function robot() {
    const list = options(cells, 1)
    if (d === 1 && Math.random() < 0.3) return pick(list)
    if (d === 0) return Math.random() < 0.7 ? pick(list) : near2(list, (i) => -flipsOf(cells, i, 1).length)
    return near2(mix(list), (i) => -search2(play(cells, i, 1), 0, 1, d === 1 ? 0 : 2))
  }
  const near2 = (list, f) => list.map((i) => [f(i), i]).sort((a, b) => a[0] - b[0])[0][1]
  function put(i) {
    const list = flipsOf(cells, i, turn)
    if (!list.length || lock || over) return
    lock = true
    was = cells.slice()
    cells[i] = turn
    last = i
    spin[i] = 1
    sound.knock()
    c.moves++
    const x0 = i % n,
      y0 = Math.floor(i / n)
    list.forEach((j) => {
      const far = Math.max(Math.abs((j % n) - x0), Math.abs(Math.floor(j / n) - y0))
      spin[j] = -far * 0.28
      cells[j] = turn
      c.later(far * 90 + 80, () => sound.pop(far * 2))
    })
    if (!two && !turn) {
      gain(c, list.length * 2)
      if (list.length > 4)
        A.say(list.length + 'まい！', X + (x0 + 0.5) * Q, Y + y0 * Q, 28, '#ffe14d', '#3f6b45')
    }
    show()
    c.later(620 + list.length * 20, next)
  }
  function next() {
    turn = 1 - turn
    if (!options(cells, turn).length) {
      if (!options(cells, 1 - turn).length) return finish2()
      A.say(
        (two ? pairNames[turn] : turn ? 'ロボ' : 'きみ') + 'は おけないので パス',
        180,
        264,
        22,
        '#fff',
        '#5b6785',
        1.2,
      )
      turn = 1 - turn
    }
    lock = false
    think = 0.75
  }
  function finish2() {
    over = true
    const gap = count(cells, 0) - count(cells, 1)
    if (two)
      c.result = {
        title: gap ? pairNames[gap > 0 ? 0 : 1] + 'の かち！' : 'ひきわけ！',
        color: gap ? tintsOf[gap > 0 ? 0 : 1] : '#2c5599',
        text: count(cells, 0) + ' ー ' + count(cells, 1),
      }
    else {
      c.rating = gap > 0 ? 3 : gap > -n ? 2 : 1
      gain(c, Math.max(0, gap) * 2 + (gap > 0 ? 50 : 10))
    }
    A.say(
      two
        ? gap
          ? pairNames[gap > 0 ? 0 : 1] + 'の かち！'
          : 'ひきわけ！'
        : gap > 0
          ? 'きみの かち！'
          : gap
            ? 'ロボの かち！'
            : 'ひきわけ！',
      180,
      264,
      46,
      '#ffe14d',
      '#3f6b45',
      1.8,
    )
    if (gap > 0 || two) {
      A.party()
      jingle()
    }
    c.later(2200, c.end)
  }
  A.touch((x, y) => {
    if (lock || over || (!two && turn)) return
    const i = Math.floor((x - X) / Q),
      j = Math.floor((y - Y) / Q)
    if (i < 0 || j < 0 || i >= n || j >= n) return
    if (flipsOf(cells, i + j * n, turn).length) put(i + j * n)
    else sound.drop()
  })
  c.peek = () => ({ options: () => options(cells, turn), turn, lock, X, Y, Q, n })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    if (!two && turn && !lock && !over && (think -= dt) < 0) put(robot())
    A.begin()
    const list = !lock && !over && (two || !turn) ? options(cells, turn) : []
    for (let i = 0; i < n * n; i++) {
      const x = X + ((i % n) + 0.5) * Q,
        y = Y + (Math.floor(i / n) + 0.5) * Q
      A.box(
        x - Q / 2 + 1,
        y - Q / 2 + 1,
        Q - 2,
        Q - 2,
        (i + Math.floor(i / n)) % 2 ? '#62b56b' : '#6dc076',
        4,
      )
      if (list.includes(i)) {
        A.dot(x, y, Q * 0.17 + Math.sin(c.elapsed / 200) * 2, tintsOf[turn] + 'b0')
        A.hoop(x, y, Q * 0.34, '#ffffffa0', 2.5)
      }
      if (cells[i] < 0) continue
      spin[i] = Math.min(1, spin[i] + dt * 3.2)
      const t = Math.max(0, spin[i]),
        v = t < 0.5 && was[i] >= 0 ? was[i] : cells[i],
        s = t >= 1 ? 1 : Math.abs(Math.cos(t * 3.14))
      g.save()
      g.translate(x, y)
      g.scale(Math.max(0.05, s), 1)
      A.dot(1, 3, Q * 0.42, '#00000038')
      A.dot(0, 0, Q * 0.42, tintsOf[v])
      A.dot(0, 0, Q * 0.35, '#ffffffe0')
      A.pic(mine[v], 0, 0, Q * 0.56)
      g.restore()
      if (i === last) A.dot(x + Q * 0.3, y - Q * 0.3, 4, '#ffe14d')
    }
    for (const w of [0, 1]) {
      const on = turn === w && !over,
        x = w ? 274 : 86
      A.box(x - 72, 18, 144, 60, on ? '#fff' : '#ffffff90', 24, on ? tintsOf[w] : '#ffffff', on ? 5 : 2)
      A.pic(mine[w], x - 36, 48, on ? 46 + Math.sin(c.elapsed / 160) * 3 : 40)
      A.text(count(cells, w), x + 26, 49, 32, tintsOf[w], null)
    }
    A.text(
      over
        ? ''
        : two
          ? pairNames[turn] + 'の ばん'
          : turn
            ? 'ロボが かんがえちゅう…'
            : 'きみの ばん！ ひかる マスに おこう',
      180,
      470,
      18,
      '#fff',
      '#3f6b45',
    )
    A.end()
  }
}
