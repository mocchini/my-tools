// Twenty more games. This file holds the sports; the others are in study.js and parade.js.
const newGames = [
  [
    'homer',
    '⚾',
    'ホームランきょうそう',
    'とおくへ かっとばそう！',
    'ボールが きたら タッチで スイング',
    6,
    (...a) => homerGame(...a),
  ],
  [
    'basket',
    '🏀',
    'バスケットシュート',
    '45びょうで なんぼん はいるかな？',
    'ゴールへ むかって ゆびを はらおう',
    6,
    (...a) => basketGame(...a),
  ],
  [
    'golf',
    '⛳',
    'ミニゴルフ',
    'すくない かずで カップに いれよう！',
    'ゆびを ひっぱって はなすと うつよ',
    6,
    (...a) => golfGame(...a),
  ],
  [
    'archery',
    '🏹',
    'ゆみやめいじん',
    'まとの まんなかを ねらおう！',
    'おしたまま ねらって、はなすと とぶよ',
    6,
    (...a) => archeryGame(...a),
  ],
  [
    'curling',
    '🥌',
    'カーリング',
    'いしを まんなかに とめよう！',
    'ひっぱって はなす。すべっている あいだ こすると のびるよ',
    6,
    (...a) => curlingGame(...a),
  ],
  [
    'rope',
    '🤸',
    'なわとびジャンプ',
    'なわを とびこえよう！',
    'なわが したに きたら タッチ',
    6,
    (...a) => ropeGame(...a),
  ],
  [
    'kuku',
    '✖️',
    'くくモンスター',
    'こたえを あてて モンスターを たおそう！',
    'しきの こたえを タッチ。はやいほど たかい てん',
    3,
    (...a) => kukuGame(...a),
  ],
  [
    'clockset',
    '🕰️',
    'とけいあわせ',
    'いわれた じかんに はりを あわせよう！',
    'とけいの まわりを ゆびで まわそう',
    3,
    (...a) => clocksetGame(...a),
  ],
  [
    'balance',
    '⚖️',
    'てんびんパズル',
    'みぎと ひだりを おなじ おもさに しよう！',
    'おもりを タッチして のせたり おろしたり',
    3,
    (...a) => balanceGame(...a),
  ],
  [
    'karuta',
    '🎴',
    'ことばかるた',
    'ロボより はやく とろう！',
    'よまれた ふだを タッチ',
    5,
    (...a) => karutaGame(...a),
  ],
  [
    'shiritori',
    '🔗',
    'しりとりれっしゃ',
    'しりとりで れっしゃを つなごう！',
    'さいごの もじから はじまる えを タッチ',
    5,
    (...a) => shiritoriGame(...a),
  ],
  [
    'half',
    '✂️',
    'まっぷたつ！',
    'ちょうど はんぶんに きれるかな？',
    'ゆびで すぱっと せんを ひこう',
    2,
    (...a) => halfGame(...a),
  ],
  [
    'hanabi',
    '🎆',
    'はなびたいかい',
    'よぞらに はなびを さかせよう！',
    'たまが わっかに きたら タッチ',
    7,
    (...a) => hanabiGame(...a),
  ],
  [
    'hole',
    '🕳️',
    'なんでもホール',
    'まちじゅう すいこんで おおきくなろう！',
    'ゆびで あなを うごかそう。ちいさい ものから たべよう',
    8,
    (...a) => holeGame(...a),
  ],
  [
    'teeth',
    '🦷',
    'はみがきシュッシュ',
    'バイキンを やっつけて ぴかぴかに！',
    'はブラシで はを こすろう',
    9,
    (...a) => teethGame(...a),
  ],
  [
    'cups',
    '🥤',
    'どのカップ？',
    'ボールの はいった カップは どれ？',
    'うごきを よく みて タッチ',
    2,
    (...a) => cupsGame(...a),
  ],
  [
    'soko',
    '📦',
    'にもつはこび',
    'にもつを ぜんぶ ばしょに おこう！',
    'ゆびを はらって あるく。にもつは おせるけど ひけないよ',
    2,
    (...a) => sokoGame(...a),
  ],
  [
    'sudoku',
    '🐼',
    'えナンプレ',
    'たて・よこ・わくの なかに おなじ えは ひとつだけ！',
    'マスを えらんで、したの えを タッチ',
    2,
    (...a) => sudokuGame(...a),
  ],
  [
    'pinball',
    '🎰',
    'ピンボール',
    'はじいて こうとくてんを めざそう！',
    'がめんの ひだりと みぎを タッチで バーが うごくよ',
    1,
    (...a) => pinballGame(...a),
  ],
  [
    'reversi',
    '⚪',
    'リバーシ',
    'はさんで ひっくりかえそう！',
    'ひかる マスに おけるよ。おおい ほうの かち',
    2,
    (...a) => reversiGame(...a),
  ],
]
newGames.forEach(([id, emoji, title, description, howTo, cat, fn]) => {
  games.push({
    id,
    emoji,
    title,
    description,
    howTo,
    cat,
    fresh: 4,
    versus: ['curling', 'reversi'].includes(id) && 'two',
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
const pairNames = ['あか', 'あお'],
  pairTints = ['#ff5a62', '#3f87f5']

// 1. Home runs
function homerGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    windowS = [0.16, 0.125, 0.095][d]
  A.scene(() => {
    A.shade('#70c9ff', '#e2f7ff', A.y0, 190)
    A.cloud(80, 70, 0.9)
    A.cloud(300, 46, 0.7)
    for (let r = 0; r < 4; r++)
      for (let x = A.x0 - 10; x < A.x1 + 14; x += 14)
        A.dot(x + (r % 2) * 7, 148 + r * 13, 7, festive[Math.abs(Math.round(x / 14) * 7 + r * 5) % 6] + 'c0')
    A.box(A.x0 - 12, 194, 800, 24, '#2c7a55', 0)
    A.text('100m', 180, 207, 15, '#fff', null)
    A.box(A.x0 - 12, 218, 800, 500, '#7dd076', 0)
    A.shape(
      [
        [180, 236],
        [440, 600],
        [-80, 600],
      ],
      '#d9a06b',
    )
    A.shape(
      [
        [180, 300],
        [330, 600],
        [30, 600],
      ],
      '#8ad980',
    )
    A.dot(180, 300, 26, '#d9a06b', 9)
  })
  let t, T, pitch, swing, hit, fly, face, wait, msg
  const total = [8, 10, 12][d]
  const done = turns(
    c,
    total,
    (i) => {
      face = varied('pitcher', faces)
      const kinds = [
        ['まっすぐ', 1, 0],
        ['スロー', 1.45, 0],
        ['はやい！', 0.72, 0],
        ['カーブ', 1.05, 44],
        ['きえる まきゅう', 1, 0, true],
      ]
      pitch = i === 0 ? kinds[0] : varied('pitch' + d, kinds.slice(0, [3, 4, 5][d]))
      T = [1.3, 1.1, 0.92][d] * pitch[1] * (1 - (c.pace - 1) * 0.25)
      t = 0
      wait = 0.9
      swing = -1
      hit = null
      fly = 0
      msg = ''
    },
    2300,
  )
  function bat() {
    if (swing >= 0 || wait > 0 || hit || c.over) return
    swing = 0
    sound.swish()
    const off = (t - 1) * T
    if (Math.abs(off) > windowS) return
    const q = Math.abs(off) / windowS,
      foul = q > 0.86
    hit = {
      q,
      dir: (off / windowS) * 0.62,
      dist: foul ? 40 : Math.round(152 - 95 * q ** 1.4 + rand(7)),
      foul,
    }
    A.freeze = 0.07
    A.shake(foul ? 5 : 14)
    sound.kick()
    sound.knock()
    A.burst(180, 424, ['#fff', '#ffe14d'], 16, { power: 320 })
    A.ring(180, 424, '#ffe14d', 90)
    c.later(1350, () => {
      if (foul) {
        A.say('ファウル！', 180, 300, 38, '#fff', '#5b6785')
        return done(false, 0, 'ファウル！')
      }
      const home = hit.dist >= 100
      A.say(
        home ? 'ホームラン！！' : hit.dist + 'm ヒット！',
        180,
        290,
        home ? 46 : 36,
        home ? '#ffe14d' : '#fff',
        home ? '#c2337a' : '#2b4168',
        1.2,
      )
      if (home) {
        A.party()
        A.shake(12)
        jingle()
        noise(1300, 1, 0.07, 'bandpass', 2600)
      }
      done(true, Math.round(hit.dist / 10) + (home ? 5 : 0))
    })
  }
  c.on(A.area, 'pointerdown', bat)
  c.on(document, 'keydown', (e) => e.code === 'Space' && !e.repeat && bat())
  c.peek = () => ({ t, T, wait, swing, hit, bat })
  c.update = (real) => {
    const dt = A.tick(real)
    if (swing >= 0) swing = Math.min(1, swing + dt * 7)
    if (wait > 0) wait -= dt
    else if (!hit) {
      t += dt / T
      if (t > 1.3 && !msg) {
        msg = 'x'
        A.say(swing >= 0 ? 'からぶり！' : 'みのがし！', 180, 300, 36, '#fff', '#5b6785')
        done(false, 0, 'ストライク！')
      }
    } else fly = Math.min(1, fly + dt / 1.25)
    A.begin()
    const wind = wait > 0 ? 1 - wait / 0.9 : 1
    buddy(A, 180, 300, 74, face, '#ff6b5e', {
      right: wait > 0 ? 0.7 + wind * 2.2 : 0.9,
      left: 0.9,
      lean: wait > 0 ? -wind * 0.12 : 0.1,
    })
    if (wait > 0 && d === 0) A.text(pitch[0], 180, 190, 18, '#fff', '#2b4168')
    const g = A.g
    // home plate and the batter
    A.shape(
      [
        [156, 452],
        [204, 452],
        [210, 464],
        [180, 476],
        [150, 464],
      ],
      '#fff',
    )
    if (!hit && wait <= 0 && t < 1.32) {
      const q = Math.min(1.3, t),
        size = mid(7, 30, q * q),
        x = 180 + Math.sin(Math.min(1, q) * 3.14) * pitch[2],
        y = mid(252, 424, q ** 1.35) - Math.sin(Math.min(1, q) * 3.14) * 12
      A.dot(x, mid(300, 462, q ** 1.35), size * 0.5, '#00000030', size * 0.16)
      if (!pitch[3] || t < 0.35 || t > 0.72) A.pic('⚾', x, y, size, q * 18)
      // the ring shrinks onto the ball at the right moment
      if (t < 1) {
        g.globalAlpha = 0.25 + t * 0.6
        A.hoop(180, 424, mid(74, 20, t), '#fff', 4)
        g.globalAlpha = 1
      }
    }
    buddy(A, 104, 500, 128, '🐻', '#3f87f5', { left: 1.2, right: swing < 0 ? 1.9 : 1.3 })
    g.save()
    g.translate(132, 434)
    g.rotate(swing < 0 ? -0.9 + Math.sin(c.elapsed / 200) * 0.08 : mid(-0.9, 2.2, ease.out(swing)))
    A.shape(
      [
        [-4, 6],
        [4, 6],
        [10, -78],
        [6, -90],
        [-6, -90],
        [-10, -78],
      ],
      '#d39a55',
    )
    A.shape(
      [
        [-4, 6],
        [4, 6],
        [5, -14],
        [-5, -14],
      ],
      '#5a3c22',
    )
    g.restore()
    if (hit) {
      const D = hit.dist * ease.out(fly),
        far = 1 / (1 + D / 42),
        h = 4 * (hit.foul ? 26 : 62) * fly * (1 - fly),
        x = 180 + hit.dir * D * 1.7 * far * 1.6,
        y = 196 + 236 * far - h * (far + 0.5),
        size = Math.max(9, 42 * far)
      for (let i = 1; i < 6; i++)
        A.dot(x - hit.dir * i * 3, y + i * 5 * (1 - fly * 2), size * 0.3 * (1 - i / 7), '#ffffff90')
      A.pic('⚾', x, y, size, fly * 20)
      if (!hit.foul) A.text(Math.round(D) + 'm', 180, 120, 44, D >= 100 ? '#ffe14d' : '#fff')
    }
    if (c.hits + c.miss === 0 && !hit)
      A.text('しろい わが ボールに あったら タッチ！', 180, 540, 17, '#fff', '#3f7a45')
    A.end()
  }
}

// 2. Basketball against the clock
function basketGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    rimY = 196,
    hoop = { x: 180, v: 0, net: 0 }
  c.limit = 45
  c.goal = [150, 170, 170][d]
  A.scene(() => {
    A.shade('#ffd9a0', '#ffb978', A.y0, 400)
    for (let i = 0; i < 9; i++) A.box(i * 48 - 20, 300, 44, 100, i % 2 ? '#f08a5a' : '#e57a4c', 0)
    A.shade('#dd9a58', '#c47e40', 400, A.y1)
    for (let i = 0; i < 8; i++)
      A.line(
        [
          [A.x0 - 12, 412 + i * i * 4],
          [A.x1 + 12, 412 + i * i * 4],
        ],
        '#b8702f66',
        2,
      )
    A.hoop(180, 590, 190, '#fff', 5, 90)
  })
  let balls = [],
    ball,
    made = 0
  function fresh() {
    ball = {
      x: d && made > 1 ? 70 + rand(221) : 180,
      y: 476,
      u: 0,
      v: 0,
      t: 0,
      a: 0,
      state: 'hold',
      size: 66,
    }
  }
  fresh()
  c.progress('🏀 0ぽん')
  let p0
  A.touch(
    (x, y) => (p0 = [x, y]),
    () => {},
    (x, y) => {
      if (!p0 || ball.state !== 'hold' || c.over) return
      const dx = x - p0[0],
        dy = y - p0[1]
      p0 = null
      if (dy > -34) return
      ball.state = 'fly'
      ball.v = -1030
      ball.u = between((dx / -dy) * 283, -330, 330)
      sound.hop()
      balls.push(ball)
      c.moves++
      c.later(430, fresh)
      ball = { state: 'none' }
    },
  )
  c.peek = () => ({ ball, hoop, rimY, balls })
  c.update = (real) => {
    const dt = A.tick(real)
    const want = made < 3 ? 0 : [34, 54, 72][d]
    hoop.v += dt * [0.9, 1.1, 1.35][d]
    hoop.x = 180 + Math.sin(hoop.v) * want
    hoop.net = Math.max(0, hoop.net - dt * 3)
    for (const b of balls) {
      const n = 3,
        h = dt / n
      for (let i = 0; i < n; i++) {
        const before = b.y
        b.v += 1500 * h
        b.x += b.u * h
        b.y += b.v * h
        b.t += h
        b.a += b.u * h * 0.03 + h * 4
        b.size = mid(66, 46, Math.min(1, b.t / 0.95))
        if (b.v < 0 || b.in) continue
        for (const s of [-1, 1]) {
          const px = hoop.x + s * 31,
            dx = b.x - px,
            dy = b.y - rimY,
            far = Math.hypot(dx, dy),
            r = b.size * 0.42
          if (far < r && far > 0) {
            const k = (b.u * dx + b.v * dy) / far
            if (k < 0) {
              b.u -= (1.55 * k * dx) / far
              b.v -= (1.55 * k * dy) / far
              b.rim = true
              sound.knock()
              A.shake(3)
            }
            b.x = px + (dx / far) * r
            b.y = rimY + (dy / far) * r
          }
        }
        if (before < rimY + 6 && b.y >= rimY + 6 && Math.abs(b.x - hoop.x) < 26) {
          b.in = true
          b.u *= 0.25
          b.v *= 0.5
          made++
          hoop.net = 1
          const points = 10 + (b.rim ? 0 : 5) + Math.min(10, c.streak * 2)
          well(c, points)
          c.progress('🏀 ' + made + 'ほん')
          sound.swish()
          sound.coin()
          A.burst(hoop.x, rimY + 20, c.streak > 2 ? ['#ff7a2e', '#ffd23c'] : ['#fff', '#ffe14d'], 14)
          A.say(
            c.streak > 2
              ? c.streak + ' れんぞく！ +' + points
              : (b.rim ? 'ナイス！ +' : 'スウィッシュ！ +') + points,
            180,
            110,
            28,
            '#ffe14d',
            '#b3541e',
            0.8,
          )
        }
      }
      if (!b.in && !b.gone && b.y > rimY + 90 && b.v > 0) {
        b.gone = true
        c.streak = 0
      }
    }
    balls = balls.filter((b) => b.y < 620)
    A.begin()
    const x = hoop.x,
      g = A.g
    A.box(x - 5, rimY - 40, 10, 250, '#8a94ad', 4)
    A.box(x - 62, rimY - 92, 124, 84, '#fff', 8, '#e5533d', 5)
    A.box(x - 24, rimY - 56, 48, 36, '', 3, '#e5533d', 4)
    const behind = (b) => b.in || b.v > 0,
      draw1 = (b) => {
        if (c.streak > 2 && b.state === 'fly' && !b.in) A.pic('🔥', b.x, b.y, b.size * 1.5)
        A.pic('🏀', b.x, b.y, b.size, b.a)
      }
    A.hoop(x, rimY, 31, '#c23a24', 6, 9, 3.14, 6.283)
    balls.filter(behind).forEach(draw1)
    const q = hoop.net
    g.strokeStyle = '#ffffffe0'
    g.lineWidth = 2.4
    for (let i = 0; i <= 6; i++) {
      const a = -30 + i * 10
      g.beginPath()
      g.moveTo(x + a, rimY + 5)
      g.quadraticCurveTo(x + a * (0.7 + q * 0.5), rimY + 24, x + a * 0.55, rimY + 44 + q * 12)
      g.stroke()
    }
    for (let i = 1; i < 4; i++)
      A.line(
        [
          [x - 30 + i * 4, rimY + i * 12],
          [x + 30 - i * 4, rimY + i * 12],
        ],
        '#ffffffb0',
        1.8,
      )
    A.hoop(x, rimY, 31, '#f0553a', 7, 9, 0, 3.14)
    balls.filter((b) => !behind(b)).forEach(draw1)
    if (ball.state === 'hold') {
      A.dot(ball.x, 508, 30, '#00000030', 8)
      A.pic('🏀', ball.x, ball.y + Math.sin(c.elapsed / 250) * 3, ball.size)
      if (c.moves < 2) {
        const t = (c.elapsed / 1000) % 1
        A.pic('👆', mid(ball.x, hoop.x, t) + 14, mid(470, 280, t), 42)
      }
    }
    A.end()
  }
}

// 3. Mini golf: pull back and let go
const courses = [
  { hole: [180, 130], par: 1, walls: [] },
  { hole: [180, 130], par: 2, walls: [[120, 290, 120, 24]] },
  { hole: [90, 140], par: 2, walls: [[30, 310, 190, 24]] },
  {
    hole: [270, 130],
    par: 3,
    walls: [
      [30, 370, 200, 22],
      [130, 230, 200, 22],
    ],
  },
  {
    hole: [180, 130],
    par: 2,
    walls: [
      [30, 200, 70, 24],
      [260, 200, 70, 24],
    ],
    sand: [[100, 210, 160, 90]],
  },
  {
    hole: [180, 130],
    par: 2,
    walls: [
      [30, 240, 46, 22],
      [284, 240, 46, 22],
    ],
    water: [[110, 250, 140, 90]],
  },
  { hole: [180, 130], par: 2, walls: [], move: [180, 290, 96, 22, 96, 1.5] },
  {
    hole: [180, 120],
    par: 3,
    walls: [
      [30, 300, 112, 22],
      [218, 300, 112, 22],
    ],
    move: [180, 200, 70, 20, 80, 2],
  },
  {
    hole: [180, 150],
    par: 3,
    walls: [
      [104, 196, 150, 18],
      [104, 100, 18, 112],
      [30, 340, 140, 20],
    ],
    sand: [[262, 210, 66, 60]],
  },
  {
    hole: [84, 124],
    par: 3,
    walls: [
      [140, 72, 18, 130],
      [30, 290, 150, 20],
      [240, 220, 90, 20],
    ],
    water: [[200, 300, 100, 70]],
  },
]
function golfGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    list = [
      [0, ...mix([1, 2, 4]).slice(0, 3)],
      mix([1, 2, 3, 4, 5, 6]).slice(0, 5),
      mix([3, 5, 6, 7, 8, 9]).slice(0, 6),
    ][d],
    B = [30, 70, 330, 530]
  let k,
    ball,
    from,
    strokes,
    clock = 0,
    aim = null,
    state,
    over = 0,
    wet = 0
  A.scene(() => {
    A.shade('#8fd27a', '#6fbd66')
    for (let i = 0; i < 40; i++) A.dot(strew(i, 720) - 180, strew(i, 575, 1), 14, '#ffffff12')
  })
  boards(c, list, (i) => {
    k = courses[i]
    ball = { x: 180, y: 488, u: 0, v: 0 }
    from = [180, 488]
    strokes = 0
    state = 'aim'
    wet = 0
    show()
  })
  function show() {
    c.progress(
      '⛳ ' +
        Math.min(list.length, c.tally.length + 1) +
        '/' +
        list.length +
        '　' +
        strokes +
        'だ・めやす' +
        k.par,
    )
  }
  const inside = (rects, x, y) => rects?.some(([a, b, w, h]) => x > a && x < a + w && y > b && y < b + h),
    mover = (t) =>
      k.move && [
        k.move[0] + Math.sin(t * k.move[5]) * k.move[4] - k.move[2] / 2,
        k.move[1],
        k.move[2],
        k.move[3],
      ]
  // One small step of the ball; also used to try a shot without playing it.
  function step(o, h, t, noisy) {
    o.x += o.u * h
    o.y += o.v * h
    const q = Math.exp(-h * (inside(k.sand, o.x, o.y) ? 5.5 : 1.05))
    o.u *= q
    o.v *= q
    const R = 8
    let bump = false
    if (o.x < B[0] + R || o.x > B[2] - R) {
      o.u *= -0.82
      o.x = between(o.x, B[0] + R, B[2] - R)
      bump = true
    }
    if (o.y < B[1] + R || o.y > B[3] - R) {
      o.v *= -0.82
      o.y = between(o.y, B[1] + R, B[3] - R)
      bump = true
    }
    const m = mover(t)
    for (const [a, b, w, hh] of m ? [...k.walls, m] : k.walls) {
      const nx = between(o.x, a, a + w),
        ny = between(o.y, b, b + hh),
        dx = o.x - nx,
        dy = o.y - ny,
        far = Math.hypot(dx, dy)
      if (far >= R) continue
      if (!far) {
        // pushed by the moving bar
        o.y = o.v > 0 ? b - R : b + hh + R
        o.v *= -0.8
      } else {
        const z = (o.u * dx + o.v * dy) / far
        if (z < 0) {
          o.u -= (1.82 * z * dx) / far
          o.v -= (1.82 * z * dy) / far
        }
        o.x = nx + (dx / far) * R
        o.y = ny + (dy / far) * R
      }
      bump = true
    }
    if (bump && noisy && Math.hypot(o.u, o.v) > 60) sound.knock()
    const gx = k.hole[0] - o.x,
      gy = k.hole[1] - o.y,
      far = Math.hypot(gx, gy),
      speed = Math.hypot(o.u, o.v)
    if (far < 12 && speed < 340) return 'in'
    if (far < 20 && speed < 300) {
      o.u += (gx / far) * 900 * h
      o.v += (gy / far) * 900 * h
    }
    if (inside(k.water, o.x, o.y)) return 'wet'
    return speed < 13 ? 'stop' : ''
  }
  function trial(u, v) {
    const o = { x: ball.x, y: ball.y, u, v }
    let r = ''
    for (let i = 0; i < 900 && !r; i++) r = step(o, 1 / 120, clock + i / 120)
    return r === 'in'
      ? -1
      : r === 'wet'
        ? 999
        : Math.hypot(k.hole[0] - o.x, k.hole[1] - o.y) + (Math.abs(o.y - k.hole[1]) > 120 ? 60 : 0)
  }
  function shot(u, v) {
    if (state !== 'aim' || c.over) return
    from = [ball.x, ball.y]
    ball.u = u
    ball.v = v
    strokes++
    c.moves++
    state = 'roll'
    sound.kick()
    A.burst(ball.x, ball.y, '#fff', 6, { power: 110 })
    show()
  }
  const power = () => {
    const dx = aim.x0 - aim.x,
      dy = aim.y0 - aim.y,
      far = Math.hypot(dx, dy),
      q = Math.min(1, far / 130)
    return far < 12 ? null : [(dx / far) * q * 660, (dy / far) * q * 660, q]
  }
  A.touch(
    (x, y) => state === 'aim' && (aim = { x0: x, y0: y, x, y }),
    (x, y) => aim && ((aim.x = x), (aim.y = y)),
    () => {
      const p = aim && power()
      aim = null
      if (p) shot(p[0], p[1])
    },
  )
  c.peek = () => ({ state, ball, trial, strokes })
  c.update = (real) => {
    const dt = A.tick(real)
    clock += dt
    if (state === 'roll') {
      let r = ''
      for (let i = 0; i < 4 && !r; i++) r = step(ball, dt / 4, clock, true)
      if (r === 'in') {
        state = 'in'
        over = 0
        const diff = strokes - k.par
        sound.coin()
        A.party()
        A.say(
          strokes === 1
            ? 'ホールインワン！！'
            : diff < 0
              ? 'すごい！'
              : diff === 0
                ? 'ぴったり！'
                : 'カップイン！',
          180,
          300,
          strokes === 1 ? 38 : 44,
          '#ffe14d',
          '#2a7a4a',
          1.5,
        )
        c.moves0 = c.moves - strokes
        gain(c, Math.max(0, 30 - Math.max(0, diff) * 10))
        // boards() compares the strokes with the par of this hole
        c.cleared(k.par, 1700)
      } else if (r === 'wet') {
        state = 'wet'
        wet = 0.9
        sound.splash()
        A.burst(ball.x, ball.y, ['#fff', '#bdeaff'], 16, { round: true })
        A.say('ぽちゃん！', 180, 300, 34)
      } else if (r === 'stop') {
        ball.u = ball.v = 0
        state = 'aim'
        if (strokes >= 7) {
          // A kind hand carries the ball on.
          state = 'in'
          A.say('つぎの ホールへ', 180, 300, 32, '#fff', '#5b6785')
          c.moves0 = c.moves - strokes
          c.cleared(k.par, 1500)
        }
      }
    } else if (state === 'wet' && (wet -= dt) < 0) {
      ball.x = from[0]
      ball.y = from[1]
      ball.u = ball.v = 0
      state = 'aim'
      if (strokes >= 7) {
        state = 'in'
        c.moves0 = c.moves - strokes
        c.cleared(k.par, 1200)
      }
    }
    if (state === 'in') over = Math.min(1, over + dt * 4)
    A.begin()
    A.box(B[0] - 12, B[1] - 12, 324, 484, '#a86f3e', 20)
    A.box(B[0], B[1], 300, 460, '#5fc56a', 10)
    for (let i = 0; i < 6; i++) A.box(B[0] + i * 50, B[1], 25, 460, '#ffffff14', 0)
    for (const [a, b, w, h] of k.sand || []) A.box(a, b, w, h, '#f0d596', 30, '#dcbb74', 4)
    for (const [a, b, w, h] of k.water || []) {
      A.box(a, b, w, h, '#4fb4ec', 34, '#8fd8ff', 5)
      for (let i = 0; i < 3; i++)
        A.line(
          [
            [a + 26 + i * 30, b + 26 + i * 18 + Math.sin(clock * 3 + i) * 3],
            [a + 46 + i * 30, b + 26 + i * 18 + Math.sin(clock * 3 + i) * 3],
          ],
          '#ffffff90',
          3,
        )
    }
    const [hx, hy] = k.hole
    A.dot(hx, hy, 17, '#4aa855')
    A.dot(hx, hy, 13, '#22352a')
    const block = (a, b, w, h, color, edge) => {
      A.box(a + 3, b + 6, w, h, '#00000030', 6)
      A.box(a, b, w, h, color, 6, edge, 3)
    }
    for (const [a, b, w, h] of k.walls) block(a, b, w, h, '#c58a55', '#8f5c30')
    const m = mover(clock)
    if (m) {
      block(...m, '#ff7a6b', '#fff')
      A.pic('🐢', m[0] + m[2] / 2, m[1] + 8, 34)
    }
    if (aim && state === 'aim') {
      const p = power()
      if (p) {
        // dots show the way until the first wall
        const o = { x: ball.x, y: ball.y, u: p[0], v: p[1] }
        for (let i = 0; i < [70, 46, 30][d]; i++) {
          if (step(o, 1 / 60, clock)) break
          if (i % 4 === 2) A.dot(o.x, o.y, 3.6 * (1 - i / 110), '#fff')
        }
        A.line(
          [
            [ball.x, ball.y],
            [ball.x - p[0] * 0.14, ball.y - p[1] * 0.14],
          ],
          `hsl(${120 - p[2] * 120} 85% 55%)`,
          9,
        )
      }
    }
    if (state !== 'wet') {
      const q = state === 'in' ? 1 - over : 1,
        x = state === 'in' && strokes < 8 ? mid(ball.x, hx, over) : ball.x,
        y = state === 'in' ? mid(ball.y, hy, over) : ball.y
      A.dot(x + 2, y + 4, 8 * q, '#00000030', 6 * q)
      shiny(A.g, x, y, 8.5 * q + 0.1, '#ffffff')
      A.hoop(x, y, 8.5 * q, '#9fb0c4', 1.2)
    }
    A.line(
      [
        [hx, hy],
        [hx, hy - 58],
      ],
      '#f4f6fa',
      4,
    )
    A.shape(
      [
        [hx + 1, hy - 58],
        [hx + 34, hy - 47],
        [hx + 1, hy - 35],
      ],
      '#ff4d4d',
    )
    if (!c.moves) {
      const t = (c.elapsed / 1300) % 1
      A.pic('👆', 200, 480 + t * 56, 42)
      A.text('ひっぱって はなす！', 180, 400, 22, '#fff', '#2a7a4a')
    }
    A.end()
  }
}

// 4. Bow and arrow
function archeryGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    total = [8, 10, 12][d],
    sight = { x: 180, y: 260 }
  A.scene(() => {
    A.shade('#8fd8ff', '#f2fbe8', A.y0, 300)
    A.cloud(76, 76, 1)
    A.cloud(290, 120, 0.8)
    for (let i = 0; i < 9; i++) A.dot(i * 48, 306, 40, i % 2 ? '#8fca7d' : '#7fbd70', 46)
    A.shade('#a8dc86', '#78be66', 308, A.y1)
  })
  let marks,
    pull = 0,
    held = false,
    arrow,
    wind,
    stuck,
    swayT = 0
  const done = turns(
    c,
    total,
    (i) => {
      arrow = null
      stuck = null
      pull = 0
      held = false
      sight.x = 180
      sight.y = 420
      wind = d && i > 2 ? (rand(3) - 1) * [0, 16, 28][d] : 0
      const k = i < 1 ? 'near' : varied('aimfor' + d, ['near', 'far', 'move', 'balloon', 'move'])
      if (k === 'balloon')
        marks = [0, 1, 2].map((j) => ({
          balloon: true,
          x: 90 + j * 90,
          y: 190 + rand(60),
          r: [30, 25, 20][d],
          hue: festive[rand(6)],
          v: 0,
          a: j,
        }))
      else
        marks = [
          {
            x: 80 + rand(200),
            y: k === 'far' ? 210 : 250,
            r: { near: [66, 56, 48], far: [44, 36, 30], move: [56, 48, 40] }[k][d],
            v: k === 'move' ? [50, 80, 120][d] : 0,
            a: rand(7),
          },
        ]
    },
    1250,
  )
  const aimAt = () => {
    const q = [3, 7, 12][d] * (1 + Math.max(0, swayT - 1.6) * 0.5)
    return [sight.x + Math.sin(c.elapsed / 340) * q, sight.y + Math.cos(c.elapsed / 270) * q * 0.8]
  }
  A.drag(sight, [16, 90, 344, 440], 1.3)
  c.on(A.area, 'pointerdown', () => {
    if (arrow || stuck || c.over) return
    held = true
    swayT = 0
    sound.tick()
  })
  c.on(window, 'pointerup', () => {
    if (!held) return
    held = false
    if (pull < 0.25 || arrow || sight.y > 408) return void (pull = 0)
    const [x, y] = aimAt()
    arrow = { to: [x + wind, y], t: 0 }
    c.moves++
    pull = 0
    sound.swish()
    note(240, 0.2, 'triangle', 0.14, 0, 120)
  })
  c.peek = () => ({ marks, sight, arrow, stuck, pull, wind })
  function land() {
    const [x, y] = arrow.to
    let best = null
    for (const m of marks) {
      const q = Math.hypot(m.x - x, m.y - y) / m.r
      if (!m.gone && q < 1 && (!best || q < best.q)) best = { m, q }
    }
    arrow = null
    stuck = { x, y, m: best?.m, dx: best ? x - best.m.x : 0 }
    if (!best) {
      sound.drop()
      A.say('はずれ！', 180, 150, 34, '#fff', '#5b6785')
      return done(false, 0, 'はずれ！')
    }
    sound.thud()
    A.shake(5)
    if (best.m.balloon) {
      best.m.gone = true
      noise(1900, 0.1, 0.2)
      A.burst(x, y, [best.m.hue, '#fff'], 18, { power: 240 })
      A.say('パーン！ +12', 180, 150, 34, '#ffe14d', '#b3541e')
      return done(true, 12)
    }
    const points = best.q < 0.2 ? 15 : best.q < 0.45 ? 10 : best.q < 0.72 ? 7 : 4
    A.say(
      points === 15 ? 'どまんなか！ +15' : '+' + points,
      180,
      150,
      points === 15 ? 38 : 34,
      points > 7 ? '#ffe14d' : '#fff',
      '#b3541e',
      1.1,
    )
    if (points === 15) {
      A.party()
      jingle()
    } else sound.coin()
    A.burst(x, y, ['#ffe14d', '#fff'], 10)
    done(true, points)
  }
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    if (held) {
      pull = Math.min(1, pull + dt * 2.2)
      swayT += dt
    }
    for (const m of marks) {
      if (m.balloon) m.by = m.y + Math.sin(c.elapsed / 500 + m.a * 2) * 9
      else if (m.v && !stuck) {
        m.a += dt * (m.v / 75)
        m.x = 180 + Math.sin(m.a) * 108
      }
    }
    if (arrow && (arrow.t += dt * 3.2) >= 1) land()
    A.begin()
    for (const m of marks) {
      if (m.gone) continue
      if (m.balloon) {
        A.line(
          [
            [m.x, m.y + m.r],
            [m.x, m.y + m.r + 50],
          ],
          '#ffffffc0',
          2,
        )
        A.dot(m.x, m.y, m.r * 0.92, m.hue, m.r * 1.08)
        A.dot(m.x - m.r * 0.35, m.y - m.r * 0.4, m.r * 0.16, '#ffffffc0', m.r * 0.26)
        continue
      }
      A.dot(m.x, 330, m.r * 0.9, '#00000026', 9)
      for (const s of [-1, 1])
        A.line(
          [
            [m.x + s * m.r * 0.3, m.y],
            [m.x + s * m.r * 0.7, 330],
          ],
          '#a06b3c',
          7,
        )
      for (const [q, color] of [
        [1, '#fff'],
        [0.86, '#3b3f5c'],
        [0.72, '#3ea6ff'],
        [0.45, '#ff5a5a'],
        [0.2, '#ffe14d'],
      ])
        A.dot(m.x, m.y, m.r * q, color)
    }
    const shaft = (x, y, k, a) => {
      g.save()
      g.translate(x, y)
      g.rotate(a)
      A.line(
        [
          [0, 0],
          [0, 46 * k],
        ],
        '#8a5a33',
        4 * k,
      )
      A.shape(
        [
          [0, -10 * k],
          [6 * k, 4 * k],
          [-6 * k, 4 * k],
        ],
        '#dfe6f0',
      )
      for (const s of [-1, 1])
        A.shape(
          [
            [0, 34 * k],
            [s * 8 * k, 44 * k],
            [s * 8 * k, 54 * k],
            [0, 46 * k],
          ],
          '#ff5f7a',
        )
      g.restore()
    }
    if (stuck) shaft(stuck.m && !stuck.m.balloon ? stuck.m.x + stuck.dx : stuck.x, stuck.y, 0.55, 0.15)
    if (arrow) {
      const t = arrow.t
      shaft(
        mid(180, arrow.to[0], t),
        mid(470, arrow.to[1], t) - Math.sin(t * 3.14) * 30,
        mid(1.6, 0.55, t),
        (arrow.to[0] - 180) / 500,
      )
    }
    // the bow
    const [ax, ay] = held || pull ? aimAt() : [180, 300],
      lean = (ax - 180) / 560
    g.save()
    g.translate(180, 488)
    g.rotate(lean)
    g.strokeStyle = '#9a5f30'
    g.lineWidth = 10
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(-96, 24 + pull * 14)
    g.quadraticCurveTo(-60, -34, 0, -26)
    g.quadraticCurveTo(60, -34, 96, 24 + pull * 14)
    g.stroke()
    A.line(
      [
        [-96, 24 + pull * 14],
        [0, 24 + pull * 52],
        [96, 24 + pull * 14],
      ],
      '#fff',
      2.5,
    )
    if (!arrow && !stuck) shaft(0, -34 + pull * 40, 1.6, 0)
    g.restore()
    if (held && sight.y < 408) {
      A.hoop(ax, ay, 22, '#ff3d5a', 3.5)
      A.hoop(ax, ay, 23.5, '#ffffffc0', 1.5)
      A.line(
        [
          [ax - 30, ay],
          [ax - 12, ay],
        ],
        '#ff3d5a',
        3,
      )
      A.line(
        [
          [ax + 12, ay],
          [ax + 30, ay],
        ],
        '#ff3d5a',
        3,
      )
      A.line(
        [
          [ax, ay - 30],
          [ax, ay - 12],
        ],
        '#ff3d5a',
        3,
      )
      A.line(
        [
          [ax, ay + 12],
          [ax, ay + 30],
        ],
        '#ff3d5a',
        3,
      )
    }
    if (wind) {
      A.box(128, 24, 104, 34, '#ffffffc0', 17)
      A.text(wind > 0 ? 'かぜ →' : '← かぜ', 180, 42, 18, '#3a6ca8', null)
      for (let i = 0; i < 5; i++) {
        const x = (((((c.elapsed * wind) / 180 + i * 90) % 420) + 420) % 420) - 30
        A.line(
          [
            [x, 90 + i * 34],
            [x + 24, 90 + i * 34],
          ],
          '#ffffffa0',
          2.5,
        )
      }
    }
    if (!c.moves && !held) A.text('おしたまま うえへ うごかして ねらう', 180, 396, 17, '#fff', '#3f7a45')
    A.end()
  }
}

