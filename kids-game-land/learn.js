const ruby = (base, kana) => (base === kana ? base : '<ruby>' + base + '<rt>' + kana + '</rt></ruby>')
const prefLabel = (p) => ruby(p.name, p.kana)
const cityLabel = (p) => ruby(p.city, p.reading)
const regionLabel = (p) =>
  ruby(
    p.region,
    [
      'ほっかいどう',
      'とうほく',
      'かんとう',
      'ちゅうぶ',
      'きんき',
      'ちゅうごく',
      'しこく',
      'きゅうしゅう・おきなわ',
    ][p.r],
  )
const about = (p) => prefLabel(p) + ' ・ ' + regionLabel(p) + '<br>とどうふけんちょう　' + cityLabel(p)
const nation = '-6 -6 572 757'
function japan(hidden = [], focus = null) {
  let shapes = prefs
    .map((p) => {
      let [x, y, path] = areas[p.id],
        blank = hidden.includes(p)
      return `<g data-i="${p.id}" class="${focus === p ? 'focus' : blank && !focus ? 'blank' : ''}" aria-label="${p.kana}"><path d="${path}"/><circle cx="${x}" cy="${y}" r="5" fill="transparent"/></g>`
    })
    .join('')
  let pin = ''
  if (focus) {
    let [x, y] = areas[focus.id]
    pin =
      oval(x, y, 21, 'none').replace('fill="none"', 'fill="none" stroke="#923c17" stroke-width="3"') +
      star(x, y, 10)
    let wide = focus.id === 0 ? 240 : 125
    let left = Math.max(-4, Math.min(564 - wide, x - wide / 2)),
      top = Math.max(-4, Math.min(749 - wide, y - wide / 2))
    pin += `<svg class="lens" x="12" y="18" width="238" height="238" viewBox="${left} ${top} ${wide} ${wide}"><rect x="${left}" y="${top}" width="${wide}" height="${wide}" fill="#fff" rx="10"/><image href="./japan.svg" width="560" height="745"/><path fill="#f35335" stroke="#a53622" stroke-width="1" d="${areas[focus.id][2]}"/></svg>`
  }
  return (
    `<div class="japan"><svg viewBox="${nation}"><image href="./japan.svg" width="560" height="745"/>${shapes}${pin}</svg>` +
    (focus
      ? ''
      : `<div class="zooms"><label>🔎 ちずを ひろげる<select aria-label="ちほうを えらぶ">${['ぜんこく', 'ほっかいどう', 'とうほく', 'かんとう', 'ちゅうぶ', 'きんき', 'ちゅうごく', 'しこく', 'きゅうしゅう', 'おきなわ'].map((x, i) => `<option value="${i}">${x}</option>`).join('')}</select></label><button data-area="0">↩ ぜんこく</button></div>`) +
    `</div>`
  )
}
const zoomViews = [
  nation,
  '325 -10 244 230',
  '350 192 122 250',
  '334 414 127 126',
  '232 304 180 254',
  '182 468 125 160',
  '65 487 161 131',
  '98 550 143 125',
  '-9 575 137 180',
  '444 590 120 160',
]
function mapGame(el, c) {
  lastAll = c.all
  let list = mix(c.d ? prefs : popular).slice(0, c.all ? 47 : [8, 12, 20][c.d]),
    current,
    active = false,
    wrong = new Set(),
    reviewing = false,
    view = 0,
    total = list.length
  c.goal = total * 10
  el.innerHTML = illustrate(
    '<div id="atlas"></div><div id="caption"></div><div class="pieces"><button id="piece"></button><button id="hint">💡</button><button id="hear">🔊</button></div>',
  )
  let piece = $('#piece'),
    caption = $('#caption')
  function mark() {
    let g = el.querySelector('[data-i="' + current.id + '"]')
    if (g.classList.contains('focus')) return
    g.classList.add('focus')
    let [x, y] = areas[current.id]
    g.insertAdjacentHTML('beforeend', star(x, y, 9))
  }
  const viewOf = (p) => (p.id === 46 ? 9 : p.r + 1)
  function paint() {
    // While a region is enlarged, hand out its remaining pieces first.
    let near = view ? list.findIndex((p) => viewOf(p) === view) : -1
    if (near > 0) list.unshift(...list.splice(near, 1))
    if (near < 0 && list.length) view = 0
    current = list[0]
    active = false
    piece.className = ''
    $('#atlas').innerHTML = illustrate(japan(list))
    if (view) zoom(view)
    if (current && !c.d) mark()
    c.progress((reviewing ? 'おさらい ' : '') + (total - list.length) + ' / ' + total)
    if (current) {
      piece.innerHTML = prefLabel(current)
      if (!caption.innerHTML) caption.textContent = 'ピースを タッチ または ドラッグ'
    } else {
      $('.pieces').innerHTML = illustrate('<button id="done" class="primary">ゴール！</button>')
      c.on($('#done'), 'click', () => {
        c.rating = c.miss <= c.goal * 0.015 ? 3 : c.miss <= c.goal * 0.06 ? 2 : 1
        c.end()
      })
      caption.innerHTML = illustrate('できた！ ちずを タッチしてね')
    }
  }
  function zoom(i) {
    $('#atlas select').value = i
    $('#atlas svg').setAttribute('viewBox', zoomViews[i])
    $('#atlas .japan').classList.toggle('closeup', !!i)
    let atlas = $('#atlas svg')
    atlas.querySelectorAll('text').forEach((t) => t.remove())
    if (i) {
      for (let p of prefs) {
        if (viewOf(p) !== i || (list.includes(p) && c.d)) continue
        let [x, y] = areas[p.id]
        atlas.insertAdjacentHTML(
          'beforeend',
          `<text x="${x}" y="${y + 2}" text-anchor="middle" font-size="${[0, 12, 7, 5, 7, 5, 6, 5, 5, 6][i]}">${p.name}</text>`,
        )
      }
    }
  }
  paint()
  function look(i) {
    view = i
    zoom(i)
  }
  c.on($('#atlas'), 'change', (e) => look(+e.target.value))
  c.on($('#atlas'), 'click', (e) => {
    let b = e.target.closest('[data-area]')
    if (b) look(+b.dataset.area)
  })
  function drop(i) {
    let p = prefs[i]
    if (!current) {
      caption.innerHTML = illustrate(about(p))
      say(p.kana + '、' + p.reading)
      return
    }
    if (p === current) {
      list.shift()
      c.award(true, reviewing ? 0 : 10)
      caption.innerHTML = illustrate('⭕ ' + about(p))
      if (!list.length && wrong.size && !reviewing) {
        reviewing = true
        list = mix([...wrong])
        total = list.length
      }
      paint()
    } else {
      c.award(false)
      wrong.add(current)
      caption.innerHTML = illustrate(
        'ここは ' + prefLabel(p) + '。<br>' + prefLabel(current) + ' は ' + regionLabel(current),
      )
      zoom(viewOf(current))
      mark()
    }
  }
  dragPin(piece, c, () => prefLabel(current), drop)
  c.on(piece, 'click', () => {
    active = true
    piece.className = 'selected'
    caption.innerHTML = illustrate('どこかな？ ' + (!c.d ? prefLabel(current) : ''))
  })
  c.on($('#hint'), 'click', () => {
    caption.innerHTML = illustrate(
      c.d === 2 ? 'とどうふけんちょう　' + cityLabel(current) : regionLabel(current),
    )
    zoom(viewOf(current))
    if (c.d < 2) mark()
  })
  c.on($('#hear'), 'click', () => say(current.kana))
  taps(el, c, (i) => {
    if (active || !current) drop(i)
    else caption.textContent = 'さきに ピースを おしてね'
  })
}
function choice(answer, pool, n = 4) {
  let other = mix([...new Set(pool)].filter((x) => x !== answer))
  return mix([answer, ...other.slice(0, n - 1)])
}
function question(prompt, answer, pool, n, extra = {}) {
  return { prompt, answer, options: choice(answer, pool, n), ...extra }
}
function tiles(prompt, tiles, extra) {
  let options = mix(tiles)
  if (options.join() === tiles.join()) options.push(options.shift())
  return { prompt, tiles, options, answer: tiles.join(extra.join ?? ''), ...extra }
}
function clockFace(t) {
  let hand = (angle, length, color, width) =>
    group(100, 100, path('M0 0V-' + length, 'none', color, width), 1, angle)
  return (
    '<div class="watch">' +
    svg(
      oval(100, 100, 98, '#5d84ce') +
        oval(100, 100, 91, white) +
        draw(60, (i) =>
          group(100, 100, path('M0 -87V-' + (i % 5 ? 84 : 80), 'none', '#5a6d89', i % 5 ? 1 : 3), 1, 6 * i),
        ) +
        draw(
          12,
          (i) =>
            `<text x="${100 + 68 * Math.sin((i * Math.PI) / 6)}" y="${106 - 68 * Math.cos((i * Math.PI) / 6)}" font-size="17" text-anchor="middle">${i || 12}</text>`,
        ) +
        hand(t * 0.5, 45, '#274168', 8) +
        hand(t * 6, 72, red, 5) +
        oval(100, 100, 6, ink),
      200,
      200,
    ) +
    '</div>'
  )
}
const big = (t) => '<div class="big">' + t + '</div>'
const numPool = (a, min = 0, max = 200) => seq(11, (i) => a + i - 5).filter((x) => x >= min && x <= max)
// Word problems. The numbers are filled in from the matching operation.
const stories = [
  [0, (a, b) => `🍎 が ${a}こ。<br>あと ${b}こ もらうと？`],
  [0, (a, b) => `🐦 が ${a}わ。<br>${b}わ とんでくると？`],
  [0, (a, b) => `🚗 が ${a}だい。<br>${b}だい くると？`],
  [0, (a, b) => `📕 を きのう ${a}ページ、<br>きょう ${b}ページ よむと？`],
  [0, (a, b) => `🌷 が ${a}ほん、🌻 が ${b}ほん。<br>あわせて？`],
  [1, (a, b) => `🍪 が ${a}こ。<br>${b}こ たべると のこりは？`],
  [1, (a, b) => `🚌 に ${a}にん。<br>${b}にん おりると？`],
  [1, (a, b) => `🎈 が ${a}こ。<br>${b}こ われると のこりは？`],
  [1, (a, b) => `💰 ${a}えんで<br>${b}えんの 🍬 を かうと おつりは？`],
  [2, (a, b) => `🍓 が １さらに ${a}こ。<br>${b}さらで なんこ？`],
  [2, (a, b) => `🚗 １だいに ${a}にん。<br>${b}だいで なんにん？`],
  [2, (a, b) => `✏️ １ぽん ${a}えん。<br>${b}ほん かうと？`],
  [3, (a, b) => `🍬 ${a}こを ${b}にんで<br>おなじ かずに わけると？`],
  [3, (a, b) => `🍩 ${a}こを ${b}こずつ<br>はこに いれると なんはこ？`],
  [0, (a, b) => `👧 が ${a}にん、👦 が ${b}にん。<br>みんなで なんにん？`],
  [0, (a, b) => `🐟 を あさ ${a}ひき、<br>ゆうがた ${b}ひき つると？`],
  [0, (a, b) => `🥚 が ${a}こ。<br>${b}こ うまれると？`],
  [0, (a, b) => `💰 が ${a}えん。<br>${b}えん もらうと？`],
  [1, (a, b) => `🍎 ${a}こと 🍊 ${b}こ。<br>ちがいは なんこ？`],
  [1, (a, b) => `🐦 が ${a}わ。<br>${b}わ とんでいくと？`],
  [1, (a, b) => `📕 は ${a}ページ。<br>${b}ページ よむと のこりは？`],
  [1, (a, b) => `🍓 を ${a}こ とって<br>${b}こ あげると のこりは？`],
  [2, (a, b) => `🍪 が １ふくろに ${a}こ。<br>${b}ふくろで なんこ？`],
  [2, (a, b) => `🍬 を ひとりに ${a}こ。<br>${b}にんに くばると なんこ？`],
  [2, (a, b) => `🌷 が １たばに ${a}ほん。<br>${b}たばで なんぼん？`],
  [2, (a, b) => `🪑 が １れつに ${a}こ。<br>${b}れつで なんこ？`],
  [3, (a, b) => `🌷 ${a}ほんを ${b}ほんずつ<br>たばねると なんたば？`],
  [3, (a, b) => `👧 ${a}にんが ${b}にんずつ<br>ならぶと なんれつ？`],
  [3, (a, b) => `🍓 ${a}こを ${b}まいの おさらに<br>おなじ かずずつ。１さらは？`],
  [3, (a, b) => `✏️ ${a}ほんを ${b}にんで<br>わけると ひとり なんぼん？`],
]
function basic(id, d, k) {
  let n = d ? 4 : 3
  if (id === 'shadow') {
    let a = varied('silhouettes', silhouettes)
    if (!d) a = mix(silhouettes).slice(0, 3).map(pick)
    let target = pick(a)
    return question(
      big(
        '<span class="shade" style="transform:rotate(' +
          (d === 2 ? pick([-45, 80, 130]) : 0) +
          'deg)">' +
          target +
          '</span>',
      ),
      target,
      a,
      d === 2 ? 6 : n,
      { pics: true },
    )
  }
  if (id === 'pattern') {
    let a = mix(varied('repeat', [['🟣', '🔺', '🟢', '🟦', '☀️', '🌸'], ...themes]))
    let pattern = !d
      ? [0, 1]
      : d === 1
        ? pick([
            [0, 0, 1],
            [0, 1, 2],
            [0, 1, 1],
            [0, 1, 0, 2],
            [0, 0, 1, 1],
          ])
        : [0, 1, 1, 2]
    let items = seq(pattern.length * 2, (i) => a[pattern[i % pattern.length]])
    if (d === 2 && k % 2 === 0) {
      let x = rand(15),
        step = (rand(6) + 2) * pick([-1, 1])
      if (step < 0) x += -step * 4 + 5
      items = seq(5, (i) => x + step * i)
      a = numPool(items.at(-1))
    }
    if (d === 2 && k % 2) {
      a = varied('cycle', [
        ['🔴', '🟦', '🟡', '🟥', '🔵', '🟨'],
        ['🟢', '🟪', '🟠', '🟩', '🟣', '🟧'],
        ['⬆️', '➡️', '⬇️', '⬅️'],
        ['🌑', '🌓', '🌕', '🌗'],
        ['🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚', '🕛'],
        ['🥚', '🐣', '🐥', '🐔'],
        ['❤️', '🧡', '💛', '💚', '💙', '💜'],
      ])
      let start = rand(a.length)
      items = seq(7, (i) => a[(start + i) % a.length])
    }
    let ans = items.pop()
    return question('<h2>' + items.join(' ') + ' ？</h2>', ans, a, n)
  }
  if (id === 'count') {
    let amount = [1 + rand(5), 1 + rand(20), 10 + rand(41)][d],
      icon = varied('count', themes.flat())
    let grouped = d === 2 && k % 2
    let items = seq(amount, () => icon)
    if (d === 2 && !grouped) items = mix(items.concat(seq(Math.min(6, 50 - amount), () => '')))
    return question(
      'いくつかな？<div class="count" style="--cols:' +
        [3, 5, 10][d] +
        '">' +
        items.map((x) => (x ? '<button class="mark">' + x + '</button>' : '<span></span>')).join('') +
        '</div>',
      amount,
      numPool(amount, d === 2 ? 10 : 1, [5, 20, 50][d]),
      n,
    )
  }
  if (id === 'math') {
    let op = !d ? 0 : k % (d === 1 ? 3 : 5),
      story = op === 4 && varied('stories', stories)
    if (story) op = story[0]
    let max = [5, 20, 100][d],
      a = 1 + rand(max - 1),
      b = 1 + rand(max - a),
      ans = a + b
    if (op === 1) {
      ans = a
      a += b
    }
    if (op === 2 || op === 3) {
      a = 2 + rand(d === 1 ? 4 : 8)
      b = story ? 2 + rand(8) : 1 + rand(9)
      ans = a * b
      if (op === 3) {
        ans = a
        a *= b
      }
    }
    return question(
      story
        ? story[1](a, b)
        : `<h2>${a} ${'＋−×÷'[op]} ${b} ＝ ？</h2>` + (d ? '' : '🍊'.repeat(a) + ' ＋ ' + '🍊'.repeat(b)),
      ans,
      numPool(ans),
      n,
    )
  }
  if (id === 'kana') {
    let w = pick(
      words.filter(
        (w) =>
          w.ja.length >= 2 &&
          w.ja.length <= 5 &&
          !['kite', 'nose', 'xylophone', 'ice cream'].includes(w.en) &&
          (d || /^[ぁ-ん]+$/.test(w.ja)),
      ),
    )
    let pos = d ? rand(w.ja.length) : 0
    if (d === 2 && k % 3 !== 0) {
      let bank =
        k % 3 === 1
          ? {
              山: 'やま',
              川: 'かわ',
              水: 'みず',
              花: 'はな',
              空: 'そら',
              雨: 'あめ',
              木: 'き',
              海: 'うみ',
              鳥: 'とり',
              車: 'くるま',
              月: 'つき',
              犬: 'いぬ',
              雪: 'ゆき',
              星: 'ほし',
              耳: 'みみ',
              目: 'め',
              手: 'て',
              赤: 'あか',
              白: 'しろ',
              青: 'あお',
              人: 'ひと',
              口: 'くち',
              足: 'あし',
              土: 'つち',
              石: 'いし',
              森: 'もり',
              林: 'はやし',
              田: 'た',
              竹: 'たけ',
              草: 'くさ',
              虫: 'むし',
              貝: 'かい',
              糸: 'いと',
              本: 'ほん',
              火: 'ひ',
              男: 'おとこ',
              女: 'おんな',
              右: 'みぎ',
              左: 'ひだり',
              上: 'うえ',
              下: 'した',
              村: 'むら',
              町: 'まち',
              玉: 'たま',
              力: 'ちから',
              音: 'おと',
              魚: 'さかな',
              馬: 'うま',
              牛: 'うし',
              風: 'かぜ',
              雲: 'くも',
              谷: 'たに',
              岩: 'いわ',
              池: 'いけ',
              朝: 'あさ',
              昼: 'ひる',
              夜: 'よる',
              春: 'はる',
              夏: 'なつ',
              秋: 'あき',
              冬: 'ふゆ',
              父: 'ちち',
              母: 'はは',
              兄: 'あに',
              姉: 'あね',
              弟: 'おとうと',
              妹: 'いもうと',
              頭: 'あたま',
              顔: 'かお',
              首: 'くび',
              心: 'こころ',
              米: 'こめ',
              肉: 'にく',
              店: 'みせ',
              道: 'みち',
              寺: 'てら',
              船: 'ふね',
              弓: 'ゆみ',
              紙: 'かみ',
              声: 'こえ',
            }
          : {
              おおきい: 'ちいさい',
              うえ: 'した',
              ひだり: 'みぎ',
              ながい: 'みじかい',
              あつい: 'つめたい',
              はやい: 'おそい',
              ひろい: 'せまい',
              おもい: 'かるい',
              たかい: 'ひくい',
              あかるい: 'くらい',
              まえ: 'うしろ',
              なか: 'そと',
              とおい: 'ちかい',
              ふとい: 'ほそい',
              つよい: 'よわい',
              あたらしい: 'ふるい',
              おおい: 'すくない',
              かたい: 'やわらかい',
              ふかい: 'あさい',
              きれい: 'きたない',
              ひる: 'よる',
              おとな: 'こども',
              はじまる: 'おわる',
              わらう: 'なく',
              おす: 'ひく',
              あける: 'しめる',
              かつ: 'まける',
              はいる: 'でる',
              のぼる: 'おりる',
              たつ: 'すわる',
              おきる: 'ねる',
              うる: 'かう',
            }
      let q = varied('bank' + (k % 3), Object.keys(bank))
      return question(
        k % 3 === 1 ? big(q) + 'よみかたは？' : q + ' の はんたいは？',
        bank[q],
        Object.values(bank),
        n,
      )
    }
    let pool = Array.from(w.ja[pos] >= 'ァ' ? toKatakana(kanaRow) : kanaRow).filter(
      (x) => !'をんヲン'.includes(x),
    )
    return question(
      big(w.pic) + (d ? w.ja.slice(0, pos) + '□' + w.ja.slice(pos + 1) : 'はじめの もじは？'),
      w.ja[pos],
      pool,
      n,
      { info: w.ja },
    )
  }
  if (id === 'clock') {
    let step = [60, 30, k % 2 ? 5 : 1][d],
      t = rand(720 / step) * step,
      plus = d === 2 && k % 3 === 2 ? pick([10, 15, 30]) : 0
    let fmt = (x) =>
      (Math.floor(((x + 720) % 720) / 60) || 12) + ':' + String((x + 720) % 60).padStart(2, '0')
    return question(
      clockFace(t) + (plus ? plus + 'ふん ご は？' : 'なんじ？'),
      fmt(t + plus),
      [-60, 60, step, -step, 2 * step, 3 * step].map((x) => fmt(t + plus + x)),
      n,
    )
  }
}
function geography(id, d, k) {
  let n = d ? 4 : 3
  if (id === 'pref') {
    let pool = d ? prefs : popular,
      p = pick(pool)
    // Skip capitals that share the prefecture's name: they would give the answer away.
    if (d && k % 3 === 2) p = pick(pool.filter((q) => q.reading !== q.kana))
    let near = pool
      .filter((q) => q !== p)
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))
      .slice(0, 5)
    let others = d === 2 ? near : pool
    let extra = { info: about(p), ja: p.kana + '、' + p.reading }
    if (!d || k % 3 === 0)
      return question('★ は どこ？' + japan(prefs, p), prefLabel(p), others.map(prefLabel), n, extra)
    if (k % 3 === 1)
      return question(prefLabel(p) + ' は どの ちほう？', regionLabel(p), prefs.map(regionLabel), n, extra)
    return question(
      'とどうふけんちょうが ' + cityLabel(p) + ' なのは？',
      prefLabel(p),
      others.map(prefLabel),
      n,
      extra,
    )
  }
  let pool = flags.slice(0, [12, 30, flags.length][d]),
    f = pick(pool)
  // Skip capitals that contain the country's name.
  if (d === 2 && k % 3 === 2) f = pick(pool.filter((g) => !g.city.includes(g.ja)))
  let same = pool.filter((g) => g !== f && g.code[0] === f.code[0])
  let others =
    d === 2 && same.length
      ? [f, pick(same), ...mix(pool.filter((g) => g !== f && !same.includes(g))).slice(0, 2)]
      : pool
  let extra = {
    info: flag(f) + f.ja + ' ・ ' + f.en + '<br>' + f.region + '　しゅと：' + f.city,
    en: f.en,
    ja: f.ja,
  }
  if (d === 2 && k % 3 === 1)
    return question(f.ja + ' の こっきは？', flag(f), others.map(flag), n, { ...extra, flagOptions: true })
  if (d === 2 && k % 3 === 2)
    return question(
      'しゅとが ' + f.city + ' なのは？',
      f.ja,
      others.map((g) => g.ja),
      n,
      extra,
    )
  return question(
    flag(f) + (d ? 'どこの くに？' : f.region + ' の くに'),
    f.ja,
    others.map((g) => g.ja),
    n,
    extra,
  )
}
const antonyms = [
  ['day', 'night', 'ひる ↔ よる'],
  ['open', 'closed', 'あいている ↔ しまっている'],
  ['high', 'low', 'たかい ↔ ひくい'],
  ['fast', 'slow', 'はやい ↔ おそい'],
  ['new', 'old', 'あたらしい ↔ ふるい'],
  ['left', 'right', 'ひだり ↔ みぎ'],
  ['happy', 'sad', 'うれしい ↔ かなしい'],
  ['light', 'heavy', 'かるい ↔ おもい'],
  ['big', 'small', 'おおきい ↔ ちいさい'],
  ['hot', 'cold', 'あつい ↔ つめたい'],
  ['up', 'down', 'うえ ↔ した'],
  ['long', 'short', 'ながい ↔ みじかい'],
  ['hard', 'soft', 'かたい ↔ やわらかい'],
  ['strong', 'weak', 'つよい ↔ よわい'],
  ['clean', 'dirty', 'きれい ↔ きたない'],
  ['full', 'empty', 'いっぱい ↔ からっぽ'],
  ['wet', 'dry', 'ぬれている ↔ かわいている'],
  ['early', 'late', 'はやい じかん ↔ おそい じかん'],
  ['thick', 'thin', 'あつい ↔ うすい'],
  ['in', 'out', 'なか ↔ そと'],
  ['push', 'pull', 'おす ↔ ひく'],
  ['boy', 'girl', 'おとこのこ ↔ おんなのこ'],
  ['near', 'far', 'ちかい ↔ とおい'],
  ['start', 'stop', 'はじめる ↔ とめる'],
  ['first', 'last', 'さいしょ ↔ さいご'],
  ['loud', 'quiet', 'うるさい ↔ しずか'],
  ['same', 'different', 'おなじ ↔ ちがう'],
  ['man', 'woman', 'おとこのひと ↔ おんなのひと'],
  ['buy', 'sell', 'かう ↔ うる'],
  ['summer', 'winter', 'なつ ↔ ふゆ'],
]
function language(id, d, k) {
  let n = d ? 4 : 3
  if (id === 'abc') {
    let i = rand(26),
      w = words[i],
      a = alphabet[i],
      lower = alphabet.map((x) => x.toLowerCase())
    let extra = {
      en: a + ', ' + w.en,
      info: a + ' ' + a.toLowerCase() + ' ・ ' + w.en + ' ' + w.pic + ' ' + w.ja,
    }
    if (!d)
      return question(big(k % 2 ? w.pic : a) + (k % 2 ? w.en : 'おなじ もじは？'), a, alphabet, n, {
        ...extra,
        listen: a,
      })
    if (d === 1) {
      if (k % 2) {
        let j = 1 + rand(24)
        return question(alphabet[j - 1] + ' □ ' + alphabet[j + 1], alphabet[j], alphabet, n, {
          en: alphabet.slice(j - 1, j + 2).join(', '),
          info: alphabet.slice(j - 1, j + 2).join(' '),
        })
      }
      return question(big(a) + 'ちいさい もじは？', lower[i], lower, n, extra)
    }
    if (k % 4 === 0) {
      let start = rand(22),
        order = lower.slice(start, start + 5)
      return tiles('ABCの じゅんに ならべよう', order, { info: order.join(' '), en: order.join(', ') })
    }
    if (k % 4 === 1) {
      let alike = varied('letters', ['bdpq', 'nmuh', 'iljt', 'vwyx', 'ceoa', 'gjpy', 'frtk', 'szce']).split(
          '',
        ),
        target = pick(alike)
      return question('どの もじ？', target, alike, 4, {
        en: target,
        listen: target.toUpperCase(),
        hidden: true,
        info: target.toUpperCase() + ' → ' + target,
      })
    }
    if (k % 4 === 2)
      return question(
        w.en,
        w.ja,
        words.map((x) => x.ja),
        4,
        extra,
      )
    return question(big(w.pic) + '_' + w.en.slice(1), lower[i], lower, 4, extra)
  }
  if (id === 'english') {
    let pool = words.filter((x) => !['xylophone', 'kite'].includes(x.en)),
      w = pick(pool)
    let extra = { info: w.pic + ' ' + w.en + ' ・ ' + w.ja, en: w.en, ja: w.ja, listen: w.en }
    if (!d)
      return question(
        big(w.pic),
        w.en,
        pool.map((x) => x.en),
        n,
        extra,
      )
    if (d === 1) {
      if (k % 2) {
        let i = rand(w.en.length)
        if (w.en[i] === ' ') i = 0
        return question(
          big(w.pic) + w.en.slice(0, i) + '□' + w.en.slice(i + 1),
          w.en[i],
          Array.from('abcdefghijklmnopqrstuvwxyz'),
          4,
          extra,
        )
      }
      return question(
        w.ja + ' ' + w.pic,
        w.en,
        pool.filter((x) => x.ja !== w.ja).map((x) => x.en),
        4,
        extra,
      )
    }
    if (k % 4 === 0) {
      let item = pick(pool.filter((x) => x.en.length >= 4 && !x.en.includes(' ')))
      return tiles(item.pic + ' ' + item.ja, Array.from(item.en), {
        en: item.en,
        info: item.en + ' ・ ' + item.ja,
      })
    }
    if (k % 4 === 1) {
      let item = pick(pool.filter((x) => x.type !== 6))
      return question(
        item.en + ' の なかまは？',
        types[item.type],
        types.filter((x) => x !== types[6]),
        4,
        { en: item.en, info: item.pic + ' ' + item.en + ' ・ ' + item.ja },
      )
    }
    if (k % 4 === 2) {
      let [x, y, meaning] = varied('antonyms', antonyms)
      return question(
        x + ' の はんたいは？',
        y,
        antonyms.map((z) => z[1]),
        4,
        {
          en: x + ', ' + y,
          info: meaning,
        },
      )
    }
    let food = pick(
      words.filter((x) =>
        [
          'milk',
          'bread',
          'rice',
          'juice',
          'grapes',
          'ice cream',
          'cake',
          'pizza',
          'honey',
          'cheese',
          'cherries',
          'corn',
          'chocolate',
          'sushi',
          'popcorn',
          'tea',
          'broccoli',
        ].includes(x.en),
      ),
    )
    return question(
      big(food.pic) + 'I like ___.',
      food.en,
      words.map((x) => x.en),
      4,
      { en: food.en, info: food.en + ' ・ ' + food.ja },
    )
  }
  if (d === 2 && k % 3 === 1) {
    let [en, ja, pic] = pick(phrases[1])
    return tiles(pic + ' ' + ja, en.replace('.', '').split(' '), {
      join: ' ',
      info: en + ' ・ ' + ja,
      en,
      listen: en,
      hidden: true,
    })
  }
  if (d === 2 && k % 3 === 2) {
    let pair = varied('minimal', [
        ['ship', 'sheep'],
        ['hat', 'hot'],
        ['bed', 'bad'],
        ['fan', 'fun'],
        ['rock', 'lock'],
        ['bag', 'bug'],
        ['cap', 'cup'],
        ['rice', 'lice'],
        ['cat', 'cut'],
        ['pen', 'pan'],
        ['light', 'right'],
        ['ball', 'bell'],
        ['pig', 'big'],
        ['fish', 'dish'],
        ['cake', 'lake'],
        ['bear', 'pear'],
        ['mouse', 'mouth'],
        ['coat', 'goat'],
        ['tree', 'three'],
        ['train', 'rain'],
        ['run', 'sun'],
        ['wing', 'ring'],
        ['king', 'kick'],
        ['car', 'card'],
        ['hand', 'sand'],
        ['hair', 'chair'],
        ['clock', 'block'],
        ['snail', 'nail'],
        ['cook', 'book'],
        ['jam', 'ham'],
      ]),
      target = pick(pair)
    let meaning = {
      ship: 'ふね',
      hat: 'ぼうし',
      hot: 'あつい',
      bed: 'ベッド',
      bad: 'わるい',
      fan: 'せんぷうき',
      fun: 'たのしみ',
      rock: 'いわ',
      lock: 'じょうまえ',
      bag: 'かばん',
      bug: 'むし',
      cap: 'ぼうし',
      cup: 'カップ',
      sheep: 'ひつじ',
      rice: 'こめ',
      lice: 'しらみ',
      cat: 'ねこ',
      cut: 'きる',
      pen: 'ペン',
      pan: 'フライパン',
      light: 'あかり',
      right: 'みぎ',
      ball: 'ボール',
      bell: 'ベル',
      pig: 'ぶた',
      big: 'おおきい',
      fish: 'さかな',
      dish: 'おさら',
      cake: 'ケーキ',
      lake: 'みずうみ',
      bear: 'くま',
      pear: 'なし',
      mouse: 'ねずみ',
      mouth: 'くち',
      coat: 'コート',
      goat: 'やぎ',
      tree: 'き',
      three: 'さん',
      train: 'でんしゃ',
      rain: 'あめ',
      run: 'はしる',
      sun: 'たいよう',
      wing: 'つばさ',
      ring: 'ゆびわ',
      king: 'おうさま',
      kick: 'ける',
      car: 'くるま',
      card: 'カード',
      hand: 'て',
      sand: 'すな',
      hair: 'かみのけ',
      chair: 'いす',
      clock: 'とけい',
      block: 'つみき',
      snail: 'かたつむり',
      nail: 'つめ',
      cook: 'りょうりする',
      book: 'ほん',
      jam: 'ジャム',
      ham: 'ハム',
    }
    return question('どっちかな？', target, pair, 2, {
      info: target + ' ・ ' + meaning[target],
      en: target,
      listen: target,
      hidden: true,
    })
  }
  let [en, ja, answer] = varied('phrase' + d, phrases[d])
  return question(
    d === 2 ? 'なんて こたえる？' : 'どの えかな？',
    answer,
    phrases[d].map((x) => x[2]),
    n,
    { en, listen: en, hidden: true, info: en + ' ・ ' + ja, pics: d < 2 },
  )
}
function makeQuestion(id, d, k) {
  if (['pref', 'flag'].includes(id)) return geography(id, d, k)
  if (['abc', 'english', 'listen'].includes(id)) return language(id, d, k)
  return basic(id, d, k)
}
function quiz(el, c) {
  let { id, d } = c,
    total = c.endless ? Infinity : [5, 8, 10][d],
    index = 0,
    review = [],
    q,
    parts = [],
    locked = false,
    seen = new Set()
  c.goal = c.endless ? 100 : total * 10
  // The answer stays on the screen until the last heart's button is pressed.
  c.manual = c.endless
  function next() {
    if (c.over) return c.end()
    if (index === total && !review.length) {
      c.rating = c.miss === 0 ? 3 : c.miss <= total * 0.4 ? 2 : 1
      return c.end()
    }
    let retry = index === total
    if (retry) q = review.shift()
    else {
      for (let tries = 0; tries < 12; tries++) {
        q = makeQuestion(id, d, index)
        if (!seen.has(q.prompt + q.answer)) break
      }
      seen.add(q.prompt + q.answer)
      index++
    }
    locked = false
    parts = []
    c.progress(retry ? 'おさらい！' : c.endless ? index + ' もんめ' : index + ' / ' + total)
    el.innerHTML = illustrate(
      '<div class="question">' +
        q.prompt +
        '</div>' +
        (q.listen
          ? '<button class="mini" id="playVoice">🔊 きく</button> <span id="transcript"></span>' +
            (q.hidden ? '<button class="mini" id="showText">ABC</button>' : '')
          : '') +
        (q.tiles ? '<div id="spelling"></div><button class="mini" id="undo">↶ もどす</button>' : '') +
        '<div id="options"></div>',
    )
    grid(
      $('#options'),
      q.tiles ? Math.min(q.options.length, 5) : q.options.length === 3 && q.pics ? 3 : 2,
      q.options,
      q.tiles ? 'letters' : q.pics ? 'pics' : 'options',
    )
    if (q.listen) {
      let t = $('#transcript'),
        show = () => {
          t.textContent = q.listen
          if ($('#transcript') === t) $('#showText')?.remove()
        }
      $('#playVoice').onclick = () => say(q.listen, 'en-US', show)
      if (q.hidden) {
        $('#showText').onclick = show
        $('#playVoice').click()
      }
    }
    if (q.tiles) {
      $('#undo').onclick = () => {
        if (parts.length) {
          parts.pop().disabled = false
          spell()
        }
      }
      spell()
    }
  }
  function spell() {
    $('#spelling').textContent = parts.map((b) => b.textContent).join(q.join ?? '') + '＿'
  }
  c.on(el, 'click', (e) => {
    if (e.target.matches('.mark')) e.target.classList.toggle('marked')
  })
  taps(el, c, (i, b) => {
    if (locked || !b.closest('#options')) return
    let answer = q.options[i]
    if (q.tiles) {
      b.disabled = true
      parts.push(b)
      spell()
      tone()
      if (parts.length !== q.tiles.length) return
      answer = parts.map((x) => x.textContent).join(q.join ?? '')
    }
    locked = true
    let ok = answer === q.answer
    if (!ok && !q.review) review.push({ ...q, review: true, options: mix(q.options) })
    c.award(ok, q.review ? 0 : 10)
    let solution = q.flagOptions ? '' : q.answer
    el.innerHTML = illustrate(
      `<h2>${ok ? '⭕ できた！' : 'おしい！'}</h2><div class="answer">${solution}</div><p class="info">${q.info || ''}</p>${q.ja ? '<button id="ja" class="mini">🔊 にほんご</button>' : ''}${q.en ? '<button id="en" class="mini">🔊 えいご</button>' : ''}<button id="next" class="primary">${c.over ? 'けっかを みる' : index === total && !review.length ? 'ゴール！' : 'つぎへ ▶'}</button>`,
    )
    if (q.en) $('#en').onclick = () => say(q.en, 'en-US')
    if (q.ja) $('#ja').onclick = () => say(q.ja)
    $('#next').onclick = () => {
      stopSound()
      next()
    }
  })
  next()
}
