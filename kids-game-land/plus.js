// Four new sections, six games each. Sticker order follows this registry.
const additions = [
  ['kick', '⚽', 'ゴールをねらえ', 'キーパーの いない ところへ！', 'ゴールを タッチして キック', kick],
  ['save', '🧤', 'スーパーキーパー', 'ボールを とめよう！', 'おちてくる コースを タッチ', keeper],
  ['pong', '🏓', 'ピンポンラリー', 'ボールを うちかえそう！', 'ゆびで ラケットを うごかすよ', pong],
  ['bowl', '🎳', 'ころころボウリング', 'ぜんぶ たおせるかな？', 'ねらう ところを タッチ！', bowl],
  ['swim', '🐬', 'イルカレース', 'ライバルより はやく およごう！', 'ひだりと みぎを こうごに タッチ', swim],
  ['ski', '🎿', 'ゆきやまスキー', 'じゃまものを よけて はたを とろう！', 'きりかえたい レーンを タッチ', ski],
  ['paint', '🎨', 'にじいろぬりえ', 'すきな いろに ぬろう！', 'いろを えらんで えを タッチ', paintGame],
  [
    'pixel',
    '👾',
    'ドットえコピー',
    'みほんと おなじ えを つくろう！',
    'マスを タッチで いろが かわるよ',
    pixel,
  ],
  ['trace', '🌟', 'ほしのてんつなぎ', 'ほしを つないで えを だそう！', '１から じゅんに タッチ', traceStars],
  [
    'music',
    '🎹',
    'ちいさなさっきょくか',
    'じぶんの きょくを つくろう！',
    'けんばんを おして さいせい',
    compose,
  ],
  [
    'dress',
    '👗',
    'おしゃれコーデ',
    'おでかけの じゅんびを しよう！',
    'おねがいに あう ふくを えらぼう',
    dress,
  ],
  ['cake', '🎂', 'ケーキやさん', 'みほんの ケーキを つくろう！', 'かざりを じゅんに のせよう', cake],
  ['space', '🚀', 'うちゅうひこう', 'いんせきを よけよう！', 'タッチしている あいだ うえに とぶよ', space],
  ['dig', '💎', 'おたからほり', 'つちの なかに たからもの！', 'すうじは たからまでの ほすうだよ', dig],
  ['tower', '🏗', 'タワーづくり', 'たかく つみあげよう！', 'ブロックを かさねて タッチ', tower],
  [
    'pond',
    '🐸',
    'カエルのかわわたり',
    'はっぱを わたって むこうぎしへ！',
    'となりの はっぱに ジャンプ',
    pond,
  ],
  ['light', '💡', 'まほうのあかり', 'ぜんぶの あかりを つけよう！', 'おすと まわりも かわるよ', lights],
  ['pipes', '🚰', 'みずのみち', 'おはなに みずを とどけよう！', 'パイプを まわして つなごう', pipes],
  ['shop', '🛒', 'おつかいメモ', 'メモの ものを かごに いれよう！', 'おみせで しょうひんを えらぼう', shop],
  [
    'cash',
    '💰',
    'ぴったりおかいけい',
    'おかねを ぴったり はらおう！',
    'コインを なんかいでも おせるよ',
    cash,
  ],
  [
    'garden',
    '🌻',
    'おはなばたけ',
    'たねから はなや みを そだてよう！',
    'ほしがる ものを えらんで はちを タッチ',
    garden,
  ],
  ['clean', '♻️', 'うみのおそうじ', 'うみの ごみを ひろおう！', 'いきものは そっとしてね', cleanSea],
  [
    'cook',
    '🍳',
    'ふわふわパンケーキ',
    'りょうめんを おいしく やこう！',
    'きつねいろで かえして おさらに のせよう',
    cook,
  ],
  [
    'train',
    '🚂',
    'れっしゃのたび',
    'じゅんばんに えきを まわろう！',
    'せんろの うえを タッチで すすもう',
    train,
  ],
]
additions.forEach(([id, emoji, title, description, howTo, fn], j) => {
  games.push({
    s: games.length,
    id,
    emoji,
    title,
    description,
    howTo,
    cat: 6 + Math.floor(j / 6),
    i: games.length,
    mount(el, c) {
      c.id = id
      el.classList.add('plus', id)
      fn(el, c)
      return () => el.replaceChildren()
    },
  })
})
function control(label, action, cls = '') {
  return '<button class="' + cls + '" data-key="' + action + '">' + label + '</button>'
}
function keys(el, c, fn) {
  c.on(el, 'click', (e) => {
    let b = e.target.closest('[data-key]')
    if (b && !b.disabled) fn(b.dataset.key, b)
  })
}
function rounds(c, n, init) {
  let step = 0,
    busy = false
  c.goal = n * 10
  function next() {
    busy = false
    c.progress(c.endless ? step + 1 + ' かいめ' : step + 1 + ' / ' + n)
    init(step)
  }
  next()
  return (ok, msg, points = 10) => {
    if (busy) return
    busy = true
    c.award(ok, points, msg)
    c.later(700, ++step === n && !c.endless ? c.end : next)
  }
}
function localX(e, b) {
  let r = b.getBoundingClientRect()
  return Math.max(0, Math.min(100, ((e.clientX - r.left) * 100) / r.width))
}
function steer(el, c, fn) {
  c.on(el, 'pointerdown', (e) => {
    el.setPointerCapture(e.pointerId)
    fn(localX(e, el))
  })
  c.on(el, 'pointermove', (e) => {
    if (e.buttons) fn(localX(e, el))
  })
}
function kick(el, c) {
  let d = c.d,
    area = field(el, 'pitch'),
    keeper = sprite(area, '🧤', 46),
    ball = sprite(area, '⚽', 40),
    x,
    aim,
    flight
  area.insertAdjacentHTML('afterbegin', '<div class="net"></div>')
  let style
  let done = rounds(c, 5 + 2 * d, () => {
    style = varied('keeper' + d, [0, 1, 2, 3].slice(0, 2 + d))
    flight = null
    place(ball, 50, 84)
  })
  c.on(area, 'pointerdown', (e) => {
    if (!flight) {
      aim = Math.min(91, Math.max(9, localX(e, area)))
      flight = 0.001
    }
  })
  c.update = (dt) => {
    if (flight >= 1) return
    let u = c.elapsed * [0.0012, 0.0021, 0.0032][d] * (1 + (c.pace - 1) / 2)
    x =
      50 +
      36 *
        [
          Math.sin(u),
          -Math.sin(u * 0.82),
          Math.sin(u + Math.sin(u * 1.7) * 0.48),
          Math.cos(u) * Math.cos(u * 0.47),
        ][style]
    place(keeper, x, 24)
    if (flight) {
      flight = Math.min(1, flight + dt * 2.6)
      place(ball, 50 + (aim - 50) * flight, 84 - 60 * flight)
      if (flight === 1) {
        let ok = Math.abs(x - aim) > [13, 18, 22][d]
        done(ok, ok ? 'ゴール！' : 'セーブ！')
      }
    }
  }
}
function keeper(el, c) {
  let n = c.d + 3
  let cols = grid(
    el,
    n,
    seq(n, () => ''),
    'lanes',
  )
  let lane, target, t, lock, ball
  let done = rounds(c, 7 + c.d * 3, () => {
    lane = -1
    target = rand(n)
    t = 0
    lock = false
    for (let b of cols) b.innerHTML = ''
    ball = document.createElement('span')
    showPicture(ball, '⚽')
    cols[target].append(ball)
  })
  taps(el, c, (i, b) => {
    if (lock) return
    lane = i
    el.querySelector('em')?.remove()
    b.insertAdjacentHTML('beforeend', illustrate('<em>🧤</em>'))
  })
  c.update = (dt) => {
    if (lock) return
    t += (dt / [2.1, 1.45, 0.94][c.d]) * c.pace
    ball.style.top = Math.min(t * 76, 76) + '%'
    if (t >= 1) {
      lock = true
      done(lane === target, lane === target ? 'ナイス！' : 'おしい！')
    }
  }
}
function pong(el, c) {
  let d = c.d,
    area = field(el, 'court'),
    ball = sprite(area, '🟡', 25),
    paddle = sprite(area, '', 20),
    w = [36, 28, 21][d]
  paddle.classList.add('paddle')
  paddle.style.width = w + '%'
  let px = 50,
    x = 50,
    y = 18,
    v = 26,
    speed = 28 + d * 12
  place(paddle, px, 76)
  touchZone(area)
  slide(
    area,
    c,
    () => px,
    (a) => {
      px = Math.max(w / 2, Math.min(100 - w / 2, a))
      place(paddle, px, 76)
    },
  )
  c.goal = [60, 100, 140][d]
  c.limit = 40
  c.progress('ラリー 0')
  c.update = (dt) => {
    if (c.over) return
    x += v * dt * c.pace
    y += speed * dt * c.pace
    if (x < 4 || x > 96) {
      v = -v
      x = Math.min(96, Math.max(4, x))
    }
    if (y < 4) speed = Math.abs(speed)
    if (y >= 72 && speed > 0) {
      if (Math.abs(px - x) <= w / 2 + 3) {
        speed = -Math.min(80, speed + 2.5)
        v += 1.1 * (x - px)
        c.award()
      } else {
        c.award(false)
        x = 50
        y = 12
        speed = 28 + d * 12
        v = pick([-26, 26])
      }
      c.progress('ラリー ' + c.streak)
    }
    place(ball, x, y)
  }
}
function bowl(el, c) {
  let d = c.d,
    area = field(el, 'alley'),
    ball = sprite(area, '🎱', 45),
    pins = [],
    aim,
    t,
    angle,
    remaining,
    turn
  area.insertAdjacentHTML('beforeend', '<div class="aim">めがけて タッチ！</div>')
  let done = rounds(c, 4 + d, () => {
    pins.forEach((p) => p.b.remove())
    pins = []
    turn = 0
    remaining = 0
    let center = 35 + rand(31)
    for (let r = 0; r < 3 + d; r++)
      for (let j = 0; j <= r; j++) {
        let b = sprite(
            area,
            svg(
              path(
                'M12 3 Q5 3 8 13 C12 22 1 27 7 36 H17 C23 27 12 22 16 13 Q19 3 12 3',
                white,
                '#6a6082',
                1.3,
              ) + path('M8 14H16M9 18H15', 'none', red, 2),
              24,
              40,
            ),
            24,
          ),
          x = center + (j - r / 2) * 12,
          y = 39 - r * 7
        place(b, x, y)
        pins.push({ x, y, b })
      }
    t = null
    place(ball, 50, 85)
  })
  c.on(area, 'pointerdown', (e) => {
    if (t === null) {
      aim = localX(e, area)
      angle = d ? Math.sin(c.elapsed / 420) * d * 3 : 0
      t = 0
    }
  })
  c.update = (dt) => {
    if (t === null || t >= 1) return
    t = Math.min(1, t + dt * 1.35)
    let x = 50 + (aim - 50) * t * 1.24 + angle * t * t,
      y = 85 - t * 82
    place(ball, x, y)
    for (let p of pins)
      if (!p.gone && Math.abs(p.y - y) < 6 && Math.abs(p.x - x) < [20, 15, 12][d]) {
        p.gone = true
        remaining++
        showPicture(p.b, '✨')
        tone(460 + remaining * 25)
      }
    if (t === 1) {
      if (turn++ === 0 && remaining < pins.length) {
        place(ball, 50, 85)
        t = null
        $('.aim').textContent = 'もう１きゅう！'
      } else {
        done(
          remaining > 0,
          remaining === pins.length ? 'ぜんぶ！' : remaining + ' こ！',
          Math.round((remaining / pins.length) * 12),
        )
        $('.aim').textContent = 'めがけて タッチ！'
      }
    }
  }
}
function swim(el, c) {
  let rival = varied('swim', [
    '🐳',
    '🦈',
    '🐢',
    '🐟',
    '🐋',
    '🦭',
    '🐙',
    '🦑',
    '🐡',
    '🐠',
    '🐧',
    '🦆',
    '🏊',
    '🚤',
    '🦞',
    '🦀',
    '🐸',
    '🐊',
    '🦐',
    '⛵',
    '🛶',
    '🐕',
    '🐘',
    '🦖',
    '🤖',
    '🚢',
    '🧜',
    '🦫',
    '🦦',
    '🦢',
  ])
  let n = 16 + c.d * 8,
    pos = 0,
    next = 0
  el.innerHTML = illustrate(
    '<div class="pool"><span>🐬</span><span>' +
      rival +
      '</span></div><div class="row">' +
      control('← ひだり', 0, 'active') +
      control('みぎ →', 1) +
      '</div>',
  )
  let racers = el.querySelectorAll('.pool span')
  c.goal = n * 10
  c.progress('0 / ' + n)
  keys(el, c, (k, b) => {
    if (pos === n) return
    if (+k !== next) {
      c.award(false, 0, 'はんたい！')
      return
    }
    next = 1 - next
    b.classList.remove('active')
    el.querySelector('[data-key="' + next + '"]').classList.add('active')
    pos++
    racers[0].style.left = (pos / n) * 82 + '%'
    c.progress(pos + ' / ' + n)
    c.award()
    if (pos === n) {
      c.rating = c.elapsed < n * [920, 570, 360][c.d] ? 3 : c.miss < 4 ? 2 : 1
      c.later(600, c.end)
    }
  })
  c.update = () => {
    racers[1].style.left = Math.min(82, (c.elapsed / (n * [920, 570, 360][c.d])) * 82) + '%'
  }
}
function ski(el, c) {
  let d = c.d,
    n = d + 3,
    area = field(el, 'snow'),
    hero = sprite(area, varied('skier', ['⛷️', '🏂', '🐧']), 40),
    block = varied('slope', [
      '🌲',
      '⛄',
      '🪨',
      '🎄',
      '🏠',
      '🧊',
      '🌳',
      '🐻',
      '🎁',
      '🪵',
      '🌵',
      '🗿',
      '🐺',
      '🦌',
    ]),
    lane = 1,
    rows = [],
    next = 0
  c.limit = 32
  c.goal = [100, 160, 230][d]
  c.progress('🚩 を とろう')
  let x = (i) => ((i + 0.5) * 100) / n
  place(hero, x(lane), 68)
  touchZone(area)
  steer(area, c, (a) => {
    lane = Math.min(n - 1, Math.floor((a * n) / 100))
    place(hero, x(lane), 68)
  })
  c.update = (dt) => {
    if (c.elapsed >= next) {
      let pass = rand(n)
      rows.push({ pass, y: -5, items: seq(n, (i) => sprite(area, i === pass ? '🚩' : block, 34)) })
      next = c.elapsed + [2050, 1500, 1100][d] / c.pace
    }
    for (let r of rows) {
      r.y += dt * [24.5, 33.5, 46][d] * c.pace
      r.items.forEach((b, i) => place(b, x(i), r.y))
      if (!r.done && r.y >= 65) {
        r.done = true
        c.award(lane === r.pass)
        showPicture(r.items[lane], lane === r.pass ? '✨' : '❄️')
      }
      if (r.y > 110) r.items.forEach((b) => b.remove())
    }
    rows = rows.filter((r) => r.y <= 110)
  }
}

