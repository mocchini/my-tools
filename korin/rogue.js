// Roguelite rules: boons, bargains, the route and what carries over between runs.
window.ROGUE = (() => {
  // id: [emblem, name, rarity 0-2, max level, text per level, needs]
  const BOONS = {
    sharp: ['鋭', '鋭羽', 0, 5, '射撃の威力 +20%'],
    swift: ['早', '早羽', 0, 5, '射撃の間隔 −12%'],
    crit: ['会', '会心', 0, 4, '12%の確率で2.5倍の一撃'],
    deep: ['深', '深追い', 0, 5, '奪った弾の威力 +25%'],
    tail: ['尾', '長い尾', 0, 4, '光の線が 20% 長く残る'],
    purse: ['欠', '目利き', 0, 3, '拾う欠片 +40%'],
    oil: ['灯', '灯油', 0, 3, '灯の上限 +1、灯も1つ戻る'],
    hush: ['静', '静寂', 0, 3, '敵の弾が 7% 遅くなる'],
    last: ['永', '長持ち', 0, 3, 'その場の強化が 30% 長く続く'],
    fire: ['火', '火種', 1, 3, '矢が当たると3秒燃やす'],
    frost: ['霜', '初霜', 1, 3, '矢が15%の確率で敵を凍えさせる'],
    zap: ['雷', '雷針', 1, 3, '矢が20回当たるたび雷が走る'],
    pierce: ['貫', '貫き羽', 1, 2, '矢が敵を1体つらぬく'],
    blast: ['炸', '炸裂', 1, 3, '倒した敵が爆ぜ、まわりも傷つける'],
    wave: ['波', '余波', 1, 2, '輪を閉じると、外側の近い弾も一緒に奪う'],
    chain: ['連', '連輪', 1, 2, '4秒以内に続けて奪うと威力 +50%'],
    film: ['膜', '薄膜', 1, 1, '戦いの始まりに守りの膜がつく'],
    light: ['軽', '身軽', 1, 2, '当たり判定が 20% 小さくなる'],
    brave: ['逆', '逆境', 1, 1, '灯が2つ以下のとき威力 +60%'],
    call: ['呼', '呼び声', 1, 2, 'その場の強化が1回多く届く'],
    thorn: ['棘', '棘喰い', 2, 1, '棘のある群れも奪えるようになる'],
    phoenix: ['甦', '不死鳥', 2, 1, '灯が消えても一度だけ3つで蘇る'],
    steam: ['蒸', '湯けむり', 2, 1, '燃えて凍えた敵に威力 +70%', ['fire', 'frost']],
    storm: ['嵐', '雷輪', 2, 1, '弾を奪うと敵すべてに雷が落ちる', ['zap', 'chain']],
    crowd: ['千', '千羽', 2, 1, '左右の分身がずっと付き従う', ['swift', 'pierce']],
    dawn: ['暁', '暁の輪', 2, 1, '一度に30発奪うと3秒無敵になる', ['deep', 'tail']],
  }
  const CURSES = {
    blood: ['血', '血の契り', '威力 +60%', '灯の上限 −2'],
    haste: ['急', '急く月', '欠片が2倍', '敵の弾が 18% 速くなる'],
    blind: ['盲', '盲いた尾', '奪った弾の威力が2倍', '光の線が 30% 短くなる'],
    greed: ['貪', '貪り', '極みの恩恵をひとつ得る', '以後、泉で灯が戻らない'],
  }
  const NODES = { fight: ['戦', '戦い', '勝つと恩恵をひとつ選ぶ'], elite: ['強', '強敵', '手強い。稀な恩恵と部品'], spring: ['泉', '泉', '灯を戻すか、力を得る'], market: ['市', '夜市', '欠片で恩恵や部品を買う'], shrine: ['祠', '祠', '代償つきの強い力'], boss: ['主', '主', 'この地の主が待つ'] }
  const MODS = { moon: ['満月', '弾が速い。欠片は2倍'], bloom: ['花嵐', 'その場の強化が多く届く'], swarm: ['群雲', '弾の群れが大きい'] }
  const UP = {
    oil: ['灯', '火袋', [25, 60], '出発時の灯 +1'], edge: ['羽', '羽繕い', [20, 50], '出発時の射撃 +1'], roll: ['札', '札の束', [15, 40], '恩恵の引き直し +1回'],
    purse: ['袋', '欠片袋', [10, 20, 35], '出発時の欠片 +40'], luck: ['星', '星読み', [20, 40, 70], '稀な恩恵が出やすい'], rest: ['湯', '湯守り', [30], '泉で戻る灯 +1'],
  }
  // Birds. life, multipliers, height of the halo, colours of the trail (edge, core), what to do to meet one.
  const BIRDS = {
    crane: { mark: '鶴', name: '鶴', life: 5, trait: '白翼', text: '弾を奪うと0.8秒だけ無敵になる。癖のない一羽。', head: -21, glow: [0.45, 0.9, 0.12], core: [1.3, 1.9, 0.7] },
    swallow: { mark: '燕', name: '燕', life: 4, gain: 1.25, hit: 0.75, rate: 1.12, trait: '紙一重', text: '速くて小さい。弾をかすめるたび欠片がこぼれる。', head: -15, glow: [0.15, 0.6, 1], core: [0.9, 1.5, 2] },
    owl: { mark: '梟', name: '梟', life: 5, ring: 1.2, trait: '夜目', text: 'まわりの弾が半分の速さになり、避けやすく囲みやすい。', head: -14, glow: [0.9, 0.6, 0.15], core: [1.9, 1.6, 0.8] },
    hawk: { mark: '鷹', name: '鷹', life: 5, ring: 0.8, trait: '急襲', text: '敵に近いほど射撃が強く、最大2倍。輪は少し弱い。', head: -17, glow: [1, 0.4, 0.08], core: [2, 1.4, 0.7], need: ['kills', 300, '敵を合わせて300体倒す'], cost: 30 },
    peacock: { mark: '孔', name: '孔雀', life: 5, dmg: 0.65, tail: 1.35, ring: 1.2, trait: '飾り羽', text: '輪を閉じるたび、敵を追う羽が8枚飛ぶ。射撃は弱い。', head: -23, glow: [0.08, 0.85, 0.7], core: [0.8, 2, 1.6], need: ['total', 800, '弾を合わせて800発奪う'], cost: 30 },
    crow: { mark: '烏', name: '八咫烏', life: 4, trait: '導き', text: '稀な恩恵と欠片60を持って発つ。夜市は3割引き。', head: -16, glow: [0.6, 0.25, 1], core: [1.6, 1.1, 2], need: ['curse', 2, '祠の代償を2回負う'], cost: 30 },
    phoenix: { mark: '鳳', name: '鳳凰', life: 3, trait: '火の尾', text: '光の線が敵を焼き、一度だけ蘇る。灯は少ない。', head: -20, glow: [1, 0.28, 0.05], core: [2, 1.3, 0.5], need: ['deep', 1, '深度1以上で夜明けを迎える'], cost: 80 },
  }
  const RARE = ['凡', '稀', '極'], pick = (a) => a[(Math.random() * a.length) | 0]
  function route() {
    const rows = [], sizes = [2, 3, 3, 1, 3, 3, 3, 1]
    sizes.forEach((n, r) => {
      let types
      if (n === 1) types = ['boss']
      else if (r === 0) types = ['fight', 'fight']
      else {
        const pool = r === 1 ? ['fight', 'elite', 'market', 'shrine', 'spring'] : r % 4 === 2 ? ['spring', 'elite', 'fight', 'market'] : ['fight', 'fight', 'elite', 'shrine', 'market']
        types = ['fight']; while (types.length < n) { const t = pick(pool); if (t === 'fight' ? types.filter((x) => x === t).length < 2 : !types.includes(t)) types.push(t) }
        if (r % 4 === 2 && !types.includes('spring')) types[n - 1] = 'spring'
        types.sort(() => Math.random() - 0.5)
      }
      rows.push(types.map((type) => ({ type, mod: r && ['fight', 'elite'].includes(type) && Math.random() < 0.4 ? pick(Object.keys(MODS)) : null, to: [] })))
    })
    for (let r = 0; r < rows.length - 1; r++) {
      const a = rows[r], b = rows[r + 1], at = (i, n) => (n === 1 ? 0.5 : i / (n - 1))
      a.forEach((x, i) => { b.forEach((_, j) => { if (a.length === 1 || b.length === 1 || Math.abs(at(i, a.length) - at(j, b.length)) <= 0.5) x.to.push(j) }) })
    }
    return rows
  }
  // Three different boons. Completed pairs open the matching top boon.
  function draw(have, n, { luck = 0, min = 0, skip = [] } = {}) {
    const out = [], ok = (id) => { const b = BOONS[id]; return !out.includes(id) && !skip.includes(id) && (have[id] || 0) < b[3] && (!b[5] || b[5].every((k) => have[k])) }
    for (let i = 0; i < n; i++) {
      const roll = Math.random(), top = 0.05 + luck * 0.025, mid = 0.27 + luck * 0.06
      let r = Math.max(min, roll < top ? 2 : roll < top + mid ? 1 : 0)
      const ready = Object.keys(BOONS).filter((id) => BOONS[id][5] && ok(id))
      let pool = ready.length && Math.random() < 0.4 ? ready : []
      for (let k = 0; !pool.length && k < 3; k++) { pool = Object.keys(BOONS).filter((id) => ok(id) && BOONS[id][2] === r); r = (r + 2) % 3 }
      if (pool.length) out.push(pick(pool))
    }
    return out
  }
  return { BIRDS, BOONS, CURSES, NODES, MODS, UP, RARE, route, draw, pick }
})()