// 5. Curling, alone against the robot or for two
function curlingGame(el, c) {
  const d = c.d,
    two = c.versus === 'two',
    A = arena(el, c),
    HX = 180,
    HY = 134,
    each = two ? 3 : [2, 3, 4][d],
    ends = two ? 2 : [2, 2, 2][d],
    L = [34, 326]
  A.scene(() => {
    A.shade('#dff3ff', '#bfe2f8')
    A.box(A.x0 - 12, A.y0 - 12, 34 - A.x0 - 8, 700, '#5d86b8', 0)
    A.box(346, A.y0 - 12, 400, 700, '#5d86b8', 0)
    for (const [r, color] of [
      [78, '#3f87f5'],
      [56, '#fff'],
      [36, '#ff5a62'],
      [14, '#fff'],
    ])
      A.dot(HX, HY, r, color)
    A.line(
      [
        [20, HY],
        [340, HY],
      ],
      '#8fb6d6',
      1.5,
    )
    A.line(
      [
        [180, A.y0],
        [180, A.y1],
      ],
      '#8fb6d6',
      1.5,
    )
    A.line(
      [
        [20, 420],
        [340, 420],
      ],
      '#ff5a62',
      4,
    )
    for (let i = 0; i < 60; i++) A.dot(strew(i, 320) + 20, strew(i, 575, 1), 1.5, '#ffffff')
  })
  let stones = [],
    turn = 0,
    end = 0,
    now = null,
    aim = null,
    state = 'aim',
    sweep = 0,
    brush = null,
    think = 0,
    tally = [0, 0]
  c.goal = 100
  const label = () => {
    const names = two ? pairNames : ['きみ', 'ロボ']
    c.progress(names[0] + ' ' + tally[0] + ' ー ' + tally[1] + ' ' + names[1] + '　' + (end + 1) + '/' + ends)
  }
  function next() {
    if (turn === each * 2) return score()
    now = { x: 180, y: 478, u: 0, v: 0, a: 0, who: (turn + end) % 2, hit: 0 }
    state = 'aim'
    think = 0.9
    sweep = 0
    label()
  }
  function score() {
    state = 'score'
    const far = (s) => Math.hypot(s.x - HX, s.y - HY),
      near = stones.filter((s) => far(s) < 78 + 15).sort((a, b) => far(a) - far(b))
    if (near.length) {
      const who = near[0].who,
        other = near.find((s) => s.who !== who),
        n = near.filter((s) => s.who === who && (!other || far(s) < far(other))).length
      tally[who] += n
      near.slice(0, n).forEach((s) => A.ring(s.x, s.y, '#ffe14d', 50, 1))
      A.say(
        (two ? pairNames[who] : who ? 'ロボ' : 'きみ') + ' +' + n + 'てん！',
        180,
        270,
        40,
        '#ffe14d',
        pairTints[who],
        1.8,
      )
      if (!two && !who) {
        well(c, n * 20)
        A.party()
      }
      sound.coin()
    } else A.say('てん なし', 180, 270, 36)
    label()
    c.later(2200, () => {
      end++
      if (end === ends) {
        const gap = tally[0] - tally[1]
        if (two)
          c.result = {
            title: gap ? pairNames[gap > 0 ? 0 : 1] + 'の かち！' : 'ひきわけ！',
            color: gap ? pairTints[gap > 0 ? 0 : 1] : '#2c5599',
            text: tally.join(' ー '),
          }
        else {
          c.rating = gap > 0 ? 3 : gap === 0 ? 2 : 1
          gain(c, gap > 0 ? 50 : 20)
        }
        return c.end()
      }
      end = Math.min(end, ends - 1)
      stones = []
      turn = 0
      next()
    })
  }
  function throwIt(u, v) {
    if (state !== 'aim') return
    now.u = u
    now.v = v
    stones.push(now)
    state = 'slide'
    c.moves++
    noise(700, 0.8, 0.07, 'bandpass', 300)
    sound.kick()
  }
  const DEC = 118,
    power = () => {
      const dx = aim.x0 - aim.x,
        dy = aim.y0 - aim.y,
        far = Math.hypot(dx, dy),
        q = Math.min(1, far / 150)
      if (far < 16 || dy > -6) return null
      const s = 180 + q * 200
      return [(dx / far) * s, (dy / far) * s, q]
    }
  const human = () => two || !now.who
  A.touch(
    (x, y) => {
      if (state === 'aim' && human()) aim = { x0: x, y0: y, x, y }
      else if (state === 'slide') brush = [x, y]
    },
    (x, y) => {
      if (aim) {
        aim.x = x
        aim.y = y
      } else if (brush && state === 'slide' && human()) {
        sweep = Math.min(1, sweep + Math.hypot(x - brush[0], y - brush[1]) / 190)
        brush = [x, y]
        if (rand(4) === 0) {
          noise(2600, 0.05, 0.05, 'bandpass')
          A.burst(now.x, now.y - 24, '#fff', 2, { power: 90, round: true })
        }
      }
    },
    () => {
      const p = aim && power()
      aim = null
      brush = null
      if (p) throwIt(p[0], p[1])
    },
  )
  next()
  c.peek = () => ({ state, now, stones, human: human(), DEC, HX, HY })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    sweep = Math.max(0, sweep - dt * 1.4)
    if (state === 'aim' && !human() && (think -= dt) < 0) {
      // The robot goes for the middle, or for a stone that is better than its own.
      const far = (s) => Math.hypot(s.x - HX, s.y - HY),
        foe = stones.filter((s) => s.who === 0 && far(s) < 70).sort((a, b) => far(a) - far(b))[0],
        err = [52, 34, 19][d],
        knock = foe && rand(3) < 1 + d,
        tx = (knock ? foe.x : HX) + (Math.random() * 2 - 1) * err,
        ty = knock ? foe.y - 70 : HY + (Math.random() * 2 - 1) * err * 1.3,
        dx = tx - now.x,
        dy = ty - now.y,
        l = Math.hypot(dx, dy),
        s = Math.sqrt(2 * DEC * l)
      throwIt((dx / l) * s, (dy / l) * s)
    }
    let moving = false
    for (let i = 0; i < 4; i++) {
      const h = dt / 4
      for (const s of stones) {
        const v = Math.hypot(s.u, s.v)
        if (v < 4) {
          s.u = s.v = 0
          continue
        }
        moving = true
        const k = Math.max(0, v - DEC * (s === now ? 1 - sweep * 0.42 : 1) * h) / v
        s.u *= k
        s.v *= k
        s.x += s.u * h
        s.y += s.v * h
        s.a += h * 0.7
        if (s.x < L[0] + 4 || s.x > L[1] - 4 || s.y < -20) s.out = true
        for (const o of stones) {
          if (o === s) continue
          const dx = o.x - s.x,
            dy = o.y - s.y,
            f = Math.hypot(dx, dy)
          if (f >= 34 || !f) continue
          const nx = dx / f,
            ny = dy / f,
            q = (s.u - o.u) * nx + (s.v - o.v) * ny
          if (q > 0) {
            s.u -= q * 0.94 * nx
            s.v -= q * 0.94 * ny
            o.u += q * 0.94 * nx
            o.v += q * 0.94 * ny
            if (q > 20) {
              sound.knock()
              A.shake(Math.min(8, q / 30))
              A.burst((s.x + o.x) / 2, (s.y + o.y) / 2, '#fff', 5, { power: 120 })
            }
          }
          o.x = s.x + nx * 34
          o.y = s.y + ny * 34
        }
      }
    }
    stones = stones.filter((s) => !s.out)
    if (state === 'slide' && !moving) {
      // a stone that never reached the line is taken away
      if (now.y > 410) stones = stones.filter((s) => s !== now)
      state = 'rest'
      turn++
      c.later(500, next)
    }
    A.begin()
    const stone = (s) => {
      A.dot(s.x + 2, s.y + 5, 18, '#1f4a7030')
      A.dot(s.x, s.y, 17, '#8f9bb0')
      A.dot(s.x, s.y, 13.5, '#b9c4d6')
      A.dot(s.x, s.y, 9.5, pairTints[s.who])
      g.save()
      g.translate(s.x, s.y)
      g.rotate(s.a)
      A.box(-3, -11, 6, 15, '#fff', 3)
      g.restore()
    }
    stones.forEach(stone)
    if (state === 'aim') {
      stone(now)
      if (aim) {
        const p = power()
        if (p) {
          const v = Math.hypot(p[0], p[1]),
            l = (v * v) / (2 * DEC),
            tx = now.x + (p[0] / v) * l,
            ty = now.y + (p[1] / v) * l
          for (let i = 1; i < 12; i++) A.dot(mid(now.x, tx, i / 12), mid(now.y, ty, i / 12), 3, '#3a6ca8a0')
          if (d < 2 || two) A.hoop(tx, ty, 17, pairTints[now.who], 3)
          A.box(28, 470, 12, 70, '#ffffff90', 6)
          A.box(28, 540 - 70 * p[2], 12, 70 * p[2], `hsl(${120 - p[2] * 110} 80% 50%)`, 6)
        }
      } else if (human()) {
        const t = (c.elapsed / 1300) % 1
        if (c.moves < 2) A.pic('👆', 200, 486 + t * 46, 40)
        A.text('ひっぱって はなす', 180, 446, 17, '#fff', pairTints[now.who])
      } else A.text('ロボの ばん', 180, 446, 18, '#fff', pairTints[1])
    }
    if (state === 'slide' && human() && now.v) {
      const x = now.x + Math.sin(c.elapsed / 45) * 14 * Math.min(1, sweep * 3)
      A.line(
        [
          [x + 26, now.y + 6],
          [x, now.y - 28],
        ],
        '#c58a55',
        5,
      )
      A.box(x - 13, now.y - 36, 26, 10, '#ffe14d', 4)
      if (now.v < -30)
        A.text(sweep > 0.3 ? 'ゴシゴシ！' : 'こすると のびるよ！', 180, 500, 20, '#fff', '#3a6ca8')
    }
    // stones that are still to come
    for (let w = 0; w < 2; w++) {
      let n = 0
      for (let i = turn + (state === 'aim' ? 1 : 0); i < each * 2; i++) if ((i + end) % 2 === w) n++
      for (let i = 0; i < n; i++) A.dot(w ? 334 : 26, 250 + i * 20, 7, pairTints[w])
    }
    A.end()
  }
}

