import { W, H } from './config.js'
export const MAX_ZOOM = 96 // 1マスを何画素まで拡大できるか
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export class Camera {
  x = W / 2; y = H / 2; zoom = 0; fit = 1; w = 1; h = 1
  resize(w, h, inset = 0) { // inset: 右側の操作欄の幅
    const full = !this.zoom || this.zoom <= this.fit * 1.001
    this.w = Math.max(1, w); this.h = Math.max(1, h); this.cx = (this.w - inset) / 2; this.fit = Math.min((this.w - inset) / W, this.h / H) * 0.98
    if (full) { this.zoom = this.fit; this.x = W / 2; this.y = H / 2 }
    this.zoom = clamp(this.zoom, this.fit, MAX_ZOOM)
  }
  toWorld(sx, sy) { return { x: this.x + (sx - this.cx) / this.zoom, y: this.y + (sy - this.h / 2) / this.zoom } }
  toScreen(x, y) { return { x: this.cx + (x - this.x) * this.zoom, y: this.h / 2 + (y - this.y) * this.zoom } }
  zoomAt(sx, sy, f) {
    const a = this.toWorld(sx, sy); this.zoom = clamp(this.zoom * f, this.fit, MAX_ZOOM)
    const b = this.toWorld(sx, sy); this.pan(a.x - b.x, a.y - b.y)
  }
  pan(dx, dy) { this.x = clamp(this.x + dx, 0, W); this.y = clamp(this.y + dy, 0, H); if (this.zoom <= this.fit * 1.001) { this.x = W / 2; this.y = H / 2 } }
}
