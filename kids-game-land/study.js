// Six learning games for numbers and words.
const kukuSay = [
  'いんいちが いち,いんにが に,いんさんが さん,いんしが し,いんごが ご,いんろくが ろく,いんしちが しち,いんはちが はち,いんくが く',
  'にいちが に,ににんが し,にさんが ろく,にしが はち,にご じゅう,にろく じゅうに,にしち じゅうし,にはち じゅうろく,にく じゅうはち',
  'さんいちが さん,さんにが ろく,さざんが く,さんし じゅうに,さんご じゅうご,さぶろく じゅうはち,さんしち にじゅういち,さんぱ にじゅうし,さんく にじゅうしち',
  'しいちが し,しにが はち,しさん じゅうに,しし じゅうろく,しご にじゅう,しろく にじゅうし,ししち にじゅうはち,しは さんじゅうに,しく さんじゅうろく',
  'ごいちが ご,ごに じゅう,ごさん じゅうご,ごし にじゅう,ごご にじゅうご,ごろく さんじゅう,ごしち さんじゅうご,ごは しじゅう,ごっく しじゅうご',
  'ろくいちが ろく,ろくに じゅうに,ろくさん じゅうはち,ろくし にじゅうし,ろくご さんじゅう,ろくろく さんじゅうろく,ろくしち しじゅうに,ろくは しじゅうはち,ろっく ごじゅうし',
  'しちいちが しち,しちに じゅうし,しちさん にじゅういち,しちし にじゅうはち,しちご さんじゅうご,しちろく しじゅうに,しちしち しじゅうく,しちは ごじゅうろく,しちく ろくじゅうさん',
  'はちいちが はち,はちに じゅうろく,はちさん にじゅうし,はちし さんじゅうに,はちご しじゅう,はちろく しじゅうはち,はちしち ごじゅうろく,はっぱ ろくじゅうし,はっく しちじゅうに',
  'くいちが く,くに じゅうはち,くさん にじゅうしち,くし さんじゅうろく,くご しじゅうご,くろく ごじゅうし,くしち ろくじゅうさん,くは しちじゅうに,くく はちじゅういち',
].map((s) => s.split(','))

// 1. Times tables against monsters
function kukuGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    total = [12, 16, 20][d],
    tables = [
      [2, 5, 1],
      [2, 3, 4, 5, 6],
      [4, 6, 7, 8, 9],
    ][d],
    limit = [14, 9, 7][d]
  A.scene(() => {
    A.shade('#4a3b8f', '#b06ac0', A.y0, 330)
    for (let i = 0; i < 40; i++) A.dot(strew(i, 720) - 180, strew(i, 240, 1), 1.4, '#ffffffb0')
    A.dot(300, 66, 26, '#ffe9a0')
    for (let i = 0; i < 8; i++)
      A.shape(
        [
          [i * 60 - 50, 320],
          [i * 60, 240 + (i % 3) * 22],
          [i * 60 + 50, 320],
        ],
        '#5a4596',
      )
    A.box(A.x0 - 12, 300, 800, 400, '#6f9f5c', 0)
    A.box(A.x0 - 12, 300, 800, 8, '#8fc274', 0)
  })
  let q, options, foe, left, shot, step
  const done = turns(
    c,
    total,
    (i) => {
      step = i
      const a = varied('kuku' + d, tables),
        b = varied('kukub' + a, [1, 2, 3, 4, 5, 6, 7, 8, 9])
      q = [a, b]
      const near = new Set([a * b])
      for (const v of mix([
        a * (b + 1),
        a * (b - 1),
        (a + 1) * b,
        (a - 1) * b,
        a * b + 1,
        a * b + 2,
        a * b - 2,
        a * b + 10,
      ]))
        if (v > 0 && near.size < 4) near.add(v)
      options = mix([...near])
      foe = {
        pic:
          i === total - 1
            ? '🐲'
            : varied('kukufoe', ['👾', '👹', '👻', '🤖', '🦇', '🐙', '👽', '🦖', '🧟', '🦂']),
        hit: 0,
        gone: false,
      }
      left = limit / (1 + (c.pace - 1) * 0.5)
      shot = null
    },
    1750,
  )
  const spotOf = (i) => [94 + (i % 2) * 172, 418 + Math.floor(i / 2) * 78]
  function answer(i) {
    if (shot || foe.gone || c.over || options[i] === undefined) return
    const ok = options[i] === q[0] * q[1]
    shot = { i, ok, t: 0, from: spotOf(i), v: options[i] }
    sound.swish()
  }
  A.touch((x, y) => {
    const i = [0, 1, 2, 3].find((i) => Math.abs(spotOf(i)[0] - x) < 82 && Math.abs(spotOf(i)[1] - y) < 36)
    if (i !== undefined) answer(i)
  })
  c.on(document, 'keydown', (e) => e.key >= '1' && e.key <= '4' && answer(+e.key - 1))
  c.peek = () => ({ q, options, shot, foe, spotOf })
  c.update = (real) => {
    const dt = A.tick(real)
    foe.hit = Math.max(0, foe.hit - dt * 3)
    if (!shot && !foe.gone && !c.over && (left -= dt) <= 0) {
      foe.gone = true
      foe.won = true
      A.say('じかんぎれ！', 180, 300, 34, '#fff', '#5b6785')
      A.shake(8)
      sound.crash()
      done(false, 0, 'こたえは ' + q[0] * q[1])
    }
    if (shot && shot.t < 1 && (shot.t += dt * 3.4) >= 1) {
      foe.gone = true
      if (shot.ok) {
        const quick = left > limit * 0.55
        foe.hit = 1
        A.shake(10)
        sound.crash()
        sound.coin()
        A.burst(180, 200, festive, 26, { power: 320 })
        A.say(quick ? 'はやい！ +15' : 'せいかい！ +10', 180, 90, 32, '#ffe14d', '#5b2a8a', 1.2)
        say(kukuSay[q[0] - 1][q[1] - 1])
        done(true, quick ? 15 : 10)
      } else {
        foe.won = true
        A.say('ざんねん！', 180, 90, 32, '#fff', '#5b6785')
        sound.drop()
        done(false, 0, 'こたえは ' + q[0] * q[1])
      }
    }
    A.begin()
    const near = between(1 - left / limit, 0, 1),
      size = mid(92, 150, near) * (step === total - 1 && !c.endless ? 1.2 : 1),
      bob = Math.sin(c.elapsed / 220) * 6
    A.dot(180, 306, size * 0.4, '#00000040', 9)
    if (!foe.gone || foe.won)
      A.pic(
        foe.pic,
        180,
        300 - size / 2 + bob + (foe.won ? 8 : 0),
        size,
        foe.won ? Math.sin(c.elapsed / 70) * 0.1 : 0,
      )
    A.box(70, 20, 220, 12, '#ffffff40', 6)
    A.box(70, 20, 220 * Math.max(0, left / limit), 12, near > 0.7 ? '#ff5a62' : '#ffe14d', 6)
    A.box(56, 322, 248, 54, '#fff', 20, '#5b2a8a', 4)
    const solved = shot && shot.t >= 1
    A.text(
      q[0] + ' × ' + q[1] + ' ＝ ' + (solved || foe.gone ? q[0] * q[1] : '？'),
      180,
      350,
      34,
      '#4a2f86',
      null,
    )
    if (!d && !foe.gone) {
      // rows of dots make the numbers easy to see
      for (let a = 0; a < q[0]; a++)
        for (let b = 0; b < q[1]; b++) A.dot(180 + (b - (q[1] - 1) / 2) * 15, 52 + a * 14, 5, '#ffe14d')
    }
    if (foe.gone) {
      A.box(20, 226, 320, 44, '#fff8e0', 18, '#ffb02e', 3)
      A.text(kukuSay[q[0] - 1][q[1] - 1], 180, 249, 19, '#8a4a1e', null)
    }
    options.forEach((v, i) => {
      const [x, y] = spotOf(i),
        on = shot?.i === i
      if (on && shot.t < 1) return
      const right = solved && v === q[0] * q[1]
      A.box(x - 78, y - 30, 156, 64, '#00000030', 20)
      A.box(
        x - 78,
        y - 33,
        156,
        62,
        right ? '#43c76b' : on ? '#9aa5b8' : ['#ff7a8f', '#ffab3d', '#4fb0f5', '#a77be8'][i],
        20,
        '#fff',
        4,
      )
      A.text(v, x, y - 1, 34)
    })
    if (shot && shot.t < 1) {
      const t = shot.t,
        x = mid(shot.from[0], 180, t),
        y = mid(shot.from[1], 200, t) - Math.sin(t * 3.14) * 40
      A.pic('🔥', x, y + 10, 66)
      A.text(shot.v, x, y, 30)
    }
    A.end()
  }
}

