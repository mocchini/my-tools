// Clumsy players for the canvas games, shared by play.cjs and check.cjs. Needs window.tickOnce(ms).
// eslint-disable-next-line no-unused-vars
function setupBots() {
  const near = (list, f) => list.reduce((a, b) => (a && f(a) <= f(b) ? a : b), null)
  let slopNow = 1
  window.bots = {
    fruit(s, q) {
      const o = near(
        s.items.filter((o) => o.k !== 'hot' && o.y > 120 && o.y < 400),
        (o) => 404 - o.y + Math.abs(o.x - s.me.x) * 0.3,
      )
      q.drive(s.me, o ? o.x + q.err * 22 : s.me.x, 430, 420)
    },
    balloon(s, q) {
      const o = s.items.find(
        (o) =>
          o.k !== 'bird' && o.y < 500 && (!run.d || o.k === 'giant' || o.k === 'gift' || o.i === s.target),
      )
      if (o && q.every(0.42)) q.tap(o.x + q.noise(9), o.y + q.noise(9))
    },
    mole(s, q) {
      if (s.king) return q.every(0.2) && q.tap(s.king.x + q.noise(20), s.king.y)
      const h = s.holes.find((h) => h.m && h.m.k !== 'friend' && h.m.state === 'up' && h.m.up > 0.9)
      if (h && q.every(0.4)) q.tap(h.x + q.noise(14), h.y - 30)
    },
    fish(s, q) {
      if (s.state === 'wait') return q.every(0.6) && q.tap(180, 300)
      if (s.state === 'land') return q.lift()
      const rel = s.fish.filter((f) => f.y > s.depth - 20 && f.y < s.depth + 150)
      const want =
        s.state === 'down' &&
        near(
          rel.filter((f) => f.k === 'fish' && f.points >= 10),
          (f) => Math.abs(f.x - s.hook.x) + f.y - s.depth,
        )
      const bad = near(
        rel.filter((f) => f.k !== 'fish' || f.points < 10),
        (f) => Math.hypot(f.x - s.hook.x, f.y - s.depth),
      )
      let x = want ? want.x : s.hook.x
      if (bad && Math.abs(bad.x - s.hook.x) < 60 && bad.y - s.depth < 110)
        x = bad.x > 180 ? bad.x - 90 : bad.x + 90
      q.drive(s.hook, x + q.err * 14, 0, 320)
    },
    run(s, q) {
      const x = s.dist + s.hero.x,
        v = 250 + run.d * 30
      const danger =
        s.things.some(
          (o) =>
            ['rock', 'foe'].includes(o.k) && !o.done && o.x - x > 12 && o.x - x < v * (0.3 + q.err * 0.05),
        ) || s.pits.some(([a, b]) => a - x > -8 && a - x < v * (0.1 + Math.abs(q.err) * 0.05))
      if (danger && s.hero.ground && !q.down) (q.press(180, 400), (q.until = q.t + 0.3))
      if (q.down && q.t > q.until) q.lift()
    },
    stop(s, q) {
      let off = Math.abs(s.v - s.center)
      if (s.kind === 'dial') off = Math.min(off, 1 - off)
      if (!s.locked && off < 0.05 && q.plan === undefined) q.plan = q.t + Math.max(0, 0.02 + q.noise(0.07))
      if (q.plan !== undefined && q.t >= q.plan) {
        q.plan = undefined
        if (!s.locked) q.tap(180, 490)
      }
    },
    beat(s, q) {
      q.aims ??= new Map()
      q.ups ??= []
      q.ups = q.ups.filter((u) => u[0] > run.elapsed || q.raw('pointerup', s.mid(u[1]), 430, u[1] + 5))
      for (const b of s.beats) {
        if (b.state) continue
        if (!q.aims.has(b)) q.aims.set(b, q.noise(75))
        if (run.elapsed >= b.time + q.aims.get(b) && !b.tried) {
          b.tried = true
          q.raw('pointerdown', s.mid(b.lane), 430, b.lane + 5)
          q.ups.push([run.elapsed + (b.hold || 60), b.lane])
        }
      }
    },
    space(s, q) {
      const risk = [...s.bullets, ...s.foes].filter(
        (o) => Math.hypot(o.x - s.ship.x, o.y - s.ship.y) < 95 && o.y < s.ship.y + 20,
      )
      const aim = s.items[0] || s.boss || near(s.foes, (o) => 460 - o.y)
      let x = aim ? aim.x : 180
      if (risk.length) {
        const r = near(risk, (o) => Math.hypot(o.x - s.ship.x, o.y - s.ship.y))
        x = s.ship.x + (r.x >= s.ship.x ? -90 : 90)
        if (x < 24 || x > 336) x = 180
      }
      q.drive(s.ship, x + q.err * 16, 450, 380)
    },
    tower(s, q) {
      if (!s.now || s.now.fall) return
      if (q.now !== s.now) {
        q.now = s.now
        q.was = s.now.x
        q.old = q.plan = undefined
        return
      }
      // the finger starts a little before the block arrives
      const off = s.now.x - s.last.x + (s.now.x - q.was) * 2
      q.was = s.now.x
      if (q.old !== undefined && Math.sign(off) !== Math.sign(q.old) && q.plan === undefined)
        q.plan = q.t + 0.066 + q.noise(0.06)
      q.old = off
      if (q.plan !== undefined && q.t >= q.plan) {
        q.plan = undefined
        q.tap(180, 300)
      }
    },
    clean(s, q) {
      if (!q.every(0.9) || !s.items.length) return
      const o = s.items.find((o) => o.y > 180)
      if (o)
        q.path(
          [
            [o.x, o.y],
            [10 + (o.k + 0.5) * s.wide, 90 + s.lift],
          ],
          12,
        )
    },
    cook(s, q) {
      if (s.phase === 'pour') {
        if (!q.down && !s.size) (q.press(180, 480), (q.stopAt = s.want + q.noise(8)))
        if (q.down && s.size >= q.stopAt) q.lift()
      } else if (s.phase === 'cook') {
        q.turn ??= 0.56 + Math.abs(q.noise(0.12))
        if (s.tint[s.side] > q.turn) {
          q.turn = undefined
          q.path(
            [
              [180, 400],
              [180, 300],
            ],
            4,
          )
        }
      } else if (s.phase === 'top' && q.every(0.5)) q.tap(80 + s.choice.indexOf(s.order) * 100, 482)
    },
    kick(s, q) {
      if (s.ball.t >= 0 || !q.every(1.1)) return
      const x = (s.gk.x > 180 ? 88 : 272) + q.noise(26),
        y = 150 + q.noise(20)
      // around the wall when there is one
      const bow = s.wall ? (s.wall.x >= 180 ? -95 : 95) : 0
      q.path(
        seq(9, (i) => [mid(180, x, i / 8) + Math.sin((i / 8) * 3.14) * bow, mid(468, y, i / 8)]),
        2,
      )
    },
    save(s, q) {
      const b = near(
        s.balls.filter((b) => !b.done && b.t > [0, 0.12, 0.3][run.d]),
        (b) => (1 - b.t) * b.T,
      )
      q.drive(s.glove, b ? b.to[0] + q.err * 12 : s.glove.x, b ? b.to[1] + q.err * 12 : s.glove.y, 430)
    },
    pong(s, q) {
      const b = s.ball
      if (b && b.dir === -1 && b.t > 0.18)
        q.drive(s.bat, 180 + b.to * 158 + q.err * s.half * 110, s.bat.y, 380)
    },
    bowl(s, q) {
      if (s.ball.state !== 'hold' || !q.every(1)) return
      const up = s.pins.filter((p) => p.up)
      if (!up.length) return
      const p = pick(up)
      q.path(
        [
          [180, 470],
          [180 + ((p.x + 5 - 180) / (470 - p.y)) * 160 + q.noise(16), 310],
        ],
        7,
      )
    },
    swim(s, q) {
      const o = s.things.find((o) => o.k === 'ring' && !o.done && o.sx > s.hero.x - 5 && o.sx < 430)
      const y = o ? o.y : 330
      // a leap needs a deep start
      const deep = y < s.sea ? (o.sx > s.hero.x + 150 ? 440 : 120) : y
      const want = s.hero.y + s.hero.v * 0.18 < deep + q.err * 18
      if (want && !q.down) q.press(180, 400)
      if (!want && q.down) q.lift()
    },
    ski(s, q) {
      const o = s.things.find((o) => o.k === 'gate' && o.z - s.dist > 0),
        t = s.things.find(
          (t) => t.k === 'tree' && t.z - s.dist > 0 && t.z - s.dist < 190 && Math.abs(t.x - s.me.pos) < 34,
        )
      let x = o ? o.x : 0
      if (t) x = t.x + (o && o.x > t.x ? 50 : -50)
      q.drive(s.me, 180 + x / 0.95 + q.err * 14, s.me.y, 430)
    },
    diff(s, q) {
      const o = s.left.find((o) => !o.found)
      if (o && q.every(1.6)) q.tap(8 + o.x + q.noise(9), s.tops[rand(2)] + o.y + q.noise(9))
    },
    search(s, q) {
      const o = s.things.find((o) => o.hit && !o.gone && o.t >= 1)
      if (o && q.every(1.5)) q.tap(o.x + q.noise(7), o.y + q.noise(7))
    },
    swap(s, q) {
      if (!q.every(0.8)) return
      const i = s.arr.findIndex((v, i) => v !== i)
      if (i < 0) return
      const from = s.arr.indexOf(i),
        at = (k) => [s.X + ((k % s.n) + 0.5) * s.size, s.Y + (Math.floor(k / s.n) + 0.5) * s.size]
      if (rand(2)) q.path([at(from), at(i)], 8)
      else (q.tap(...at(from)), q.tap(...at(i)))
    },
    pairs(s, q) {
      if (s.lock > 0 || !q.every(0.5)) return
      q.seen ??= new Set()
      const open = s.cards.find((o) => o.up && !o.gone),
        free = s.cards.filter((o) => !o.gone && !o.up)
      if (!free.length || free[0].t < 1) return
      let o
      if (open)
        o = free.find((o) => o.pic === open.pic && (q.seen.has(o) || Math.random() < 0.15)) || pick(free)
      else
        o =
          free.find((a) => q.seen.has(a) && free.some((b) => b !== a && b.pic === a.pic && q.seen.has(b))) ||
          pick(free)
      // a child remembers most of them
      if (Math.random() < 0.75) q.seen.add(o)
      q.tap(o.x, o.y)
    },
    trace(s, q) {
      if (s.done || !q.every(0.35)) return
      const from = s.pts[Math.max(0, s.at - 1)],
        to = s.pts[s.at] || s.pts[0]
      q.path([from, [to[0] + q.noise(7), to[1] + q.noise(7)]], 7)
    },
    pixel(s, q) {
      if (!q.every(0.28)) return
      const i = s.goal.findIndex((v, i) => v !== s.now[i])
      if (i < 0) return
      const chip = s.chips.find((o) => o.v === s.goal[i])
      q.tap(chip.x, chip.y)
      let j = i
      while ((j + 1) % s.n && s.goal[j + 1] === s.goal[i]) j++
      const at = (k) => [
        s.X + (((k % s.n) + 0.5) * s.S) / s.n,
        s.Y + ((Math.floor(k / s.n) + 0.5) * s.S) / s.n,
      ]
      q.path([at(i), at(j)], 10)
    },
    pond(s, q) {
      const f = s.frog
      if (f.t < 1 || f.wet || s.done || !q.every(0.32)) return
      if (f.row === s.count) return q.tap(180, 300)
      const r = s.rows[f.row],
        // where will it be when the frog lands, and will it last
        ok = r.pads.some((p) => Math.abs(p.x + r.v * 0.18 - f.x) < r.w / 2 - 4 + q.err * 8) && !s.under(r)
      if (ok && f.x > 30 && f.x < 330) return q.tap(180, 300)
      if (f.on && (f.x < 60 || f.x > 300) && f.on[0].log)
        q.path(
          [
            [180, 300],
            [f.x < 180 ? 230 : 130, 300],
          ],
          3,
        )
    },
    light(s, q) {
      if (s.path.size && q.every(0.7)) q.tap(...s.spot([...s.path][0]))
    },
    pipes(s, q) {
      const i = s.masks.findIndex((m, i) => m && m !== s.tiles[i])
      if (i >= 0 && q.every(0.4)) q.tap(...s.spot(i))
    },
    sort(s, q) {
      if (!s.now || s.slide < 1 || !q.every(0.9)) return
      const x = s.boxX(Math.random() < 0.05 ? 0 : s.now.k)
      q.path(
        [
          [180, 196],
          [mid(180, x, 0.6), 346],
        ],
        4,
      )
    },
    dress(s, q) {
      if (s.lock || !q.every(0.8)) return
      const o = s.tray.find((o) => !o.used && s.wish[o.k] === o.pic)
      if (o && Math.hypot(o.x - o.hx, o.y - o.hy) < 4)
        q.path(
          [
            [o.x, o.y],
            [132, 300],
          ],
          9,
        )
    },
    cake(s, q) {
      if (!q.every(0.45)) return
      if (s.phase === 'cream') {
        q.tap(15 + (s.tubes.indexOf(s.want.cream) + 0.5) * (330 / s.tubes.length), 470)
        for (const y of [250, 275, 300, 330])
          q.path(
            [
              [60, y],
              [300, y],
            ],
            16,
          )
      } else if (s.phase === 'top') {
        const i = s.slots.findIndex((o) => !o.pic)
        if (i >= 0)
          q.path(
            [
              [s.trayX(s.tray.indexOf(s.want.top[i])), 470],
              [s.slots[i].x + q.noise(6), s.slots[i].y + 44],
            ],
            8,
          )
      } else if (s.phase === 'fire')
        q.path(
          [
            [80, s.Y - 34],
            [280, s.Y - 34],
          ],
          18,
        )
    },
    music(s, q) {
      if (!q.every(0.4)) return
      if (s.grid.filter(Boolean).length < s.need) {
        const x = rand(s.cols - 2),
          y = rand(s.rows)
        if (!s.grid[x + y * s.cols])
          q.path(
            [
              [s.X + (x + 0.5) * s.W, s.Y + (y + 0.5) * s.H],
              [s.X + (x + 1.5) * s.W, s.Y + (y + 0.5) * s.H],
            ],
            3,
          )
      } else q.tap(...s.spot('done'))
    },
    train(s, q) {
      if (q.every(1.5)) q.path(s.answer.map(s.spot), 2)
    },
    garden(s, q) {
      if (!q.every(0.4)) return
      const p = s.plots.find((p) => p.need >= 0)
      if (!p) return
      if (s.tool !== p.need) q.tap(10 + 85 * (p.need + 0.5), 500)
      else q.tap(p.x + s.w / 2, p.y + s.h / 2)
    },
    dig(s, q) {
      if (!q.every(0.7)) return
      const gap = (a, b) =>
          Math.abs((a % s.n) - (b % s.n)) + Math.abs(Math.floor(a / s.n) - Math.floor(b / s.n)),
        shut = s.soil.map((o, i) => i).filter((i) => !s.soil[i].open),
        known = s.soil.map((o, i) => [o, i]).filter(([o]) => o.open && !o.prize)
      // go where the numbers allow a treasure
      const fit = shut.filter((i) => known.every(([o, j]) => gap(i, j) >= o.near)),
        best = fit.filter((i) => known.some(([o, j]) => gap(i, j) === o.near))
      const i = pick(best.length ? best : fit.length ? fit : shut)
      if (i !== undefined) q.tap(...s.spot(i))
    },
    homer(s, q) {
      if (s.hit || s.wait > 0 || s.swing >= 0) return void (q.plan = undefined)
      q.plan ??= 1 + q.noise(0.09) / s.T
      if (s.t >= q.plan) q.tap(180, 300)
    },
    basket(s, q) {
      const was = q.now
      q.now = s.hoop.x
      q.hx = was
      if (s.ball.state !== 'hold' || !q.every(0.75)) return
      // aim at where the hoop will be
      const goes = (s.hoop.x - (q.hx ?? s.hoop.x)) * 30
      const dx = s.hoop.x + goes * 0.95 - s.ball.x + q.noise(22)
      q.path(
        [
          [s.ball.x, 476],
          [s.ball.x + dx * 0.55, 476 - 154],
        ],
        3,
      )
    },
    golf(s, q) {
      if (s.state !== 'aim' || !q.every(0.9)) return
      let best = null
      for (let i = 0; i < 260; i++) {
        const a = Math.random() * 6.283,
          p = 0.15 + Math.random() * 0.85,
          far = s.trial(Math.cos(a) * p * 660, Math.sin(a) * p * 660)
        if (!best || far < best.far) best = { far, a: a, p }
        if (far < 0) break
      }
      const l = best.p * 130,
        a = best.a + q.noise(0.02)
      q.path(
        [
          [180, 300],
          [180 - Math.cos(a) * l, 300 - Math.sin(a) * l],
        ],
        5,
      )
    },
    archery(s, q) {
      if (s.arrow || s.stuck) return q.lift()
      const m = s.marks.find((m) => !m.gone),
        x = m.x - s.wind + q.err * 7,
        y = m.y + q.err * 6
      if (!q.down) q.press(180, 480)
      q.drive(s.sight, x, y, 330)
      if (s.pull > 0.9 && Math.hypot(s.sight.x - x, s.sight.y - y) < 9) q.lift()
    },
    curling(s, q) {
      if (s.state !== 'aim' || !s.human || !q.every(1)) return
      const dx = s.HX + q.noise(30) - s.now.x,
        dy = s.HY + q.noise(40) - s.now.y,
        l = Math.hypot(dx, dy),
        k = between((Math.sqrt(2 * s.DEC * l) - 180) / 200, 0.15, 1) * 150
      q.path(
        [
          [180, 380],
          [180 - (dx / l) * k, 380 - (dy / l) * k],
        ],
        6,
      )
    },
    rope(s, q) {
      if (s.hero.y > 0 || s.hero.trip > 0) return void (q.plan = undefined)
      q.plan ??= 0.27 + q.noise(0.09)
      if ((1 - s.phase) * s.period() < q.plan) q.tap(180, 300)
    },
    kuku(s, q) {
      if (s.shot || s.foe.gone || !q.every(2)) return
      const i = Math.random() < 0.06 * slopNow ? rand(4) : s.options.indexOf(s.q[0] * s.q[1])
      q.tap(...s.spotOf(i))
    },
    clockset(s, q) {
      if (s.lock || !q.every(1.2)) return
      const gap = (((s.want - s.now) % 720) + 720) % 720
      for (let i = 0; i < Math.min(gap, 720 - gap) / s.unit; i++)
        q.tap(...s.spot(gap < 360 ? 'plus' : 'minus'))
      tickOnce(16)
      q.tap(...s.spot('ok'))
    },
    balance(s, q) {
      if (s.lock || !q.every(0.7)) return
      const n = s.bag.length
      for (let k = 1; k < 2 ** n; k++)
        if (s.bag.reduce((a, w, i) => a + (k & (1 << i) ? w.v : 0), 0) === s.goal) {
          const w = s.bag.find((w, i) => w.on !== Boolean(k & (1 << i)))
          if (w) q.tap(w.x, w.y)
          return
        }
    },
    karuta(s, q) {
      if (s.lock || !s.now) return void (q.plan = undefined)
      q.plan ??= 2.4 + run.d * 0.5 + q.noise(1.2)
      if (s.heard > q.plan) q.tap(s.now.x, s.now.y)
    },
    shiritori(s, q) {
      if (s.lock || !q.every(1.6)) return
      const b = Math.random() < 0.05 * slopNow ? pick(s.bubbles) : s.bubbles.find((b) => b.w === s.want)
      if (b) q.tap(b.x, b.y)
    },
    half(s, q) {
      if (s.cut || !q.every(1.4)) return
      let lo = 0,
        hi = 360
      const all = s.area(s.shape)
      for (let i = 0; i < 24; i++) {
        const x = (lo + hi) / 2,
          part = s.area(s.clip(s.shape, [x, 0], [x, 560], 1)) / all
        if (part * 100 > s.want) hi = x
        else lo = x
      }
      // whichever side the cut keeps, try the other direction when it fails
      let x = lo
      const near = (x) =>
        Math.min(
          ...[1, -1].map((k) =>
            Math.abs((s.area(s.clip(s.shape, [x, 0], [x, 560], k)) / all) * 100 - s.want),
          ),
        )
      for (let k = 20; k < 340; k += 2) if (near(k) < near(x)) x = k
      q.path(
        [
          [x + q.noise(7), 130],
          [x + q.noise(7), 450],
        ],
        5,
      )
    },
    hanabi(s, q) {
      const o = s.shells.find((o) => !o.gone && o.y < o.to + 8 + q.err * 16)
      if (o && q.every(0.12)) q.tap(o.x + q.noise(10), o.y)
    },
    hole(s, q) {
      const list = s.things.filter((o) => !o.in && o.need <= s.me.r),
        o = near(list, (o) => Math.hypot(o.x - s.me.x, o.y - s.me.y) / (o.points + 3))
      if (!q.down) q.press(180, 400)
      if (!o) return
      const l = Math.hypot(o.x - s.me.x, o.y - s.me.y) || 1
      q.raw('pointermove', 180, 400)
      q.raw('pointermove', 180 + ((o.x - s.me.x) / l) * 44, 400 + ((o.y - s.me.y) / l) * 44)
    },
    teeth(s, q) {
      if (s.phase === 'rinse') return q.down || q.press(180, 500)
      q.lift()
      if (s.phase !== 'brush' || !q.every(0.5)) return
      const g = s.germs[0],
        t = s.teeth.find((t) => t.spots.some((o) => o.dirt > 0)),
        o = t?.spots.find((o) => o.dirt > 0)
      const [x, y] = o ? [t.x + o.x, t.y + o.y + 34] : g ? [g.x, g.y + 34] : [180, 300]
      q.path(
        [
          [x - 20, y],
          [x + 20, y + 4],
          [x - 20, y],
          [x + 20, y - 4],
          [x - 20, y],
          [x + 20, y],
        ],
        4,
      )
    },
    cups(s, q) {
      if (s.phase !== 'pick' || !q.every(0.8)) return
      const o = Math.random() < 0.12 * slopNow ? pick(s.cups) : s.cups.find((o) => o.ball)
      q.tap(o.x, 340)
    },
    soko(s, q) {
      if (s.lock || !q.every(0.28)) return
      const way = s.solve()
      if (!way) throw Error('sokoban stuck')
      const [x, y] = s.dirs[way[0]]
      q.path(
        [
          [180, 240],
          [180 + x * 30, 240 + y * 30],
        ],
        1,
      )
    },
    sudoku(s, q) {
      if (s.lock || !q.every(1)) return
      const i = s.now.indexOf(0)
      if (i < 0) return
      q.tap(s.X + ((i % s.n) + 0.5) * s.q, s.Y + (Math.floor(i / s.n) + 0.5) * s.q)
      q.tap(...s.chip(Math.random() < 0.05 * slopNow ? 1 + rand(s.n) : s.full[i]))
    },
    pinball(s, q) {
      q.hold ??= [0, 0]
      for (const i of [0, 1]) {
        const b = s.balls.find(
          (b) => b.v > 0 && b.y > 448 + q.err * 8 && b.y < 505 && (i ? b.x > 176 : b.x < 184),
        )
        if (b && q.hold[i] < q.t - 0.3) {
          q.hold[i] = q.t
          q.raw('pointerdown', i ? 300 : 60, 300, 11 + i)
        } else if (q.hold[i] && q.t - q.hold[i] > 0.16 && q.hold[i] !== q['up' + i]) {
          q['up' + i] = q.hold[i]
          q.raw('pointerup', 0, 0, 11 + i)
        }
      }
    },
    reversi(s, q) {
      if (s.lock || s.turn || !q.every(0.9)) return
      const list = s.options(),
        worth = (i) => {
          const x = Math.min(i % s.n, s.n - 1 - (i % s.n)),
            y = Math.min(Math.floor(i / s.n), s.n - 1 - Math.floor(i / s.n))
          return x + y === 0 ? -9 : x + y === 1 || (x === 1 && y === 1) ? 5 : x && y ? 0 : -3
        },
        i = near(mix(list), worth)
      if (i !== null) q.tap(s.X + ((i % s.n) + 0.5) * s.Q, s.Y + (Math.floor(i / s.n) + 0.5) * s.Q)
    },
  }
  window.botPlay = (id, slop = 1) => {
    slopNow = slop
    const c = run,
      f = $('.field'),
      R = f.querySelector('canvas').getBoundingClientRect()
    const q = {
      t: 0,
      err: 0,
      down: false,
      last: 0,
      at: [180, 480],
      raw(type, x, y, pid = 1) {
        const A = c.stage
        ;(type === 'pointerup' ? window : f).dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            pointerId: pid,
            buttons: 1,
            clientX: R.left + A.ox + x * A.k,
            clientY: R.top + A.oy + y * A.k,
          }),
        )
      },
      noise: (n) => (Math.random() + Math.random() + Math.random() - 1.5) * n * slop,
      press(x, y) {
        q.down = true
        q.at = [x, y]
        q.raw('pointerdown', x, y)
      },
      lift() {
        if (q.down) q.raw('pointerup', ...q.at)
        q.down = false
      },
      tap(x, y) {
        q.raw('pointerdown', x, y)
        q.raw('pointerup', x, y)
      },
      // a stroke takes time: some steps with a frame in between
      path(list, steps) {
        const pts = [list[0]]
        for (let i = 1; i < list.length; i++)
          for (let k = 1; k <= steps; k++)
            pts.push([mid(list[i - 1][0], list[i][0], k / steps), mid(list[i - 1][1], list[i][1], k / steps)])
        q.raw('pointerdown', ...pts[0])
        for (const p of pts.slice(1)) {
          if (run !== c) return
          tickOnce(16)
          q.t += 0.016
          if (run === c) q.raw('pointermove', ...p)
        }
        for (let i = 0; i < 3 && run === c; i++) tickOnce(16)
        if (run === c) q.raw('pointerup', ...pts.at(-1))
      },
      every(s) {
        if (q.t - q.last < s) return false
        q.last = q.t + q.noise(s * 0.3)
        return true
      },
      drive(o, x, y, speed) {
        if (!q.down) q.press(180, 480)
        const dx = x - o.x,
          dy = y - o.y,
          far = Math.hypot(dx, dy),
          k = far ? Math.min(1, speed / 30 / far) : 0
        q.at = [q.at[0] + (dx * k) / 1.45, q.at[1] + (dy * k) / 1.45]
        q.raw('pointermove', ...q.at)
      },
    }
    let wander = 0
    for (let i = 0; i < 30 * 420 && run === c; i++) {
      tickOnce(33)
      q.t += 0.033
      if (run !== c) break
      if (q.t > wander) {
        wander = q.t + 0.5
        q.err = q.noise(1)
      }
      bots[id](c.peek(), q)
    }
    return run !== c
  }
}
module.exports = setupBots
