const pick = (a) => a[Math.floor(Math.random() * a.length)]
const rand = (n) => Math.floor(Math.random() * n)
function mix(a) {
  let b = [...a]
  for (let i = b.length - 1; i; i--) {
    let j = rand(i + 1)
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const games = [
  ['fruit', '🍓', 'くだものキャッチ', 'くだものを あつめよう！', 'かごを よこに うごかすよ', moving],
  ['balloon', '🎈', 'ふうせんポンポン', 'ふうせんを わろう！', 'ねらって タッチ！', moving],
  ['mole', '🐹', 'もぐらたたき', 'もぐらを つかまえよう！', 'ほかの どうぶつは おともだちだよ', moles],
  ['fish', '🐟', 'さかなつり', 'うみで おさかなを つろう！', 'さかなを タッチ！', moving],
  ['run', '🏃', 'ジャンプランナー', 'じゃまものを よけて コインを とろう！', 'タッチで ジャンプ！', runner],
  ['stop', '🎯', 'ストップタイミング', 'ほしを みどりで とめよう！', 'みどりの ところで タッチ', timing],
  ['beat', '🥁', 'リズムタップ', 'おんぷに あわせて たたこう！', 'わっかに きたら タッチ', rhythm],
  ['swap', '🧩', 'スワップパズル', 'ばらばらの えを もどそう！', '２まい タッチで いれかえ', swap],
  ['maze', '🌀', 'めいろ', 'ゴールの えまで いこう！', 'がめんの どこでも ゆびを うごかすと すすむよ', maze],
  ['search', '🔍', 'さがしもの', 'おなじ えは どれかな？', 'みつけたら タッチ', search],
  ['diff', '👀', 'まちがいさがし', 'ふたつの えを くらべよう！', 'ちがう ところを タッチ', difference],
  ['shadow', '🐾', 'かげあわせ', 'この かげは なあに？', 'おなじ かたちを えらぼう', quiz],
  ['sort', '🧺', 'なかまわけ', 'なかまを あつめよう！', 'あう はこに いれよう', sortGame],
  ['pattern', '🔺', 'パターンつづき', 'つぎに くるのは なあに？', 'ならびを みて えらぼう', quiz],
  ['count', '🔢', 'かずかぞえ', 'ぜんぶで いくつ？', 'かぞえたら タッチで しるし', quiz],
  ['math', '➕', 'けいさんチャレンジ', 'けいさんしてみよう！', 'こたえを えらぼう', quiz],
  ['kana', '🔤', 'もじあそび', 'ことばで あそぼう！', 'あう もじを えらぼう', quiz],
  ['clock', '⏰', 'とけいクイズ', 'なんじ かな？', 'はりを みて えらぼう', quiz],
  ['pairs', '🐰', 'カードあわせ', 'おなじ えを みつけよう！', '２まいずつ めくるよ', pairs],
  [
    'echo',
    '🎵',
    'おとまね・いろまね',
    'ひかる じゅんばんを おぼえよう！',
    'おなじ じゅんに タッチ',
    echoGame,
  ],
  ['map', '🗾', 'とどうふけんパズル', 'にほんちずを つくろう！', 'ピースを おして ちずに おこう', mapGame],
  ['pref', '🏯', 'とどうふけんクイズ', 'にほんを たびしよう！', 'ばしょや なまえを あてよう', quiz],
  ['flag', '🚩', 'こっきあてゲーム', 'せかいを たびしよう！', 'こっきや くにを あてよう', quiz],
  ['abc', '🔠', 'アルファベットあそび', 'ABCで あそぼう！', 'もじを みて えらぼう', quiz],
  ['english', '🍎', 'えいごことばクイズ', 'えいごで なんていう？', 'きいたり ならべたり しよう', quiz],
  ['listen', '🎧', 'えいごリスニング＆フレーズ', 'えいごを きいてみよう！', 'おとや もじで えらぼう', quiz],
].map(([id, emoji, title, description, howTo, fn], i) => ({
  id,
  emoji,
  title,
  description,
  howTo,
  i,
  s: i,
  cat: i < 7 ? 1 : i < 14 ? 2 : i < 18 ? 3 : i < 20 ? 4 : 5,
  mount(el, c) {
    c.id = id
    fn(el, c)
    return () => el.replaceChildren()
  },
}))
function grid(el, n, items, cls = '') {
  el.innerHTML = illustrate(
    `<div class="grid ${cls}" style="--n:${n}">${items.map((item, i) => `<button data-i="${i}">${item}</button>`).join('')}</div>`,
  )
  return [...el.querySelectorAll('[data-i]')]
}
function taps(el, c, fn) {
  c.on(el, 'click', (e) => {
    let b = e.target.closest('[data-i]')
    if (b) fn(+b.dataset.i, b)
  })
}
function field(el, cls = '') {
  el.innerHTML = illustrate('<div class="field ' + cls + '"></div>')
  el.firstChild.innerHTML = backdrop(cls)
  return el.firstChild
}
function sprite(area, html, size) {
  let b = document.createElement('button')
  b.innerHTML = illustrate(html)
  b.className = 'sprite'
  b.style.fontSize = size + 'px'
  area.append(b)
  return b
}
function place(b, x, y) {
  b.style.left = x + '%'
  b.style.top = y + '%'
}
// Leave room for a finger below the thing it moves.
function touchZone(area) {
  area.insertAdjacentHTML('beforeend', '<div class="zone">← ゆびは ここ →</div>')
}
// Move by the distance the finger travels. A tap without a drag jumps there.
function slide(area, c, get, set) {
  let last = null,
    start,
    moved
  let width = () => area.getBoundingClientRect().width
  c.on(area, 'pointerdown', (e) => {
    if (e.isTrusted && !e.isPrimary) return
    if (e.isTrusted) area.setPointerCapture(e.pointerId)
    start = last = e.clientX
    moved = false
  })
  c.on(area, 'pointermove', (e) => {
    if (last === null || !e.buttons || (e.isTrusted && !e.isPrimary)) return
    if (Math.abs(e.clientX - start) > 5) moved = true
    if (moved) set(get() + ((e.clientX - last) * 120) / width())
    last = e.clientX
  })
  c.on(area, 'pointerup', (e) => {
    if (last === null || (e.isTrusted && !e.isPrimary)) return
    if (!moved) set(localX(e, area))
    last = null
  })
  c.on(area, 'pointercancel', () => (last = null))
}
const balloonColors = {
  '🔴': '#ff425b',
  '🔵': '#3b83ff',
  '🟡': '#ffcb1f',
  '🟠': '#ff8528',
  '🟢': '#35b866',
  '🟣': '#9a5be0',
  '🟤': '#9a6242',
}
function moving(el, c) {
  let { id, d } = c,
    fruit = id === 'fruit',
    fishMode = id === 'fish'
  let area = field(el, fishMode ? 'ocean' : ''),
    items = [],
    next = 0,
    change = 0,
    target = 0,
    basket,
    x = 50
  let icons = fruit
    ? mix(themes[1]).slice(0, 5 + d * 2)
    : fishMode
      ? mix([
          '🐠',
          '🐟',
          '🐡',
          '🐙',
          '🦀',
          '🐬',
          '🐢',
          '🦑',
          '🦞',
          '🦈',
          '🐋',
          '🦭',
          '🐳',
          '🦐',
          '🐚',
          '🐧',
        ]).slice(0, 3 + d)
      : mix(Object.keys(balloonColors)).slice(0, 4)
  c.limit = !d && id === 'balloon' ? 30 : 45
  c.goal = (fruit ? [14, 21, 30] : [16, 18, 24])[d] * 10
  if (fruit) {
    basket = sprite(area, '🧺', 64)
    let carry = (a) => {
      x = Math.max(6, Math.min(94, a))
      place(basket, x, 74)
    }
    carry(x)
    touchZone(area)
    slide(area, c, () => x, carry)
    c.on(document, 'keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight'].includes(e.key)) carry(x + (e.key === 'ArrowLeft' ? -9 : 9))
    })
    c.progress(d ? '🌶️ は よけよう' : '🍓 あつめよう')
  } else
    c.on(area, 'pointerdown', (e) => {
      let it = items.find((o) => o.b.contains(e.target))
      if (!it || it.gone) return
      it.gone = true
      c.award(!d || it.i === target, fishMode && it.small ? 20 : 10)
      showPicture(it.b, '✨')
      c.later(170, () => it.b.remove())
    })
  c.update = (dt) => {
    if (!fruit && c.elapsed >= change) {
      items.forEach((o) => (o.old = true))
      target = (target + 1 + rand(icons.length - 1)) % icons.length
      change = d === 2 ? c.elapsed + 9000 : Infinity
      c.progress(d ? icons[target] + ' を タッチ！' : 'ぜんぶ OK！')
    }
    if (c.elapsed >= next) {
      next = c.elapsed + (fruit ? [1650, 1060, 740] : [1280, 820, 570])[d] / c.pace
      let i = fruit && rand(10) < d * 1.5 ? -1 : !fruit && rand(2) ? target : rand(icons.length)
      let small = fishMode && d && rand(2),
        dir = fishMode && d === 2 && rand(2) ? 1 : -1
      if (fruit && i >= 0 && rand(8) === 0) i = icons.length
      let icon = i < 0 ? '🌶️' : icons[i] || '⭐'
      let b = sprite(
        area,
        id === 'balloon' ? svg(group(40, 39, balloon(balloonColors[icon])), 80, 112) : icon,
        small ? 37 : fruit ? 46 : [62, 52, 45][d],
      )
      if (dir === 1) b.style.transform = 'translate(-50%,-50%) scaleX(-1)'
      items.push({
        b,
        i,
        x: fishMode ? (dir === 1 ? -6 : 106) : 10 + rand(81),
        y: fruit ? -3 : fishMode ? 16 + rand(69) : 106,
        dir,
        small,
      })
    }
    items = items.filter((o) => {
      if (o.gone) return false
      let v = [23, 34, 48][d] * dt * (fruit ? 0.83 : 1) * c.pace
      if (fishMode) o.x += v * o.dir
      else o.y += fruit ? v : -v
      place(o.b, o.x, o.y + (fishMode && d === 2 ? Math.sin(o.x / 12) * 8 : 0))
      if (fruit && o.y >= 66 && o.y < 78 && Math.abs(x - o.x) < [17, 14, 12][d]) {
        c.award(o.i !== -1, o.i === icons.length ? 30 : 10, o.i === icons.length ? '⭐ +30！' : '')
        o.b.remove()
        return false
      }
      if (o.y > (fruit ? 90 : 112) || o.y < -12 || o.x < -12 || o.x > 112) {
        o.b.remove()
        if (fruit && o.i !== -1) c.streak = 0
        // Without a time limit, letting a good one go costs a heart.
        if (c.endless && (fruit ? o.i !== -1 && o.i !== icons.length : !d || (o.i === target && !o.old)))
          c.award(false, 0, fruit ? 'おとした！' : 'にげちゃった！')
        return false
      }
      return true
    })
  }
}
function moles(el, c) {
  let d = c.d,
    n = d === 2 ? 4 : 3,
    buttons = grid(
      el,
      n,
      seq(n * 3, () => ''),
      'holes',
    )
  c.limit = d ? 45 : 30
  c.goal = [130, 230, 370][d]
  const guest = varied('guest', [
    '🐰',
    '🐱',
    '🐶',
    '🐥',
    '🐼',
    '🦊',
    '🐸',
    '🐷',
    '🐭',
    '🐮',
    '🐯',
    '🦁',
    '🐨',
    '🐻',
    '🐵',
    '🐔',
    '🐧',
    '🦉',
    '🐺',
    '🦄',
    '🐴',
    '🐣',
    '🦆',
    '🐲',
    '👻',
    '🤖',
    '⛄',
    '🦝',
    '🐗',
    '👽',
  ])
  c.progress(d ? guest + ' は おともだち' + (d === 2 ? '　⭐ 30てん' : '') : 'もぐらを タッチ')
  function show() {
    let b = pick(buttons.filter((b) => !b.innerHTML))
    if (b) {
      let type = rand(10),
        friend = d && type < 2,
        bonus = d === 2 && type === 9
      b.innerHTML = illustrate(
        friend ? guest : svg(group(60, 53, mole()) + (bonus ? star(60, 18, 17) : ''), 120, 100),
      )
      b.dataset.points = friend ? 0 : bonus ? 30 : 10
      c.later([2100, 1280, 910][d] / c.pace, () => {
        const missed = +b.dataset.points > 0
        if (missed) c.streak = 0
        b.innerHTML = ''
        delete b.dataset.points
        if (missed && c.endless) c.award(false, 0, 'にげちゃった！')
      })
    }
    c.later([1250, 740, 480][d] / c.pace, show)
  }
  taps(el, c, (i, b) => {
    if (b.dataset.points === undefined) return
    c.award(+b.dataset.points > 0, +b.dataset.points)
    delete b.dataset.points
    showPicture(b, '✨')
  })
  show()
}
function runner(el, c) {
  const d = c.d,
    area = field(el, 'track'),
    hero = sprite(
      area,
      varied('hero', [
        '🐇',
        '🐕',
        '🐈',
        '🐎',
        '🐖',
        '🐑',
        '🦌',
        '🦓',
        '🐘',
        '🦏',
        '🐄',
        '🐐',
        '🐫',
        '🦒',
        '🦘',
        '🦔',
        '🐿️',
        '🐏',
        '🐃',
        '🐓',
        '🦃',
        '🐁',
        '🐅',
        '🐆',
        '🦡',
        '🐂',
        '🦙',
        '🦨',
        '🐒',
        '🦣',
      ]),
      43,
    )
  hero.style.transform = 'translate(-50%,-50%) scaleX(-1)'
  const obstacles = varied('run', [
    ['🪨', '🌵'],
    ['🍄', '🪵'],
    ['🪣', '🚧'],
    ['🧊', '⛄'],
    ['🛢️', '🪣'],
    ['🌳', '🪨'],
    ['🎃', '📦'],
    ['🐌', '🍄'],
    ['🧱', '🚧'],
    ['🧸', '🎁'],
  ])
  let h = 0,
    v = 0,
    jumps = 0,
    dist = 0,
    next = 88,
    objects = [],
    slow = 0,
    lives = 3
  c.goal = [80, 130, 200][d]
  function jump() {
    if (jumps < (d === 2 ? 2 : 1)) {
      v = 116
      jumps++
      tone(440)
    }
  }
  c.on(area, 'pointerdown', jump)
  c.on(document, 'keydown', (e) => {
    if (e.code === 'Space' && !e.repeat) jump()
  })
  c.update = (dt) => {
    if (c.over) return
    let dx = [34, 50, 67][d] * dt * (slow > c.elapsed ? 0.55 : 1) * (1 + (c.pace - 1) * 0.6)
    dist += dx
    v -= 245 * dt
    h = Math.max(0, h + v * dt)
    if (!h) v = jumps = 0
    place(hero, 16, 75 - h)
    if (next < dist + 105) {
      for (let coin of [true, false])
        objects.push({
          b: sprite(area, coin ? '🪙' : pick(obstacles), coin ? 28 : 39),
          x: next - dist + (coin ? 0 : 3),
          coin,
          y: coin ? (d === 2 && rand(2) ? 42 : 19 + rand(9)) : 0,
        })
      next += [81, 85, 78][d] + rand(25)
    }
    for (let o of objects) {
      o.x -= dx
      place(o.b, o.x, 75 - o.y)
      if (o.done) continue
      if (Math.abs(o.x - 16) < 8 && Math.abs(o.y - h) < (o.coin ? 12 : 9)) {
        o.done = true
        o.b.remove()
        if (o.coin) c.award()
        else {
          slow = c.elapsed + 700
          if (d && !c.endless) lives--
          c.award(false, 0, c.endless ? 'ぶつかった！' : d ? 'あと ' + lives + ' かい' : 'ゆっくり')
        }
      } else if (o.x < 6) {
        if (!o.coin) c.award(true, 5, 'ジャンプ！')
        o.done = true
        o.b.remove()
      }
    }
    objects = objects.filter((o) => !o.done)
    c.progress(
      c.endless
        ? Math.floor(dist / 10) + ' m'
        : (d ? '❤️'.repeat(lives) : '🏁') + ' ' + Math.floor(dist / 15) + '%',
    )
    if (!c.endless && (!lives || dist >= 1500)) {
      if (!lives) c.rating = dist >= 750 ? 2 : 1
      c.end()
    }
  }
}
function timing(el, c) {
  let d = c.d,
    total = [5, 8, 10][d],
    count = 0,
    x = 0,
    center,
    width,
    locked = false,
    t = 0
  c.goal = total * 10
  el.innerHTML = illustrate(
    '<h2>みどりで とめよう！</h2><div class="meter"><i></i><b>⭐</b></div><button class="primary">ストップ！</button>',
  )
  function reset() {
    center =
      d === 2
        ? 18 + rand(65)
        : d
          ? varied('timing', [28, 40, 50, 60, 72])
          : varied('timingEasy', [41, 50, 59])
    width = [Math.max(16, 40 - (c.endless ? count : 0)), Math.max(11, 27 - count), 14][d]
    $('.meter i').style.cssText = 'left:' + (center - width / 2) + '%;width:' + width + '%'
    c.progress(c.endless ? count + 1 + ' かいめ' : count + 1 + ' / ' + total)
    locked = false
    t = 0
  }
  reset()
  c.update = (dt) => {
    if (!locked) {
      t += dt * [1.4, 2 + Math.min(count, 12) * 0.16, 3.7][d] * c.pace
      x = 50 - 47 * Math.cos(t)
      $('.meter b').style.left = x + '%'
    }
  }
  c.on(el, 'pointerdown', () => {
    if (locked) return
    locked = true
    let a = Math.abs(x - center)
    c.award(a <= width / 2, d === 2 && a < 3 ? 15 : 10)
    c.later(680, ++count === total && !c.endless ? c.end : reset)
  })
}
function rhythm(el, c) {
  let d = c.d,
    area = field(el, 'music'),
    beats = [],
    time = 2200,
    n = [24, 40, 46][d],
    windowMs = [340, 205, 145][d]
  area.innerHTML += '<div class="ring"></div><strong>ここで タップ！</strong>'
  c.goal = n * 10
  let [name, melody, beatsPerNote] = varied('tunes', tunes)
  c.progress('🎵 ' + name)
  for (let i = 0; i < n; i++) {
    let b = sprite(area, '🎵', 40)
    place(b, 50, -15)
    beats.push({ time, b, pitch: notes[melody[i % melody.length]] })
    // Traditional songs bring one length per note, so their own rhythm is kept.
    const known = beatsPerNote.length === melody.length,
      beat = beatsPerNote[i % beatsPerNote.length]
    time += known
      ? Math.max([950, 510, 350][d], beat * [1000, 780, 610][d])
      : d === 2
        ? Math.max(350, beat * 570 + (i % 8 === 7 ? 380 : 0))
        : d
          ? Math.max(510, beat * 750)
          : 1100 + Number(melody[0]) * 45
  }
  c.limit = Math.ceil(time / 1000) + 1
  c.update = () => {
    for (let beat of beats) {
      let delta = beat.time - c.elapsed
      place(beat.b, 50, 73 - delta / [25, 19, 14][d])
      if (!beat.played && delta <= 0) {
        beat.played = true
        tone(beat.pitch, 0.18)
      }
      if (delta < -windowMs) {
        beat.b.remove()
        c.streak = 0
      }
    }
    beats = beats.filter((b) => b.b.isConnected)
  }
  c.on(area, 'pointerdown', () => {
    let b = beats[0]
    if (!b) return
    let a = Math.abs(b.time - c.elapsed)
    if (a <= windowMs) {
      if (!b.played) tone(b.pitch, 0.18)
      b.b.remove()
      beats.shift()
      c.award(true, a < 80 ? 15 : 10, a < 80 ? 'ぴったり！' : 'いいね！')
    } else c.award(false, 0, 'もうすこし')
  })
}

