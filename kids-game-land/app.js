const $ = (s) => document.querySelector(s),
  app = $('#app'),
  modal = $('#modal')
const levels = ['easy', 'normal', 'hard'],
  names = ['🌱 やさしい', '⭐ ふつう', '🔥 チャレンジ']
const labels = [
  'ぜんぶ',
  'アクション',
  'あたま',
  'かず・もじ',
  'おぼえる',
  'まなぶ',
  'スポーツ',
  'つくる',
  'ぼうけん',
  'くらし',
  'おきにいり',
  'さいきん',
]
const symbols = ['🎮', '🚀', '🧩', '🔢', '💡', '📚', '⚽', '🎨', '🚀', '🍳', '💗', '🕒']
const key = 'kids-game-land-state-v1'
const getGame = (id) => games.find((g) => g.id === id)
function read() {
  const clean = { level: 'easy', sound: true, voice: true, buzz: false, fav: [], recent: [], records: {} }
  try {
    let v = JSON.parse(localStorage.getItem(key))
    if (!v) return clean
    if (levels.includes(v.level)) clean.level = v.level
    for (let k of ['sound', 'voice', 'buzz']) if (typeof v[k] === 'boolean') clean[k] = v[k]
    for (let k of ['fav', 'recent'])
      if (Array.isArray(v[k]))
        clean[k] = [...new Set(v[k].filter(getGame))].slice(0, k === 'fav' ? games.length : 8)
    for (let g of games)
      for (let l of levels) {
        let k = g.id + l,
          r = v.records?.[k]
        if (
          r &&
          ['stars', 'score', 'time', 'plays', 'moves', 'miss'].every(
            (x) => Number.isSafeInteger(r[x]) && r[x] >= 0,
          ) &&
          r.stars <= 3
        )
          clean.records[k] = r
      }
  } catch {}
  return clean
}
let state = read(),
  filter = 0,
  chosen,
  run,
  screen,
  scroll = 0,
  audioCtx,
  tones = new Set()
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {}
}
function stopSound() {
  for (let o of tones) o.stop()
  tones.clear()
  try {
    window.speechSynthesis?.cancel()
  } catch {}
}
function tone(hz = 600, duration = 0.13, delay = 0) {
  if (!state.sound) return
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)()
    if (audioCtx.state === 'suspended') audioCtx.resume()
    let o = audioCtx.createOscillator(),
      v = audioCtx.createGain(),
      t = audioCtx.currentTime + delay
    o.frequency.value = hz
    v.gain.setValueAtTime(0.09, t)
    v.gain.exponentialRampToValueAtTime(0.001, t + duration)
    o.connect(v).connect(audioCtx.destination)
    tones.add(o)
    o.onended = () => tones.delete(o)
    o.start(t)
    o.stop(t + duration)
  } catch {}
}
function say(text, lang = 'ja-JP', fallback = () => {}) {
  if (!state.voice) return fallback()
  try {
    let api = window.speechSynthesis
    let msg = new SpeechSynthesisUtterance(text)
    msg.lang = lang
    msg.rate = 0.82
    let voices = api.getVoices(),
      local = voices.find((v) => v.localService && v.lang.replace('_', '-') === lang)
    if (!local) return fallback()
    if (local) msg.voice = local
    msg.onerror = fallback
    api.cancel()
    api.speak(msg)
  } catch {
    fallback()
  }
}
function button(action, title, cls = '', extra = '') {
  return `<button class="${cls}" data-do="${action}" ${extra}>${title}</button>`
}
const record = (g) => state.records[g.id + state.level]
const stars = (n) =>
  '<span class="stars">' +
  draw(3, (i) => svg(star(23, 23, 19, i < n ? '#ffbf16' : '#e1e4eb'), 46, 46)) +
  '</span>'
