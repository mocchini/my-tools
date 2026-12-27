import { W, H, TILE } from './config.js'
import { FX } from './sim.js'
const TX = W / TILE, SPR = 16384, STRIDE = 10, LIN = 2048
export const BALL_COLORS = ['#ffe39a', '#7fd4ff', '#a6f07c', '#e6a0ff']
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp usampler2D;\nuniform vec2 cam,res,mid;uniform float z,time;\n'
const POS = 'vec4 place(vec2 p){vec2 s=mid+(p-cam)*z;return vec4(s/res*vec2(2,-2)+vec2(-1,1),0,1);}\n'
export class Renderer {
  constructor(canvas, onRestore) {
    this.c = canvas; this.t0 = performance.now(); this.shake = 0; this.light = 1; this.shakeOn = 1; this.radar = 0
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true })
    canvas.addEventListener('webglcontextrestored', () => { this.init(); onRestore() })
    this.pal = new Float32Array(15); this.init()
  }
  setPalette(c) { c.forEach((h, i) => this.pal.set(rgb(h), i * 3)) }
  prog(v, f) {
    const g = this.gl, p = g.createProgram()
    for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, HEAD + s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw Error(g.getShaderInfoLog(h)); g.attachShader(p, h) }
    g.linkProgram(p); const u = {}
    return { p, u: (n) => (n in u ? u[n] : (u[n] = g.getUniformLocation(p, n))) }
  }
  vao(sizes, buf) { const g = this.gl, a = g.createVertexArray(); g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, buf); const st = sizes.reduce((x, y) => x + y) * 4; let o = 0; sizes.forEach((n, i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, st, o); o += n * 4 }); return a }
  init() {
    const g = (this.gl = this.c.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }))
    if (!g) throw Error('WebGL2')
    this.lost = false
    this.terrain = this.prog('void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(q,0,1);}', `
uniform usampler2D m;uniform vec3 pal[5];uniform float radar;uniform vec2 gun;out vec4 o;
uint at(ivec2 i){return i.x<0||i.y<0||i.x>=${W}||i.y>=${H}?0u:texelFetch(m,i,0).r;}
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec3 cell(ivec2 i,uint v){uint t=v&31u;float hp=float(v>>5u)/7.;float h=hash(vec2(i));
 if(t>=16u){bool open=(at(i+ivec2(1,0))&31u)==0u||(at(i-ivec2(1,0))&31u)==0u||(at(i+ivec2(0,1))&31u)==0u||(at(i-ivec2(0,1))&31u)==0u;if(open)return vec3(1.6,1.3,.3)*(.8+.4*sin(time*8.));uint n=at(i+ivec2(1,0))&31u;t=n>0u&&n<16u?n:3u;}
 bool vein=t>8u;vec3 c=pal[int(vein?t-9u:t-1u)];c*=(.80+.28*h)*(.5+.5*hp);
 if(vein){float s=pow(max(0.,sin(time*2.+h*40.)),12.);c=mix(c,vec3(.72,1.,.96),.62)+s*.6;}
 return c;}
void main(){vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec2 w=cam+(f-mid)/z;
 if(w.x<0.||w.y<0.||w.x>=${W}.||w.y>=${H}.){o=vec4(.018,.02,.034,1);return;}
 ivec2 b=ivec2(floor(w));int n=int(clamp(ceil(1./z),1.,3.));vec3 s=vec3(0);float k=0.;
 for(int y=0;y<n;y++)for(int x=0;x<n;x++){ivec2 i=b+ivec2(x,y);uint v=at(i);if((v&31u)>0u){s+=cell(i,v);k++;}}
 float d=length(w-gun);vec3 bg=vec3(.030,.034,.058)+vec3(.05,.07,.13)*exp(-d/420.)+step(.9985,hash(floor(w/6.)))*.10*step(z,1.2);
 int e=z>4.?1:max(2,int(3./z));float near=0.;
 if(k<.5){for(int q=1;q<=3;q++){int r=e*q;near+=float((at(b+ivec2(r,0))&31u)>0u)+float((at(b-ivec2(r,0))&31u)>0u)+float((at(b+ivec2(0,r))&31u)>0u)+float((at(b-ivec2(0,r))&31u)>0u);}bg+=vec3(.10,.13,.22)*near/12.;o=vec4(bg,1);return;}
 float cover=k/float(n*n);vec3 c=s/k;
 bool up=(at(b-ivec2(0,e))&31u)==0u,dn=(at(b+ivec2(0,e))&31u)==0u,lf=(at(b-ivec2(e,0))&31u)==0u,rt=(at(b+ivec2(e,0))&31u)==0u;
 if(up||lf||rt||dn)c=c*1.18+.10;if(dn&&!up)c*=.82;
 if(z>4.){vec2 q=fract(w)*z;float g=smoothstep(4.,9.,z),l=max(1.,z*.05);if(q.x>z-l||q.y>z-l)c*=1.-.5*g;else if(q.x<l||q.y<l)c*=1.+.22*g;}
 if(radar>0.)c=mix(c,vec3(1.,.95,.6),.45*radar*(.6+.4*sin(time*9.)));
 o=vec4(mix(bg,c,max(.55,cover)),1);}`)
    this.ball = this.prog(POS + `layout(location=0)in vec2 p;layout(location=1)in vec2 k;uniform vec3 col[4];uniform float fade;out vec3 c;out float core;flat out float sq;
void main(){gl_Position=place(p);float r=max(1.3,k.y*z);sq=k.y<.75&&fade==1.?1.:0.;gl_PointSize=min(1000.,r*(fade<1.?2.*fade:5.));core=fade<1.?1.:.4;c=col[int(k.x)]*fade;}`,
      `in vec3 c;in float core;flat in float sq;out vec4 o;void main(){vec2 u=abs(gl_PointCoord-.5)*2.;float d=length(u);if(sq>.5&&max(u.x,u.y)<core){o=vec4(mix(c,vec3(1),.3),1);return;}if(d>1.)discard;if(sq>.5)d=max(d,core);float a=d<core?1.:.35*pow(1.-(d-core)/(1.001-core),2.);o=vec4(d<core?mix(c,vec3(1),.35*(1.-d/core)):c*a,1);}`)
    this.sprite = this.prog(POS + `layout(location=0)in vec4 p;layout(location=1)in vec4 q;layout(location=2)in vec2 s;uniform vec3 pal[5];out float a;out vec3 c;flat out float ring;
void main(){float t=(time-q.x)/q.y;if(t<0.||t>1.){gl_Position=vec4(9);gl_PointSize=0.;return;}
 float age=time-q.x;vec2 v=p.xy+p.zw*age*(1.-.4*t);ring=s.x;a=1.-t;float sz=q.z;
 if(ring<.5){sz=max(1.2,q.z*z*(1.-.6*t));}else sz=max(2.,q.z*2.*z*(.55+.45*sqrt(t)));
 int k=int(s.y);c=k<5?pal[k]*1.3:k==5?vec3(1,.62,.25):k==6?vec3(.55,.9,1):k==7?vec3(1,.38,.12):k==8?vec3(.6,.95,.35):k==9?vec3(.62,.4,1):k==10?vec3(1,.9,.4):vec3(1);
 gl_Position=place(v);gl_PointSize=min(1000.,sz);}`,
      `in float a;in vec3 c;flat in float ring;uniform float light;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
 if(ring<.5){o=vec4(c*a,1);return;}float e=ring<1.5?smoothstep(.72,.95,d)*(1.-smoothstep(.95,1.,d))+.28*(1.-d):.55*(1.-d*d);o=vec4(c*e*a*light,1);}`)
    this.line = this.prog(POS + 'layout(location=0)in vec2 p;layout(location=1)in vec3 q;out vec3 c;void main(){float t=(time-q.x)/q.y;int k=int(q.z);c=(k==0?vec3(.75,.65,1):k==1?vec3(1,.35,.45):k==2?vec3(1,.75,.35):vec3(1,1,.8))*max(0.,1.-t);gl_Position=t>1.?vec4(9):place(p);}', 'in vec3 c;out vec4 o;void main(){o=vec4(c,1);}')
    this.tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.tex); g.texStorage2D(g.TEXTURE_2D, 1, g.R8UI, W, H)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST); g.pixelStorei(g.UNPACK_ALIGNMENT, 1)
    this.empty = g.createVertexArray()
    this.hist = Array.from({ length: 6 }, () => { const b = g.createBuffer(); return { b, n: 0, a: this.vao([2, 2], b) } }); this.hi = 0
    this.sat = { b: g.createBuffer(), n: 0 }; this.sat.a = this.vao([2, 2], this.sat.b)
    this.spr = { b: g.createBuffer(), d: new Float32Array(SPR * STRIDE), i: 0 }; this.spr.a = this.vao([4, 4, 2], this.spr.b); g.bufferData(g.ARRAY_BUFFER, this.spr.d, g.DYNAMIC_DRAW)
    this.lin = { b: g.createBuffer(), d: new Float32Array(LIN * 10), i: 0 }; this.lin.a = this.vao([2, 3], this.lin.b); g.bufferData(g.ARRAY_BUFFER, this.lin.d, g.DYNAMIC_DRAW)
    this.pend = []; this.pendL = []
  }
  get now() { return (performance.now() - this.t0) / 1000 }
  // ring: 0=粒 1=輪 2=光  color: 0-4=地形 5=橙 6=水 7=赤 8=緑 9=紫 10=金 11=白
  add(x, y, vx, vy, life, size, ring, color, delay = 0) { this.pend.push(x, y, vx, vy, this.now + delay, life, size, 0, ring, color) }
  addLine(x, y, X, Y, k, life = 0.16) { const t = this.now; this.pendL.push(x, y, t, life, k, X, Y, t, life, k) }
  burst(x, y, n, color, speed = 200, life = 1.2, size = 5) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = speed * Math.sqrt(Math.random()); this.add(x, y, Math.cos(a) * v, Math.sin(a) * v, life * (0.5 + Math.random() * 0.5), size, 0, color) } }
  update(f) {
    if (this.lost) return
    const g = this.gl; g.bindTexture(g.TEXTURE_2D, this.tex)
    f.ids.forEach((id, k) => g.texSubImage2D(g.TEXTURE_2D, 0, (id % TX) * TILE, ((id / TX) | 0) * TILE, TILE, TILE, g.RED_INTEGER, g.UNSIGNED_BYTE, f.tiles, k * TILE * TILE))
    this.hi = (this.hi + 1) % 6; const h = this.hist[this.hi]; h.n = f.ballCount; g.bindBuffer(g.ARRAY_BUFFER, h.b); g.bufferData(g.ARRAY_BUFFER, f.balls, g.STREAM_DRAW)
    this.sat.n = f.sats ? f.sats.length / 4 : 0; if (this.sat.n) { g.bindBuffer(g.ARRAY_BUFFER, this.sat.b); g.bufferData(g.ARRAY_BUFFER, f.sats, g.STREAM_DRAW) }
    this.gun = f.cannon
    const F = f.fx, total = F.length / 5, keep = Math.min(1, 160 / Math.max(1, total))
    for (let i = 0; i < F.length; i += 5) {
      const [t, x, y, r, c] = [F[i], F[i + 1], F[i + 2], F[i + 3], F[i + 4]]
      if (t < FX.GOLD && t !== FX.MINE && Math.random() > keep) continue
      if (t === FX.DEBRIS) { if (Math.random() > keep) continue; const k = c >= 16 ? 10 : (c > 8 ? c - 9 : c - 1); for (let q = 0; q < Math.min(4, 1 + r / 4); q++) { const a = Math.random() * 6.283, v = 20 + Math.random() * 90; this.add(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.35 + Math.random() * 0.4, c > 8 ? 4 : 2.6, 0, c > 8 && c < 16 ? 6 : k) } }
      else if (t === FX.BLAST) this.add(x, y, 0, 0, 0.28, r, 1, 5)
      else if (t === FX.MINE) { this.add(x, y, 0, 0, 0.42, r * 1.1, 1, 7); this.add(x, y, 0, 0, 0.25, r, 2, 5); this.shake = Math.min(5, this.shake + r * 0.01) }
      else if (t === FX.ICE) this.add(x, y, 0, 0, 0.5, r * 0.7, 2, 6)
      else if (t === FX.SHATTER) { this.add(x, y, 0, 0, 0.35, r, 1, 6); this.burst(x, y, 4, 6, 140, 0.5, 3) }
      else if (t === FX.FIRE) this.add(x, y, 0, -18, 0.3, r, 2, 7)
      else if (t === FX.POISON) this.add(x, y, 0, 0, 0.4, r, 2, 8)
      else if (t === FX.GRAVITY) this.add(x, y, 0, 0, 0.4, r, 1, 9)
      else if (t === FX.WARP) this.add(x, y, 0, 0, 0.3, r, 1, 9)
      else if (t === FX.REVIVE) this.add(x, y, 0, 0, 0.4, r, 1, 8)
      else if (t === FX.BOMB) { this.add(x, y, 0, 0, 0.9, r * 1.25, 1, 5); this.add(x, y, 0, 0, 0.6, r * 1.1, 2, 10); this.burst(x, y, 160, 5, 420, 1.2, 7); this.shake = 14 }
      else if (t === FX.GOLD) { for (let q = 0; q < 5; q++) this.add(x, y, 0, 0, 1.6, 120 + q * 90, 1, 10, q * 0.12); this.burst(x, y, 260, 10, 520, 2.4, 9); this.shake = 12 }
      else if (t === FX.CHEST) { this.add(x, y, 0, 0, 0.9, r * 1.5, 1, 10); this.burst(x, y, r > 30 ? 70 : 12, 10, 220, 1.3, 6) }
    }
    const L = f.lines, lk = Math.min(1, 400 / Math.max(1, L.length / 5)); for (let i = 0; i < L.length; i += 5) if (Math.random() < lk) this.addLine(L[i], L[i + 1], L[i + 2], L[i + 3], L[i + 4], L[i + 4] === 3 ? 0.35 : 0.16)
  }
  flush(o, pend, st, cap) { // 溜めた分を輪状バッファへ
    const g = this.gl, n = Math.min(cap, pend.length / st); if (!n) return
    g.bindBuffer(g.ARRAY_BUFFER, o.b)
    for (let k = 0; k < n;) { const c = Math.min(n - k, cap - o.i), a = Float32Array.from(pend.slice(k * st, (k + c) * st)); g.bufferSubData(g.ARRAY_BUFFER, o.i * st * 4, a); o.i = (o.i + c) % cap; k += c }
    pend.length = 0
  }
  draw(cam) {
    if (this.lost) return
    const g = this.gl, t = this.now, s = this.shakeOn * this.shake; this.shake *= 0.86
    const mid = [cam.cx + (Math.random() - 0.5) * s, cam.h / 2 + (Math.random() - 0.5) * s]
    const use = (p) => { g.useProgram(p.p); g.uniform2f(p.u('cam'), cam.x, cam.y); g.uniform2f(p.u('res'), cam.w, cam.h); g.uniform2f(p.u('mid'), ...mid); g.uniform1f(p.u('z'), cam.zoom); g.uniform1f(p.u('time'), t) }
    g.viewport(0, 0, cam.w, cam.h); g.disable(g.BLEND); g.bindVertexArray(this.empty); g.bindTexture(g.TEXTURE_2D, this.tex)
    use(this.terrain); g.uniform3fv(this.terrain.u('pal'), this.pal); g.uniform1f(this.terrain.u('radar'), this.radar); g.uniform2f(this.terrain.u('gun'), this.gun?.x ?? W / 2, this.gun?.y ?? H / 2); g.drawArrays(g.TRIANGLES, 0, 3)
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE)
    this.flush(this.spr, this.pend, STRIDE, SPR); this.flush(this.lin, this.pendL, 5, LIN * 2)
    use(this.line); g.bindVertexArray(this.lin.a); g.drawArrays(g.LINES, 0, LIN * 2)
    use(this.ball); g.uniform3fv(this.ball.u('col'), BALL_COLORS.flatMap(rgb))
    const cur = this.hist[this.hi]
    if (cur.n < 3000) for (let k = 5; k > 0; k--) { const h = this.hist[(this.hi - k + 6) % 6]; if (!h.n) continue; g.uniform1f(this.ball.u('fade'), 0.62 - k * 0.09); g.bindVertexArray(h.a); g.drawArrays(g.POINTS, 0, h.n) }
    g.uniform1f(this.ball.u('fade'), 1)
    if (cur.n > 6000) g.uniform3fv(this.ball.u('col'), BALL_COLORS.flatMap(rgb).map((v) => v * 0.6))
    g.bindVertexArray(cur.a); g.drawArrays(g.POINTS, 0, cur.n)
    if (this.sat.n) { g.bindVertexArray(this.sat.a); g.drawArrays(g.POINTS, 0, this.sat.n) }
    use(this.sprite); g.uniform3fv(this.sprite.u('pal'), this.pal); g.uniform1f(this.sprite.u('light'), this.light); g.bindVertexArray(this.spr.a); g.drawArrays(g.POINTS, 0, SPR)
  }
}
