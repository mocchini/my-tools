// ツリーの節。x,y は画面上の配置（中心が0,0）
import { PARTS, MAX_LEVEL } from './parts.js'
import { NODE_PRICE } from './config.js'
export const TOOLS = {
  minimap: { name: '残りマップ', icon: '🗺️', about: '小さな全体図に残りを表示。1マスでも必ず見える', cd: [0], key: '' },
  sniper: { name: '狙撃弾', icon: '🔭', about: 'カーソルの場所へ必ず届く強力な1発', cd: [2, 1.2, 0.6], key: '1' },
  radar: { name: 'レーダー', icon: '📡', about: '残りを5秒間光らせ、一番近い残りを矢印で示す', cd: [20, 12, 6], key: '2' },
  jump: { name: 'ズーム移動', icon: '🔍', about: '一番近い残りへ画面を移動して拡大', cd: [1], key: '3' },
  signal: { name: '誘導信号', icon: '🧲', about: '10秒間、全弾が近くの残りへ曲がる', cd: [60, 35, 18], key: '4' },
  bomb: { name: '大爆弾', icon: '🧨', about: 'カーソルの場所で超特大の爆発。マップを掘るほど大きくなる', cd: [60, 40, 25], key: '5' },
  fever: { name: 'フィーバー', icon: '🎉', about: '10秒間、連射が3倍、お金が2倍', cd: [120, 90, 60], key: '6' },
  cannon: { name: '移動砲台', icon: '🏰', about: '掘った場所ならどこへでも砲台を移せる', cd: [3], key: '7' },
}
const N = {}
const part = (id, x, y, cost, req) => (N[id] = { id, kind: 'part', ...pick(PARTS[id]), x, y, cost, req, max: MAX_LEVEL })
const pick = ({ name, icon, group, about }) => ({ name, icon, group, about })
const tool = (id, x, y, cost, req) => (N[id] = { id, kind: 'tool', group: 'tool', ...TOOLS[id], x, y, cost, req, max: TOOLS[id].cd.length })
const sys = (id, name, icon, about, x, y, cost, req) => (N[id] = { id, kind: 'sys', group: 'sys', name, icon, about, x, y, cost, req, max: 1 })

sys('auto', '自動発射', '🤖', '撃ち続ける。狙いを固定したり、全方向に撃ったりもできる', 0, -1, 250, null)
sys('slot2', '差し込み口2', '🔩', 'すべてのボールの差し込み口が2つになる', 0, 1, 1500, null)
sys('ball2', '2つ目のボール', '🔵', '2種類のボールを交互に撃てる', 0, 2, 25e3, 'slot2')
sys('slot3', '差し込み口3', '🔩', 'すべてのボールの差し込み口が3つになる', 0, 3, 1.5e6, 'ball2')
sys('ball3', '3つ目のボール', '🟢', '3種類のボールを順番に撃てる', 0, 4, 4e7, 'slot3')
sys('slot4', '差し込み口4', '🔩', 'すべてのボールの差し込み口が4つになる', 0, 5, 1.2e9, 'ball3')
sys('ball4', '4つ目のボール', '🟣', '4種類のボールを順番に撃てる', 0, 6, 3e10, 'slot4')
// 破壊（右上）
part('blast', 1.3, -0.6, 60, null); part('heavy', 2.5, -1.2, 900, 'blast'); part('giant', 3.6, -1.9, 12e3, 'heavy')
part('pierce', 2.5, -0.1, 4e3, 'blast'); part('drill', 3.8, -0.6, 80e3, 'pierce'); part('cross', 4.8, -1.5, 5e5, 'giant')
// 動き（左上）
part('speed', -1.3, -0.6, 60, null); part('bouncy', -2.5, -1.2, 1200, 'speed'); part('spin', -3.6, -1.9, 15e3, 'bouncy')
part('homing', -2.5, -0.1, 5e3, 'speed'); part('warp', -3.8, -0.6, 2e5, 'homing')
// 増殖（左下）
part('split', -1.3, 0.7, 80, null); part('clone', -2.5, 1.1, 2500, 'split'); part('orbit', -3.7, 0.8, 30e3, 'clone'); part('revive', -2.4, 2.2, 3e5, 'clone')
// 属性（右下）
part('fire', 1.4, 1.1, 6e3, 'slot2'); part('ice', 2.6, 1.0, 40e3, 'fire'); part('poison', 2.2, 2.1, 1.5e5, 'fire'); part('bolt', 3.6, 1.8, 1.2e6, 'ice')
// 特殊（下）
part('luck', -1.3, 2.6, 5e4, 'ball2'); part('mine', 1.4, 3.1, 8e5, 'ball2'); part('laser', -1.4, 3.9, 6e6, 'slot3'); part('gravity', 1.5, 4.2, 2e7, 'slot3'); part('chorus', -1.4, 5.1, 2e8, 'ball3')
// 道具（上）
tool('minimap', 0, -2, 100, 'auto'); tool('sniper', 1.1, -2.2, 300, 'minimap'); tool('cannon', -1.1, -2.2, 1500, 'minimap')
tool('bomb', 1.9, -3.0, 5e3, 'sniper'); tool('jump', 0, -3, 800, 'minimap'); tool('fever', -1.9, -3.0, 15e3, 'cannon'); tool('radar', 0.8, -3.7, 3e3, 'jump'); tool('signal', -0.8, -3.7, 8e3, 'jump')
export const NODES = N
export const NODE_IDS = Object.keys(N)
const GROW = { part: 9, tool: 25, sys: 1 }
export const nodeCost = (id, level) => (level >= N[id].max ? Infinity : Math.ceil(N[id].cost * NODE_PRICE * GROW[N[id].kind] ** level))
export const visible = (id, owned) => !!owned[id] || !N[id].req || !!owned[N[id].req]
