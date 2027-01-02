const pick = (a) => a[Math.floor(Math.random() * a.length)]
const rand = (n) => Math.floor(Math.random() * n)
function mix(a) {
  let b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    let j = rand(i + 1)
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const games = [
  [
    'fruit',
    '🍓',
    'くだものキャッチ',
    'くだものを あつめよう！',
    'ゆびで かごを うごかすよ。⭐ で フィーバー！',
    (...a) => fruitGame(...a),
  ],
  [
    'balloon',
    '🎈',
    'ふうせんポンポン',
    'ふうせんを わろう！',
    'おおきい ふうせんは なんども タッチ！ 🎁 は まわりも われるよ',
    (...a) => balloonGame(...a),
  ],
  [
    'mole',
    '🐹',
    'もぐらたたき',
    'もぐらを つかまえよう！',
    'ヘルメットは ２かい。さいごに ボスが でるよ！',
    (...a) => moleGame(...a),
  ],
  [
    'fish',
    '🐟',
    'さかなつり',
    'いとを たらして おおものを つろう！',
    'ゆびで はりを うごかそう。ふかい ほど おおきい さかなが いるよ',
    (...a) => fishGame(...a),
  ],
  [
    'run',
    '🏃',
    'ジャンプランナー',
    'ゴールの はたまで はしろう！',
    'タッチで ジャンプ。てきは ふんで やっつけよう',
    (...a) => runGame(...a),
  ],
  [
    'stop',
    '🎯',
    'ストップタイミング',
    'いろんな きかいを ぴったり とめよう！',
    'みどりの ところで タッチ',
    (...a) => stopGame(...a),
  ],
  [
    'beat',
    '🥁',
    'リズムタップ',
    'きょくに あわせて たいこを たたこう！',
    'まるが せんに きたら その れつを タッチ。ながい おんぷは おしたまま',
    (...a) => beatGame(...a),
  ],
  [
    'swap',
    '🧩',
    'スワップパズル',
    'ばらばらの えを もどそう！',
    'ピースを ゆびで はこんで いれかえよう。３まい あるよ',
    (...a) => swapGame(...a),
  ],
  [
    'maze',
    '🌀',
    'めいろ',
    'ゴールの えまで いこう！',
    'がめんの どこでも ゆびを うごかすと すすむよ。⭐ は おまけ',
    maze,
  ],
  [
    'search',
    '🔍',
    'さがしもの',
    'たくさんの なかから みつけよう！',
    'うえの えと おなじものを ぜんぶ タッチ',
    (...a) => searchGame(...a),
  ],
  [
    'diff',
    '👀',
    'まちがいさがし',
    'ふたつの えを くらべよう！',
    'ちがう ところを タッチ。えは ３まい あるよ',
    (...a) => diffGame(...a),
  ],
  ['shadow', '🐾', 'かげあわせ', 'この かげは なあに？', 'おなじ かたちを えらぼう', quiz],
  [
    'sort',
    '🧺',
    'なかまわけ',
    'なかまを あつめよう！',
    'ゆびで はらって あう はこへ いれよう',
    (...a) => sortGame(...a),
  ],
  ['pattern', '🔺', 'パターンつづき', 'つぎに くるのは なあに？', 'ならびを みて えらぼう', quiz],
  ['count', '🔢', 'かずかぞえ', 'ぜんぶで いくつ？', 'かぞえたら タッチで しるし', quiz],
  ['math', '➕', 'けいさんチャレンジ', 'けいさんしてみよう！', 'こたえを えらぼう', quiz],
  ['kana', '🔤', 'もじあそび', 'ことばで あそぼう！', 'あう もじを えらぼう', quiz],
  ['clock', '⏰', 'とけいクイズ', 'なんじ かな？', 'はりを みて えらぼう', quiz],
  [
    'pairs',
    '🐰',
    'カードあわせ',
    'おなじ えを みつけよう！',
    '２まいずつ めくるよ。だんだん ふえるよ',
    (...a) => pairsGame(...a),
  ],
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
// Finish puzzles with a small efficiency bonus.
function cleared(c, par) {
  let extra = Math.max(0, c.moves - par)
  c.score += Math.max(0, 50 - extra * 3 - Math.floor(c.elapsed / 4000))
  c.rating = extra <= par * 0.5 ? 3 : extra <= par * 1.5 ? 2 : 1
  c.later(650, c.end)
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
  let walker,
    prize,
    n,
    at,
    goal,
    open,
    route,
    stars,
    cells,
    hint = !c.d,
    lock = false
  const adjacent = (i, step) =>
    [i - step, i + step, i - step * n, i + step * n].filter(
      (j) => j >= 0 && j < n * n && Math.abs((i % n) - (j % n)) <= step,
    )
  boards(
    c,
    [
      [5, 7, 9],
      [7, 9, 11],
      [9, 11, 13],
    ][c.d],
    (size) => {
      n = size
      at = 0
      goal = n * n - 1
      open = new Set([0])
      lock = false
      ;[walker, prize] = varied('maze', mazePairs)
      c.walker = walker
      const carve = (i) => {
        for (let j of mix(adjacent(i, 2)))
          if (!open.has(j)) {
            open.add(j)
            open.add((i + j) / 2)
            carve(j)
          }
      }
      carve(0)
      route = { [goal]: goal }
      let queue = [goal]
      for (let i of queue)
        for (let j of adjacent(i, 1))
          if (open.has(j) && !(j in route)) {
            route[j] = i
            queue.push(j)
          }
      // Stars wait in the dead ends, away from the straight way.
      const ends = [...open].filter(
        (i) => i && i !== goal && adjacent(i, 1).filter((j) => open.has(j)).length === 1,
      )
      stars = new Set(mix(ends).slice(0, 1 + c.d))
      el.innerHTML = illustrate(
        '<div class="maze" style="--n:' +
          n +
          '">' +
          draw(n * n, (i) => '<div class="' + (open.has(i) ? 'road' : '') + '"></div>') +
          '</div><div class="arrows">' +
          ['←', '↑', '↓', '→', '💡'].map((s, i) => '<button data-i="' + i + '">' + s + '</button>').join('') +
          '</div>',
      )
      cells = [...$('.maze').children]
      paint()
    },
  )
  function paint() {
    cells.forEach((b, i) =>
      showPicture(
        b,
        i === at ? walker : i === goal ? prize : stars.has(i) ? '⭐' : hint && i === route[at] ? '🔸' : '',
      ),
    )
    c.progress('🚩 ' + Math.min(3, c.tally.length + 1) + ' / 3　' + prize + ' まで いこう')
  }
  function move(j) {
    if (lock || at === goal || !open.has(j) || !adjacent(at, 1).includes(j)) return
    cells[at].classList.add('trail')
    at = j
    c.moves++
    note(380 + (c.moves % 5) * 30, 0.05, 'triangle', 0.08)
    if (stars.delete(j)) {
      gain(c, 15)
      sound.coin()
      cells[j].classList.add('got')
    }
    paint()
    if (at === goal) {
      lock = true
      cells[at].classList.add('got')
      let p = $('#pop')
      showPicture(p, prize + ' ゴール！')
      p.className = ''
      void p.offsetWidth
      p.className = 'pop'
      c.cleared(0, 1100)
    }
  }
  function step(i) {
    if (i === 4) {
      hint = !hint
      paint()
    } else if (i >= 0) move(at + [-1, -n, n, 1][i])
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