// 2. Turn the hands of a clock
function clocksetGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    X = 180,
    Y = 302,
    R = 136,
    keysOn = buttonsOn(A),
    unit = [30, 5, 5][d]
  A.scene(() => {
    A.shade('#fff0cf', '#ffd6b8')
    for (let i = 0; i < 20; i++) A.dot(strew(i, 720) - 180, strew(i, 575, 1), 22, '#ffffff38')
  })
  let now,
    want,
    text,
    label,
    lock,
    last = null,
    tickAt
  const words2 = (m) => {
    const k = ((m % 60) + 60) % 60
    return (
      (Math.floor(m / 60) % 12 || 12) +
      'じ' +
      (k === 0 ? '' : k === 30 && !d ? ' はん' : ' ' + k + (k % 10 ? 'ふん' : 'ぷん'))
    )
  }
  const done = turns(
    c,
    [5, 6, 8][d],
    (i) => {
      const from = i % 3 === 2 || d === 2
      now = rand(12) * 60 + (d ? rand(12) * 5 : 0)
      label = 'この じかんに あわせよう'
      if (d && from) {
        // later or earlier than the time on the clock
        const gap = pick(d === 1 ? [10, 20, 30] : [15, 25, 40, 50, 60, 90]),
          sign = d === 2 && rand(3) === 0 ? -1 : 1
        want = (now + sign * gap + 720) % 720
        label = 'いまは ' + words2(now)
        const span =
          gap >= 60 ? Math.floor(gap / 60) + 'じかん' + (gap % 60 ? (gap % 60) + 'ぷん' : '') : gap + 'ふん'
        text =
          'いまから ' + (gap % 10 === 0 && gap < 60 ? gap + 'ぷん' : span) + (sign > 0 ? ' あと' : ' まえ')
      } else {
        do want = rand(12) * 60 + rand(60 / unit) * unit
        while (want === now)
        text = words2(want)
      }
      lock = false
      tickAt = now
      last = null
    },
    1700,
  )
  const snap = () => (((Math.round(now / unit) * unit) % 720) + 720) % 720
  function check() {
    if (lock || c.over) return
    lock = true
    now = snap()
    c.moves++
    if (snap() === want) {
      A.say('ぴったり！', 180, 300, 48, '#ffe14d', '#b3541e', 1.3)
      A.party()
      jingle()
      say(words2(want))
      done(true, 10)
    } else {
      A.say('せいかいは ' + words2(want), 180, 300, 27, '#fff', '#5b6785', 1.5)
      sound.drop()
      c.later(300, () => (now = want))
      done(false, 0, words2(want))
    }
  }
  A.touch(
    (x, y) => {
      if (lock) return
      const k = keysOn.tapped(x, y)
      if (k === 'ok') return check()
      if (k === 'plus' || k === 'minus') {
        now = snap() + (k === 'plus' ? unit : -unit)
        return sound.tick()
      }
      last = Math.atan2(y - Y, x - X)
    },
    (x, y) => {
      if (last === null || lock || Math.hypot(x - X, y - Y) < 14) return
      const a = Math.atan2(y - Y, x - X)
      let turn = a - last
      if (turn > 3.1416) turn -= 6.2832
      if (turn < -3.1416) turn += 6.2832
      last = a
      now += (turn / 6.2832) * 60
      if (Math.round(now / unit) !== Math.round(tickAt / unit)) {
        sound.tick()
        tickAt = now
      }
    },
    () => {
      last = null
      if (!lock) now = snap()
    },
  )
  c.peek = () => ({ now, want, lock, unit, spot: keysOn.spot })
  c.update = (real) => {
    A.tick(real)
    A.begin()
    A.box(18, 16, 324, 96, '#fff', 26, '#ffb56b', 5)
    A.text(label, 180, 42, 18, '#a8743c', null)
    A.text(text, 180, 80, Math.min(32, 300 / text.length), '#d2482c', null)
    A.dot(X + 4, Y + 10, R + 16, '#00000022')
    A.dot(X, Y, R + 16, '#ff8a5c')
    A.dot(X, Y, R + 4, '#fff')
    for (const s of [-1, 1]) A.pic('🔔', X + s * 82, Y - R - 14, 42, s * 0.4)
    for (let i = 0; i < 60; i++) {
      const a = (i * 6.2832) / 60,
        r = i % 5 ? 4 : 10
      A.line(
        [
          [X + Math.sin(a) * R, Y - Math.cos(a) * R],
          [X + Math.sin(a) * (R - r), Y - Math.cos(a) * (R - r)],
        ],
        i % 5 ? '#c9d3e2' : '#5b6785',
        i % 5 ? 2 : 4,
      )
    }
    for (let i = 1; i < 13; i++) {
      const a = (i * 6.2832) / 12
      A.text(i, X + Math.sin(a) * (R - 27), Y - Math.cos(a) * (R - 27), 23, '#3b4663', null)
      if (d === 0 || (d === 1 && c.hits < 2))
        A.text(i === 12 ? 0 : i * 5, X + Math.sin(a) * (R + 11), Y - Math.cos(a) * (R + 11), 10, '#fff', null)
    }
    const m = ((now % 60) * 6.2832) / 60,
      h = (now * 6.2832) / 720
    A.line(
      [
        [X, Y],
        [X + Math.sin(h) * 66, Y - Math.cos(h) * 66],
      ],
      '#3f87f5',
      13,
    )
    A.line(
      [
        [X, Y],
        [X + Math.sin(m) * 104, Y - Math.cos(m) * 104],
      ],
      '#ff5a62',
      8,
    )
    A.dot(X, Y, 11, '#3b4663')
    A.dot(X, Y, 4, '#fff')
    keysOn.clear()
    keysOn.draw('minus', 20, 478, 74, 52, '−', '#8a94ad', !lock)
    keysOn.draw('ok', 104, 478, 152, 52, 'できた！', '#ff7a45', !lock)
    keysOn.draw('plus', 266, 478, 74, 52, '＋', '#8a94ad', !lock)
    if (!c.moves) A.text('ゆびで くるくる まわそう', 180, 548, 15, '#fff', '#a8743c')
    A.end()
  }
}

