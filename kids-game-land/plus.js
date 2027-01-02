// Four new sections, six games each. Sticker order follows this registry.
const additions = [
  [
    'kick',
    '⚽',
    'ゴールをねらえ',
    'キーパーの いない ところへ！',
    'ボールから ゴールへ ゆびを はらって シュート。まげると カーブするよ',
    (...a) => kickGame(...a),
  ],
  [
    'save',
    '🧤',
    'スーパーキーパー',
    'ボールを とめよう！',
    'ゆびで てぶくろを うごかして とめよう',
    (...a) => saveGame(...a),
  ],
  [
    'pong',
    '🏓',
    'ピンポンラリー',
    'ライバルと しょうぶ！',
    'ゆびで ラケットを うごかすよ。５かい かえすと スマッシュ！',
    (...a) => pongGame(...a),
  ],
  [
    'bowl',
    '🎳',
    'ころころボウリング',
    'ぜんぶ たおせるかな？',
    'ゆびを うえに はらって なげよう',
    (...a) => bowlGame(...a),
  ],
  [
    'swim',
    '🐬',
    'イルカレース',
    'ライバルより はやく およごう！',
    'おしている あいだ もぐって、はなすと ジャンプ！ わっかで スピードアップ',
    (...a) => swimGame(...a),
  ],
  [
    'ski',
    '🎿',
    'ゆきやまスキー',
    'じゃまものを よけて はたを とろう！',
    'ゆびを よこに うごかして はたの あいだを とおろう',
    (...a) => skiGame(...a),
  ],
  ['paint', '🎨', 'にじいろぬりえ', 'すきな いろに ぬろう！', 'いろを えらんで えを タッチ', paintGame],
  [
    'pixel',
    '👾',
    'ドットえコピー',
    'みほんと おなじ えを つくろう！',
    'いろを えらんで ゆびで ぬろう。えは ３まい あるよ',
    (...a) => pixelGame(...a),
  ],
  [
    'trace',
    '🌟',
    'ほしのてんつなぎ',
    'ほしを つないで えを だそう！',
    'じゅんばんに ゆびで なぞって つなごう',
    (...a) => traceGame(...a),
  ],
  [
    'music',
    '🎹',
    'ちいさなさっきょくか',
    'じぶんの きょくを つくろう！',
    'マスを なぞると おとが ふえるよ。がっきも かえられるよ',
    (...a) => musicGame(...a),
  ],
  [
    'dress',
    '👗',
    'おしゃれコーデ',
    'おでかけの じゅんびを しよう！',
    'ふくを ゆびで はこんで きせて あげよう',
    (...a) => dressGame(...a),
  ],
  [
    'cake',
    '🎂',
    'ケーキやさん',
    'みほんの ケーキを つくろう！',
    'クリームを ぬって、かざりを のせて、ろうそくに ひを つけよう',
    (...a) => cakeGame(...a),
  ],
  [
    'space',
    '🚀',
    'うちゅうひこう',
    'いんせきを こわして ボスを たおそう！',
    'ゆびで うごかすよ。たまは じどうで でるよ',
    (...a) => spaceGame(...a),
  ],
  [
    'dig',
    '💎',
    'おたからほり',
    'つちの なかに たからもの！',
    'すうじを ヒントに ほろう。スコップの かずに きをつけて',
    (...a) => digGame(...a),
  ],
  [
    'tower',
    '🏗',
    'タワーづくり',
    'たかく つみあげよう！',
    'うえに きたら タッチ。はみだした ぶんは おちちゃうよ',
    (...a) => towerGame(...a),
  ],
  [
    'pond',
    '🐸',
    'カエルのかわわたり',
    'はっぱを わたって むこうぎしへ！',
    'タッチで まえに ジャンプ。よこへは ゆびを はらおう',
    (...a) => pondGame(...a),
  ],
  [
    'light',
    '💡',
    'まほうのあかり',
    'ぜんぶの あかりを つけよう！',
    'おすと まわりも かわるよ。おうちは ４けん',
    (...a) => lightGame(...a),
  ],
  [
    'pipes',
    '🚰',
    'みずのみち',
    'おはなに みずを とどけよう！',
    'パイプを タッチで まわして つなごう',
    (...a) => pipeGame(...a),
  ],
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
    'ほしがる ものを はたけまで うごかして あげよう',
    (...a) => gardenGame(...a),
  ],
  [
    'clean',
    '♻️',
    'うみのおそうじ',
    'うみの ゴミを ぶんべつしよう！',
    'ゴミを ゆびで はこんで あう はこへ',
    (...a) => cleanGame(...a),
  ],
  [
    'cook',
    '🍳',
    'ふわふわパンケーキ',
    'りょうめんを おいしく やこう！',
    'きじを ながして、きつねいろに なったら うえに はらって かえそう',
    (...a) => cookGame(...a),
  ],
  [
    'train',
    '🚂',
    'れっしゃのたび',
    'じゅんばんに えきを まわろう！',
    'でんしゃから ゆびで なぞって せんろを しこう',
    (...a) => trainGame(...a),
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
// Studio games
const palette = ['#ff6682', '#ffa63d', '#ffdd42', '#61cd82', '#3bb1ec', '#9373e4', '#eb85eb', '#fff']
// Twelve colours for colouring, in two rows.
const studio = [...palette, '#b9784a', '#ffcfa8', '#9aa5b8', '#3b3f5c']
function paintGame(el, c) {
  let page = coloringPage(varied('paint', seq(pageNames.length)), c.d)
  let color = 0,
    filled = new Set()
  el.innerHTML = illustrate(
    '<div class="flower">' +
      svg(page.body, 300, 300) +
      '</div><div class="row paints">' +
      studio.map((v, i) => control('<i style="background:' + v + '"></i>', i, i ? '' : 'selected')).join('') +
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
    b.setAttribute('fill', studio[color])
    if (!filled.has(i)) {
      filled.add(i)
      c.award()
    }
    goal.disabled = filled.size < page.count
    c.progress('あと ' + (page.count - filled.size) + 'こ')
  })
}
// Adventure games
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