// Finish puzzles with a small efficiency bonus.
function cleared(c, par) {
  let extra = Math.max(0, c.moves - par)
  c.score += Math.max(0, 50 - extra * 3 - Math.floor(c.elapsed / 4000))
  c.rating = extra <= par * 0.5 ? 3 : extra <= par * 1.5 ? 2 : 1
  c.later(650, c.end)
}
function swap(el, c) {
  let n = c.d + 2,
    arr = mix(seq(n * n)),
    from = null,
    done = false
  if (arr.every((x, i) => x === i)) arr.reverse()
  let mascot = varied('swap', [
    bunny(),
    berry(),
    fish(),
    mole(),
    apple(),
    globe(),
    ...[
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
    ].map((token) => '<image href="' + pictureURL(token) + '" x="-60" y="-60" width="120" height="120"/>'),
  ])
  let bg = pick(colors)
  let scene = svg(
    '<rect width="240" height="240" fill="' +
      bg +
      '"/>' +
      puff(46, 47) +
      puff(180, 79) +
      oval(120, 240, 180, '#88da71', 73) +
      group(119, 126, mascot, 1.74) +
      puff(191, 134, 0.6) +
      group(43, 181, apple(), 0.6) +
      star(205, 42, 23) +
      star(196, 195, 25) +
      star(31, 110, 14),
    240,
    240,
  )
  el.innerHTML = illustrate('<div class="sample">' + scene + '</div><div id="tiles"></div>')
  let buttons = grid($('#tiles'), n, arr, 'tiles')
  el.insertAdjacentHTML('beforeend', illustrate('<button id="numbers" class="mini">💡 ばんごう</button>'))
  c.on($('#numbers'), 'click', () => $('.tiles').classList.toggle('numbered'))
  function paint() {
    buttons.forEach((b, i) => {
      b.innerHTML = scene.replace(
        '0 0 240 240',
        [((arr[i] % n) * 240) / n, (Math.floor(arr[i] / n) * 240) / n, 240 / n, 240 / n].join(' '),
      )
      b.dataset.order = arr[i] + 1
      b.className = i === from ? 'selected' : arr[i] === i ? 'placed' : ''
    })
    c.progress(c.moves + ' て')
  }
  paint()
  taps(el, c, (i) => {
    if (done) return
    if (from === null) from = i
    else {
      if (i !== from) {
        ;[arr[i], arr[from]] = [arr[from], arr[i]]
        c.moves++
        tone(420)
        if (arr[i] === i || arr[from] === from) c.award()
      }
      from = null
    }
    paint()
    if (arr.every((x, j) => x === j)) {
      done = true
      c.score = 100
      cleared(c, n * n - 1)
    }
  })
}
const mazePairs = [
  ['🐇', '🥕'],
  ['🐭', '🧀'],
  ['🐶', '🦴'],
  ['🐵', '🍌'],
  ['🐻', '🍯'],
  ['🐱', '🐟'],
  ['🐿️', '🌰'],
  ['🐝', '🌻'],
  ['🐷', '🌽'],
  ['🐧', '🦐'],
  ['🐮', '🌱'],
  ['🚀', '🪐'],
  ['🐯', '🍖'],
  ['🐘', '🍎'],
  ['🐹', '🥜'],
  ['🐸', '🪰'],
  ['🦊', '🍇'],
  ['🐼', '🎍'],
  ['🐨', '🍃'],
  ['🐥', '🐛'],
  ['🦆', '🍞'],
  ['🐢', '🥬'],
  ['🦋', '🌷'],
  ['🐙', '🦀'],
  ['🐬', '🐟'],
  ['👧', '🎁'],
  ['🤖', '🔋'],
  ['🚗', '🏠'],
  ['🚂', '🚉'],
  ['🚒', '🔥'],
  ['👻', '🎃'],
]
function maze(el, c) {
  const [walker, prize] = varied('maze', mazePairs)
  c.walker = walker
  let n = [5, 9, 13][c.d],
    size = n * n,
    at = 0,
    goal = size - 1,
    open = new Set([0]),
    hint = !c.d
  function adjacent(i, step) {
    return [i - step, i + step, i - step * n, i + step * n].filter(
      (j) => j >= 0 && j < size && Math.abs((i % n) - (j % n)) <= step,
    )
  }
  function carve(i) {
    for (let j of mix(adjacent(i, 2)))
      if (!open.has(j)) {
        open.add(j)
        open.add((i + j) / 2)
        carve(j)
      }
  }
  carve(0)
  let route = { [goal]: goal },
    queue = [goal]
  for (let i of queue)
    for (let j of adjacent(i, 1))
      if (open.has(j) && !(j in route)) {
        route[j] = i
        queue.push(j)
      }
  let par = 0
  for (let i = 0; i !== goal; i = route[i]) par++
  el.innerHTML = illustrate(
    '<div class="maze" style="--n:' +
      n +
      '">' +
      draw(size, (i) => '<div class="' + (open.has(i) ? 'road' : '') + '"></div>') +
      '</div><div class="arrows">' +
      ['←', '↑', '↓', '→', '💡'].map((s, i) => '<button data-i="' + i + '">' + s + '</button>').join('') +
      '</div>',
  )
  let cells = [...$('.maze').children]
  function paint() {
    cells.forEach((b, i) =>
      showPicture(b, i === at ? walker : i === goal ? prize : hint && i === route[at] ? '🔸' : ''),
    )
    c.progress(c.moves + ' ぽ')
  }
  function move(j) {
    if (at === goal || !open.has(j) || !adjacent(at, 1).includes(j)) return
    at = j
    c.moves++
    tone(410, 0.06)
    paint()
    if (at === goal) {
      c.award(true, 100)
      cleared(c, par)
    }
  }
  paint()
  function step(i) {
    if (i === 4) {
      hint = !hint
      paint()
    } else move(at + [-1, -n, n, 1][i])
  }
  taps(el, c, step)
  c.on(document, 'keydown', (e) => step(['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'].indexOf(e.key)))
  // Starting on the rabbit traces the road. Starting anywhere else on the
  // screen moves by distance, so the finger does not have to cover the maze.
  let start,
    x,
    y,
    tracing,
    stage = document
  // Every screen change resets the body class.
  document.body.classList.add('swipe')
  const under = (e) => cells.indexOf(document.elementFromPoint(e.clientX, e.clientY))
  function follow(to) {
    // A quick finger can skip cells, so look a few steps ahead.
    let paths = [[at]]
    for (let path of paths) {
      let end = path.at(-1)
      if (end === to) return path.slice(1).forEach(move)
      if (path.length < 6)
        for (let j of adjacent(end, 1)) if (open.has(j) && !path.includes(j)) paths.push([...path, j])
    }
  }
  function swipe(e) {
    let size = cells[0].getBoundingClientRect().width
    for (let k = 0; k < n * 2; k++) {
      let d = [e.clientX - x, e.clientY - y],
        order = Math.abs(d[0]) > Math.abs(d[1]) ? [0, 1] : [1, 0]
      if (Math.abs(d[order[0]]) < size) return
      let axis = order.find((a, i) => {
        if (Math.abs(d[a]) < size * (i ? 0.6 : 1)) return false
        let from = at
        step(a ? (d[a] > 0 ? 2 : 1) : d[a] > 0 ? 3 : 0)
        return from !== at
      })
      if (axis === undefined) {
        // Blocked: keep less than one cell, so turning back is immediate.
        let keep = (v) => Math.max(-0.9 * size, Math.min(0.9 * size, v))
        x = e.clientX - keep(d[0])
        y = e.clientY - keep(d[1])
        return
      }
      if (axis) {
        y += Math.sign(d[1]) * size
        x += d[0] * 0.3
      } else {
        x += Math.sign(d[0]) * size
        y += d[1] * 0.3
      }
    }
  }
  c.on(stage, 'pointerdown', (e) => {
    if ((e.isTrusted && !e.isPrimary) || e.target.closest('button, dialog')) return
    start = [e.clientX, e.clientY, at]
    x = e.clientX
    y = e.clientY
    let r = cells[at].getBoundingClientRect(),
      reach = Math.max(26, r.width * 0.8)
    tracing = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) < reach
  })
  c.on(stage, 'pointermove', (e) => {
    if (!start || !e.buttons || (e.isTrusted && !e.isPrimary)) return
    if (tracing) {
      let to = under(e)
      if (to >= 0 && to !== at && open.has(to)) follow(to)
    } else swipe(e)
  })
  c.on(stage, 'pointerup', (e) => {
    if (!start) return
    let dx = e.clientX - start[0],
      dy = e.clientY - start[1],
      still = start[2] === at
    start = null
    if (!still) return
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 15)
      step(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 0) : dy > 0 ? 2 : 1)
    else move(under(e))
  })
  c.on(stage, 'pointercancel', () => (start = null))
}
const animals = ['🐶', '🐼', '🐭', '🐱', '🐷', '🐸', '🐵', '🐯', '🐥', '🦁', '🐨', '🐻']
function search(el, c) {
  let n = 3 + c.d,
    round = 0,
    locked = false,
    goal
  c.tries = [5, 8, 10][c.d]
  c.goal = c.tries * 10
  function next() {
    let [a, b] = varied('search' + c.d, [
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
    ])
    goal = rand(n * n)
    locked = false
    if (c.d === 2) {
      b = varied('flip', [
        '🐠',
        '🐕',
        '🐘',
        '🚗',
        '🐌',
        '🐇',
        '🐢',
        '🐳',
        '🦕',
        '🚁',
        '🦒',
        '🐎',
        '🛵',
        '🚜',
        '🦘',
        '✈️',
        '🐖',
        '🦆',
        '🦖',
        '🐿️',
        '🐑',
        '🐫',
        '🚲',
        '🚒',
        '🚚',
        '🦏',
        '🐊',
        '🦜',
        '🐄',
        '🐐',
        '🦌',
        '🐓',
      ])
      a = '<span style="display:inline-block;transform:scaleX(-1)">' + b + '</span>'
    }
    c.progress(++round + (c.endless ? 'もんめ' : ' / ' + c.goal / 10) + '　' + a + ' は？')
    grid(
      el,
      n,
      seq(n * n, (i) =>
        i === goal
          ? a
          : !c.d
            ? pick(animals.filter((x) => x !== a))
            : c.d === 2
              ? b
              : pick([b, b, ...animals.filter((x) => x !== a).slice(0, 2)]),
      ),
      'find',
    )
  }
  next()
  taps(el, c, (i, b) => {
    if (locked) return
    c.award(i === goal)
    showPicture(b, i === goal ? '⭕' : '・')
    if (i === goal) {
      locked = true
      c.later(450, round * 10 === c.goal && !c.endless ? c.end : next)
    }
  })
}
function difference(el, c) {
  let n = c.d + 3,
    num = [1, 3, 5][c.d],
    left = new Set(mix(seq(n * 3)).slice(0, num))
  let theme = varied('diff', themes)
  let a = seq(n * 3, () => pick(theme)),
    b = a.map((x, i) =>
      left.has(i)
        ? c.d === 2
          ? x + pick(['🌱', '🌸', '🎀', '⭐', '🍀', '💧', '🌙', '💎'])
          : c.d
            ? pick(theme.filter((y) => y !== x))
            : pick(['🎁', '🎈', '🎂', '🛸'])
        : x,
    )
  c.goal = num * 10
  c.progress('あと ' + num + 'こ')
  el.innerHTML = illustrate('<div id="top"></div><hr><div id="bottom"></div>')
  let one = grid($('#top'), n, a, 'diff'),
    two = grid($('#bottom'), n, b, 'diff')
  if (c.d === 2)
    for (let i of left) two[i].innerHTML = illustrate(a[i] + '<small>' + b[i].slice(a[i].length) + '</small>')
  taps(el, c, (i) => {
    if (one[i].disabled) return
    c.award(left.delete(i))
    if (!left.has(i) && a[i] !== b[i]) {
      one[i].disabled = two[i].disabled = true
      c.progress('あと ' + left.size + 'こ')
      if (!left.size) {
        c.rating = c.miss === 0 ? 3 : c.miss < 4 ? 2 : 1
        c.later(700, c.end)
      }
    }
  })
}
function sortGame(el, c) {
  let n = c.d + 2,
    groups = mix([0, 1, 2, 3, 4, 6]).slice(0, n),
    list = mix(groups.flatMap((t) => mix(words.filter((w) => w.type === t && w.en !== 'queen')).slice(0, 4)))
  c.groups = groups
  c.tries = list.length
  c.goal = list.length * 10
  el.innerHTML = illustrate('<div id="thing" class="big"></div><div id="bins"></div>')
  grid(
    $('#bins'),
    2,
    groups.map((t) => ['🍙', '🐰', '🌳', '👃', '🚗', '', '🏠'][t] + ' ' + types[t]),
    'bins',
  )
  function paint() {
    showPicture($('#thing'), list[0].pic)
    c.progress('あと ' + list.length + 'こ')
  }
  paint()
  function drop(i) {
    if (!list.length) return
    let ok = groups[i] === list[0].type
    c.award(ok)
    if (ok) {
      list.shift()
      if (list.length) paint()
      else c.later(500, c.end)
    }
  }
  taps(el, c, drop)
  dragTo($('#thing'), c, drop)
}
function dragTo(node, c, drop) {
  let origin,
    dragged = false
  c.on(node, 'click', (e) => {
    if (dragged && e.detail) {
      e.stopImmediatePropagation()
      dragged = false
    }
  })
  c.on(node, 'pointerdown', (e) => {
    node.setPointerCapture(e.pointerId)
    origin = e
    dragged = false
  })
  c.on(node, 'pointermove', (e) => {
    if (!origin) return
    node.style.transform =
      'translate(' + (e.clientX - origin.clientX) + 'px,' + (e.clientY - origin.clientY) + 'px)'
    node.style.pointerEvents = 'none'
  })
  function release(e) {
    if (!origin) return
    node.style.transform = ''
    node.style.pointerEvents = ''
    origin = null
    let b = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]')
    if (b && e.type === 'pointerup') {
      dragged = true
      drop(+b.dataset.i)
    }
  }
  c.on(node, 'pointerup', release)
  c.on(node, 'pointercancel', release)
}
// Carry a small label above the finger and light up the place under its tip.
function dragPin(node, c, label, drop) {
  let origin,
    pin,
    aim,
    dragged = false
  function clear() {
    pin?.remove()
    aim?.classList.remove('aim')
    pin = aim = null
    node.classList.remove('lifted')
  }
  function locate(e) {
    let y = e.clientY - (e.pointerType === 'touch' ? 58 : 0)
    pin.style.left = e.clientX + 'px'
    pin.style.top = y + 'px'
    let next = document.elementFromPoint(e.clientX, y)?.closest('#atlas [data-i]')
    if (next === aim) return
    aim?.classList.remove('aim')
    aim = next
    aim?.classList.add('aim')
  }
  c.on(node, 'click', (e) => {
    if (dragged && e.detail) e.stopImmediatePropagation()
    dragged = false
  })
  c.on(node, 'pointerdown', (e) => {
    if (e.isTrusted && !e.isPrimary) return
    if (e.isTrusted) node.setPointerCapture(e.pointerId)
    clear()
    origin = e
    dragged = false
  })
  c.on(node, 'pointermove', (e) => {
    if (!origin || (e.isTrusted && !e.isPrimary)) return
    if (!pin) {
      if (!e.buttons) return (origin = null)
      if (Math.hypot(e.clientX - origin.clientX, e.clientY - origin.clientY) < 8) return
      dragged = true
      pin = document.createElement('div')
      pin.className = 'pin'
      pin.innerHTML = '<b>' + label() + '</b>'
      $('.stage').append(pin)
      node.classList.add('lifted')
    }
    locate(e)
  })
  c.on(node, 'pointerup', () => {
    let target = aim
    origin = null
    clear()
    if (target) drop(+target.dataset.i)
  })
  c.on(node, 'pointercancel', () => {
    origin = null
    clear()
  })
}
function pairs(el, c) {
  let n = [3, 6, 8][c.d],
    deck = mix(varied('cards', themes)).slice(0, n),
    a = mix([...deck, ...deck]),
    first,
    locked = false
  let buttons = grid(
    el,
    c.d ? 4 : 3,
    a.map(() => '★'),
    'pairs',
  )
  c.progress('0 / ' + n)
  taps(el, c, (i, b) => {
    if (locked || b.disabled) return
    showPicture(b, a[i])
    b.disabled = true
    if (first === undefined) {
      first = i
      tone(400)
      return
    }
    c.moves++
    let other = buttons[first],
      ok = a[i] === a[first]
    first = undefined
    c.award(ok)
    c.progress(c.hits + ' / ' + n)
    if (ok) {
      if (c.hits === n) cleared(c, n + Math.ceil(n / 2))
    } else {
      locked = true
      c.later([1200, 930, 780][c.d], () => {
        for (let x of [b, other]) {
          x.disabled = false
          x.textContent = '★'
        }
        locked = false
      })
    }
  })
}
function echoGame(el, c) {
  let d = c.d,
    n = [3, 4, 6][d],
    song = seq(d + 2, () => rand(n)),
    pos,
    delay = [880, 650, 470][d],
    locked
  let pads = grid(el, n === 4 ? 2 : 3, mix(varied('pads', themes)).slice(0, n), 'pads')
  el.insertAdjacentHTML('beforeend', '<button class="mini">↻ もういちど きく</button>')
  c.goal = 50
  function flash(i) {
    let b = pads[i]
    b.classList.add('lit')
    tone([262, 294, 330, 392, 440, 523][i], 0.35)
    c.later(delay * 0.58, () => b.classList.remove('lit'))
  }
  function show() {
    locked = true
    pos = 0
    c.progress('みてね 👀 ' + song.length + 'こ')
    song.forEach((i, j) => c.later(600 + j * delay, () => flash(i)))
    c.later(600 + song.length * delay, () => {
      locked = false
      c.progress('まねしてね！')
    })
  }
  show()
  c.on($('.mini'), 'click', () => {
    if (!locked) show()
  })
  taps(el, c, (i) => {
    if (locked) return
    flash(i)
    if (song[pos++] !== i) {
      c.award(false)
      show()
      return
    }
    if (pos === song.length) {
      c.award()
      locked = true
      if (c.hits === 5 && !c.endless) {
        c.rating = c.miss === 0 ? 3 : c.miss < 4 ? 2 : 1
        c.later(500, c.end)
      } else {
        song.push(rand(n))
        c.later(600, show)
      }
    }
  })
}
