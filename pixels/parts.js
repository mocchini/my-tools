import { BALL_R } from './config.js'
// パーツ24種。u = 差した数 × (Lv+1)/2 を「強さ」として全効果を計算する
const pct = (x) => `${Math.round(x * 100)}%`, f1 = (x) => (Math.round(x * 10) / 10).toString()
export const GROUPS = {
  break: { name: '破壊', color: '#ff8a5c' }, move: { name: '動き', color: '#5cc8ff' }, multi: { name: '増殖', color: '#8ee06a' },
  element: { name: '属性', color: '#c78bff' }, special: { name: '特殊', color: '#ffd65c' },
}
export const PARTS = {
  blast: { name: '爆発', icon: '💥', group: 'break', about: '当たった場所を丸く吹き飛ばす', evo: '20%の確率で、もう一度爆発する',
    val: (u) => ({ r: 7 * u ** 0.45, p: 0.35 }), text: (v) => `半径 ${f1(v.r)}` },
  heavy: { name: '重撃', icon: '🔨', group: 'break', about: '一撃の威力が大きく上がる', evo: '10%の確率で威力5倍の会心',
    val: (u) => ({ m: 1 + 1.2 * u }), text: (v) => `威力 ×${f1(v.m)}` },
  giant: { name: '巨大化', icon: '🎈', group: 'break', about: '弾が大きくなり、あらゆる効果の範囲が広がる', evo: '当たるたびに少しずつ育つ',
    val: (u) => ({ r: 1.1 * u ** 0.65, area: 1 + 0.12 * u }), text: (v) => `弾の半径 +${f1(v.r)} / 範囲 ×${v.area.toFixed(2)}` },
  pierce: { name: '貫通', icon: '🏹', group: 'break', about: '跳ね返らずにまっすぐ掘り進む', evo: '貫通中は威力1.5倍',
    val: (u) => ({ n: 1 + Math.round(1.3 * u) }), text: (v) => `${v.n}回分` },
  drill: { name: 'ドリル', icon: '🌀', group: 'break', about: '壁に食い込み、連続で削り続ける', evo: '食い込むほど威力が上がる',
    val: (u) => ({ t: 0.3 * u ** 0.8 }), text: (v) => `${v.t.toFixed(2)}秒` },
  cross: { name: '十字砲', icon: '➕', group: 'break', about: '当たると縦横に細長く削る', evo: '斜めにも伸びて8方向になる',
    val: (u) => ({ len: 14 * u ** 0.55, p: 0.45 }), text: (v) => `長さ ${f1(v.len)}` },
  speed: { name: '加速', icon: '⚡', group: 'move', about: '弾がとにかく速くなる', evo: '速い弾ほど威力も上がる',
    val: (u) => ({ m: 1 + u ** 0.8 }), text: (v) => `速さ ×${v.m.toFixed(2)}` },
  bouncy: { name: '弾み', icon: '🏀', group: 'move', about: '跳ね返るたびに速く、強くなる', evo: '跳ね返ると寿命も延びる',
    val: (u) => ({ cap: 1 + 1.2 * u }), text: (v) => `最大 ×${f1(v.cap)}` },
  homing: { name: '追尾', icon: '🎯', group: 'move', about: '鉱脈へ向かって曲がり、鉱脈をよく削る', evo: '鉱脈への威力がさらに2倍',
    val: (u) => ({ turn: 2 * u ** 0.7, vein: 1 + 0.6 * u, m: 1 + 0.6 * u }), text: (v) => `威力 ×${f1(v.m)} / 鉱脈へはさらに ×${f1(v.vein)}` },
  spin: { name: '回転', icon: '🌪️', group: 'move', about: '渦を描いて飛び、壁をえぐる', evo: '飛びながら渦の周りも削る',
    val: (u) => ({ m: 1 + 0.8 * u, r: 0.4 * u ** 0.6 }), text: (v) => `威力 ×${v.m.toFixed(2)} / 半径 +${f1(v.r)}` },
  warp: { name: 'ワープ', icon: '🚪', group: 'move', about: 'まだ掘っていない壁際へ瞬間移動する', evo: '出た先で爆発する',
    val: (u) => ({ t: 1.2 / u ** 0.6 }), text: (v) => `${v.t.toFixed(2)}秒ごと` },
  split: { name: '分裂', icon: '🎆', group: 'multi', about: '最初に当たると小さな弾に分かれる', evo: '小弾がもう一度分裂する',
    val: (u) => ({ n: 1 + Math.round(u), p: 0.6 }), text: (v) => `小弾 ${v.n}発（威力60%）` },
  clone: { name: '分身', icon: '👥', group: 'multi', about: '一度に撃つ弾が増える', evo: '10%の確率で、さらに倍になる',
    val: (u) => ({ m: 0.7 * u }), text: (v) => `弾数 +${pct(v.m)}（最低+1）` },
  orbit: { name: '衛星', icon: '🪐', group: 'multi', about: '小さな弾が周りを回って壁を削る', evo: '衛星もパーツの効果を出す',
    val: (u) => ({ n: Math.min(8, 1 + Math.round(u)), p: 0.8 + 0.15 * u }), text: (v) => `${v.n}個（威力${pct(v.p)}）` },
  revive: { name: '復活', icon: '🔁', group: 'multi', about: '寿命が尽きてもよみがえることがある', evo: 'よみがえるたびに威力1.4倍',
    val: (u) => ({ c: Math.min(0.85, 1 - 0.55 ** u) }), text: (v) => `確率 ${pct(v.c)}` },
  fire: { name: '炎', icon: '🔥', group: 'element', about: '当たった壁に火が残り、激しく焼く', evo: '火が隣の壁へ燃え移る',
    val: (u) => ({ p: 0.45 * u, r: 5 * u ** 0.3 }), text: (v) => `合計威力 ${pct(v.p)} / 半径 ${f1(v.r)}` },
  poison: { name: '毒', icon: '☠️', group: 'element', about: 'ゆっくり広がりながら壁を溶かす', evo: '消えるときに近くの壁へ感染する',
    val: (u) => ({ p: 0.4 * u, r: 7 * u ** 0.35 }), text: (v) => `合計威力 ${pct(v.p)} / 最大半径 ${f1(v.r)}` },
  ice: { name: '氷', icon: '❄️', group: 'element', about: '壁を凍らせ、次の一撃で範囲ごと砕く', evo: '砕けると周りも凍りつく',
    val: (u) => ({ r: 8 * u ** 0.4, p: 0.4 + 0.15 * u }), text: (v) => `半径 ${f1(v.r)} / 威力 ${pct(v.p)}` },
  bolt: { name: '雷', icon: '🌩️', group: 'element', about: '近くの壁へ次々と連鎖する', evo: '鉱脈を見つけて優先的に落ちる',
    val: (u) => ({ n: 2 + Math.round(u), r: 2, p: 0.6 }), text: (v) => `${v.n}連鎖` },
  luck: { name: '金運', icon: '🍀', group: 'special', about: 'この弾で掘ったお金が増える', evo: '1%の確率でお金50倍',
    val: (u) => ({ m: 1 + 0.7 * u }), text: (v) => `お金 ×${f1(v.m)}` },
  mine: { name: '時限爆弾', icon: '💣', group: 'special', about: '壁に爆弾を残し、少し後に大爆発', evo: '爆発が4つの小爆発を呼ぶ',
    val: (u) => ({ r: 11 * u ** 0.4, p: 0.4 + 0.08 * u, cd: 4.5 }), text: (v) => `半径 ${f1(v.r)} / 威力 ${pct(v.p)}` },
  gravity: { name: '重力', icon: '🕳️', group: 'special', about: '周りの弾を引き寄せ、広い範囲を押しつぶす', evo: '引き寄せられた弾の威力1.5倍',
    val: (u) => ({ r: 13 * u ** 0.4, p: 0.1 * u ** 0.4 }), text: (v) => `半径 ${f1(v.r)} / 威力 ${pct(v.p)}` },
  laser: { name: 'レーザー', icon: '🔦', group: 'special', about: '飛びながら前方へ壁を貫く光線を放つ', evo: '後ろと左右にも放つ',
    val: (u) => ({ t: 2, len: 70 * u ** 0.5, p: 0.7 }), text: (v) => `長さ ${f1(v.len)}` },
  chorus: { name: '共鳴', icon: '🎵', group: 'special', about: '画面の弾が多いほど威力が上がる', evo: '弾の速さも上がる',
    val: (u) => ({ k: 0.35 * u }), text: (v) => `弾が2倍になるごとに +${pct(v.k)}` },
}
export const PART_IDS = Object.keys(PARTS)
export const MAX_LEVEL = 5, EVO_LEVEL = 3
export const MULTI = new Set(['split', 'clone', 'revive']) // 小弾が受け継がない
export const COMBO_POWER = 1.35
export const COMBOS = [
  ['blast', 'split', '花火大会'], ['poison', 'fire', '毒炎'], ['ice', 'heavy', '氷砕ハンマー'], ['speed', 'bouncy', 'スーパーボール'],
  ['pierce', 'drill', '地底探検'], ['gravity', 'mine', 'ブラックボム'], ['bolt', 'chorus', '雷神楽'], ['laser', 'spin', '灯台'],
  ['luck', 'homing', '黄金の嗅覚'], ['orbit', 'giant', '惑星系'], ['warp', 'cross', '次元断'], ['revive', 'clone', '不死の軍勢'],
  ['fire', 'speed', '流れ星'], ['ice', 'bolt', '冬の嵐'],
].map(([a, b, name]) => ({ id: `${a}+${b}`, a, b, name }))
export const strength = (count, level) => (count * (level + 1)) / 2
export const partValue = (id, level, count = 1) => PARTS[id].val(strength(count, level))

