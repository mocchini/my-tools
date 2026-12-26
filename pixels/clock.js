import { STEP } from './config.js'
// 画面の更新間隔によらず毎秒60刻みにする。隠れていた分は捨てる
export class Clock {
  rest = 0
  advance(sec) {
    if (!(sec > 0)) return 0
    this.rest += sec
    const n = Math.floor(this.rest / STEP + 1e-6)
    if (n > 3) { this.rest = 0; return 3 }
    this.rest = Math.max(0, this.rest - n * STEP)
    return n
  }
}