// Studio games
const palette = ['#ff6682', '#ffa63d', '#ffdd42', '#61cd82', '#3bb1ec', '#9373e4', '#eb85eb', '#fff']
function paintGame(el, c) {
  let page = coloringPage(varied('paint', seq(pageNames.length)), c.d)
  let color = 0,
    filled = new Set()
  el.innerHTML = illustrate(
    '<div class="flower">' +
      svg(page.body, 300, 300) +
      '</div><div class="row paints">' +
      palette
        .slice(0, 5 + c.d)
        .map((v, i) => control('<i style="background:' + v + '"></i>', i, i ? '' : 'selected'))
        .join('') +
      '</div>' +
      control('かんせい！', 'done', 'primary'),
  )
  let goal = el.querySelector('.primary')
  goal.disabled = true
  c.goal = 10 * page.count
  c.progress(page.name + ' ・ いろを ぬろう')
  keys(el, c, (k, b) => {
    if (k === 'done') return c.end()
    el.querySelector('.selected').classList.remove('selected')
    b.classList.add('selected')
    color = +k
  })
  taps(el, c, (i, b) => {
    b.setAttribute('fill', palette[color])
    if (!filled.has(i)) {
      filled.add(i)
      c.award()
    }
    goal.disabled = filled.size < page.count
    c.progress('あと ' + (page.count - filled.size) + 'こ')
  })
}
function pixel(el, c) {
  let n = 4 + c.d,
    count = n * n,
    colors = c.d + 2,
    a = seq(count, () => 0)
  const template = varied('pixel' + c.d, [...pixelArt[c.d], null])
  let target = template
    ? template.split('/').flatMap((row) => Array.from(row, Number))
    : seq(count, (i) => (i === 0 ? 1 : rand(colors)))
  if (rand(2)) target = seq(count, (i) => target[Math.floor(i / n) * n + n - 1 - (i % n)])
  el.innerHTML = illustrate(
    '<div class="pixelSample" style="--n:' +
      n +
      '">' +
      target.map((x) => '<i style="background:' + (!x ? 'white' : palette[x - 1]) + '"></i>').join('') +
      '</div><div id="canvas"></div>',
  )
  let cells = grid(
    $('#canvas'),
    n,
    a.map(() => ''),
    'pixels',
  )
  c.progress('みほんを まねよう')
  taps(el, c, (i, b) => {
    if (c.hits) return
    a[i] = (a[i] + 1) % colors
    b.style.background = a[i] ? palette[a[i] - 1] : 'white'
    tone(300 + a[i] * 120)
    c.moves++
    let left = target.filter((v, j) => a[j] !== v).length
    c.progress('あと ' + left + 'マス')
    if (!left) {
      c.award(true, 100)
      cleared(
        c,
        target.reduce((s, x) => s + x, 0),
      )
    }
  })
}
function traceStars(el, c) {
  let [name, points] = varied('stars' + c.d, outlines[c.d]),
    list = points.slice(),
    n = list.length,
    index = 0
  if (rand(2)) list.reverse()
  let start = rand(n)
  list.push(...list.splice(0, start))
  c.tries = n
  c.goal = n * 10
  c.progress('１ から スタート')
  el.innerHTML = illustrate(
    '<div class="sky">' +
      svg('<polyline fill="none" stroke="#ffdf5b" stroke-width="1.4"/>', 100, 100) +
      list
        .map(([x, y], i) => `<button data-i="${i}" style="left:${x}%;top:${y}%">${i + 1}</button>`)
        .join('') +
      '</div>',
  )
  taps(el, c, (i, b) => {
    if (index === n) return
    if (i !== index) {
      c.award(false, 0, index + 1 + ' だよ！')
      return
    }
    c.award()
    index++
    showPicture(b, '⭐')
    b.disabled = true
    $('.sky polyline').setAttribute(
      'points',
      list
        .slice(0, index)
        .concat(index === n ? [list[0]] : [])
        .join(' '),
    )
    if (index === n) {
      c.progress(name + ' が できた！')
      c.later(1500, c.end)
    } else c.progress('つぎは ' + (index + 1))
  })
}
function compose(el, c) {
  let n = [6, 10, 16][c.d],
    keysCount = 5 + c.d,
    song = [],
    playing = false
  let names = ['ド', 'レ', 'ミ', 'ファ', 'ソ', 'ラ', 'シ'],
    freq = [262, 294, 330, 349, 392, 440, 494]
  el.innerHTML = illustrate(
    '<div class="sheet"></div><div class="row keyboard">' +
      draw(keysCount, (i) => control(names[i], i)) +
      '</div><div class="row">' +
      control('↶ もどす', 'undo') +
      control('▶ きく', 'play') +
      control('できた！', 'done', 'active') +
      '</div>',
  )
  let keysEls = [...el.querySelectorAll('.keyboard button')]
  keysEls.forEach((b, i) => (b.style.borderTop = '12px solid ' + palette[i]))
  function paint() {
    $('.sheet').innerHTML = illustrate(
      song.map((i) => '<b style="background:' + palette[i] + '">' + names[i] + '</b>').join('') ||
        '♪ すきな おとを ならそう',
    )
    c.progress(song.length + ' / ' + n)
    el.querySelector('[data-key=done]').disabled = song.length < n
  }
  paint()
  keys(el, c, (k) => {
    if (playing) return
    if (k === 'undo') song.pop()
    else if (k === 'play' || k === 'done') {
      playing = true
      let ms = [490, 400, 320][c.d]
      song.forEach((i, j) =>
        c.later(ms * j, () => {
          tone(freq[i], 0.45)
          keysEls[i].classList.add('lit')
          $('.sheet').children[j].classList.add('lit')
          c.later(ms * 0.7, () => {
            keysEls[i].classList.remove('lit')
            $('.sheet').children[j].classList.remove('lit')
          })
        }),
      )
      c.later(song.length * ms + 80, () => {
        playing = false
        if (k === 'done') {
          c.score = song.length * 10
          c.hits = song.length
          c.rating = 3
          c.end()
        }
      })
    } else if (song.length < n) {
      song.push(+k)
      tone(freq[k], 0.44)
    }
    paint()
  })
}
function dress(el, c) {
  let groups = [
    ['🎩', '👒', '🧢', '👑', '🎓', '⛑️', '🪖', '🎀', '🎧', '👓', '🕶️', '🌺'],
    ['👕', '👗', '🥋', '🧥', '👚', '👔', '🥼', '👘', '🦺', '🎽', '🥻', '🩱'],
    ['👟', '👠', '🥾', '🩴', '👢', '👡', '🥿', '🩰', '🧦', '⛸️', '🛼', '🎿'],
    ['👜', '🎒', '💼', '👛', '🧳', '👝', '🛍️', '🎁', '🧺', '☂️', '🧸', '💐'],
  ]
    .slice(0, c.d + 2)
    .map((a) => mix(a).slice(0, 4))
  let selected, goal, lock
  c.tries = 3 + c.d
  let done = rounds(c, 3 + c.d, () => {
    lock = false
    goal = groups.map(pick)
    selected = groups.map((a) => rand(a.length))
    paint()
  })
  function paint() {
    el.innerHTML = illustrate(
      '<div class="wish">おねがい　' +
        goal.join(' ') +
        '</div><div class="closet">' +
        groups
          .map(
            (a, i) =>
              '<div class="row">' +
              control('◀', i + '-') +
              '<span>' +
              a[selected[i]] +
              '</span>' +
              control('▶', i + '+') +
              '</div>',
          )
          .join('') +
        '</div>' +
        control('これで きまり！', 'ok', 'primary'),
    )
  }
  keys(el, c, (k) => {
    if (lock) return
    if (k === 'ok') {
      if (goal.every((x, i) => groups[i][selected[i]] === x)) {
        lock = true
        done(true)
      } else c.award(false, 0, 'もうすこし！')
      return
    }
    let i = +k[0]
    selected[i] = (selected[i] + (k[1] === '+' ? 1 : 3)) % 4
    tone(450)
    paint()
  })
}
function cake(el, c) {
  let toppings, recipe, added, lock
  c.tries = (3 + c.d) * (3 + c.d * 2)
  let done = rounds(c, 3 + c.d, () => {
    lock = false
    toppings = mix([
      '🍓',
      '🍒',
      '🥝',
      '🍊',
      '🍫',
      '🫐',
      '🍌',
      '🍇',
      '🍍',
      '🍑',
      '🍋',
      '🍪',
      '🍬',
      '🍎',
      '🥭',
      '🍐',
      '🍭',
      '🍩',
      '🍈',
      '🍉',
      '🌰',
      '🍡',
      '🎀',
      '⭐',
      '🧁',
      '🍮',
      '🥕',
      '🌸',
      '❤️',
      '🐻',
    ]).slice(0, 4 + c.d)
    recipe = seq(3 + c.d * 2, () => pick(toppings))
    added = []
    el.style.setProperty(
      '--icing',
      pick(['#ff8eaa', '#99614a', '#98c577', '#aa86e6', '#f7bc41', '#7cc4ee', '#fff3dc', '#ff7d5c']),
    )
    el.innerHTML = illustrate(
      '<div class="wish">' +
        recipe.join(' ') +
        '</div><div class="sponge"><span></span></div><div class="row toppings">' +
        toppings.map((x, i) => control(x, i)).join('') +
        '</div>',
    )
  })
  keys(el, c, (k) => {
    if (lock) return
    if (toppings[k] !== recipe[added.length]) {
      c.award(false, 0, 'つぎは ' + recipe[added.length])
      return
    }
    added.push(toppings[k])
    showPicture($('.sponge span'), added.join(''))
    tone(350 + added.length * 70)
    if (added.length === recipe.length) {
      lock = true
      done(true, 'できあがり！')
    }
  })
}