// 3. A pair of scales
function balanceGame(el, c) {
  const d = c.d,
    A = arena(el, c)
  A.scene(() => {
    A.shade('#dff5ff', '#bfe6e0')
    A.box(A.x0 - 12, 400, 800, 300, '#e6c08f', 0)
    A.box(A.x0 - 12, 396, 800, 8, '#f5dbb0', 0)
  })
  let goal,
    left,
    bag,
    tilt = 0,
    lock,
    tries
  const sum = () => bag.filter((w) => w.on).reduce((a, w) => a + w.v, 0)
  const done = turns(
    c,
    [5, 6, 7][d],
    (i) => {
      const n = [4, 5, 6][d],
        pool = [
          [1, 2, 3, 4, 5],
          [1, 2, 3, 4, 5, 6, 7, 8],
          [3, 4, 5, 6, 7, 8, 9, 11, 12, 13],
        ][d]
      const weights = mix(pool).slice(0, n)
      const use = mix(weights).slice(0, Math.min(n - 1, 2 + (d && i > 2 ? 1 : 0) + (d === 2 ? 1 : 0)))
      goal = use.reduce((a, b) => a + b, 0)
      bag = weights
        .sort((a, b) => a - b)
        .map((v, k) => ({
          v,
          on: false,
          x: 180 + (k - (n - 1) / 2) * (330 / n),
          y: 470,
          hx: 180 + (k - (n - 1) / 2) * (330 / n),
          hop: 0,
        }))
      left = varied('heavy', ['🐘', '🍉', '🎃', '🐷', '🧸', '🚲', '📺', '🎒', '🐼', '🪨'])
      lock = false
      tries = 0
    },
    1700,
  )
  A.touch((x, y) => {
    if (lock || c.over) return
    const w = bag.find((w) => Math.hypot(w.x - x, w.y - y) < 32)
    if (!w) return
    w.on = !w.on
    w.hop = 1
    c.moves++
    tries++
    sound.knock()
    const s = sum()
    if (s === goal) {
      lock = true
      c.later(650, () => {
        const par = bag.filter((w) => w.on).length
        A.say('つりあった！', 180, 130, 42, '#ffe14d', '#2a7a6a', 1.3)
        A.say(
          bag
            .filter((w) => w.on)
            .map((w) => w.v)
            .join('＋') +
            '＝' +
            goal,
          180,
          340,
          26,
          '#fff',
          '#2a7a6a',
          1.5,
        )
        A.party()
        jingle()
        done(true, tries <= par ? 15 : 10)
      })
    } else if (s > goal + 12) {
      A.say('おもすぎ！', 180, 130, 28, '#fff', '#5b6785', 0.7)
    }
  })
  c.peek = () => ({ bag, goal, lock })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g,
      want = between((sum() - goal) / 14, -1, 1) * 0.3
    tilt += (want + Math.sin(c.elapsed / 500) * (want ? 0.006 : 0) - tilt) * Math.min(1, dt * 5)
    A.begin()
    A.shape(
      [
        [180, 210],
        [214, 400],
        [146, 400],
      ],
      '#c98a4e',
    )
    A.box(118, 388, 124, 18, '#a86f3a', 8)
    const pan = (s) => [180 + Math.cos(tilt) * 112 * s, 212 + Math.sin(tilt) * 112 * s]
    A.line([pan(-1), pan(1)], '#8a5a33', 12)
    A.dot(180, 212, 15, '#ffd23c')
    A.dot(180, 212, 6, '#a86f3a')
    for (const s of [-1, 1]) {
      const [x, y] = pan(s)
      for (const k of [-1, 1])
        A.line(
          [
            [x, y],
            [x + k * 46, y + 82],
          ],
          '#a98b6a',
          2.5,
        )
      A.dot(x, y + 86, 58, '#7d8aa5', 11)
      A.dot(x, y + 83, 58, '#aab6cd', 11)
      if (s < 0) {
        A.pic(left, x, y + 44, 74)
        A.box(x - 27, y + 92, 54, 32, '#fff', 12, '#ff8a5c', 3)
        A.text(goal, x, y + 109, 23, '#d2482c', null)
      } else if (d < 2) {
        A.box(x - 27, y + 92, 54, 32, '#fff', 12, '#3f87f5', 3)
        A.text(sum(), x, y + 109, 23, '#2f6bd0', null)
      }
    }
    const on = bag.filter((w) => w.on),
      [px, py] = pan(1)
    bag.forEach((w) => {
      const i = on.indexOf(w),
        tx = w.on ? px + ((i % 3) - (Math.min(3, on.length) - 1) / 2) * 34 : w.hx,
        ty = w.on ? py + 62 - Math.floor(i / 3) * 34 : 470
      w.x += (tx - w.x) * Math.min(1, dt * 11)
      w.y += (ty - w.y) * Math.min(1, dt * 11)
      w.hop = Math.max(0, w.hop - dt * 3)
      const q = (w.on ? 17 : 23 + Math.min(5, w.v / 3)) + w.hop * 4
      A.shape(
        [
          [w.x - q * 0.7, w.y - q * 0.55],
          [w.x + q * 0.7, w.y - q * 0.55],
          [w.x + q, w.y + q * 0.8],
          [w.x - q, w.y + q * 0.8],
        ],
        festive[w.v % 6],
      )
      g.globalAlpha = 1
      A.hoop(w.x, w.y - q * 0.8, q * 0.3, festive[w.v % 6], q * 0.18)
      A.text(w.v, w.x, w.y + q * 0.16, q * 0.95)
    })
    A.text('おもりを えらんで ' + goal + ' に しよう', 180, 535, 18, '#fff', '#8a5a33')
    A.end()
  }
}