// 6. Skipping rope
function ropeGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    hero = { y: 0, v: 0, trip: 0, face: pick(faces) },
    friends = mix(faces.filter((f) => f !== hero.face)).slice(0, 2),
    G = 440
  if (!c.endless) c.limit = 45
  c.goal = [170, 240, 320][d]
  A.scene(() => {
    A.shade('#8fdcff', '#fff6d6', A.y0, 340)
    A.cloud(70, 70, 1)
    A.cloud(286, 108, 0.8)
    A.box(56, 190, 248, 130, '#fff1d8', 4, '#d9b98c', 4)
    A.shape(
      [
        [40, 194],
        [180, 132],
        [320, 194],
      ],
      '#e5705a',
    )
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 2; j++) A.box(74 + i * 44, 206 + j * 52, 30, 30, '#9ad4f5', 4, '#fff', 3)
    A.dot(180, 168, 15, '#fff')
    A.box(A.x0 - 12, 318, 800, 400, '#f0cf98', 0)
    A.hoop(180, 470, 230, '#ffffffc0', 5, 74)
  })
  let phase = 0.35,
    speed = 1,
    want = 1,
    count = 0,
    best = 0,
    word = 0
  const base = [1.25, 1.02, 0.86][d]
  c.progress('0 かい')
  function jump() {
    if (hero.y > 0 || hero.trip > 0 || c.over) return
    hero.v = 430
    hero.y = 0.1
    sound.hop()
  }
  c.on(A.area, 'pointerdown', jump)
  c.on(document, 'keydown', (e) => e.code === 'Space' && !e.repeat && jump())
  c.peek = () => ({ phase, hero, period: () => base / speed / c.pace })
  c.update = (real) => {
    const dt = A.tick(real)
    if (hero.y > 0) {
      hero.v -= 1560 * dt
      hero.y += hero.v * dt
      if (hero.y <= 0) {
        hero.y = 0
        A.burst(180, G, '#fff', 4, { power: 70, round: true, gravity: 0 })
      }
    }
    speed += (want - speed) * Math.min(1, dt * 1.5)
    word -= dt
    if (hero.trip > 0) {
      hero.trip -= dt
      phase = 0.35
    } else if (!c.over) {
      const before = phase
      phase += (dt / base) * speed * c.pace
      // At a whole number the rope passes under the feet.
      if (Math.floor(phase) !== Math.floor(before)) {
        phase -= Math.floor(phase)
        if (hero.y > 7) {
          count++
          best = Math.max(best, count)
          well(c, count % 10 === 0 ? 20 : 8)
          sound.pop(Math.min(12, count % 13))
          A.say(count, 180, 250, count % 10 ? 40 : 60, count % 10 ? '#fff' : '#ffe14d', '#2a5c93', 0.5)
          if (count % 10 === 0) {
            A.party()
            jingle()
          }
          c.progress(count + ' かい　さいこう ' + best)
          if (count % [10, 7, 5][d] === 0) {
            want = pick([0.82, 1, 1.25, 1.4].slice(0, 3 + (d > 1)).filter((v) => v !== want))
            A.say(
              want > 1.05 ? 'はやく なるよ！' : want < 0.95 ? 'ゆっくり…' : 'ふつうの はやさ',
              180,
              110,
              28,
              '#ffe14d',
              '#b3541e',
              1.1,
            )
          }
        } else {
          hero.trip = 1.1
          count = 0
          want = 1
          sound.crash()
          A.shake(8)
          A.say('ひっかかった！', 180, 250, 34, '#fff', '#5b6785')
          oops(c, 'ひっかかった！')
          c.progress('0 かい　さいこう ' + best)
        }
      }
    }
    A.begin()
    const a = phase * 6.283,
      // 1 is under the feet, -1 above the head
      low = Math.cos(a),
      front = Math.sin(a) > 0,
      rope = () => {
        const g = A.g,
          y = 372 + low * 150
        g.strokeStyle = front ? '#ff5a62' : '#c94a52'
        g.lineWidth = front ? 7 : 5
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(52, 374)
        g.bezierCurveTo(100, y + low * 24, 260, y + low * 24, 308, 374)
        g.stroke()
      }
    if (!front) rope()
    for (const [i, f] of friends.entries()) {
      A.dot(i ? 330 : 30, G + 2, 22, '#00000022', 6)
      buddy(A, i ? 330 : 30, G, 104, f, i ? '#43c76b' : '#ffb02e', {
        [i ? 'left' : 'right']: 1.5 + Math.cos(a) * 0.5,
        [i ? 'right' : 'left']: 0.5,
      })
    }
    A.dot(180, G + 4, 28 - hero.y * 0.1, '#00000028', 7)
    const squat = hero.y > 0 ? 0 : Math.max(0, Math.cos(a)) * 0.04
    A.g.save()
    A.g.translate(180, G - hero.y)
    A.g.scale(1 + squat, 1 - squat)
    buddy(A, 0, 0, 136, hero.face, '#3ea6ff', {
      left: hero.y > 0 ? 2.2 : 0.8,
      right: hero.y > 0 ? 2.2 : 0.8,
      lean: hero.trip > 0 ? Math.sin(hero.trip * 20) * 0.16 : 0,
    })
    A.g.restore()
    if (front) rope()
    if (c.elapsed < 4200) A.text('なわが したに くる まえに タッチ！', 180, 522, 18, '#fff', '#a8703a')
    A.end()
  }
}