// Adventure games
function space(el, c) {
  let d = c.d,
    area = field(el, 'cosmos'),
    hero = sprite(area, varied('craft', ['🚀', '🛸', '🛰️', '🤖', '👽']), 42),
    prize = varied('prize', ['⭐', '💎', '🪐', '🌟', '🍭', '🌙']),
    rock = varied('rock', ['🪨', '☄️', '🧊', '👾']),
    up = false,
    y = 50,
    v = 0,
    next = 0,
    objects = []
  c.limit = 35
  c.goal = [80, 140, 200][d]
  c.progress(prize + ' を とろう')
  c.on(area, 'pointerdown', (e) => {
    if (e.isTrusted) area.setPointerCapture(e.pointerId)
    up = true
  })
  for (let type of ['pointerup', 'pointercancel', 'lostpointercapture']) c.on(area, type, () => (up = false))
  c.update = (dt) => {
    v = Math.max(-56, Math.min(56, v + (up ? -1 : 1) * dt * (110 + 30 * d)))
    y = Math.max(6, Math.min(93, y + v * dt))
    if (y === 6 || y === 93) v = 0
    place(hero, 19, y)
    if (next <= c.elapsed) {
      let center = 24 + rand(52)
      objects.push({
        x: 110,
        center,
        star: sprite(area, prize, 30),
        rocks: seq(2, () => sprite(area, rock, 44)),
      })
      next = c.elapsed + [2300, 1700, 1220][d] / c.pace
    }
    for (let o of objects) {
      o.x -= dt * [32, 43, 55][d] * c.pace
      place(o.star, o.x, o.center)
      o.rocks.forEach((b, i) => place(b, o.x, o.center + (i ? 1 : -1) * (25 - d * 4)))
      if (o.x <= 22 && !o.checked) {
        o.checked = true
        let gap = Math.abs(y - o.center)
        if (gap <= [17, 12, 9][d]) {
          c.award(true, 15)
          showPicture(o.star, '✨')
        } else if (Math.abs(gap - (25 - d * 4)) < 10) c.award(false)
        else c.award(true, 5, 'セーフ！')
      }
      if (o.x < -10) for (let b of [o.star, ...o.rocks]) b.remove()
    }
    objects = objects.filter((o) => o.x >= -10)
  }
}
const treasures = [
  '💎',
  '👑',
  '🪙',
  '🏺',
  '🦴',
  '🗝️',
  '🧭',
  '💍',
  '🎁',
  '🔮',
  '🏆',
  '🐚',
  '🧸',
  '🥇',
  '🪬',
  '⚓',
  '💰',
  '📿',
  '🪆',
  '🎖️',
  '🔔',
  '🪞',
  '📜',
  '⏳',
  '🧲',
  '🎻',
  '🍀',
  '🔦',
  '🦕',
  '🥈',
]
function dig(el, c) {
  let n = 4 + c.d,
    target,
    prize,
    lock
  let done = rounds(c, 3 + c.d, () => {
    lock = false
    target = rand(n * n)
    prize = varied('treasure', treasures)
    grid(
      el,
      n,
      seq(n * n, () => '🌱'),
      'dirt',
    )
  })
  taps(el, c, (i, b) => {
    if (lock || b.disabled) return
    c.moves++
    b.disabled = true
    let dist = Math.abs((i % n) - (target % n)) + Math.abs(Math.floor(i / n) - Math.floor(target / n))
    showPicture(b, dist || prize)
    b.style.background = dist > 3 ? '#cae4ff' : dist > 1 ? '#ffdf8a' : '#ff9e8c'
    tone(660 - dist * 40)
    if (!dist) {
      lock = true
      done(true, 'はっけん！', Math.max(3, 15 - el.querySelectorAll('button:disabled').length))
    }
  })
}
function tower(el, c) {
  let area = field(el, 'stack'),
    n = c.endless ? Infinity : 6 + c.d * 3,
    // Without an end, the pile slides down once it is seven blocks high.
    tall = c.endless ? 8 : 72 / n,
    pile = [],
    level = () => 88 - (c.hits - Math.max(0, c.hits - 7)) * tall,
    x = 50,
    last = 50,
    w = 48,
    t = 0,
    b,
    done = false
  c.goal = c.endless ? 100 : n * 10
  function block() {
    b = sprite(area, '', 16)
    b.classList.add('block')
    b.style.background = palette[c.hits % 7]
    b.style.width = w + '%'
    b.style.height = tall + '%'
    c.progress(c.endless ? c.hits + ' だん' : c.hits + ' / ' + n)
    t = 0
  }
  block()
  c.update = (dt) => {
    if (done || c.over) return
    t += dt * (1.6 + c.d * 0.7 + Math.min(c.hits, 30) * 0.065)
    x = 50 + Math.sin(t - 1.5) * (50 - w / 2)
    place(b, x, level())
  }
  c.on(area, 'pointerdown', () => {
    if (done || c.over) return
    let delta = Math.abs(last - x)
    if (c.hits && delta >= w) {
      c.award(false, 0, 'もういちど！')
      return
    }
    if (c.hits) {
      w = Math.max([32, 22, 13][c.d], w - delta * 0.4)
      x = (x + last) / 2
    }
    b.style.width = w + '%'
    place(b, x, level())
    last = x
    pile.push([b, x])
    c.award(true, delta < 5 ? 15 : 10, delta < 5 ? 'ぴったり！' : '')
    if (c.endless)
      pile = pile.filter(([o, px], i) => {
        const y = level() + (pile.length - i) * tall
        if (y < 100) place(o, px, y)
        else o.remove()
        return y < 100
      })
    if (c.hits === n) {
      done = true
      c.rating = c.miss === 0 ? 3 : c.miss <= 4 ? 2 : 1
      c.later(750, c.end)
    } else block()
  })
}
function pond(el, c) {
  const shore = varied('shore', [
    '🌷',
    '🌻',
    '🍄',
    '🏠',
    '🍓',
    '🎁',
    '🐌',
    '🦋',
    '👑',
    '⛺',
    '🍎',
    '🍰',
    '🏰',
    '🌈',
    '⭐',
    '🐞',
    '🐝',
    '🌼',
    '🌹',
    '🍒',
    '🧁',
    '💎',
    '🎈',
    '🚩',
    '🐤',
    '🐿️',
    '🐇',
    '🍀',
    '🦆',
    '🍉',
    '🌸',
  ])
  let n = 4 + c.d,
    at = n * n - 1,
    path = new Set([at]),
    j = at
  while (j) {
    let options = []
    if (j % n) options.push(j - 1)
    if (j >= n) options.push(j - n)
    j = pick(options)
    path.add(j)
  }
  let cells = grid(
    el,
    n,
    seq(n * n, (i) => (path.has(i) || rand(4) === 0 ? '🍃' : '💧')),
    'pondGrid',
  )
  showPicture(cells[0], shore)
  showPicture(cells[at], '🐸')
  c.progress(shore + ' まで いこう')
  taps(el, c, (i, b) => {
    if (!at || Math.abs((i % n) - (at % n)) + Math.abs(Math.floor(i / n) - Math.floor(at / n)) !== 1) return
    if (b.querySelector('img')?.alt === '💧') {
      c.award(false, 0, 'はっぱに のろう！')
      return
    }
    showPicture(cells[at], '🍃')
    showPicture(b, '🐸')
    at = i
    c.moves++
    tone(360 + c.moves * 20)
    if (!i) {
      c.award(true, 100)
      cleared(c, (n - 1) * 2)
    }
  })
}
function lights(el, c) {
  let n = c.d + 3,
    a = seq(n * n, () => true),
    path = new Set(),
    finished = false
  let cells = grid(el, n, a, 'lights')
  function toggle(i) {
    for (let j of [i, i - 1, i + 1, i + n, i - n])
      if (j >= 0 && j < n * n && Math.abs((i % n) - (j % n)) <= 1) a[j] = !a[j]
    if (path.has(i)) path.delete(i)
    else path.add(i)
  }
  let initial = 2 + 2 * c.d
  mix(seq(n * n))
    .slice(0, initial)
    .forEach(toggle)
  if (a.every(Boolean)) toggle(0)
  function paint() {
    cells.forEach((b, i) => {
      showPicture(b, a[i] ? '💡' : '🌑')
      b.className = a[i] ? 'bright' : ''
    })
    c.progress('あと ' + a.filter((x) => !x).length + 'こ')
  }
  paint()
  el.insertAdjacentHTML('beforeend', illustrate(control('💡 ヒント', 'hint', 'mini')))
  keys(el, c, () => {
    if (!finished) cells[[...path][0]].classList.add('selected')
  })
  taps(el, c, (i) => {
    if (finished) return
    toggle(i)
    paint()
    tone(430)
    c.moves++
    if (a.every(Boolean)) {
      finished = true
      c.award(true, 100)
      cleared(c, initial)
    }
  })
}
function pipes(el, c) {
  let n = 3 + c.d,
    dirs = [1, 2, 4, 8],
    offset = [-n, 1, n, -1],
    at = 0,
    masks = seq(n * n, () => 0),
    done = false
  while (at < n * n - 1) {
    let dir = at % n === n - 1 ? 2 : at >= n * (n - 1) ? 1 : pick([1, 2])
    masks[at] |= dirs[dir]
    at += offset[dir]
    masks[at] |= dirs[(dir + 2) % 4]
  }
  let rotate = (x) => ((x * 2) % 16) + (x >> 3)
  let tiles = masks.map((x) => {
    let a = x || pick([3, 5])
    for (let i = rand(4); i; i--) a = rotate(a)
    return a
  })
  let cells = grid(el, n, tiles, 'pipeGrid')
  function flow() {
    let wet = new Set([0])
    for (let i of wet)
      dirs.forEach((bit, j) => {
        let k = i + offset[j]
        if (tiles[i] & bit && Math.abs((k % n) - (i % n)) <= 1 && tiles[k] & dirs[(j + 2) % 4]) wet.add(k)
      })
    return wet
  }
  if (flow().has(at)) tiles[0] = 8
  function paint() {
    let wet = flow()
    cells.forEach((b, i) => {
      let color = wet.has(i) ? '#008dda' : '#8798a8'
      b.innerHTML = illustrate(
        svg(
          draw(4, (j) =>
            tiles[i] & dirs[j] ? group(30, 30, path('M0 0V-30', 'none', color, 11), 1, j * 90) : '',
          ) + oval(30, 30, 6, color),
          60,
          60,
        ) + (i === 0 ? '<small>💧</small>' : i === at ? '<small>🌷</small>' : ''),
      )
    })
    c.progress('💧 → 🌷')
    if (wet.has(at)) {
      done = true
      c.award(true, 100)
      cleared(c, n * 4)
    }
  }
  paint()
  el.insertAdjacentHTML('beforeend', illustrate(control('💡 ヒント', 'hint', 'mini')))
  keys(el, c, () => {
    if (!done) {
      let i = masks.findIndex((x, i) => x && x !== tiles[i])
      if (i >= 0) {
        cells[i].classList.add('selected')
        c.later(850, () => cells[i].classList.remove('selected'))
      }
    }
  })
  taps(el, c, (i) => {
    if (!done) {
      tiles[i] = rotate(tiles[i])
      c.moves++
      tone(350)
      paint()
    }
  })
}

