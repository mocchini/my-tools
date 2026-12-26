// 確認用の進行データを作る。makeSave(進行の上書き, 掘る関数) → base64
import { Game } from '../game.js'
import { snapshot, encode } from '../storage.js'
export async function makeSave(progress = {}, dig = () => {}, steps = 0) {
  const g = new Game({ seed: 11 }); Object.assign(g.p, progress); if (progress.mapNo) { g.p.mapTotal = 0; g.load(null) }
  g.sim.money = progress.money || 0; g.sim.setLevels(g.p.levels); g.applyBalls(); dig(g); g.p.map.count = g.total - g.sim.remaining
  for (let i = 0; i < steps; i++) g.step()
  g.events = []; return Buffer.from(await encode(snapshot(g))).toString('base64')
}
