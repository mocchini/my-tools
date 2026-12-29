// ---- stages
const names = '赤坂 石川さん 上田 江藤 大家さん 加藤 木村部長 くすり屋 毛利 小林 佐々木 塩田 鈴木（会社） 関口 曽根 たなか歯科 千葉 土屋 寺田 富山 中村 西口 野田 橋本 平井 本田'.split(' ')
const tint = ['#d8472f', '#2f7bd8', '#1f9b78', '#8f4fd0', '#c4811a', '#4a57ab']
const steps = ['ロック解除', '通知', 'アップデート', '広告', '圏外', '宛先', '文字入力', '省電力', '画面', '送信']
const games = [
  {
    id: 'keys', step: 0, name: '散らばる数字', order: '終電の時刻を<br>入力しろ', note: '数字は、押すたびに散らばる', time: 10,
    end: 'ロック画面のまま、終電が行ってしまった。',
    play(root, c) {
      const code = '2358'
      root.innerHTML = '<div class="sign"><span>最終</span><em>23:58</em><span>1番線</span></div><div class="dots"><i></i><i></i><i></i><i></i></div><p class="hint">ヒント：終電の時刻</p><div class="keys"></div>'
      const box = $('.keys', root), dots = root.querySelectorAll('.dots i')
      let typed = '', spots = []
      const keys = mix([...'0123456789']).map((d) => el(`<button data-d="${d}">${d}</button>`, box))
      const W = box.clientWidth, H = box.clientHeight
      const scatter = () => {
        spots = mix(Array.from({ length: 12 }, (_, i) => i))
        keys.forEach((b, i) => {
          const s = spots[i]
          b.style.left = W * (0.19 + 0.31 * (s % 3)) + (typed ? rand(17) - 8 : 0) + 'px'
          b.style.top = H * (0.125 + 0.25 * Math.floor(s / 3)) + 'px'
        })
      }
      // Starts in the usual order, so the first press is a surprise.
      keys.forEach((b) => {
        const s = b.dataset.d === '0' ? 10 : b.dataset.d - 1
        b.style.left = W * (0.19 + 0.31 * (s % 3)) + 'px'
        b.style.top = H * (0.125 + 0.25 * Math.floor(s / 3)) + 'px'
      })
      let tick = 0
      c.every((dt) => {
        if (typed.length < 2) return
        tick += dt
        if (tick > 1.7) {
          tick = 0
          scatter()
        }
      })
      c.on(box, 'pointerdown', (e) => {
        const b = e.target.closest('button')
        if (!b) return
        e.preventDefault()
        if (b.dataset.d === code[typed.length]) {
          typed += b.dataset.d
          c.good(500 + 80 * typed.length)
        } else {
          typed = ''
          c.hurt('パスコードがちがいます')
        }
        tick = 0
        dots.forEach((d, i) => (d.className = i < typed.length ? 'on' : ''))
        if (typed === code) c.done()
        else scatter()
      })
    },
  },
  {
    id: 'fall', step: 1, name: '積もる通知', order: '通知を払って<br>アプリを開け', note: '横にはらう。押すと開いてしまう', time: 18,
    end: 'クーポンの通知を読みながら、電池が切れた。',
    play(root, c) {
      const texts = [
        ['ク', 'クーポン', '本日かぎり！ 3円引き'], ['歩', '歩数計', '今日は歩きすぎです'], ['天', '天気', '明日は晴れ、または雨'],
        ['ゲ', '石つみの達人', 'スタミナが満タンです'], ['写', '写真', '7年前の今日の、うどん'], ['ニ', 'ニュース', '猫、駅長に'],
        ['電', '電池', '残り1%です'], ['電', '電池', '残り1%と言いました'], ['買', '買いもの', 'カートで大根が待っています'],
        ['会', '会社', '明日の会議は中止です'], ['占', '占い', '今夜は通信に注意'], ['健', '健康', '画面の見すぎです'],
      ]
      root.innerHTML = `<div class="dock"><button class="app" aria-label="メッセージ">${mail}</button></div>`
      const app = $('.app', root), H = 86
      let cards = [], n = 0, wait = 0
      const total = 13, floor = c.h - 14 - 84
      const queue = mix(texts)
      function drop(y) {
        const t = queue[n % queue.length], sticky = n % 4 === 3
        const node = el(`<div class="note${sticky ? ' sticky' : ''}"><u style="background:${tint[n % 6]}">${t[0]}</u><div><b>${sticky ? '【重要】' : ''}${t[1]}</b><span>${t[2]}</span></div></div>`, root)
        n++
        const o = { node, y, x: 0, v: 0, lives: sticky ? 2 : 1 }
        cards.push(o)
        let id = null, sx, sy, moved
        c.on(node, 'pointerdown', (e) => {
          e.preventDefault()
          if (o.gone) return
          id = e.pointerId
          try {
            node.setPointerCapture(id)
          } catch {}
          sx = e.clientX - o.x
          sy = e.clientY
          moved = false
          o.held = true
        })
        c.on(node, 'pointermove', (e) => {
          if (e.pointerId !== id) return
          o.x = e.clientX - sx
          if (Math.abs(o.x) > 8 || Math.abs(e.clientY - sy) > 8) moved = true
        })
        c.on(node, 'pointerup pointercancel', (e) => {
          if (e.pointerId !== id) return
          id = null
          o.held = false
          if (!moved && e.type === 'pointerup') return c.hurt('「' + t[1] + '」を開いてしまった')
          if (Math.abs(o.x) < 55) return
          if (--o.lives) {
            say('重要なので、もう一度お知らせします')
            beep(240, 0.1)
            return
          }
          o.gone = Math.sign(o.x)
          c.good(500 + rand(200))
        })
      }
      for (let i = 0; i < 5; i++) drop(floor - i * H)
      c.on(app, 'pointerdown', (e) => {
        e.preventDefault()
        c.done()
      })
      c.every((dt) => {
        wait += dt
        const base = cards.filter((o) => !o.gone).length
        if (n < total && wait > (base < 2 ? 0.55 : 1.15)) {
          wait = 0
          drop(-100)
        }
        cards.filter((o) => !o.gone).forEach((o, i) => {
          const goal = floor - i * H
          if (o.y < goal) {
            o.v += 2600 * dt
            o.y = Math.min(goal, o.y + o.v * dt)
          } else o.v = 0
          if (!o.held) o.x *= Math.pow(0.0001, dt)
        })
        cards = cards.filter((o) => {
          if (o.gone) o.x += o.gone * 1700 * dt
          o.node.style.transform = `translate(${o.x}px,${o.y}px)`
          if (Math.abs(o.x) < c.w + 60) return true
          o.node.remove()
          return false
        })
      })
    },
  },
  {
    id: 'later', step: 2, name: 'しつこい更新', order: '「あとで」を<br>押せ', note: '「今すぐ」にさわると、更新がはじまる', time: 14, hold: 420,
    end: 'アップデート中に電池が切れた。明日の朝も続きから。',
    play(root, c) {
      root.innerHTML = '<div class="dim"></div><div class="dialog"><h2></h2><p></p><div class="opts"></div><div class="pips"><i></i><i></i><i></i></div></div>'
      const h = $('h2', root), p = $('p', root), box = $('.opts', root)
      let round = 0, tick = 0, busy = false, btns = [], order = [], back = 0
      const W = box.clientWidth, OK = 'あとで'
      // What you see is what you press: the choice is made when the finger lands.
      const rounds = [
        { h: 'システムの更新', p: '更新すると、1時間使えません。', l: ['今すぐ', OK], cols: 2, high: 72, wait: 0.85 },
        { h: '本当にあとで？', p: '「あとで」は1つだけです。', l: [OK, 'あとて', 'あどで', 'あとご', ...Array(5).fill('今すぐ')], cols: 3, high: 60, wait: 1.5 },
        { h: '自動で更新します', p: '「あとで」を連打して、押しもどせ！', l: [OK], cols: 1, high: 86 },
      ]
      const put = () => {
        const r = rounds[round], w = (W + 10) / r.cols
        btns.forEach((b, i) => {
          b.style.width = w - 10 + 'px'
          b.style.height = r.high + 'px'
          b.style.left = (order[i] % r.cols) * w + 'px'
          b.style.top = Math.floor(order[i] / r.cols) * (r.high + 10) + 'px'
        })
      }
      function open() {
        const r = rounds[round]
        busy = false
        tick = 0
        h.textContent = r.h
        p.textContent = r.p
        order = mix(r.l.map((_, i) => i))
        box.innerHTML = round === 2 ? '<div class="prog"><i></i></div>' : ''
        btns = r.l.map((t) => el(`<button>${t}</button>`, box))
        box.style.height = Math.ceil(r.l.length / r.cols) * (r.high + 10) - 10 + (round === 2 ? 34 : 0) + 'px'
        put()
        if (round === 2) {
          btns[0].style.top = '34px'
          back = 0.45
        }
        root.querySelectorAll('.pips i').forEach((d, i) => (d.className = i < round ? 'on' : ''))
      }
      function update() {
        busy = true
        c.hurt('更新がはじまってしまった', 0.03)
        p.textContent = '更新しています…'
        box.innerHTML = '<div class="prog"><i></i></div>'
        const bar = $('.prog i', box)
        let v = 0
        const f = (dt) => (bar.style.width = (v += dt) * 62 + '%')
        c.every(f)
        c.later(1100, () => {
          c.loops.splice(c.loops.indexOf(f), 1)
          open()
        })
      }
      open()
      c.every((dt) => {
        if (busy) return
        if (round === 2) {
          back += dt * 0.2
          $('.prog i', box).style.width = clamp(back, 0, 1) * 100 + '%'
          if (back >= 1) update()
          return
        }
        tick += dt
        if (tick < rounds[round].wait) return
        tick = 0
        order = round ? mix(order) : [order[1], order[0]]
        put()
        beep(900, 0.03)
      })
      c.on(box, 'pointerdown', (e) => {
        const b = e.target.closest('button')
        if (!b || busy) return
        e.preventDefault()
        if (b.textContent !== OK) return update()
        if (round === 2 && (back -= 0.09) > 0) {
          beep(420 + 500 * (1 - back), 0.05)
          b.classList.remove('hit')
          void b.offsetWidth
          b.classList.add('hit')
          return
        }
        c.good(700 + round * 120)
        b.style.background = 'var(--mint)'
        busy = true
        if (++round === 3) return c.done()
        c.later(260, open)
      })
    },
  },
  {
    id: 'ad', step: 3, name: '閉じない広告', order: '×を押して<br>広告を閉じろ', note: 'ほかの場所を押すと、お店に飛ばされる', time: 25,
    end: 'ネギ切り機のページを開いたまま、電池が切れた。',
    play(root, c) {
      const pics = [
        '<rect x="20" y="96" width="200" height="14" rx="7" fill="#7a3b12"/><path d="M40 90h130" stroke="#fff" stroke-width="20" stroke-linecap="round"/><path d="M110 90h70" stroke="#52b45a" stroke-width="20" stroke-linecap="round"/><g fill="#dfe6f5" stroke="#171d3a" stroke-width="4"><path d="M70 10h22v66H70zM110 2h22v66h-22zM150 14h22v66h-22z"/></g><circle cx="205" cy="40" r="17" fill="#171d3a"/><circle cx="205" cy="40" r="6" fill="#ff6a55"/>',
        '<circle cx="120" cy="58" r="44" fill="#f5cfae"/><path d="M76 50q4-46 44-44t44 44q-24-14-44-12T76 50" fill="#4a4a55"/><path d="M98 60h14M130 60h14" stroke="#171d3a" stroke-width="6" stroke-linecap="round"/><path d="M104 82q16-10 32 0" fill="none" stroke="#171d3a" stroke-width="5" stroke-linecap="round"/><path d="M66 120q8-26 54-20 46-6 54 20z" fill="#2f3b7a"/><path d="M114 102h12l5 18h-22z" fill="#f4432c"/>',
        '<path d="M50 104l24-42 40-14 46 12 30 44z" fill="#9aa2b8" stroke="#171d3a" stroke-width="4" stroke-linejoin="round"/><path d="M74 62l30 20 56-22M104 82l-8 22" stroke="#6f7791" stroke-width="4" fill="none"/><path d="M176 40l14-26 14 26M190 16v34" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      ]
      const ads = [
        { bg: '#1f9b78', h: '全自動<br>ネギ切り機', get: '今すぐ切る' },
        { bg: '#c23a7a', h: 'おじさん育成<br>係長編', get: '昇進させる' },
        { bg: '#b8761a', h: 'この石、<br>なぜか売れる', get: '石を買う' },
      ]
      let k = 0, grace = 0
      const shop = () => {
        if (grace > 0) return
        grace = 0.35
        c.hurt('お店のページを開いてしまった')
      }
      c.every((dt) => (grace -= dt))
      const steps = [runaway, fakes, tiny]
      function next() {
        if (k === 3) return c.done()
        const a = ads[k]
        root.innerHTML = `<div class="ad" style="background:${a.bg}"><div class="adin"><h2>${a.h}</h2><svg class="pic" viewBox="0 0 240 124">${pics[k]}</svg><span class="get">${a.get}</span><span class="tag">広告 ${k + 1} / 3</span></div></div>`
        grace = 0.35
        steps[k++]($('.ad', root), $('.adin', root))
      }
      function runaway(ad) {
        const x = el('<button class="x run">×</button>', ad)
        const spots = [[c.w - 38, 38], [38, 38], [38, c.h - 120], [c.w - 38, c.h - 120], [c.w / 2, c.h * 0.3], [c.w - 38, c.h * 0.5], [38, c.h * 0.55]]
        let at = 0, tired = 0, tick = 0
        const move = (i) => {
          at = i
          x.style.left = spots[i][0] + 'px'
          x.style.top = spots[i][1] + 'px'
        }
        move(0)
        c.on(ad, 'pointerdown', (e) => {
          e.preventDefault()
          if (!e.target.closest('.x')) return shop()
          if (++tired === 5) return next()
          tick = 0
          move((at + 1 + rand(spots.length - 1)) % spots.length)
          beep(900 - tired * 90, 0.07)
          x.innerHTML = '×<small>' + ['', 'ひょい', 'おっと', 'はぁ', 'はぁ…はぁ…'][tired] + '</small>'
          grace = 0.2
        })
        c.every((dt) => {
          if (!x.isConnected || !tired) return
          tick += dt
          if (tick > [9, 0.75, 0.85, 1.1, 2.4][tired]) {
            tick = 0
            move((at + 1 + rand(spots.length - 1)) % spots.length)
          }
        })
      }
      function fakes(ad) {
        const marks = mix(['×', ...'メ〆乂十ㄨメ〆乂ナ〆メ乂']).map((t, i) => {
          const n = el(`<button class="x">${t}</button>`, ad), a = Math.random() * 6.28
          return { t, n, x: 40 + rand(c.w - 80), y: 40 + rand(c.h - 80), vx: Math.cos(a) * 85, vy: Math.sin(a) * 85 }
        })
        c.on(ad, 'pointerdown', (e) => {
          e.preventDefault()
          const m = marks.find((o) => o.n.contains(e.target))
          if (!m) return shop()
          if (m.t === '×') return next()
          m.n.style.background = '#f4432c'
          c.hurt('それは「' + m.t + '」です')
        })
        c.every((dt) => {
          if (!ad.isConnected) return
          for (const o of marks) {
            o.x += o.vx * dt
            o.y += o.vy * dt
            if (o.x < 28 || o.x > c.w - 28) o.vx = Math.abs(o.vx) * (o.x < 28 ? 1 : -1)
            if (o.y < 28 || o.y > c.h - 28) o.vy = Math.abs(o.vy) * (o.y < 28 ? 1 : -1)
            o.n.style.left = o.x + 'px'
            o.n.style.top = o.y + 'px'
          }
        })
      }
      // The mark is five pixels wide. Pinch, or tap twice, to make it big.
      function tiny(ad, inn) {
        const px = c.w * (0.22 + Math.random() * 0.56), py = c.h * (0.77 + Math.random() * 0.03)
        el(`<svg style="position:absolute;left:${px - 3}px;top:${py - 3}px;width:6px;height:6px;overflow:visible" viewBox="0 0 6 6"><circle cx="3" cy="3" r="5" fill="#000a"/><path d="M1 1l4 4M5 1L1 5" stroke="#fff" stroke-width="1.1"/></svg>`, inn)
        el('<p class="tip" style="bottom:auto;top:12px">2本の指でひろげる（または2回タップ）</p>', ad)
        let s = 1, tx = 0, ty = 0, pts = new Map(), pinch = null, lastTap = 0, start = null
        const set = () => {
          s = clamp(s, 1, 7)
          tx = clamp(tx, c.w - c.w * s, 0)
          ty = clamp(ty, c.h - c.h * s, 0)
          inn.style.transform = `translate(${tx}px,${ty}px) scale(${s})`
        }
        const zoom = (k, x, y) => {
          const n = clamp(s * k, 1, 7)
          tx = x - ((x - tx) * n) / s
          ty = y - ((y - ty) * n) / s
          s = n
          set()
        }
        const two = () => {
          const [a, b] = [...pts.values()]
          return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }
        }
        c.on(ad, 'pointerdown', (e) => {
          e.preventDefault()
          pts.set(e.pointerId, c.at(e))
          start = pts.size === 1 ? { p: c.at(e), tx, ty, t: performance.now() } : null
          if (pts.size === 2) pinch = two()
        })
        c.on(window, 'pointermove', (e) => {
          if (!pts.has(e.pointerId)) return
          pts.set(e.pointerId, c.at(e))
          if (pts.size === 2 && pinch) {
            const n = two()
            tx += n.x - pinch.x
            ty += n.y - pinch.y
            zoom(n.d / pinch.d, n.x, n.y)
            pinch = n
          } else if (start && s > 1) {
            tx = start.tx + pts.get(e.pointerId)[0] - start.p[0]
            ty = start.ty + pts.get(e.pointerId)[1] - start.p[1]
            set()
          }
        })
        c.on(window, 'pointerup pointercancel', (e) => {
          const p = pts.get(e.pointerId)
          if (!p) return
          pts.delete(e.pointerId)
          pinch = null
          if (!start || pts.size || Math.hypot(p[0] - start.p[0], p[1] - start.p[1]) > 10) return
          const d = Math.hypot(tx + px * s - p[0], ty + py * s - p[1])
          if (d < Math.max(14, 6 * s) && s >= 2.4) return next()
          if (d < 26 && s < 2.4) say('小さすぎて押せません')
          const now = performance.now()
          if (now - lastTap < 380) zoom(2.3, p[0], p[1])
          lastTap = now
        })
        c.on(ad, 'wheel', (e) => {
          e.preventDefault()
          zoom(e.deltaY < 0 ? 1.15 : 0.87, ...c.at(e))
        })
      }
      next()
    },
  },
  {
    id: 'aerial', step: 4, name: '両手のアンテナ', order: 'アンテナを<br>押さえて受信', note: '片手で押さえたまま、もう片方で手紙を拾う', time: 18,
    end: '手をはなした瞬間、圏外。そして暗闇。',
    play(root, c) {
      root.innerHTML = '<div class="mast"><i></i><i></i><i></i><i></i><i></i></div><p class="cnt"></p><button class="pad">おさえる</button>'
      const pad = $('.pad', root), bars = root.querySelectorAll('.mast i'), cnt = $('.cnt', root)
      bars.forEach((b, i) => (b.style.height = 24 + i * 13 + 'px'))
      let id = null, key = false, sig = 0, got = 0, pkt = null, side = 0
      const need = 10
      const setSide = (s) => {
        side = s
        pad.style.left = s ? 'auto' : '18px'
        pad.style.right = s ? '18px' : 'auto'
      }
      setSide(0)
      const status = () => (cnt.textContent = sig < 1 ? '圏外　アンテナを押さえて' : '受信中　' + got + ' / ' + need)
      function spawn() {
        pkt?.remove()
        pkt = el(`<button class="pkt" aria-label="手紙">${mail}</button>`, root)
        const top = 190, low = c.h - 190
        pkt.style.left = 52 + rand(c.w - 104) + 'px'
        pkt.style.top = top + rand(Math.max(30, low - top)) + 'px'
        c.on(pkt, 'pointerdown', (e) => {
          e.preventDefault()
          if (sig < 1) return
          got++
          c.good(560 + got * 45)
          pkt.remove()
          pkt = null
          if (got === need) return c.done()
          if (got === 5) {
            id = null
            setSide(1)
            say('アンテナが反対側に移動しました')
          }
        })
      }
      c.on(pad, 'pointerdown', (e) => {
        e.preventDefault()
        id = e.pointerId
        // Touch capture would keep this pointer; other fingers stay free.
      })
      c.on(window, 'pointerup pointercancel', (e) => {
        if (e.pointerId === id) id = null
      })
      c.on(window, 'keydown keyup', (e) => {
        if (e.code === 'Space') {
          e.preventDefault()
          key = e.type === 'keydown'
        }
      })
      c.every((dt) => {
        const held = id !== null || key
        const before = sig
        sig = clamp(sig + dt * (held ? 2.6 : -6), 0, 1)
        pad.classList.toggle('on', held)
        pad.textContent = held ? 'そのまま' : 'おさえる'
        bars.forEach((b, i) => (b.className = sig * 5 > i + 0.01 ? 'on' : ''))
        if (sig === 1 && !pkt) spawn()
        if (sig < 1 && before === 1) {
          pkt?.remove()
          pkt = null
          if (id === null && got && got !== 5) beep(200, 0.1)
        }
        status()
      })
    },
  },
  {
    id: 'list', step: 5, name: '逆さの名簿', order: '「母」を<br>選べ', note: 'なぜか逆にスクロールする', time: 17,
    end: '似た名前の誰かに「今から帰る」と送るところだった。',
    play(root, c) {
      const twins = ['毋', '丹', '舟', '毎', '冊', '田', '毋']
      const people = mix([...mix(names).slice(0, 17), ...twins])
      people.splice(12 + rand(9), 0, '母')
      const R = 64, max = people.length * R
      root.innerHTML = '<div class="head">宛先をえらぶ</div><div class="list"></div>'
      const list = $('.list', root), H = c.h - 58
      const rows = people.map((t, i) => {
        const n = el(`<div class="row"><u style="background:${tint[(i * 5) % 6]}">${t[0]}</u>${t}</div>`, list)
        n.dataset.t = t
        return n
      })
      let y = 0, v = 0, id = null, py, moved
      c.on(list, 'pointerdown', (e) => {
        e.preventDefault()
        id = e.pointerId
        py = e.clientY
        moved = 0
        v = 0
      })
      c.on(window, 'pointermove', (e) => {
        if (e.pointerId !== id) return
        const d = e.clientY - py
        py = e.clientY
        moved += Math.abs(d)
        // The list goes the other way.
        y += d * 1.15
        v = d * 60 * 0.8
      })
      c.on(window, 'pointerup pointercancel', (e) => {
        if (e.pointerId !== id) return
        id = null
        if (moved > 9 || e.type !== 'pointerup') return
        const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('.row')?.dataset.t
        if (!t) return
        if (t === '母') c.done()
        else c.hurt('「' + t + '」に送るところだった', 0.03)
      })
      c.every((dt) => {
        if (id === null) {
          y += v * dt
          v *= Math.pow(0.08, dt)
        }
        y = clamp(y, 0, max - H)
        rows.forEach((n, i) => (n.style.transform = `translateY(${i * R - y}px)`))
      })
    },
  },
  {
    id: 'type', step: 6, name: '逃げるキー', order: '「今から帰る」<br>と打て', note: 'キーは逃げる。変換も、まちがえる', time: 27,
    end: '「今から揚げ」とだけ書かれた画面が、消えた。',
    play(root, c) {
      const want = 'いまからかえる'
      root.innerHTML = '<div class="field"></div><div class="cands"></div><p class="hint" style="margin-top:10px"></p><div class="kana"></div>'
      const field = $('.field', root), bar = $('.cands', root), box = $('.kana', root), hint = $('.hint', root)
      let text = '', fixed = false, tick = 0, cands = null
      const keys = [...'いまからえるきろりおもなは'].slice(0, 14).map((t) => el(`<button data-t="${t}">${t}</button>`, box))
      const del = el('<button class="del">けす</button>', box)
      let slots = Array.from({ length: 15 }, (_, i) => i)
      const put = () => {
        keys.forEach((b, i) => {
          b.style.left = (slots[i] % 4) * 25 + '%'
          b.style.top = Math.floor(slots[i] / 4) * 25 + '%'
        })
      }
      del.style.left = '75%'
      del.style.top = '75%'
      put()
      const paint = () => {
        field.textContent = text
        const ok = want.startsWith(text)
        hint.textContent = text === want ? '正しい変換をえらぶ' : ok ? 'つぎは「' + want[text.length] + '」' : 'まちがいを「けす」'
      }
      paint()
      const hop = () => {
        slots = mix(slots)
        put()
      }
      c.on(box, 'pointerdown', (e) => {
        const b = e.target.closest('button')
        if (!b || cands) return
        e.preventDefault()
        if (b === del) {
          text = text.slice(0, -1)
          beep(320, 0.05)
          return paint()
        }
        if (text.length > 9) return
        text += b.dataset.t
        const ok = want.startsWith(text)
        if (ok) c.good(480 + text.length * 50)
        else c.hurt('打ちまちがい', 0.01)
        tick = 0
        if (text === 'いまから' && !fixed) {
          fixed = true
          text = 'いまからあげ'
          say('「今から揚げ」に直しておきました')
        }
        hop()
        paint()
        if (text === want) convert()
      })
      function convert() {
        const words = mix(['今から蛙', '今から変える', '今から買える', '今、空帰る', '今からカエル', '居間から帰る', '今から帰る'])
        let x = c.w
        cands = words.map((t) => {
          const n = el('<button></button>', bar)
          n.textContent = t
          const o = { n, t, x }
          x += n.offsetWidth + 12
          return o
        })
        cands.len = x - c.w
      }
      c.on(bar, 'pointerdown', (e) => {
        e.preventDefault()
        const o = cands?.find((q) => q.n === e.target)
        if (!o) return
        if (o.t === '今から帰る') {
          field.textContent = o.t
          return c.done()
        }
        c.hurt('「' + o.t + '」は送れない')
      })
      c.every((dt) => {
        if (cands) {
          for (const o of cands) {
            o.x -= 165 * dt
            if (o.x < -o.n.offsetWidth - 12) o.x += Math.max(cands.len, c.w + o.n.offsetWidth + 12)
            o.n.style.transform = `translateX(${o.x}px)`
          }
          return
        }
        tick += dt
        if (tick < 1.5) return
        tick = 0
        // The key you need slips into another place.
        const i = keys.findIndex((b) => b.dataset.t === want[text.length])
        if (i < 0 || !want.startsWith(text)) return
        const j = (i + 1 + rand(keys.length - 1)) % keys.length
        ;[slots[i], slots[j]] = [slots[j], slots[i]]
        put()
      })
    },
  },
  {
    id: 'dark', step: 7, name: '真っ暗な設定', order: '「省電力モード」<br>を切れ', note: '照らした先で、すこし止める', time: 17,
    end: '省電力モードのおかげで、真っ暗なまま終わった。',
    play(root, c) {
      const words = mix(['省電力モード', '超省電力モード', '省電気モード', '消電力モード', '機内モード', '省電車モード', 'おやすみモード'])
      const cols = 2, rowsN = 4, cells = mix(Array.from({ length: 8 }, (_, i) => i)).slice(0, 7)
      root.innerHTML = '<div class="dark"></div><svg class="ring" viewBox="0 0 150 150"><circle cx="75" cy="75" r="69"/></svg><p class="tip">画面をなぞって照らす</p>'
      const dark = $('.dark', root), ring = $('.ring', root), arc = $('circle', ring)
      const top = 40, step = (c.h - 120) / rowsN
      const sw = words.map((t, i) => {
        const x = c.w * (cells[i] % cols ? 0.74 : 0.26), y = top + step * (Math.floor(cells[i] / cols) + 0.5)
        const n = el(`<div class="sw" style="left:${x}px;top:${y}px;width:${Math.min(172, c.w * 0.46)}px;margin-left:${-Math.min(172, c.w * 0.46) / 2}px">${t}<i></i></div>`)
        root.prepend(n)
        return { t, n, x, y }
      })
      let id = null, x = c.w / 2, y = c.h / 2, hold = 0, on = null, r = 0, block = 0
      const aim = (e) => {
        const p = c.at(e)
        x = p[0]
        // The light sits above the finger, so the finger does not hide it.
        y = p[1] - (e.pointerType === 'touch' ? 74 : 0)
      }
      c.on(root, 'pointerdown', (e) => {
        e.preventDefault()
        id = e.pointerId
        aim(e)
        $('.tip', root)?.remove()
      })
      c.on(window, 'pointermove', (e) => {
        if (e.pointerId === id) aim(e)
      })
      c.on(window, 'pointerup pointercancel', (e) => {
        if (e.pointerId === id) id = null
      })
      c.every((dt) => {
        r = clamp(r + dt * (id !== null ? 500 : -400), 0, 78)
        block -= dt
        dark.style.background = `radial-gradient(circle at ${x}px ${y}px,transparent ${r * 0.86}px,#000 ${r + 1}px)`
        ring.style.left = x + 'px'
        ring.style.top = y + 'px'
        const o = id !== null && block <= 0 ? sw.find((q) => Math.abs(q.x - x) < 62 && Math.abs(q.y - y) < 34) : null
        if (o !== on) {
          on = o
          hold = 0
        }
        if (on) hold += dt
        arc.style.strokeDashoffset = 434 * (1 - clamp(hold / 1.05, 0, 1))
        if (hold < 1.05) return
        hold = 0
        if (on.t === '省電力モード') {
          dark.remove()
          return c.done()
        }
        block = 0.7
        c.hurt('それは「' + on.t + '」')
      })
    },
  },
  {
    id: 'turn', step: 8, name: '回る画面', order: '回転を<br>止めろ', note: 'つまみを、矢印の向きへ', time: 17,
    end: '横になっても、スマホは縦になった。',
    play(root, c) {
      const S = Math.min(c.w - 28, c.h - 40, 340)
      root.innerHTML = `<div class="turn" style="width:${S}px;height:${S}px;margin:${-S / 2}px"><h2>画面が回っています</h2><p></p><div class="slot"><span>スライドで固定 →</span><div class="knob">➜</div></div><div class="pips"><i></i><i></i><i></i></div></div>`
      const box = $('.turn', root), knob = $('.knob', root), info = $('p', root)
      const lines = ['見やすい向きに調整しました。', 'もっと見やすくしました。', '寝ころんでいますね？']
      const len = S - 40 - 70
      let turn = 0, id = null, sx, sy, v = 0, n = 0, tick = 0, tricked = false
      const rotate = (k) => {
        turn += k
        box.style.transform = `rotate(${turn * 90}deg)`
        info.textContent = pick(lines)
        beep(380 + rand(200), 0.08, 'triangle')
      }
      const set = (x) => {
        v = clamp(x, 0, len)
        knob.style.transform = `translateX(${v}px)`
      }
      rotate(1)
      const local = (e) => {
        const a = (-turn * Math.PI) / 2, dx = e.clientX - sx, dy = e.clientY - sy
        return dx * Math.cos(a) - dy * Math.sin(a)
      }
      c.on(knob, 'pointerdown', (e) => {
        e.preventDefault()
        id = e.pointerId
        sx = e.clientX
        sy = e.clientY
      })
      c.on(window, 'pointermove', (e) => {
        if (e.pointerId !== id) return
        set(local(e))
        if (v > len * 0.55 && n && !tricked) {
          // Once per lock, the screen turns under the finger.
          tricked = true
          id = null
          set(0)
          rotate(n === 1 ? 1 : 2)
          say('向きを直しました')
          return
        }
        if (v >= len * 0.96) {
          id = null
          set(0)
          c.good(620 + n * 140)
          root.querySelectorAll('.pips i')[n].className = 'on'
          tricked = false
          if (++n === 3) return c.done()
          tick = 0
          rotate(pick([1, 2, 3]))
        }
      })
      c.on(window, 'pointerup pointercancel', (e) => {
        if (e.pointerId !== id) return
        id = null
        set(0)
      })
      c.every((dt) => {
        if (id !== null) return
        tick += dt
        if (tick > 2.3) {
          tick = 0
          rotate(pick([1, 3]))
        }
      })
    },
  },
  {
    id: 'stamp', step: 9, name: 'スタンプ攻め', order: '送信しろ！', note: '貼りつくスタンプは、さわって剥がす', time: 24, hold: 700,
    end: 'あと1%……いや、99%のところだった。',
    play(root, c) {
      root.innerHTML = `<div class="chat"><div class="head">母</div><div class="bub you" style="top:76px">何時に帰るの？</div><div class="bub you" style="top:134px">もしもし</div><div class="write"><p>今から帰る</p><button class="go">送信</button></div></div>`
      const chat = $('.chat', root), go = $('.go', root)
      const words = ['まだ？', 'おそい', '鍵しめるよ', '寝るよ', 'おーい', 'もしもし']
      let stamps = 0, step = 0, tick = 0, phase = 0
      function slap(n = 1) {
        for (let i = 0; i < n; i++) {
          const g = go.getBoundingClientRect(), r = root.getBoundingClientRect()
          const x = g.left - r.left + g.width / 2 + rand(80) - 56, y = g.top - r.top + g.height / 2 + rand(64) - 50
          const col = pick(['#f59db4', '#8fd3f0', '#b9e08a', '#f7c266'])
          const s = el(`<button class="stamp" style="left:${clamp(x, 50, c.w - 44)}px;top:${y}px;rotate:${rand(40) - 20}deg"><svg viewBox="0 0 112 112"><path d="M14 52q0-34 42-34t42 34v22q0 22-42 22T14 74z" fill="${col}" stroke="#fff" stroke-width="6"/><circle cx="42" cy="44" r="4.5" fill="#171d3a"/><circle cx="70" cy="44" r="4.5" fill="#171d3a"/><path d="M50 54q6 ${rand(2) ? 7 : -6} 12 0" fill="none" stroke="#171d3a" stroke-width="4" stroke-linecap="round"/><text x="56" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#171d3a">${pick(words)}</text></svg></button>`, chat)
          stamps++
          c.on(s, 'pointerdown', (e) => {
            e.preventDefault()
            if (s.gone) return
            s.gone = true
            stamps--
            c.good(420 + rand(300))
            s.style.pointerEvents = 'none'
            s.style.transition = 'transform .28s,opacity .28s'
            s.style.transform = `translate(${rand(200) - 160}px,-190px) rotate(${rand(240) - 120}deg)`
            s.style.opacity = 0
            c.later(300, () => s.remove())
          })
        }
        beep(180, 0.06, 'square', 0.05)
      }
      slap(3)
      c.on(go, 'pointerdown', (e) => {
        e.preventDefault()
        if (phase) return
        step++
        c.good(500 + step * 120)
        if (step === 4) return sending()
        go.innerHTML = ['', '本当に<br>送信？', '後悔<br>しない？', '最終<br>確認'][step]
        slap(3 + step)
      })
      function sending() {
        phase = 1
        chat.querySelectorAll('.stamp').forEach((s) => s.remove())
        $('.write p', root).textContent = ''
        const box = el('<div class="push"><h2>送信中 0%</h2><div class="prog"><i></i></div><p>しばらくお待ちください</p></div>', chat)
        const h = $('h2', box), bar = $('.prog i', box), p = $('p', box)
        let v = 0, extra = 0, id = null, lx
        c.every((dt) => {
          if (phase === 1) {
            v = Math.min(99, v + dt * (v < 80 ? 75 : 22))
            if (v === 99) {
              phase = 2
              p.innerHTML = '99%で止まりました。<br>指で右へ、何度も押しこんで！'
              beep(200, 0.2)
            }
          } else extra = Math.max(0, extra - dt * 0.12)
          h.textContent = '送信中 ' + (phase === 2 ? (99 + extra * 0.99).toFixed(2) : Math.floor(v)) + '%'
          bar.style.width = (phase === 2 ? 72 + extra * 28 : v * 0.727) + '%'
        })
        c.on(root, 'pointerdown', (e) => {
          e.preventDefault()
          id = e.pointerId
          lx = e.clientX
        })
        c.on(window, 'pointermove', (e) => {
          if (e.pointerId !== id || phase !== 2) return
          const d = e.clientX - lx
          lx = e.clientX
          if (d <= 0) return
          const old = Math.floor(extra * 8)
          extra += d / (c.w * 4.2)
          if (Math.floor(extra * 8) > old) beep(500 + extra * 500, 0.05)
          if (extra >= 1) {
            box.remove()
            el('<div class="bub me" style="top:196px">今から帰る</div>', chat)
            c.done()
          }
        })
      }
      c.every((dt) => {
        if (phase) return
        tick += dt
        if (tick > 0.62 && stamps < 9) {
          tick = 0
          slap()
        }
      })
    },
  },
]