// 4. Word cards against a robot
const kanjiCards =
  '山やま⛰️ 木き🌳 花はな🌷 雨あめ☔ 雪ゆき❄️ 月つき🌙 星ほし⭐ 犬いぬ🐕 魚さかな🐟 鳥とり🐦 牛うし🐄 馬うま🐎 虫むし🐛 車くるま🚗 船ふね🚢 本ほん📕 耳みみ👂 口くち👄 足あし🦶 家いえ🏠 火ひ🔥 水みず💧 貝かい🐚 石いし🪨 竹たけ🎋 森もり🌲 糸いと🧵 米こめ🍚 茶ちゃ🍵 猫ねこ🐈'
    .split(' ')
    .map((s) => s.match(/^(.)([ぁ-ん]+)(.+)$/u).slice(1))
function karutaGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    n = [9, 12, 16][d],
    cols = [3, 3, 4][d],
    rows = n / cols
  const pool =
    d === 2
      ? mix(kanjiCards)
          .slice(0, n)
          .map(([k, ja, pic]) => ({ face: k, ja, pic, kanji: true }))
      : (() => {
          const seen = new Set(),
            out = []
          for (const w of mix(words)) {
            const first = w.ja[0]
            if (
              w.type > 6 ||
              w.type === 5 ||
              w.ja.length < 2 ||
              w.ja.length > 7 ||
              seen.has(d ? w.pic : first) ||
              /[一-龠]/.test(w.ja)
            )
              continue
            seen.add(d ? w.pic : first)
            out.push({ face: d ? '' : first, ja: w.ja, pic: w.pic })
            if (out.length === n) break
          }
          return out
        })()
  A.scene(() => {
    A.shade('#cfe3a2', '#b4cf86')
    for (let x = A.x0 - 12; x < A.x1 + 12; x += 7)
      A.line(
        [
          [x, A.y0],
          [x, A.y1],
        ],
        '#a5c0764d',
        2,
      )
    A.box(A.x0 - 12, 116, 800, 6, '#5f7d3c', 0)
  })
  const w = 320 / cols - 10,
    h = Math.min(w * 1.28, 400 / rows - 8)
  let cards = pool.map((o, i) => ({
      ...o,
      x: 180 + ((i % cols) - (cols - 1) / 2) * (w + 10),
      y: 330 + (Math.floor(i / cols) - (rows - 1) / 2) * (h + 8),
      a: (Math.random() - 0.5) * 0.14,
      gone: false,
      t: 0,
      who: -1,
    })),
    order = mix(cards),
    now = null,
    heard = 0,
    robot = 0,
    lock = true,
    tally = [0, 0],
    arm = 0,
    miss = null
  c.goal = n * 10
  const show = () => c.progress('きみ ' + tally[0] + ' ー ' + tally[1] + ' 🤖　のこり ' + order.length)
  function read() {
    now = order.shift()
    if (!now) {
      const gap = tally[0] - tally[1]
      c.rating = gap > 0 ? 3 : gap > -4 ? 2 : 1
      A.say(
        gap > 0 ? 'きみの かち！' : gap ? 'ロボの かち！' : 'ひきわけ！',
        180,
        300,
        46,
        '#ffe14d',
        '#3f6a2a',
        1.6,
      )
      if (gap > 0) {
        A.party()
        jingle()
      }
      return c.later(1900, c.end)
    }
    heard = 0
    lock = false
    robot = ([7, 5.6, 4.6][d] + Math.random() * 2) * (order.length < 3 ? 0.75 : 1)
    arm = 0
    miss = null
    show()
    say(now.ja)
  }
  show()
  c.later(900, read)
  function take(card, who) {
    lock = true
    card.gone = true
    card.who = who
    card.t = 0
    tally[who]++
    A.shake(8)
    sound.thud()
    A.ring(card.x, card.y, who ? '#8a94ad' : '#ffe14d', 90)
    A.burst(card.x, card.y, who ? ['#c5ccd9'] : ['#ffe14d', '#fff'], 16, { power: 260 })
    if (who) A.say('ロボに とられた！', 180, 250, 28, '#fff', '#5b6785')
    else {
      const quick = heard < 2.2
      well(c, quick ? 15 : 10)
      A.say(quick ? 'はやい！ +15' : 'とった！ +10', 180, 250, 36, '#ffe14d', '#3f6a2a')
      sound.coin()
    }
    show()
    c.later(1300, read)
  }
  A.touch((x, y) => {
    if (lock) return
    const card = cards.find((o) => !o.gone && Math.abs(o.x - x) < w / 2 + 3 && Math.abs(o.y - y) < h / 2 + 3)
    if (!card) return
    if (card === now) take(card, 0)
    else {
      miss = { card, t: 0.5 }
      c.miss++
      c.streak = 0
      // a wrong card gives the robot a head start
      robot -= 1.2
      note(200, 0.16, 'triangle', 0.12, 0, 130)
      A.say('おてつき！', card.x, card.y, 24, '#fff', '#5b6785', 0.7)
    }
  })
  c.peek = () => ({ cards, now, lock, heard })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    if (!lock) {
      heard += dt
      robot -= dt
      if (robot < 0.5) arm = Math.min(1, arm + dt * 2)
      if (robot <= 0) take(now, 1)
    }
    if (miss) miss.t -= dt
    A.begin()
    for (const o of cards) {
      if (o.gone) {
        o.t += dt * 2.2
        if (o.t > 1) continue
      }
      const t = o.gone ? ease.inout(o.t) : 0,
        wrong = miss?.card === o && miss.t > 0
      g.save()
      g.translate(
        mid(o.x, o.who ? 330 : 30, t) + (wrong ? Math.sin(miss.t * 60) * 5 : 0),
        mid(o.y, o.who ? 60 : 600, t),
      )
      g.rotate(o.a + t * 5)
      g.scale(1 - t * 0.5, 1 - t * 0.5)
      A.box(-w / 2 + 2, -h / 2 + 5, w, h, '#00000030', 8)
      A.box(-w / 2, -h / 2, w, h, '#fffdf3', 8, o.kanji ? '#c2504a' : '#3f8a5a', 5)
      if (o.kanji) A.text(o.face, 0, 2, Math.min(w, h) * 0.66, '#33304d', null)
      else if (o.face) {
        A.pic(o.pic, 0, 8, Math.min(w, h) * 0.66)
        A.dot(w / 2 - 17, -h / 2 + 17, 15, '#fff')
        A.hoop(w / 2 - 17, -h / 2 + 17, 15, '#d2482c', 2.5)
        A.text(o.face, w / 2 - 17, -h / 2 + 18, 18, '#33304d', null)
      } else A.pic(o.pic, 0, 0, Math.min(w, h) * 0.76)
      g.restore()
    }
    if (arm && now && !now.gone) {
      g.globalAlpha = 0.9
      A.line(
        [
          [330, 70],
          [mid(330, now.x, arm * 0.8), mid(70, now.y, arm * 0.8)],
        ],
        '#8a94ad',
        13,
      )
      A.pic('✋', mid(330, now.x, arm * 0.8), mid(70, now.y, arm * 0.8), 46)
      g.globalAlpha = 1
    }
    A.box(10, 14, 276, 88, '#fffdf3', 22, '#c2504a', 4)
    if (now) {
      const said = now.ja.slice(0, Math.ceil(heard * [5, 3.2, 3.2][d]))
      A.text(
        d === 0
          ? said + (said.length < now.ja.length ? '…' : '')
          : d === 1
            ? toKatakana(said) + (said.length < now.ja.length ? '…' : '')
            : '「' + said + '」',
        148,
        58,
        32,
        '#33304d',
        null,
      )
    } else A.text('よーい…', 148, 58, 30, '#33304d', null)
    A.pic('🤖', 322, 58 + Math.sin(c.elapsed / 300) * 3, 60)
    A.end()
  }
}