function difficulty() {
  return (
    '<div class="levels">' +
    levels
      .map((l, i) =>
        button('level ' + l, names[i], l === state.level ? 'on' : '', `aria-pressed="${l === state.level}"`),
      )
      .join('') +
    '</div>'
  )
}
function resetView(name) {
  run?.cleanup()
  run = null
  stopSound()
  modal.close()
  screen = document.body.className = name
  window.scrollTo(0, 0)
}
function home(back = false) {
  resetView('home')
  let total = games.reduce((s, g) => s + (record(g)?.stars || 0), 0)
  app.innerHTML =
    illustrate(`<header><div class="park">${park()}</div><div class="tools"><button class="album" data-do="album" aria-label="シールちょう">⭐ ${total} <small>/ ${games.length * 3}</small> <span>シールちょう</span> ›</button><div>${button('sound', state.sound ? '🔊' : '🔇', 'round', 'aria-label="おと"')}${button('settings', '⚙️', 'round', 'aria-label="せってい"')}</div></div><h1 aria-label="わくわくゲームランド">${logo()}</h1></header>
<section class="library"><div class="bar">${difficulty()}${button('random', '🎲 おまかせで あそぶ', 'random')}</div>
<nav>${labels.map((l, i) => button('filter ' + i, symbols[i] + ' ' + l, filter === i ? 'active' : '')).join('')}</nav><div id="cards"></div></section>`)
  cards()
  if (back) window.scrollTo(0, scroll)
}
function cards() {
  let list =
    filter > 9
      ? state[filter === 10 ? 'fav' : 'recent'].map(getGame)
      : games.filter((g) => !filter || g.cat === filter)
  $('#cards').innerHTML = illustrate(
    list
      .map((g) => {
        let r = record(g),
          liked = state.fav.includes(g.id)
        return `<article>${button('open ' + g.id, `<div class="art">${art(g)}</div><b>${g.title}</b><small><span class="cat c${g.cat}">${labels[g.cat]}</span></small><footer>${stars(r?.stars || 0)}<small>${r ? '🏆 ' + r.score + 'てん' : 'ベスト —'}</small></footer>`, 'card')}${button('fav ' + g.id, liked ? '♥' : '♡', 'heart ' + (liked ? 'liked' : ''), `aria-label="${g.title} おきにいり" aria-pressed="${liked}"`)}</article>`
      })
      .join('') ||
      `<div class="empty">${filter === 10 ? '♡ を おすと ここに ならぶよ' : 'あそんだ ゲームが ここに ならぶよ'}<br>${button('filter 0', 'ぜんぶ みる', 'primary')}</div>`,
  )
}
const genres = seq(9, (i) => i + 1)
const collection = (cat) => games.filter((g) => g.cat === cat)
function genreReady(cat) {
  let list = collection(cat)
  return list.filter(record).length >= Math.min(list.length, 3)
}
function sticker(index, title) {
  return '<img class="decal" src="' + decals[index] + '" alt="' + title + '">'
}
function album() {
  let count = games.filter(record).length + genres.filter(genreReady).length
  modal.innerHTML = illustrate(
    `<div class="albumHead"><h2>シールちょう　${count} / ${games.length + genres.length}</h2>${names[levels.indexOf(state.level)]}　${button('close', 'とじる', 'mini')}</div><p>あそぶと１まい。ほし３つで きんいろ！<br>おなじ ジャンルで ３しゅるい<br>（おぼえるは ２しゅるい）で おまけ！</p>` +
      genres
        .map((cat) => {
          let list = collection(cat),
            owned = list.filter(record).length
          return (
            `<section class="page"><div class="genre">${button('genre ' + cat, sticker(49 + cat, labels[cat]) + '<b>' + labels[cat] + '　' + owned + ' / ' + list.length + '</b><small>' + (genreReady(cat) ? 'おまけ ゲット！' : 'あと ' + (Math.min(list.length, 3) - owned) + 'しゅるい') + '</small>', genreReady(cat) ? 'unlocked' : '')}</div><div class="stickers">` +
            list
              .map((g) =>
                button(
                  'open ' + g.id,
                  sticker(g.i, g.title),
                  record(g)?.stars === 3 ? 'golden' : record(g) ? 'owned' : 'locked',
                  'title="' + g.title + '"',
                ),
              )
              .join('') +
            '</div></section>'
          )
        })
        .join('') +
      '<small>シール素材 © OpenMoji · CC BY-SA 4.0</small>' +
      button('close', 'とじる', 'primary'),
  )
  modal.showModal()
  modal.scrollTop = 0
}
function intro(g) {
  if (screen === 'home') scroll = window.scrollY
  resetView('intro')
  chosen = g
  let r = record(g)
  app.innerHTML =
    illustrate(`<section class="panel"><div class="cover">${art(g)}</div><h2>${g.title}</h2><p>${g.description}<br>👆 ${g.howTo}</p>${tip(g, levels.indexOf(state.level))}${button('read', '🔊 あそびかた', 'mini')}<div class="selectLevel">${difficulty()}</div>🏆 ${r ? r.score + 'てん ・ ' + r.time + 'びょう ・ ' + r.plays + 'かい' : 'ベスト —'} ${stars(r?.stars || 0)}
${button('start', '▶ スタート', 'primary')}${g.id === 'map' && state.level === 'hard' ? button('all', '🗾 47ぜんぶに ちょうせん', 'secondary') : ''}${button('home', '🏠 ホームにもどる', 'plain')}</section>`)
}
function settings() {
  modal.innerHTML = illustrate(
    '<h2>せってい</h2>' +
      [
        ['sound', '🔔 おと'],
        ['voice', '🗣 よみあげ'],
        ...('vibrate' in navigator ? [['buzz', '📳 しんどう']] : []),
      ]
        .map(([k, l]) =>
          button('toggle ' + k, l + '　' + (state[k] ? 'オン' : 'オフ'), state[k] ? 'secondary' : 'plain'),
        )
        .join('') +
      '<small>シール・イラスト © OpenMoji<br>CC BY-SA 4.0 ・ openmoji.org</small>' +
      button('reset', 'きろくをけす（おとな用）', 'plain') +
      button('close', 'とじる', 'primary'),
  )
  modal.showModal()
}
function pause() {
  if (!run || run.paused) return
  run.paused = true
  stopSound()
  modal.innerHTML = illustrate(
    '<h2>ひとやすみ</h2>' +
      button('resume', '▶ つづける', 'primary') +
      button('home', '🏠 ホームにもどる', 'secondary'),
  )
  modal.showModal()
}
function finish(c) {
  if (c !== run) return
  let seconds = c.limit || Math.ceil(c.elapsed / 1000),
    rating = c.rating ?? (c.score >= c.goal * 0.8 ? 3 : c.score >= c.goal * 0.4 ? 2 : 1)
  let before = genreReady(chosen.cat)
  let prev = record(chosen),
    best =
      !prev || c.score > prev.score || rating > prev.stars || (c.score === prev.score && seconds < prev.time)
  state.records[chosen.id + state.level] = {
    score: Math.max(prev?.score || 0, c.score),
    time: Math.min(prev?.time ?? Infinity, seconds),
    stars: Math.max(prev?.stars || 0, rating),
    plays: (prev?.plays || 0) + 1,
    moves: Math.min(prev?.moves ?? Infinity, c.moves),
    miss: Math.min(prev?.miss ?? Infinity, c.miss),
  }
  save()
  resetView('result')
  app.innerHTML = illustrate(
    `<section class="panel"><div class="celebrate">${svg(group(120, 73, bunny()) + star(48, 41, 21, gold, -12) + star(198, 68, 16, gold, 15))}</div>${stars(rating)}<h2>${best ? 'ベストこうしん！' : 'よくがんばったね！'}</h2>${'<div class="reward">' + sticker(chosen.i, chosen.title) + (!before && genreReady(chosen.cat) ? sticker(49 + chosen.cat, labels[chosen.cat]) + 'おまけも ゲット！' : !prev ? 'シールを ゲット！' : prev.stars < 3 && rating === 3 ? 'きんの シール！' : chosen.title) + '</div>'}<h2>${c.score} てん</h2><p>⭕ ${c.hits}かい　⏱ ${seconds}びょう${c.moves ? '　' + c.moves + 'て' : ''}${chosen.id === 'map' ? '　おてつき ' + c.miss : ''}</p>${button('again', '↻ もういちど', 'primary')}${button('random', '🎲 つぎのゲーム', 'secondary')}${button('home', '🏠 ホーム', 'plain')}</section>`,
  )
  ;[523, 659, 784, 1047].forEach((n, i) => tone(n, 0.3, i * 0.105))
}
// One pausable clock owns every game delay and frame.
function start(all = false) {
  resetView('play')
  state.recent = [chosen.id, ...state.recent.filter((id) => id !== chosen.id)].slice(0, 8)
  save()
  app.innerHTML = illustrate(
    `<section class="stage"><div class="hud">${button('pause', '🏠', 'round')}<b>${chosen.title}</b>${button('pause', 'Ⅱ', 'round')}</div><div class="status"><strong id="score">⭐ 0</strong><span id="progress"></span><span id="clock"></span></div><div id="board"></div><div id="pop"></div></section>`,
  )
  let jobs = [],
    frame,
    last = performance.now(),
    events = new AbortController()
  const c = (run = {
    d: levels.indexOf(state.level),
    all,
    score: 0,
    elapsed: 0,
    hits: 0,
    miss: 0,
    moves: 0,
    streak: 0,
    goal: 100,
    paused: false,
    on(el, type, fn) {
      el.addEventListener(
        type,
        (e) => {
          if (!c.paused) fn(e)
        },
        { signal: events.signal },
      )
    },
    later(ms, fn) {
      jobs.push({ at: c.elapsed + ms, fn })
    },
    progress(t) {
      if (c.lastProgress === t) return
      c.lastProgress = t
      $('#progress').innerHTML = illustrate(t)
    },
    award(ok = true, amount = 10, msg = '') {
      if (ok) {
        c.hits++
        c.streak++
        c.score += amount + (amount && c.d === 2 && c.streak >= 3 ? 5 : 0)
      } else {
        c.miss++
        c.streak = 0
      }
      tone(ok ? 520 + Math.min(8, c.streak) * 48 : 230)
      if (state.buzz) navigator.vibrate?.(18)
      if (ok && c.streak % 5 === 0) {
        let burst = document.createElement('div')
        burst.className = 'burst'
        burst.innerHTML = illustrate(draw(7, (i) => '<i style="--i:' + i + '">⭐</i>'))
        $('#board').append(burst)
        c.later(850, () => burst.remove())
      }
      showPicture($('#score'), '⭐ ' + c.score)
      let p = $('#pop')
      showPicture(p, msg || (ok ? (c.streak >= 3 ? c.streak + ' れんぞく！' : '⭕') : 'おしい！'))
      p.className = ''
      void p.offsetWidth
      p.className = 'pop'
    },
    end() {
      finish(c)
    },
    cleanup() {
      cancelAnimationFrame(frame)
      events.abort()
      jobs = []
      dispose?.()
    },
  })
  const dispose = chosen.mount($('#board'), c)
  function tick(now) {
    if (run !== c) return
    let dt = Math.min(80, Math.max(0, now - last))
    last = now
    if (!c.paused) {
      c.elapsed += dt
      let due = jobs.filter((j) => j.at <= c.elapsed)
      jobs = jobs.filter((j) => j.at > c.elapsed)
      for (let j of due) if (run === c) j.fn()
      if (run === c) c.update?.(dt / 1000)
      if (run !== c) return
      let t = c.limit ? Math.max(0, Math.ceil(c.limit - c.elapsed / 1000)) : Math.floor(c.elapsed / 1000)
      showPicture($('#clock'), '⏱ ' + t)
      if (c.limit && t === 0) return c.end()
    }
    frame = requestAnimationFrame(tick)
  }
  tone(700)
  frame = requestAnimationFrame(tick)
}
modal.oncancel = (e) => {
  e.preventDefault()
  modal.close()
  if (run) run.paused = false
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
document.addEventListener('click', (e) => {
  let action = e.target.closest('[data-do]')?.dataset.do
  if (!action) return
  let [a, k] = action.split(' ')
  switch (a) {
    case 'genre':
      filter = +k
      return home()
    case 'album':
      return album()
    case 'open':
      return intro(getGame(k))
    case 'random':
      return intro(pick(games.filter((g) => screen === 'home' || g !== chosen)))
    case 'home':
      return home(true)
    case 'filter':
      filter = +k
      return home()
    case 'level':
      state.level = k
      save()
      return screen === 'home' ? home() : intro(chosen)
    case 'fav':
      state.fav = state.fav.includes(k) ? state.fav.filter((x) => x !== k) : [k, ...state.fav]
      save()
      return cards()
    case 'read':
      return say(chosen.description + chosen.howTo + ($('.tip')?.textContent || ''), 'ja-JP', () => {
        if (screen === 'intro') $('[data-do=read]').textContent = 'もじで あそぼう'
      })
    case 'pause':
      return pause()
    case 'resume':
      run.paused = false
    case 'close':
      return modal.close()
    case 'sound':
      state.sound = !state.sound
      save()
      home()
      return tone()
    case 'settings':
      return settings()
    case 'toggle':
      state[k] = !state[k]
      save()
      home()
      return settings()
    case 'reset':
      modal.innerHTML = illustrate(
        '<p>すべての きろくを けす？</p><label>17 ＋ 26 ＝ <input inputmode="numeric" size="4"></label>' +
          button('erase', 'けす', 'secondary') +
          button('close', 'やめる', 'primary'),
      )
      return
    case 'erase':
      if ($('input').value.trim() === '43') {
        state.records = {}
        state.recent = []
        state.fav = []
        save()
        home()
      } else $('input').value = ''
      return
    case 'all':
      return start(true)
    case 'again':
      return start(chosen.id === 'map' && lastAll)
    case 'start':
      return start()
  }
})
function tip(g, d) {
  let hints = {
    fruit: [
      '45びょう ・ ⭐ は 30てん',
      '🌶️ は よけよう！ ⭐ は 30てん',
      '🌶️ に ちゅうい！ れんぞくで ボーナス',
    ],
    balloon: ['どの いろでも OK！', 'おなじ いろを さがそう', 'ねらう いろが かわるよ！'],
    fish: ['どの さかなでも OK！', 'ちいさい さかなは 20てん', 'ねらう さかなが かわるよ！'],
    mole: ['30びょう あそべるよ', 'うさぎは そっとしてね', '⭐ の もぐらは 30てん'],
    run: ['ぶつかっても だいじょうぶ', '❤️ は ３つ！', '２かい タッチで ２だんジャンプ！'],
    maze: ['🔸 が ヒントだよ', '💡 で ヒント', '💡 で ヒント'],
    map: ['８こ ・ ⭐ が ヒント', '12こ ・ 💡 で ちほう', '20こ または 47こ に ちょうせん'],
    listen: ['ABC で もじを みる', 'ABC で もじを みる', 'ABC で もじを みる'],
  }
  return hints[g.id] ? '<div class="tip">' + hints[g.id][d] + '</div>' : ''
}
let lastAll = false
home()
if ('serviceWorker' in navigator && location.protocol !== 'file:')
  navigator.serviceWorker.register('./sw.js').catch(() => {})