// Everyday play
function shop(el, c) {
  let n = 3 + c.d,
    items,
    order,
    lock
  c.tries = (3 + c.d) * (2 + c.d)
  let done = rounds(c, 3 + c.d, () => {
    lock = false
    items = mix(words.filter((x) => [0, 6].includes(x.type))).slice(0, n * 3)
    order = mix(items).slice(0, 2 + c.d)
    el.innerHTML = illustrate(
      '<div class="wish">📝 ' +
        order.map((w) => w.pic).join(' ') +
        '</div><div id="shelf"></div>' +
        control('メモを みる', 'show', 'mini'),
    )
    grid(
      $('#shelf'),
      n,
      items.map((w) => w.pic),
      'shelf',
    )
    let note = $('.wish')
    if (c.d)
      c.later(c.d === 1 ? 4000 : 2300, () => {
        if (note.isConnected) showPicture(note, '🛒 あと ' + order.length + 'こ')
      })
  })
  keys(el, c, () => {
    if (!lock) {
      showPicture($('.wish'), '📝 ' + order.map((w) => w.pic).join(' '))
      c.moves++
    }
  })
  taps(el, c, (i, b) => {
    if (lock || b.disabled) return
    if (!order.includes(items[i])) {
      c.award(false)
      return
    }
    b.disabled = true
    showPicture(b, '🛒')
    order.splice(order.indexOf(items[i]), 1)
    tone(600)
    showPicture(
      $('.wish'),
      c.d ? '🛒 あと ' + order.length + 'こ' : '📝 ' + order.map((w) => w.pic).join(' '),
    )
    if (!order.length) {
      lock = true
      done(true, 'そろった！')
    }
  })
}
const goods = [
  '🍞',
  '🎁',
  '🍪',
  '🧁',
  '🍎',
  '🧃',
  '🍫',
  '🍙',
  '🥕',
  '🍩',
  '🧸',
  '✏️',
  '📕',
  '🎈',
  '⚽',
  '🌷',
  '🍓',
  '🍭',
  '🧦',
  '🍕',
  '🥚',
  '🧀',
  '🔔',
  '☂️',
  '🥛',
  '🍌',
  '📏',
  '🪁',
  '🍰',
  '🥨',
]
function cash(el, c) {
  let coins = [
      [1, 5, 10],
      [1, 5, 10, 50, 100],
      [1, 5, 10, 50, 100, 500],
    ][c.d],
    price,
    total,
    lock
  c.tries = 4 + c.d
  function paint() {
    $('.amount').textContent = total + ' えん'
  }
  let done = rounds(c, 4 + c.d, () => {
    lock = false
    total = 0
    price = 1 + rand([15, 150, 890][c.d])
    el.innerHTML = illustrate(
      '<div class="big">' +
        varied('goods', goods) +
        '</div><h2>' +
        price +
        ' えん</h2><div class="amount"></div><div class="row coins">' +
        coins.map((n) => control(n, n)).join('') +
        '</div>' +
        control('↻ やりなおす', 'reset', 'mini'),
    )
    paint()
  })
  keys(el, c, (k) => {
    if (lock) return
    if (k === 'reset') total = 0
    else {
      total += Number(k)
      tone(630)
      c.moves++
    }
    if (total > price) {
      c.award(false, 0, 'おおいよ')
      total -= Number(k)
    }
    paint()
    if (total === price) {
      lock = true
      done(true, 'ぴったり！')
    }
  })
}
function garden(el, c) {
  let n = c.d + 2,
    tools = ['💧', '☀️', '🌱', '🪱'].slice(0, n),
    stage = seq(n, () => 0),
    needs = seq(n, () => 0),
    selected = 0,
    goal = 3 + c.d,
    crops = mix([
      '🌻',
      '🌷',
      '🌹',
      '🌼',
      '🌺',
      '🌸',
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
      '🍠',
      '🧅',
      '🥦',
      '🥬',
      '🫑',
      '🍈',
      '🫘',
      '🌾',
      '🪻',
      '🍋',
      '🍑',
      '🍎',
      '🥝',
    ]).slice(0, n)
  c.goal = n * goal * 10
  el.innerHTML = illustrate(
    '<div class="row plants">' +
      draw(n, (i) => control('', i)) +
      '</div><div class="row gear">' +
      tools.map((x, i) => control(x, i + 'g', i === 0 ? 'selected' : '')).join('') +
      '</div>',
  )
  let pots = [...el.querySelectorAll('.plants button')]
  function paint() {
    pots.forEach((b, i) => {
      b.disabled = stage[i] === goal
      b.innerHTML = illustrate(
        '<small>' +
          (b.disabled ? '✨' : tools[needs[i]]) +
          '</small><br>' +
          (b.disabled ? crops[i] : stage[i] === 0 ? '🪴' : stage[i] === 1 ? '🌱' : '🌿') +
          '<br><small>' +
          stage[i] +
          '/' +
          goal +
          '</small>',
      )
    })
    c.progress('おせわ ' + c.hits + ' / ' + n * goal)
  }
  paint()
  keys(el, c, (k, b) => {
    if (k.endsWith('g')) {
      el.querySelector('.selected').classList.remove('selected')
      selected = parseInt(k)
      b.classList.add('selected')
      return
    }
    let i = +k
    if (needs[i] !== selected) {
      c.award(false, 0, tools[needs[i]] + ' が ほしいよ')
      return
    }
    stage[i]++
    needs[i] = (needs[i] + 1 + rand(n - 1)) % n
    c.award()
    paint()
    if (stage.every((x) => x === goal)) {
      c.rating = c.miss <= 1 ? 3 : c.miss <= n ? 2 : 1
      c.later(950, c.end)
    }
  })
}
const litter = [
  '🥫',
  '🛍️',
  '🧴',
  '🥤',
  '🧦',
  '🩴',
  '📦',
  '🍾',
  '🧃',
  '🥢',
  '🪥',
  '🔋',
  '📰',
  '🥡',
  '👟',
  '🧻',
  '🪣',
  '📎',
  '👓',
  '🧤',
  '🪑',
  '🥄',
  '🍴',
  '🕯️',
  '💡',
  '🖍️',
  '🧢',
  '🎈',
  '⚽',
  '👕',
]
function cleanSea(el, c) {
  let d = c.d,
    area = field(el, 'ocean'),
    items = [],
    n = 6 + 3 * d
  c.goal = n * 10
  c.progress('あと ' + n + 'こ')
  function spawn(trash) {
    let b = sprite(
      area,
      pick(trash ? litter : ['🐠', '🐙', '🐢', '🐡', '🦀', '🐬', '🦑', '🐳', '🦞', '🦭', '🐟', '🦈']),
      d === 2 ? 34 : 43,
    )
    let i = items.length
    items.push({
      b,
      trash,
      x: 12 + (i % 4) * 25,
      y: 10 + Math.floor(i / 4) * 18,
    })
  }
  mix(seq(n + 3 + d, (i) => i < n)).forEach(spawn)
  c.update = () => {
    // Neighbours drift together, so an animal never covers the rubbish beside it.
    let t = c.elapsed / [1500, 1000, 650][d]
    for (let o of items) place(o.b, o.x + Math.sin(t + o.y) * 5, o.y + Math.sin(t * 0.8) * 4)
  }
  c.on(area, 'pointerdown', (e) => {
    let o = items.find((x) => x.b === e.target)
    if (!o || c.hits === n) return
    c.award(o.trash)
    if (o.trash) {
      items.splice(items.indexOf(o), 1)
      o.b.remove()
      c.progress('あと ' + (n - c.hits) + 'こ')
    }
    if (c.hits === n) {
      c.rating = c.miss === 0 ? 3 : c.miss < 3 ? 2 : 1
      c.later(600, c.end)
    }
  })
}
function cook(el, c) {
  let side, t, lock, quality, heat, topping
  el.innerHTML = illustrate(
    '<div class="wish"></div><div class="pan"><div>🥞</div></div><div class="heat"><i></i></div>' +
      control('かえす', 'flip', 'primary'),
  )
  let done = rounds(c, 3 + c.d, () => {
    side = 0
    t = 0
    quality = 0
    heat = varied('heat', [0.82, 0.94, 1, 1.12, 1.2])
    topping = varied('topping', [
      '🍓',
      '🍌',
      '🫐',
      '🍫',
      '🍨',
      '🍯',
      '🍒',
      '🥝',
      '🍑',
      '🧀',
      '🥚',
      '🍋',
      '🍇',
      '🍍',
      '🍎',
      '🍊',
      '🍉',
      '🥭',
      '🍪',
      '🍬',
      '🍭',
      '🧁',
      '🍮',
      '🌰',
      '🥜',
      '🫘',
      '🌸',
      '🧈',
      '🥓',
      '🍅',
    ])
    showPicture($('.wish'), varied('diner', themes[0]) + ' 「' + topping + ' のせてね」')
    lock = false
    el.querySelector('button').textContent = 'かえす'
  })
  c.update = (dt) => {
    if (lock) return
    t += (dt * heat) / [3.1, 2.45, 1.95][c.d]
    let value = Math.min(t, 1)
    $('.pan div').style.background = 'hsl(34 85% ' + (94 - value * 69) + '%)'
    showPicture($('.pan div'), t < 0.51 ? '🥚' : t < 0.82 ? '😋' : '😮')
    $('.heat i').style.left = value * 97 + '%'
  }
  keys(el, c, (k, b) => {
    if (lock) return
    if (t >= 0.51 && t < 0.82) quality++
    if (!side) {
      side = 1
      t = 0
      b.textContent = 'おさらに のせる'
      tone(600)
    } else {
      lock = true
      showPicture($('.pan div'), '🥞' + topping)
      done(quality > 0, ['つぎこそ！', 'いいね！', 'ふわふわ！'][quality], quality * 6)
    }
  })
}
function train(el, c) {
  let n = 4 + c.d,
    stopCount = 3 + c.d * 2,
    engine = varied('engine', ['🚂', '🚃', '🚄', '🚅', '🚇', '🚋', '🚝', '🚈', '🚞', '🚆', '🚊', '🚉']),
    at = 0,
    stops = mix(seq(n * n - 1, (i) => i + 1)).slice(0, stopCount),
    index = 0
  let cells = grid(
    el,
    n,
    seq(n * n, () => ''),
    'rail',
  )
  let par = 0
  function distance(a, b) {
    return Math.abs((a % n) - (b % n)) + Math.abs(Math.floor(a / n) - Math.floor(b / n))
  }
  stops.forEach((x, i) => (par += distance(i ? stops[i - 1] : 0, x)))
  function paint() {
    cells.forEach((b, i) => {
      let j = stops.indexOf(i)
      showPicture(b, i === at ? engine : j >= index ? j + 1 : '')
      b.className = j === index && index < stopCount ? 'station' : distance(i, at) === 1 ? 'near' : ''
    })
    c.progress(index === stopCount ? 'しゅうてん！' : 'つぎは ' + (index + 1) + ' ばんえき')
  }
  paint()
  taps(el, c, (i) => {
    if (index === stopCount || distance(i, at) !== 1) return
    at = i
    c.moves++
    tone(300, 0.09)
    if (stops[index] === at) {
      index++
      c.award()
      if (index === stopCount) cleared(c, par)
    }
    paint()
  })
}