// 5. A train of words
const plainKana = (s) =>
  s.replace(
    /[ゃゅょっぁぃぅぇぉ]/g,
    (k) => ({ ゃ: 'や', ゅ: 'ゆ', ょ: 'よ', っ: 'つ', ぁ: 'あ', ぃ: 'い', ぅ: 'う', ぇ: 'え', ぉ: 'お' })[k],
  )
function wordLinks() {
  const seen = new Set()
  return words
    .map((w) => ({
      ...w,
      kana: plainKana(w.ja.replace(/[ァ-ヶ]/g, (k) => String.fromCharCode(k.charCodeAt(0) - 96))),
    }))
    .filter(
      (w) =>
        w.type !== 5 &&
        !/ー$/.test(w.ja) &&
        w.ja.length > 1 &&
        /^[ぁ-んー]+$/.test(w.kana) &&
        !/のたこ/.test(w.ja) &&
        !seen.has(w.kana) &&
        seen.add(w.kana),
    )
}
function shiritoriGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    total = [7, 9, 12][d],
    all = wordLinks(),
    from = (k) => all.filter((w) => w.kana[0] === k && !w.kana.endsWith('ん')),
    size = [4, 6, 6][d]
  A.scene(() => {
    A.shade('#a9e0ff', '#eefbdc', A.y0, 300)
    A.cloud(70, 34, 0.8)
    A.cloud(300, 54, 0.7)
    for (let i = 0; i < 8; i++) A.dot(i * 56, 212, 46, i % 2 ? '#9bd989' : '#8ccf7c', 40)
    A.box(A.x0 - 12, 190, 800, 400, '#8fd07e', 0)
    for (let i = 0; i < 24; i++) A.box(A.x0 + i * 22, 194, 9, 22, '#8a5a33', 2)
    A.box(A.x0 - 12, 196, 800, 4, '#7d8aa5', 0)
    A.box(A.x0 - 12, 208, 800, 4, '#7d8aa5', 0)
  })
  // A chain that can go on: look ahead, so the way never ends early.
  function chain() {
    const starts = mix(all.filter((w) => !w.kana.endsWith('ん')))
    let budget = 20000
    const grow = (list, used) => {
      if (list.length > total) return list
      if (--budget < 0) return null
      for (const w of mix(from(list.at(-1).kana.at(-1)))) {
        if (used.has(w.kana)) continue
        used.add(w.kana)
        const found = grow([...list, w], used)
        if (found) return found
        used.delete(w.kana)
      }
      return null
    }
    for (const w of starts) {
      const found = grow([w], new Set([w.kana]))
      if (found) return found
    }
  }
  const way = chain()
  let at = 0,
    bubbles = [],
    shift = 0,
    lock = false,
    cars = [way[0]]
  c.goal = total * 10
  function deal() {
    const last = cars.at(-1).kana.at(-1),
      good = way[at + 1],
      used = new Set(cars.map((w) => w.kana))
    const others = mix(
      all.filter((w) => w.kana[0] !== last && !used.has(w.kana) && w.kana !== good.kana),
    ).slice(0, size - 1)
    // words that end in ん are a trap
    if (d && at % 2) {
      const trap = all.filter((w) => w.kana[0] === last && w.kana.endsWith('ん'))
      if (trap.length) others[0] = pick(trap)
    }
    bubbles = mix([good, ...others]).map((w, i) => ({
      w,
      x: 66 + (i % 3) * 114 + (size === 4 ? (i % 2) * 114 - (i % 3) * 114 + 57 : 0),
      y: size === 4 ? 320 + Math.floor(i / 2) * 124 : 316 + Math.floor(i / 3) * 126,
      t: -i * 0.08,
      a: rand(7),
    }))
    c.progress('🚃 ' + at + ' / ' + total + '　つぎは「' + last + '」')
  }
  deal()
  A.touch((x, y) => {
    if (lock) return
    const b = bubbles.find((b) => Math.hypot(b.x - x, b.y - y) < 52)
    if (!b || b.t < 0.6) return
    const last = cars.at(-1).kana.at(-1)
    if (b.w !== way[at + 1]) {
      oops(c)
      b.no = 0.5
      const n = b.w.kana[0] === last && b.w.kana.endsWith('ん')
      A.say(
        n ? '「ん」で おわっちゃう！' : '「' + b.w.ja + '」は「' + b.w.kana[0] + '」だよ',
        180,
        262,
        20,
        '#fff',
        '#5b6785',
        1.2,
      )
      return
    }
    lock = true
    at++
    cars.push(b.w)
    shift = 1
    b.fly = 0
    well(c, 10)
    sound.coin()
    say(b.w.ja)
    A.burst(b.x, b.y, festive, 14)
    A.say(b.w.ja + '！', 180, 262, 30, '#ffe14d', '#2a7a4a', 1)
    c.later(1000, () => {
      if (at === total) {
        A.say('ながい れっしゃが できた！', 180, 380, 26, '#ffe14d', '#2a7a4a', 1.8)
        A.party()
        jingle()
        c.rating = c.miss < 2 ? 3 : c.miss < 5 ? 2 : 1
        bubbles = []
        return c.later(2000, c.end)
      }
      deal()
      lock = false
    })
  })
  c.peek = () => ({ bubbles, want: way[at + 1], lock })
  c.update = (real) => {
    const dt = A.tick(real)
    shift = Math.max(0, shift - dt * 1.6)
    A.begin()
    const gone = at === total && !bubbles.length ? (c.stage.leave = (c.stage.leave || 0) + dt * 130) : 0
    // the newest car stands on the right
    const W = 92,
      head = 268 + gone
    for (let i = cars.length - 1, x = head + shift * W; i >= 0 && x > A.x0 - 60; i--, x -= W) {
      const w = cars[i],
        fresh = i === cars.length - 1
      A.box(x - 42, 118, 84, 70, festive[i % 6], 12, '#fff', 4)
      A.box(x - 34, 125, 68, 42, '#ffffffe6', 8)
      A.pic(w.pic, x, 146, 40)
      for (const s of [-1, 1]) (A.dot(x + s * 24, 194, 11, '#3b4663'), A.dot(x + s * 24, 194, 4, '#fff'))
      if (i)
        A.line(
          [
            [x - 50, 180],
            [x - 42, 180],
          ],
          '#3b4663',
          5,
        )
      // the last sound stands out
      const ja = w.ja,
        size2 = Math.min(16, 80 / ja.length)
      if (fresh) {
        A.g.font = '800 ' + 22 + 'px ' + fontFace
        A.box(x - 64, 76, 128, 34, '#fff', 15, '#ff8a5c', 3)
        const s2 = Math.min(21, 112 / ja.length)
        ;[...ja].forEach((k, j) =>
          A.text(
            k,
            x + (j - (ja.length - 1) / 2) * s2,
            94,
            s2,
            j === ja.length - 1 ? '#e5363d' : '#5a4a3a',
            null,
          ),
        )
      } else A.text(ja, x, 178, size2, '#fff', '#00000050')
    }
    for (const b of bubbles) {
      b.t = Math.min(1, b.t + dt * 3)
      b.no = Math.max(0, (b.no || 0) - dt)
      if (b.t <= 0) continue
      if (b.fly !== undefined) {
        b.fly = Math.min(1, b.fly + dt * 2.6)
        if (b.fly < 1) A.pic(b.w.pic, mid(b.x, head, b.fly), mid(b.y, 146, b.fly), mid(66, 40, b.fly))
        continue
      }
      const x = b.x + Math.sin(b.no * 50) * b.no * 14,
        y = b.y + Math.sin(c.elapsed / 420 + b.a) * 4,
        q = ease.back(b.t)
      A.dot(x + 2, y + 6, 50 * q, '#00000020')
      A.dot(x, y, 50 * q, '#fff')
      A.hoop(x, y, 50 * q, lock ? '#d5dce8' : '#ffb56b', 4)
      A.pic(b.w.pic, x, y - (d === 2 ? 0 : 9), 58 * q)
      // the words are written out on the first two levels
      if (d < 2) A.text(b.w.ja, x, y + 33, Math.min(16, 84 / b.w.ja.length), '#5a4a3a', null)
    }
    A.end()
  }
}