// ---- twenty more, two for each step
const person = (o) => {
  const hair = o.hair, dark = o.dark ?? '#3a2a2a'
  return `<svg viewBox="0 0 80 88"><path d="M8 88q2-26 32-26t32 26z" fill="${o.top}"/><path d="M33 52h14v14q-7 6-14 0z" fill="#eab98f"/>${
    hair === 'long' ? `<path d="M14 36q0-30 26-30t26 30v28H14z" fill="${dark}"/>` : hair === 'bun' ? `<circle cx="40" cy="8" r="10" fill="${dark}"/>` : ''
  }<ellipse cx="40" cy="38" rx="21" ry="22" fill="#f5cfae"/><path d="M18 36q-2-26 22-26t22 26q-8-14-22-14T18 36" fill="${dark}"/>${
    o.glass ? '<g fill="#fff8" stroke="#171d3a" stroke-width="2.6"><circle cx="31" cy="41" r="7.5"/><circle cx="49" cy="41" r="7.5"/><path d="M38 41h4"/></g>' : ''
  }<circle cx="31" cy="41" r="2.7" fill="#171d3a"/><circle cx="49" cy="41" r="2.7" fill="#171d3a"/><path d="M34 51q6 ${o.sad ? -4 : 5} 12 0" fill="none" stroke="#171d3a" stroke-width="2.6" stroke-linecap="round"/></svg>`
}
const mother = { hair: 'bun', glass: true, top: '#f4432c' }
const plane = '<svg viewBox="0 0 60 60"><path d="M30 2L56 54 30 42 4 54z" fill="#fff" stroke="#171d3a" stroke-width="3" stroke-linejoin="round"/><path d="M30 2v40" stroke="#171d3a" stroke-width="3"/></svg>'

