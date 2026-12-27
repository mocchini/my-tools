// 寸法と調整用の数値
export const W = 4000, H = 2500, TILE = 100, CAVITY = 60
export const VEIN = 8, GOLD = 16, CHEST = 17
// 材質番号 → 硬さ・お金（1〜5=層、9〜13=鉱脈、16=金、17=宝箱）
const T = { hr: 9, vr: 3, price: 150, pg: 1.3, cg: 1.5, mhs: [300, 80, 50, 25, 12], mhe: 7, mv: 40, ...JSON.parse(globalThis.process?.env?.TUNE || '{}') }
export const NODE_PRICE = T.price
const HARD = [0, 1, 2, 3, 4, 5].map((i) => i && T.hr ** (i - 1)), VAL = [0, 1, 2, 3, 4, 5].map((i) => i && T.vr ** (i - 1))
export const HARDNESS = new Float64Array(18), VALUE = new Float64Array(18)
for (let i = 1; i <= 5; i++) {
  HARDNESS[i] = HARD[i]; VALUE[i] = VAL[i]
  HARDNESS[i + VEIN] = HARD[i] * 2; VALUE[i + VEIN] = VAL[i] * 20
}
HARDNESS[GOLD] = HARDNESS[CHEST] = 1e-9
// 通常のボールは1マス分の大きさで、ゆっくり長く飛ぶ。PACE = 時間で働く効果の間隔を速さに合わせる係数
export const BALL_R = 0.5, PACE = 0.3, DIRECT = 5
export const STEP = 1 / 60, SPEED = 400 * PACE, MAX_SPEED = 2400, MAX_BALLS = 20000, MIN_BALLS = 2000, MAX_SITES = 4000
export const LAYER = 420, CHESTS = 12
export const mapHardness = (n) => { let h = 1; for (let i = 0; i < n - 1; i++) h *= T.mhs[i] || T.mhe; return h }
export const mapValue = (n) => T.mv ** (n - 1)
export const UPGRADES = {
  power: { name: '威力', base: 3 * T.price, growth: T.pg, max: Infinity },
  count: { name: '弾数', base: 40 * T.price, growth: T.cg, max: 49 },
  rate: { name: '連射', base: 25 * T.price, growth: T.cg, max: 45 },
  life: { name: '寿命', base: 30 * T.price, growth: T.cg, max: 24 },
}