// 6. Cut shapes into equal parts
function halfGame(el, c) {
  const d = c.d,
    A = arena(el, c),
    total = [6, 8, 8][d]
  A.scene(() => {
    A.shade('#ffe6c9', '#ffcf9f')
    A.box(16, 120, 328, 340, '#d9a066', 26, '#b87c45', 6)
    for (let i = 0; i < 9; i++)
      A.line(
        [
          [26, 142 + i * 36],
          [334, 142 + i * 36],
        ],
        '#c98c5233',
        3,
      )
  })
  const round = (n, rx, ry = rx) =>
    seq(n, (i) => [Math.cos((i * 6.283) / n) * rx, Math.sin((i * 6.283) / n) * ry])
  const easyShapes = [
    ['まる', round(40, 110)],
    [
      'しかく',
      [
        [-100, -100],
        [100, -100],
        [100, 100],
        [-100, 100],
      ],
    ],
    [
      'さんかく',
      [
        [0, -115],
        [118, 95],
        [-118, 95],
      ],
    ],
    [
      'ながしかく',
      [
        [-125, -62],
        [125, -62],
        [125, 62],
        [-125, 62],
      ],
    ],
    ['たまご', round(40, 84, 116)],
    [
      'ひしがた',
      [
        [0, -125],
        [92, 0],
        [0, 125],
        [-92, 0],
      ],
    ],
  ]
  const area = (p) =>
    Math.abs(
      p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0),
    ) / 2
  // the part of a shape on one side of a line
  function clip(p, a, b, sign) {
    const side = (q) => sign * ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])),
      out = []
    p.forEach((q, i) => {
      const r = p[(i + 1) % p.length],
        s = side(q),
        t = side(r)
      if (s >= 0) out.push(q)
      if (s * t < 0) out.push([mid(q[0], r[0], s / (s - t)), mid(q[1], r[1], s / (s - t))])
    })
    return out
  }
  let shape, name, tint, want, cut, line, parts, t
  const done = turns(
    c,
    total,
    (i) => {
      let p
      if (i < [4, 2, 1][d]) [name, p] = varied('halfeasy', easyShapes)
      else {
        ;[name, p] = varied('halfline' + d, outlines[d ? rand(2) + 1 : 0])
        p = p.map(([x, y]) => [(x - 50) * 2.7, (y - 50) * 2.7])
      }
      const a = d ? Math.random() * 6.28 : 0
      shape = p.map(([x, y]) => [
        180 + x * Math.cos(a) - y * Math.sin(a),
        290 + x * Math.sin(a) + y * Math.cos(a),
      ])
      // keep a turned shape on the board
      const xs = shape.map((q) => q[0]),
        ys = shape.map((q) => q[1]),
        k = Math.min(1, 290 / (Math.max(...xs) - Math.min(...xs)), 300 / (Math.max(...ys) - Math.min(...ys))),
        cx = (Math.max(...xs) + Math.min(...xs)) / 2,
        cy = (Math.max(...ys) + Math.min(...ys)) / 2
      shape = shape.map(([x, y]) => [180 + (x - cx) * k, 290 + (y - cy) * k])
      want = d === 2 && i % 3 === 2 ? pick([25, 33]) : d === 1 && i % 4 === 3 ? 25 : 50
      tint = festive[i % 6]
      cut = null
      line = null
      parts = null
      t = 0
    },
    2200,
  )
  function slice(a, b) {
    const one = clip(shape, a, b, 1),
      two = clip(shape, a, b, -1),
      all = area(one) + area(two),
      q = (area(one) / all) * 100
    if (q < 3 || q > 97) return
    cut = [a, b]
    const big = Math.max(q, 100 - q),
      small = 100 - big,
      off = Math.abs(small - want)
    parts = [
      { p: one, q },
      { p: two, q: 100 - q },
    ]
    t = 0
    sound.swish()
    noise(3200, 0.1, 0.12, 'highpass')
    A.shake(5)
    const nx = -(b[1] - a[1]),
      ny = b[0] - a[0],
      l = Math.hypot(nx, ny)
    parts[0].dir = [nx / l, ny / l]
    parts[1].dir = [-nx / l, -ny / l]
    c.moves++
    c.later(520, () => {
      const word =
          off < 1 ? 'ピッタリ！！' : off < 3 ? 'すばらしい！' : off < [8, 6, 5][d] ? 'いいね！' : 'うーん…',
        points = off < 1 ? 20 : off < 3 ? 15 : off < [8, 6, 5][d] ? 10 : 0
      A.say(word, 180, 90, points ? 42 : 34, points ? '#ffe14d' : '#fff', points ? '#c2337a' : '#5b6785', 1.5)
      if (off < 3) {
        A.party()
        jingle()
      } else if (points) sound.coin()
      done(points > 0, points, 'おしい！')
    })
  }
  A.touch(
    (x, y) => {
      if (!cut && !c.over)
        line = [
          [x, y],
          [x, y],
        ]
    },
    (x, y) => line && (line[1] = [x, y]),
    () => {
      const l = line
      line = null
      if (l && !cut && Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]) > 40) slice(...l)
    },
  )
  c.peek = () => ({ shape, cut, want, clip, area })
  c.update = (real) => {
    const dt = A.tick(real),
      g = A.g
    t = Math.min(1, t + dt * 2)
    A.begin()
    A.box(46, 18, 268, 54, '#fff', 24, '#ffb56b', 4)
    A.text(
      want === 50 ? 'ちょうど はんぶんに！' : want === 25 ? '４ぶんの１ に きろう' : '３ぶんの１ に きろう',
      180,
      46,
      21,
      want === 50 ? '#a8562c' : '#c2337a',
      null,
    )
    const body = (p, color) => {
      A.shape(
        p.map(([x, y]) => [x + 3, y + 7]),
        '#00000030',
      )
      A.shape(p, color)
      A.line(p, '#ffffffd0', 5, true)
    }
    if (!parts) {
      body(shape, tint)
      if (line) {
        const [a, b] = line,
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          l = Math.hypot(dx, dy) || 1
        g.setLineDash([10, 9])
        A.line(
          [
            [a[0] - (dx / l) * 500, a[1] - (dy / l) * 500],
            [b[0] + (dx / l) * 500, b[1] + (dy / l) * 500],
          ],
          '#ffffffa0',
          3,
        )
        g.setLineDash([])
        A.line([a, b], '#fff', 6)
        A.pic('✂️', b[0], b[1] - 26, 42, Math.atan2(dy, dx))
      } else if (c.moves < 1) {
        const q = (c.elapsed / 1300) % 1
        A.line(
          [
            [180, 160],
            [180, mid(160, 420, q)],
          ],
          '#ffffffb0',
          5,
        )
        A.pic('👆', 192, mid(160, 420, q) + 20, 42)
      }
    } else
      parts.forEach((s, i) => {
        const k = ease.out(t) * 17,
          p = s.p.map(([x, y]) => [x + s.dir[0] * k, y + s.dir[1] * k]),
          cx = p.reduce((a, q) => a + q[0], 0) / p.length,
          cy = p.reduce((a, q) => a + q[1], 0) / p.length
        body(p, i ? tint + 'd0' : tint)
        A.text((s.q * ease.out(t)).toFixed(1) + '%', between(cx, 70, 290), cy, 26)
      })
    A.text(name, 180, 486, 22, '#fff', '#a8703a')
    if (d && !parts) A.text('かたちの どこを とおすか よく かんがえよう', 180, 524, 14, '#fff', '#a8703a')
    A.end()
  }
}