games.push(
  // 1 unlock
  {
    id: 'face', step: 0, name: '顔認証', order: '顔を枠に<br>入れつづけろ', note: '画面をなぞると、顔が動く', time: 14,
    end: '「顔がちがいます」と言われたまま、終わった。',
    play(root, c) {
      root.innerHTML = `<p class="hint" style="margin-top:16px">顔認証　<b></b></p><div class="frame"></div><div class="facep">${person({ hair: 'short', top: '#f4432c' })}</div><svg class="ring big" viewBox="0 0 150 150"><circle cx="75" cy="75" r="69"/></svg>`
      const f = $('.facep', root), text = $('b', root), arc = $('circle', $('.ring', root)), frame = $('.frame', root)
      const X = c.w / 2, Y = c.h * 0.47
      for (const n of [frame, $('.ring', root)]) {
        n.style.left = X + 'px'
        n.style.top = Y + 'px'
      }
      let x = 80, y = Y - 100, vx = 90, vy = 60, turn = 0, ok = 0
      c.drag(root, { move: (e, dx, dy) => ((x += dx), (y += dy)) })
      c.every((dt) => {
        turn -= dt
        if (turn < 0) {
          turn = 0.5 + Math.random() * 0.5
          const a = Math.random() * 6.28
          vx = Math.cos(a) * 125
          vy = Math.sin(a) * 125
        }
        x = clamp(x + vx * dt, 30, c.w - 30)
        y = clamp(y + vy * dt, 60, c.h - 60)
        const near = Math.hypot(x - X, y - Y) < 34
        ok = clamp(ok + dt * (near ? 1 : -0.5), 0, 2.8)
        text.textContent = near ? 'そのまま、うごかないで' : '枠に合わせてください'
        frame.classList.toggle('ok', near)
        f.style.transform = `translate(${x}px,${y}px)`
        arc.style.strokeDashoffset = 434 * (1 - ok / 2.8)
        if (ok >= 2.8) c.done()
      })
      c.peek = () => [X - x, Y - y]
    },
  },
  {
    id: 'pattern', step: 0, name: 'ゆれる点', order: '見本の形を<br>なぞれ', note: '黄色い点から、ひと筆で', time: 15,
    end: '指は合っていた。点のほうが動いていた。',
    play(root, c) {
      const shapes = mix([[0, 1, 2, 4, 6, 7, 8], [0, 3, 6, 7, 8], [2, 1, 0, 4, 8, 7, 6], [6, 3, 0, 4, 8, 5, 2], [0, 3, 6, 7, 8, 5, 2], [0, 4, 8, 5, 2], [1, 3, 7, 5, 1].slice(0, 4), [2, 4, 6, 3, 0]])
      root.innerHTML = '<svg class="sample" viewBox="-18 -18 136 136"></svg><p class="hint"></p><svg class="lines"></svg><div class="nine"></div>'
      const lines = $('.lines', root), box = $('.nine', root), hint = $('.hint', root)
      const S = Math.min(c.w - 90, c.h - 270), ox = (c.w - S) / 2, oy = c.h - S - 56
      const nodes = Array.from({ length: 9 }, () => el('<i></i>', box))
      let round = 0, path = [], t = 0, tip = null
      const at = (i) => [ox + (S / 2) * (i % 3) + Math.sin(t * 2.1 + i * 1.7) * (10 + 5 * round), oy + (S / 2) * Math.floor(i / 3) + Math.cos(t * 1.8 + i * 2.3) * (10 + 5 * round)]
      const want = () => shapes[round]
      function show() {
        const p = (i) => (i % 3) * 50 + ',' + Math.floor(i / 3) * 50
        $('.sample', root).innerHTML = `<polyline points="${want().map(p).join(' ')}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` + Array.from({ length: 9 }, (_, i) => `<circle cx="${(i % 3) * 50}" cy="${Math.floor(i / 3) * 50}" r="${i === want()[0] ? 13 : 7}" fill="${i === want()[0] ? '#ffc43d' : '#8791cf'}"/>`).join('')
        hint.textContent = '見本　' + (round + 1) + ' / 3'
      }
      show()
      const reach = () => {
        for (let i = 0; i < 9; i++) {
          if (path.includes(i) || Math.hypot(at(i)[0] - tip[0], at(i)[1] - tip[1]) > 31) continue
          if (i !== want()[path.length]) {
            if (path.length) c.hurt('形がちがいます', 0.01)
            path = []
            tip = null
            return
          }
          path.push(i)
          c.good(420 + path.length * 70)
          if (path.length < want().length) continue
          path = []
          tip = null
          if (++round === 3) return c.done()
          return show()
        }
      }
      c.drag(root, {
        down: (e) => ((tip = c.at(e)), reach()),
        move: (e) => tip && ((tip = c.at(e)), reach()),
        up: () => ((path = []), (tip = null)),
      })
      c.every((dt) => {
        t += dt
        nodes.forEach((n, i) => {
          n.style.transform = `translate(${at(i)[0]}px,${at(i)[1]}px)`
          n.className = path.includes(i) ? 'on' : i === want()[0] ? 'first' : ''
        })
        const p = [...path.map(at), ...(tip && path.length ? [tip] : [])]
        lines.innerHTML = p.length > 1 ? `<polyline points="${p.map((q) => q.join()).join(' ')}" fill="none" stroke="#ffc43d" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` : ''
      })
      c.peek = () => want().map(at)
    },
  },
  // 2 notifications
  {
    id: 'badge', step: 1, name: '赤い丸の群れ', order: '赤い丸を<br>全部消せ', note: '数字の回数だけ、押す', time: 18,
    end: '赤い丸が気になって、送るのを忘れた。',
    play(root, c) {
      const glyph = [...'天歩買写石会占健曲本店旅地円湯猫']
      root.innerHTML = '<p class="hint" style="margin-top:12px"></p><div class="apps"></div>'
      const box = $('.apps', root), hint = $('.hint', root)
      const list = mix(glyph).map((g, i) => ({ n: 0, node: el(`<button><u style="background:${tint[i % 6]}">${g}</u><b hidden></b></button>`, box) }))
      let queue = 7, wait = 0
      const paint = (o) => {
        const b = $('b', o.node)
        b.hidden = !o.n
        b.textContent = o.n
      }
      const add = () => {
        const o = pick(list.filter((q) => !q.n))
        o.n = 1 + rand(3)
        paint(o)
      }
      for (let i = 0; i < 8; i++) add()
      const status = () => (hint.textContent = '残り　' + (queue + list.filter((o) => o.n).length))
      status()
      c.on(box, 'pointerdown', (e) => {
        const o = list.find((q) => q.node.contains(e.target))
        if (!o) return
        e.preventDefault()
        if (!o.n) return c.hurt('用のないアプリを開いた', 0.01)
        o.n--
        paint(o)
        c.good(560 + 90 * (3 - o.n))
        if (!queue && list.every((q) => !q.n)) c.done()
        status()
      })
      c.every((dt) => {
        wait += dt
        if (queue && (wait > 0.95 || list.every((q) => !q.n))) {
          wait = 0
          queue--
          add()
          beep(300, 0.05)
          status()
        }
      })
    },
  },
  {
    id: 'bin', step: 1, name: '逃げるごみ箱', order: '通知を<br>ごみ箱へ捨てろ', note: '指でつまんで、箱の上ではなす', time: 20,
    end: 'ごみ箱を追いかけて、電池を捨てた。',
    play(root, c) {
      const texts = mix(['3円引き', '歩きすぎ', 'スタミナ満タン', '7年前のうどん', '猫、駅長に', '大根が待つ', '画面の見すぎ'])
      root.innerHTML = '<div class="trash"><svg viewBox="0 0 80 84"><path d="M10 22h60l-6 58H16z" fill="#8791cf"/><path d="M4 12h72v12H4zM30 4h20v9H30z" fill="#fff"/><path d="M28 36l3 32M52 36l-3 32M40 36v32" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg></div>'
      const bin = $('.trash', root), By = c.h - 78
      let bx = c.w / 2, t = 0, left = texts.length
      texts.forEach((s, i) => {
        const hx = c.w * (i % 2 ? 0.72 : 0.28), hy = 40 + Math.floor(i / 2) * 62 + (i % 2) * 12
        const o = { x: hx, y: hy, held: false }
        const n = el(`<button class="chip" style="background:${tint[i % 6]}">${s}</button>`, root)
        c.drag(n, {
          down: () => ((o.held = true), (n.style.zIndex = 5)),
          move: (e, dx, dy) => ((o.x += dx), (o.y += dy)),
          up: () => {
            o.held = false
            n.style.zIndex = ''
            if (Math.abs(o.x - bx) > 62 || o.y < By - 62) return
            o.gone = true
            n.remove()
            c.good(500 + 60 * (7 - left))
            bin.classList.remove('gulp')
            void bin.offsetWidth
            bin.classList.add('gulp')
            if (!--left) c.done()
          },
        })
        c.every((dt) => {
          if (o.gone) return
          if (!o.held) {
            const k = 1 - Math.pow(0.0005, dt)
            o.x += (hx - o.x) * k
            o.y += (hy - o.y) * k
          }
          n.style.transform = `translate(${o.x}px,${o.y}px) translate(-50%,-50%) scale(${o.held ? 1.1 : 1})`
        })
      })
      c.every((dt) => {
        t += dt * (1.1 + (7 - left) * 0.13)
        bx = c.w / 2 + Math.sin(t) * (c.w / 2 - 50)
        bin.style.transform = `translate(${bx}px,${By}px)`
      })
      c.peek = () => [bx, By]
    },
  },
  // 3 update
  {
    id: 'power', step: 2, name: '逃げる電源', order: '電源ボタンを<br>押しつづけろ', note: 'ボタンは動く。指でついていけ', time: 15,
    end: '再起動の途中で、本当に消えた。',
    play(root, c) {
      root.innerHTML = '<p class="hint" style="margin-top:16px">更新をやめるには、長押し</p><button class="pow"><svg viewBox="0 0 60 60" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M30 8v22M18 15a21 21 0 1 0 24 0"/></svg></button><svg class="ring big" viewBox="0 0 150 150"><circle cx="75" cy="75" r="69"/></svg>'
      const b = $('.pow', root), ring = $('.ring', root), arc = $('circle', ring)
      let t = 0, x, y, p = null, ok = 0, on = false, sp = 0.5
      c.drag(root, { down: (e) => (p = c.at(e)), move: (e) => (p = c.at(e)), up: () => (p = null) })
      c.every((dt) => {
        sp = 0.45 + ok * 0.17
        t += dt * sp
        x = c.w / 2 + Math.sin(t * 2.1) * (c.w / 2 - 74)
        y = c.h * 0.52 + Math.sin(t * 3.3 + 1) * (c.h * 0.3)
        const now = p && Math.hypot(p[0] - x, p[1] - y) < 66
        if (on && !now && ok > 0.4) c.hurt('指がはなれました', 0.01)
        on = now
        ok = clamp(ok + dt * (on ? 1 : -2), 0, 4)
        b.classList.toggle('on', !!on)
        for (const n of [b, ring]) {
          n.style.left = x + 'px'
          n.style.top = y + 'px'
        }
        arc.style.strokeDashoffset = 434 * (1 - ok / 4)
        if (ok >= 4) c.done()
      })
      c.peek = () => [x, y]
    },
  },
  {
    id: 'photo', step: 2, name: '容量がたりない', order: 'ぶれた写真<br>だけ消せ', note: '空きをつくれば、更新はやり過ごせる', time: 16,
    end: 'いい写真のほうを消してしまい、手が止まった。',
    play(root, c) {
      const art = [
        '<rect width="60" height="60" fill="#8fd3f0"/><path d="M0 60l20-34 14 20 10-14 16 28z" fill="#2f8f5b"/><circle cx="46" cy="14" r="7" fill="#ffc43d"/>',
        '<rect width="60" height="60" fill="#f7c266"/><path d="M10 28h40q0 24-20 24T10 28" fill="#d8472f"/><path d="M16 24q14-12 28 0" stroke="#fff" stroke-width="5" fill="none"/>',
        '<rect width="60" height="60" fill="#c8c4f7"/><circle cx="30" cy="34" r="16" fill="#4a4a55"/><path d="M16 26l2-14 10 8M44 26l-2-14-10 8" fill="#4a4a55"/><circle cx="24" cy="34" r="2.5" fill="#fff"/><circle cx="36" cy="34" r="2.5" fill="#fff"/>',
        '<rect width="60" height="60" fill="#79dcc0"/><path d="M30 54V30" stroke="#1f7a55" stroke-width="5"/><g fill="#f59db4"><circle cx="30" cy="14" r="8"/><circle cx="20" cy="22" r="8"/><circle cx="40" cy="22" r="8"/><circle cx="30" cy="28" r="8"/></g><circle cx="30" cy="21" r="5" fill="#ffc43d"/>',
        '<rect width="60" height="60" fill="#28357c"/><path d="M12 34l18-16 18 16v18H12z" fill="#fff"/><rect x="25" y="36" width="11" height="16" fill="#f4432c"/>',
        '<rect width="60" height="60" fill="#fff"/><circle cx="30" cy="30" r="17" fill="#f4432c"/><circle cx="24" cy="26" r="4" fill="#ff9c8c"/>',
      ]
      root.innerHTML = '<p class="hint" style="margin-top:12px"></p><div class="album"></div>'
      const box = $('.album', root), hint = $('.hint', root)
      let round = 0, left
      function open() {
        const bad = mix(Array.from({ length: 15 }, (_, i) => i < 6))
        left = 6
        box.innerHTML = ''
        bad.forEach((b, i) => {
          const n = el(`<button><svg viewBox="0 0 60 60" style="${b ? `filter:blur(${round ? 1.7 : 3}px)` : ''}">${art[(i * 7 + rand(3)) % 6]}</svg></button>`, box)
          n.bad = b
        })
        status()
      }
      const status = () => (hint.textContent = `${round + 1} / 2　ぶれた写真 あと${left}枚`)
      open()
      c.on(box, 'pointerdown', (e) => {
        const n = e.target.closest('button')
        if (!n || n.gone) return
        e.preventDefault()
        if (!n.bad) return c.hurt('よく撮れた写真です')
        n.gone = true
        n.classList.add('gone')
        c.good(480 + 70 * (6 - left))
        left--
        status()
        if (left) return
        if (++round === 2) return c.done()
        c.later(220, open)
      })
      c.peek = () => [...box.children].filter((n) => n.bad && !n.gone)
    },
  },
  // 4 ads
  {
    id: 'windows', step: 3, name: 'ふえる窓', order: '窓を全部<br>閉じろ', note: '閉じると、またふえる', time: 20,
    end: '最後の窓のうしろに、もう一枚あった。',
    play(root, c) {
      const texts = ['おめでとう！', '当選です', '在庫わずか', '今だけ', 'あなたに朗報', '先着3名', '石、入荷', 'ネギ特売', 'まだ間に合う', '限定100万個']
      root.innerHTML = '<p class="tip" style="z-index:1"></p>'
      const tip = $('.tip', root)
      let made = 0, open = 0, z = 1
      const total = 15
      function add() {
        const i = made++, w = 176, h = 116, corner = rand(4)
        open++
        const n = el(`<div class="win" style="left:${8 + rand(c.w - w - 16)}px;top:${8 + rand(c.h - h - 70)}px;background:${tint[i % 6]}"><span>${pick(texts)}</span><button class="wx" aria-label="閉じる" style="${corner % 2 ? 'left' : 'right'}:4px;${corner > 1 ? 'bottom' : 'top'}:4px">×</button></div>`, root)
        n.style.zIndex = ++z
      }
      const status = () => (tip.textContent = '残り ' + (total - made + open) + '枚')
      for (let i = 0; i < 6; i++) add()
      status()
      c.on(root, 'pointerdown', (e) => {
        const n = e.target.closest('.win')
        if (!n) return
        e.preventDefault()
        if (!e.target.closest('.wx')) {
          n.style.zIndex = ++z
          beep(260, 0.04)
          return
        }
        n.remove()
        open--
        c.good(480 + made * 25)
        if (made < total) {
          add()
          if (made % 3 === 0 && made < total) add()
        }
        status()
        if (!open) c.done()
      })
    },
  },
  {
    id: 'scratch', step: 3, name: 'けずる広告', order: '広告をこすって<br>×を出せ', note: '出てきた×を押すと、閉じる', time: 20,
    end: 'きれいにけずったら、下も広告だった。',
    play(root, c) {
      const ads = [['#c23a7a', 'けずるだけ！', '今日の運勢'], ['#1f9b78', '特賞', 'ネギ1年分']]
      let k = 0, g, rub, x, y, start, cover, seen
      const cell = 22
      function open() {
        const [bg, a, b] = ads[k]
        x = 60 + rand(c.w - 120)
        y = 90 + rand(c.h - 210)
        const junk = Array.from({ length: 9 }, () => `<span style="left:${20 + rand(c.w - 60)}px;top:${50 + rand(c.h - 140)}px">${pick([...'〆メ乂ハズレ'])}</span>`).join('')
        root.innerHTML = `<div class="under">${junk}<button class="x" style="left:${x}px;top:${y}px">×</button></div><canvas class="foil" width="${c.w}" height="${c.h}"></canvas>`
        g = $('canvas', root).getContext('2d')
        g.fillStyle = bg
        g.fillRect(0, 0, c.w, c.h)
        g.fillStyle = '#ffffff30'
        for (let i = 0; i < 12; i++) {
          g.beginPath()
          g.moveTo(c.w / 2, c.h * 0.45)
          g.arc(c.w / 2, c.h * 0.45, c.h, (i * Math.PI) / 6, (i * Math.PI) / 6 + 0.26)
          g.fill()
        }
        g.fillStyle = '#fff'
        g.textAlign = 'center'
        g.font = `400 ${Math.min(50, c.w * 0.12)}px Dela,sans-serif`
        g.fillText(a, c.w / 2, c.h * 0.42)
        g.fillText(b, c.w / 2, c.h * 0.42 + 62)
        g.font = '700 16px sans-serif'
        g.fillText('指でこすってください', c.w / 2, c.h - 34)
        g.globalCompositeOperation = 'destination-out'
        g.lineWidth = 62
        g.lineCap = 'round'
        cover = new Set()
        for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) cover.add(i + ',' + j)
        seen = false
      }
      open()
      const wipe = (p, q) => {
        g.beginPath()
        g.moveTo(...p)
        g.lineTo(...q)
        g.stroke()
        const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 10) || 1
        for (let s = 0; s <= n; s++) {
          const u = p[0] + ((q[0] - p[0]) * s) / n, v = p[1] + ((q[1] - p[1]) * s) / n
          for (const id of [...cover]) {
            const [i, j] = id.split(',')
            if (Math.hypot(x + i * cell - u, y + j * cell - v) < 32) cover.delete(id)
          }
        }
        if (!seen && cover.size < 3) {
          seen = true
          $('.x', root).classList.add('hot')
          beep(1100, 0.1, 'triangle', 0.09)
        }
      }
      c.drag(root, {
        down: (e) => {
          start = rub = c.at(e)
          const near = Math.hypot(rub[0] - x, rub[1] - y) < 32
          if (seen && near) {
            c.good(900)
            if (++k === 2) return c.done()
            rub = null
            return open()
          }
          wipe(rub, [rub[0] + 0.1, rub[1]])
        },
        move: (e) => {
          if (!rub) return
          const q = c.at(e)
          wipe(rub, q)
          rub = q
          if (rand(4) === 0) beep(200 + rand(120), 0.03, 'sawtooth', 0.015)
        },
        up: () => (rub = null),
      })
      c.peek = () => [x, y, seen]
    },
  },
  // 5 no service
  {
    id: 'wifi', step: 4, name: '気まぐれな電波', order: '電波が5本の<br>ときに押せ', note: '5回つかまえる', time: 20,
    end: '「接続済み、インターネットなし」で終わった。',
    play(root, c) {
      const list = mix(['となりの家', 'ラーメン屋の2階', '駅のどこか', '無料（あやしい）', '社長の車', 'だれかの冷蔵庫']).slice(0, 5)
      root.innerHTML = '<div class="head">電波をえらぶ　<b></b></div><div class="nets"></div>'
      const box = $('.nets', root), cnt = $('.head b', root)
      let got = 0
      const rows = list.map((t) => ({ p: Math.random() * 6.28, s: 1 + Math.random() * 0.6, v: 0, n: el(`<button><span>${t}</span><u><i></i><i></i><i></i><i></i><i></i></u></button>`, box) }))
      const status = () => (cnt.textContent = got + ' / 5')
      status()
      c.on(box, 'pointerdown', (e) => {
        const o = rows.find((r) => r.n.contains(e.target))
        if (!o) return
        e.preventDefault()
        if (o.v < 5) return c.hurt(o.v + '本では弱すぎる', 0.01)
        got++
        c.good(560 + got * 90)
        status()
        o.p = -1.4
        o.s += 0.25
        if (got === 5) c.done()
      })
      c.every((dt) => {
        for (const o of rows) {
          o.p += dt * o.s * 1.55
          const v = clamp(Math.round(3 + 2.65 * Math.sin(o.p)), 1, 5)
          if (v === o.v) continue
          o.v = v
          o.n.className = v === 5 ? 'full' : ''
          o.n.querySelectorAll('i').forEach((b, i) => (b.className = i < v ? 'on' : ''))
        }
      })
      c.peek = () => rows.find((o) => o.v === 5)?.n
    },
  },
  {
    id: 'tune', step: 4, name: 'つまみ合わせ', order: 'つまみを回して<br>波を重ねろ', note: '黄色い波を、白い波にぴったり合わせる', time: 24,
    end: '聞こえてきたのは、深夜の漫才だった。',
    play(root, c) {
      root.innerHTML = '<svg class="wave"><path class="a"/><path class="b"/></svg><p class="hint" style="margin-top:10px"></p><div class="dial"><i></i></div>'
      const svg = $('.wave', root), pa = $('.a', root), pb = $('.b', root), dial = $('.dial', root), hint = $('.hint', root)
      const H = Math.min(190, c.h * 0.3), R = Math.min(118, c.h * 0.19)
      svg.style.height = H + 'px'
      svg.setAttribute('viewBox', `0 0 ${c.w} ${H}`)
      dial.style.width = dial.style.height = R * 2 + 'px'
      let v = 0.5, goal = 0.85, round = 0, hold = 0, t = 0, last = null, spin = 0
      const next = () => {
        do goal = 0.08 + Math.random() * 0.84
        while (Math.abs(goal - v) < 0.3)
        hold = 0
        hint.textContent = `受信 ${round} / 3`
      }
      next()
      const d = (q) => {
        const n = 1.2 + q * 4.6
        let s = ''
        for (let i = 0; i <= 90; i++) s += (i ? 'L' : 'M') + ((i * c.w) / 90).toFixed(1) + ' ' + (H / 2 + Math.sin((i / 90 - 0.5) * n * 6.283 + t * 2) * H * 0.33).toFixed(1)
        return s
      }
      const ang = (e) => {
        const r = dial.getBoundingClientRect()
        return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2)
      }
      c.drag(dial, {
        down: (e) => (last = ang(e)),
        move: (e) => {
          const a = ang(e)
          let k = a - last
          if (k > Math.PI) k -= 6.283
          if (k < -Math.PI) k += 6.283
          last = a
          const w = v
          v = clamp(v + k / 6.6, 0, 1)
          spin += v === w ? 0 : k
        },
      })
      c.every((dt) => {
        t += dt
        if (round === 2) goal = clamp(goal + Math.sin(t * 1.3) * dt * 0.05, 0.05, 0.95)
        const near = Math.abs(v - goal) < 0.032
        hold = near ? hold + dt : 0
        pa.setAttribute('d', d(goal))
        pb.setAttribute('d', d(v))
        pb.classList.toggle('ok', near)
        dial.style.transform = `rotate(${spin}rad)`
        if (hold < 0.45) return
        c.good(640 + round * 140)
        if (++round === 3) return c.done()
        next()
      })
      c.peek = () => (goal - v) * 6.6
    },
  },
  // 6 address
  {
    id: 'crowd', step: 5, name: '人ごみの母', order: '見本と同じ<br>母を探せ', note: 'おだんご・めがね・赤い服', time: 18,
    end: 'よく似た人に、手をふっていた。',
    play(root, c) {
      const others = []
      for (const hair of ['bun', 'short', 'long']) for (const glass of [true, false]) for (const top of ['#f4432c', '#2f7bd8', '#1f9b78']) if (!(hair === 'bun' && glass && top === '#f4432c')) others.push({ hair, glass, top })
      root.innerHTML = `<div class="want">${person(mother)}<b></b></div><div class="mob"></div>`
      const box = $('.mob', root), text = $('b', root)
      let round = 0, all = []
      const top = 96, H = c.h - top
      function open() {
        text.textContent = `この人　${round + 1} / 3`
        box.innerHTML = ''
        all = mix([mother, ...mix([...others, ...others]).slice(0, 15 + round * 4)]).map((o) => {
          const a = Math.random() * 6.28, s = 26 + round * 26
          return { o, n: el(`<button>${person(o)}</button>`, box), x: 34 + rand(c.w - 68), y: 40 + rand(H - 80), vx: Math.cos(a) * s, vy: Math.sin(a) * s }
        })
        all.find((q) => q.o === mother).n.style.zIndex = 9
      }
      open()
      c.on(box, 'pointerdown', (e) => {
        const q = all.find((k) => k.n.contains(e.target))
        if (!q) return
        e.preventDefault()
        if (q.o !== mother) return c.hurt('ひとちがいです')
        c.good(700 + round * 130)
        if (++round === 3) return c.done()
        open()
      })
      c.every((dt) => {
        for (const q of all) {
          q.x += q.vx * dt
          q.y += q.vy * dt
          if (q.x < 32 || q.x > c.w - 32) q.vx = Math.abs(q.vx) * (q.x < 32 ? 1 : -1)
          if (q.y < 38 || q.y > H - 38) q.vy = Math.abs(q.vy) * (q.y < 38 ? 1 : -1)
          q.n.style.transform = `translate(${q.x - 31}px,${q.y - 34}px)`
        }
      })
      c.peek = () => all.find((q) => q.o === mother).n
    },
  },
  {
    id: 'cups', step: 5, name: '伏せた連絡先', order: '母のカードを<br>目で追え', note: '止まったら、母を選ぶ', time: 26,
    end: '部長に「今から帰る」。返事は「私もだ」。',
    play(root, c) {
      const who = [['母', '#f4432c'], ['部長', '#4a57ab'], ['歯医者', '#1f9b78'], ['大家', '#c4811a']]
      root.innerHTML = '<p class="hint" style="margin-top:14px"></p><div class="table"></div>'
      const box = $('.table', root), hint = $('.hint', root)
      const W = Math.min(104, (c.w - 40) / 3.3), gap = (c.w - 24) / 3
      const spot = (i, n) => (n === 3 ? [12 + gap * (i + 0.5), c.h * 0.4] : [c.w * (i % 2 ? 0.72 : 0.28), c.h * (i < 2 ? 0.27 : 0.66)])
      let round = 0, cards = [], ready = false
      const put = (o) => {
        const [x, y] = spot(o.at, cards.length)
        o.n.style.transform = `translate(${x - W / 2}px,${y - W * 0.68}px)`
      }
      function open() {
        ready = false
        const n = round < 2 ? 3 : 4
        hint.textContent = `${round + 1} / 3　母はここ`
        box.innerHTML = ''
        const at = mix(Array.from({ length: n }, (_, i) => i))
        cards = who.slice(0, n).map((w, i) => ({ w, at: at[i], n: el(`<button style="width:${W}px;height:${W * 1.36}px;--c:${w[1]}"><b>${w[0]}</b></button>`, box) }))
        cards.forEach(put)
        c.later(850, () => {
          cards.forEach((o) => o.n.classList.add('back'))
          hint.textContent = '目をはなさないで'
          let k = [5, 7, 7][round]
          const speed = [330, 250, 270][round]
          cards.forEach((o) => (o.n.style.transitionDuration = speed - 40 + 'ms'))
          const swap = () => {
            if (!k--) {
              ready = true
              hint.textContent = '母はどれ？'
              return
            }
            const [a, b] = mix(cards)
            ;[a.at, b.at] = [b.at, a.at]
            put(a)
            put(b)
            beep(420 + rand(160), 0.04)
            c.later(speed, swap)
          }
          c.later(300, swap)
        })
      }
      open()
      c.on(box, 'pointerdown', (e) => {
        const o = cards.find((q) => q.n.contains(e.target))
        if (!o || !ready) return
        e.preventDefault()
        ready = false
        o.n.classList.remove('back')
        if (o.w[0] === '母') {
          c.good(700 + round * 130)
          if (++round === 3) return c.done()
        } else c.hurt(o.w[0] + 'でした')
        c.later(620, open)
      })
      c.peek = () => ready && cards[0].n
    },
  },
  // 7 typing
  {
    id: 'flick', step: 6, name: 'フリックの迷子', order: '文字のある方へ<br>はらえ', note: '「いまからかえる」を1字ずつ', time: 18,
    end: '「いまからかえろ」。命令になっていた。',
    play(root, c) {
      const want = 'いまからかえる', near = { い: 'りこに', ま: 'もほよ', か: 'やがケ', ら: 'ちうう', え: 'ええん', る: 'ろそゐ' }
      const decoy = [...'あうおきくけこさしすせたちつてとなにぬねのはひふへほみむめもやゆよりれろわ']
      root.innerHTML = '<div class="field"></div><p class="hint" style="margin-top:12px"></p><div class="flick"><u></u><u></u><u></u><u></u><b>●</b></div>'
      const field = $('.field', root), hint = $('.hint', root), box = $('.flick', root), petals = box.querySelectorAll('u'), knob = $('b', box)
      let text = '', set = [], from = null, turn = 0
      const deal = () => {
        const t = want[text.length]
        set = mix([t, ...mix([...new Set([...near[t], ...decoy])].filter((q) => !want.includes(q)).slice(0, 8)).slice(0, 3)])
        petals.forEach((n, i) => (n.textContent = set[i]))
        field.textContent = text
        hint.textContent = 'つぎは「' + t + '」'
      }
      deal()
      c.drag(root, {
        down: (e) => (from = [e.clientX, e.clientY]),
        move: (e) => {
          if (!from) return
          const dx = e.clientX - from[0], dy = e.clientY - from[1], d = Math.hypot(dx, dy)
          knob.style.transform = `translate(${clamp(dx, -40, 40)}px,${clamp(dy, -40, 40)}px)`
          if (d < 40) return
          from = null
          knob.style.transform = ''
          // up, right, down, left
          const i = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0
          if (set[i] === want[text.length]) {
            text += set[i]
            c.good(480 + text.length * 60)
            if (text === want) {
              field.textContent = '今から帰る'
              return c.done()
            }
          } else c.hurt('「' + set[i] + '」が入力された', 0.015)
          turn = 0
          deal()
        },
        up: () => ((from = null), (knob.style.transform = '')),
      })
      c.every((dt) => {
        turn += dt
        if (turn < 1.9 || from) return
        turn = 0
        deal()
        beep(700, 0.03)
      })
      c.peek = () => set.indexOf(want[text.length])
    },
  },
  {
    id: 'rain', step: 6, name: '降ってくる文字', order: '「いまからかえる」<br>の順に押せ', note: '落ちる前に、つぎの字を', time: 24,
    end: '最後の「る」が、画面の下に消えた。',
    play(root, c) {
      const want = 'いまからかえる', decoy = [...'りこもほよやちろきさなあお']
      root.innerHTML = '<div class="spell"></div><div class="sky"></div>'
      const spell = $('.spell', root), sky = $('.sky', root), H = c.h - 70
      let at = 0, drops = [], wait = 0, need = 0
      const paint = () => (spell.innerHTML = [...want].map((t, i) => `<b class="${i < at ? 'on' : i === at ? 'now' : ''}">${t}</b>`).join(''))
      paint()
      const drop = (t) => {
        const lane = Math.floor(c.w / 68), used = drops.filter((o) => o.y < 80).map((o) => o.l)
        const free = Array.from({ length: lane }, (_, i) => i).filter((i) => !used.includes(i))
        if (!free.length) return
        const l = pick(free)
        drops.push({ t, l, x: ((l + 0.5) * c.w) / lane, y: -40, v: 120 + rand(80) + at * 9, n: el(`<button>${t}</button>`, sky) })
      }
      c.on(sky, 'pointerdown', (e) => {
        const o = drops.find((q) => q.n === e.target)
        if (!o) return
        e.preventDefault()
        if (o.t !== want[at]) return c.hurt('「' + o.t + '」ではない', 0.01)
        o.n.remove()
        drops.splice(drops.indexOf(o), 1)
        at++
        c.good(480 + at * 60)
        paint()
        if (at === want.length) return c.done()
        need = 0.7
      })
      c.every((dt) => {
        wait += dt
        need += dt
        if (wait > 0.42) {
          wait = 0
          const ok = need > 1.1 && !drops.some((o) => o.t === want[at] && o.y < H * 0.6)
          if (ok) need = 0
          drop(ok ? want[at] : pick(rand(3) ? decoy : [...want]))
        }
        drops = drops.filter((o) => {
          o.y += o.v * dt
          o.n.style.transform = `translate(${o.x - 30}px,${o.y - 30}px)`
          if (o.y < H + 40) return true
          o.n.remove()
          return false
        })
      })
      c.peek = () => drops.find((o) => o.t === want[at] && o.y > 20 && o.y < H - 40)?.n
    },
  },
  // 8 power
  {
    id: 'crank', step: 7, name: '手回し発電', order: 'ハンドルを<br>ぐるぐる回せ', note: '指で円をえがいて、発電する', time: 15,
    end: '発電した分より、画面のほうが明るかった。',
    play(root, c) {
      root.innerHTML = '<svg class="bulb" viewBox="0 0 100 120"><circle cx="50" cy="44" r="34"/><path d="M36 74h28v16H36z" fill="#aab2d8"/><path d="M40 94h20v8H40z" fill="#8791cf"/></svg><p class="cnt" style="top:auto;position:static;margin-top:6px"></p><div class="crank"><i></i></div>'
      const bulb = $('circle', root), text = $('.cnt', root), box = $('.crank', root)
      const R = Math.min(130, c.h * 0.2)
      box.style.width = box.style.height = R * 2 + 'px'
      let a0 = null, sum = 0, spin = 0, tick = 0
      const need = 10
      c.drag(root, {
        down: (e) => (a0 = ang(e)),
        move: (e) => {
          const a = ang(e)
          let k = a - a0
          if (k > Math.PI) k -= 6.283
          if (k < -Math.PI) k += 6.283
          a0 = a
          k = clamp(k, -0.9, 0.9)
          spin += k
          sum += Math.abs(k) / 6.283
          tick += Math.abs(k)
          if (tick > 1.57) {
            tick = 0
            beep(180 + sum * 45, 0.04, 'sawtooth', 0.03)
          }
          if (sum >= need) c.done()
        },
      })
      const ang = (e) => {
        const r = box.getBoundingClientRect()
        return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2)
      }
      c.every((dt) => {
        sum = Math.max(0, sum - dt * 0.45)
        text.textContent = '発電 ' + Math.floor((sum / need) * 100) + '%'
        bulb.style.fill = `hsl(44 100% ${18 + (sum / need) * 52}%)`
        bulb.style.filter = `drop-shadow(0 0 ${(sum / need) * 26}px #ffd56b)`
        box.style.transform = `rotate(${spin}rad)`
      })
    },
  },
  {
    id: 'tasks', step: 7, name: '開きっぱなし', order: 'いらないアプリを<br>上へはらえ', note: '「メッセージ」だけは、下へ残す', time: 18,
    end: '「メッセージ」を閉じた。最初から打ちなおし。',
    play(root, c) {
      const junk = ['メッセーヅ', 'メツセージ', 'マッサージ', 'メッセンジャ', '天気', '石つみの達人', '地図', '電卓', '写真', '歩数計', '占い', 'カレンダー']
      const queue = mix([...mix(junk).slice(0, 9), 'メッセージ', 'メッセージ', 'メッセージ'])
      root.innerHTML = '<p class="way">↑ 閉じる</p><div class="deck"></div><p class="way low">↓ 残す</p>'
      const deck = $('.deck', root)
      let cur = null, n = 0, x = 0, y = 0, fly = 0, busy = false
      function deal() {
        busy = false
        x = y = fly = 0
        if (n === queue.length) return c.done()
        const t = queue[n]
        cur = el(`<div class="task"><u style="background:${tint[(n * 5) % 6]}">${t[0]}</u><b>${t}</b><small>${n + 1} / ${queue.length}</small></div>`, deck)
        cur.t = t
        n++
      }
      deal()
      c.drag(root, {
        move: (e, dx, dy) => {
          if (busy) return
          x += dx * 0.4
          y += dy
          if (Math.abs(y) < 74) return
          busy = true
          fly = Math.sign(y)
          const keepIt = cur.t === 'メッセージ'
          if ((fly > 0) === keepIt) c.good(520 + n * 35)
          else c.hurt(keepIt ? '「メッセージ」を閉じてしまった' : '「' + cur.t + '」はいらない')
          const old = cur
          c.later(130, () => {
            old.remove()
            deal()
          })
        },
        up: () => {
          if (!busy) x = y = 0
        },
      })
      c.every((dt) => {
        y += fly * 2600 * dt
        cur.style.transform = `translate(${x}px,${y}px) rotate(${x * 0.06}deg)`
      })
      c.peek = () => !busy && (cur.t === 'メッセージ' ? 1 : -1)
    },
  },
  // 9 screen
  {
    id: 'strips', step: 8, name: 'ずれた画面', order: '画面のずれを<br>そろえろ', note: '帯を横に動かすと、はまる', time: 22,
    end: 'そろった瞬間に、消えた。',
    play(root, c) {
      root.innerHTML = '<div class="slices"></div>'
      const box = $('.slices', root), N = 7, h = c.h / N, pic = scene()
      let locked = 0, tricked = false
      const list = Array.from({ length: N }, (_, i) => {
        const n = el(`<div style="top:${i * h}px;height:${h + 0.5}px"><div style="top:${-i * h}px;width:${c.w}px;height:${c.h}px">${pic}<h2>もとどおり</h2></div></div>`, box)
        return { n, x: (rand(2) ? 1 : -1) * (60 + rand(c.w * 0.4)), p: Math.random() * 6, ok: false, held: false }
      })
      const paint = (o) => (o.n.firstChild.style.transform = `translateX(${o.x}px)`)
      list.forEach((o) => {
        c.drag(o.n, {
          down: () => (o.held = !o.ok),
          move: (e, dx) => {
            if (!o.held) return
            o.x = clamp(o.x + dx, -c.w * 0.7, c.w * 0.7)
            if (Math.abs(o.x) > 7) return
            o.x = 0
            o.held = false
            o.ok = true
            o.n.classList.add('ok')
            paint(o)
            c.good(480 + ++locked * 70)
            if (locked === N) return c.done()
            if (locked === 4 && !tricked) {
              tricked = true
              c.later(260, () => {
                for (const q of list.filter((k) => k.ok).slice(0, 2)) {
                  q.ok = false
                  q.n.classList.remove('ok')
                  q.x = 90
                  locked--
                }
                say('2本、またずれました')
                beep(160, 0.2, 'sawtooth')
              })
            }
          },
          up: () => (o.held = false),
        })
      })
      c.every((dt) => {
        for (const o of list) {
          if (o.ok) continue
          o.p += dt
          if (!o.held) o.x += Math.sin(o.p * 1.6) * 26 * dt
          if (!o.held && Math.abs(o.x) < 24) o.x = 24 * (o.x < 0 ? -1 : 1)
          paint(o)
        }
      })
      c.peek = () => {
        const i = list.findIndex((o) => !o.ok)
        return i >= 0 && [i * h + h / 2, list[i].x]
      }
    },
  },
  {
    id: 'mirror', step: 8, name: 'あべこべ矢印', order: '矢印を<br>丸に当てろ', note: '矢印は、指とぎゃくに動く', time: 18,
    end: '右へ、右へ。左へ行く矢印を見送った。',
    play(root, c) {
      root.innerHTML = '<p class="hint" style="margin-top:12px"></p><div class="spot"></div><svg class="arrow" viewBox="0 0 40 48"><path d="M4 2l30 28-13 2 8 13-7 3-7-14-11 9z" fill="#fff" stroke="#171d3a" stroke-width="3" stroke-linejoin="round"/></svg>'
      const spot = $('.spot', root), arrow = $('.arrow', root), hint = $('.hint', root)
      let x = c.w / 2, y = c.h / 2, tx, ty, n = 0
      const total = 6
      const next = () => {
        do {
          tx = 44 + rand(c.w - 88)
          ty = 74 + rand(c.h - 130)
        } while (Math.hypot(tx - x, ty - y) < Math.min(c.w, c.h) * 0.42)
        spot.style.left = tx + 'px'
        spot.style.top = ty + 'px'
        hint.textContent = n + ' / ' + total
      }
      next()
      c.drag(root, {
        move: (e, dx, dy) => {
          x = clamp(x - dx * 1.1, 8, c.w - 8)
          y = clamp(y - dy * 1.1, 40, c.h - 8)
          if (Math.hypot(x - tx, y - ty) > 32) return
          n++
          c.good(500 + n * 80)
          if (n === total) return c.done()
          next()
        },
      })
      c.every(() => (arrow.style.transform = `translate(${x - 4}px,${y - 2}px)`))
      c.peek = () => [(x - tx) / 1.1, (y - ty) / 1.1]
    },
  },
  // 10 send
  {
    id: 'plane', step: 9, name: '紙飛行機', order: '紙飛行機を<br>窓へ飛ばせ', note: '下に引っぱって、はなす', time: 24, hold: 700,
    end: '飛行機は、となりの家の窓へ。',
    play(root, c) {
      root.innerHTML = `<div class="night"></div><div class="house"><svg viewBox="0 0 120 110"><path d="M6 52L60 8l54 44v54H6z" fill="#0d1335" stroke="#5463b0" stroke-width="4" stroke-linejoin="round"/><rect x="36" y="50" width="48" height="40" fill="#ffd86f"/><path d="M60 50v40M36 70h48" stroke="#b57f10" stroke-width="3"/></svg></div><svg class="aimline"></svg><div class="craft">${plane}</div><p class="cnt" style="top:auto;bottom:10px"></p>`
      const house = $('.house', root), craft = $('.craft', root), guide = $('.aimline', root), text = $('.cnt', root)
      const Y0 = c.h - 170, HY = 74
      let hits = 0, t = 0, hx = c.w / 2, pull = null, fly = null
      const status = () => (text.textContent = `とどいた ${hits} / 3`)
      status()
      c.drag(root, {
        down: () => !fly && (pull = [0, 0]),
        move: (e, dx, dy) => pull && ((pull[0] += dx), (pull[1] += dy)),
        up: () => {
          const p = pull
          pull = null
          if (!p || p[1] < 26) return
          const k = Math.hypot(...p)
          fly = { x: c.w / 2, y: Y0, vx: (-p[0] / k) * 820, vy: (-p[1] / k) * 820 }
          beep(760, 0.16, 'triangle', 0.08)
        },
      })
      c.every((dt) => {
        t += dt * [0.9, 1.25, 1.6][hits]
        hx = c.w / 2 + Math.sin(t) * (c.w / 2 - 66)
        house.style.transform = `translate(${hx}px,${HY}px) scale(${[1, 0.9, 0.8][hits]})`
        let x = c.w / 2, y = Y0, a = 0
        if (pull) {
          const k = Math.hypot(...pull) || 1, q = Math.min(k, 90)
          x += (pull[0] / k) * q * 0.7
          y += (Math.max(0, pull[1]) / k) * q * 0.7
          a = pull[1] > 8 ? Math.atan2(-pull[0], pull[1]) : 0
          const L = Y0 - HY - 40
          guide.innerHTML = pull[1] > 26 ? `<path d="M${c.w / 2} ${Y0}L${c.w / 2 - (pull[0] / pull[1]) * L} ${Y0 - L}" stroke="#ffc43d" stroke-width="5" stroke-dasharray="2 16" stroke-linecap="round"/>` : ''
        } else guide.innerHTML = ''
        if (fly) {
          fly.x += fly.vx * dt
          fly.y += fly.vy * dt
          ;({ x, y } = fly)
          a = Math.atan2(fly.vx, -fly.vy)
          const w = [50, 45, 40][hits]
          if (Math.abs(y - HY) < 36 && Math.abs(x - hx) < w) {
            fly = null
            hits++
            chime(600 + hits * 120, 900 + hits * 120)
            if (hits === 3) return c.done()
            status()
          } else if (y < -40 || x < -40 || x > c.w + 40) {
            fly = null
            say('それた。もう一度')
            beep(200, 0.12)
          }
        }
        craft.style.transform = `translate(${x - 32}px,${y - 32}px) rotate(${a}rad)`
      })
      c.peek = () => ({ t: t, s: [0.9, 1.25, 1.6][hits], fly: !!fly, x: c.w / 2, A: c.w / 2 - 66, L: Y0 - HY })
    },
  },
  {
    id: 'circle', step: 9, name: '重なる輪', order: '輪が重なったら<br>押せ', note: '赤い送信ボタンと、ぴったりの時に', time: 20, hold: 500,
    end: 'ほんのすこし、早かった。',
    play(root, c) {
      root.innerHTML = '<div class="orb">送信</div><div class="hoop"></div><p class="cnt" style="top:12%"></p>'
      const orb = $('.orb', root), hoop = $('.hoop', root), text = $('.cnt', root)
      const X = c.w / 2, Y = c.h * 0.52, R = 58
      for (const n of [orb, hoop]) {
        n.style.left = X + 'px'
        n.style.top = Y + 'px'
      }
      let r = 190, n = 0, rest = 0
      const total = 6
      const status = () => (text.textContent = `送信の準備 ${n} / ${total}`)
      status()
      c.on(root, 'pointerdown', (e) => {
        e.preventDefault()
        if (rest > 0) return
        rest = 0.32
        if (Math.abs(r - R) > 15) return c.hurt(r > R ? '早すぎる' : '遅すぎる')
        n++
        c.good(560 + n * 80)
        hoop.classList.add('ok')
        status()
        if (n === total) c.done()
      })
      c.every((dt) => {
        if (rest > 0) {
          rest -= dt
          if (rest <= 0) {
            r = 170 + rand(60)
            hoop.classList.remove('ok')
          }
          return
        }
        r -= dt * (105 + n * 24)
        if (r < 14) r = 190
        hoop.style.width = hoop.style.height = r * 2 + 'px'
        hoop.style.margin = -r + 'px'
      })
      c.peek = () => rest <= 0 && [r - R, 105 + n * 24]
    },
  },
)
