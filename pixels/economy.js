import { UPGRADES } from './config.js'
export const newLevels = () => ({ power: 0, count: 0, rate: 0, life: 0 })
export const stats = (l) => ({
  power: 1.15 ** l.power,
  count: 1 + l.count,
  interval: Math.max(0.05, 0.5 * 0.95 ** l.rate),
  life: 25 + 1.5 * l.life,
})
export function cost(key, level) {
  const u = UPGRADES[key]
  return level >= u.max ? Infinity : Math.ceil(u.base * u.growth ** level)
}
const UNITS = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]
export function formatNumber(n) {
  if (n === Infinity) return '∞'
  if (n < 1000) return String(Math.floor(n))
  if (n >= 1e15) {
    let e = Math.floor(Math.log10(n)), m = Math.floor((n / 10 ** e) * 10 + 1e-9) / 10
    if (m >= 10) { m /= 10; e++ }
    return `${m.toFixed(1)}e${e}`
  }
  for (const [v, s] of UNITS) if (n >= v) return (Math.floor((n / v) * 10 + 1e-9) / 10).toFixed(1) + s
}