export function compile(parts, levels, kind = 0) {
  const n = {}
  for (const id of parts) if (id && levels[id] > 0) n[id] = (n[id] || 0) + 1
  const combos = COMBOS.filter((c) => n[c.a] && n[c.b])
  const build = (ids, isChild) => {
    const p = { kind, isChild, base: COMBO_POWER ** combos.length, radius: BALL_R, area: 1, velocity: 1, gold: 1, evo: {}, child: null }
    for (const id of ids) { p[id] = partValue(id, levels[id], n[id]); p.evo[id] = levels[id] >= EVO_LEVEL }
    if (p.heavy) p.base *= p.heavy.m
    if (p.homing) p.base *= p.homing.m
    if (p.spin) { p.base *= p.spin.m; p.radius += p.spin.r }
    if (p.giant) { p.radius += p.giant.r; p.area = p.giant.area }
    if (p.speed) { p.velocity = p.speed.m; if (p.evo.speed) p.base *= Math.sqrt(p.velocity) }
    if (p.luck) p.gold = p.luck.m
    return p
  }
  const ids = Object.keys(n), top = build(ids, false), rest = ids.filter((id) => !MULTI.has(id))
  if (top.split) {
    top.child = build(rest, true)
    if (top.evo.split) { top.child.split = { n: 2, p: 0.6 }; top.child.evo.split = false; top.child.child = build(rest, true) }
  }
  top.combos = combos.map((c) => c.id)
  return top
}
