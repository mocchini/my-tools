// WebGL2 renderer: a 3D diorama with real reflections and depth of field,
// then pixel sprites, light and bloom on top.
window.GFX = (() => {
  const TEXEL = 1.25, WATER = -0.3
  let gl, cv, W = 360, H = 640, pw = 0, ph = 0, quality = 2, half = false
  let P = {}, tex = {}, rt = {}, quad, inst, instBuf, flat, flatBuf, flatVao
  const MAXI = 6000, data = new Float32Array(MAXI * 16), flatData = new Float32Array(60000)
  let n = 0, nf = 0, batches = []
  const V = {
    sub: (a, b) => a.map((x, i) => x - b[i]),
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    unit: (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l) },
  }
  const cam = { eye: [0, 19, 14.5], at: [0, 0, -3.5], sway: 0 }
  const HEAD = '#version 300 es\nprecision highp float;precision highp int;\n'
  function prog(vs, fs) {
    const p = gl.createProgram()
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const o = gl.createShader(t)
      gl.shaderSource(o, HEAD + s)
      gl.compileShader(o)
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o))
      gl.attachShader(p, o)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
    const u = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', '')
      u[k] = [gl.getUniformLocation(p, a.name), a.type]
    }
    return { p, u }
  }
  function use(q, vals) {
    gl.useProgram(q.p)
    let unit = 0
    for (const k in vals) {
      const u = q.u[k], v = vals[k]
      if (!u) continue
      const [l, t] = u
      if (t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, unit++) }
      else if (t === gl.FLOAT) typeof v === 'number' ? gl.uniform1f(l, v) : gl.uniform1fv(l, v)
      else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v)
      else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v)
      else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v)
      else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v)
    }
  }
  function target(w, h, float, depth) {
    w = Math.max(2, w | 0); h = Math.max(2, h | 0)
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    float && half ? gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h) : gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    const f = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, f)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
    let d
    if (depth) {
      d = gl.createRenderbuffer()
      gl.bindRenderbuffer(gl.RENDERBUFFER, d)
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d)
    }
    return { t, f, d, w, h }
  }
  const into = (r) => { gl.bindFramebuffer(gl.FRAMEBUFFER, r ? r.f : null); gl.viewport(0, 0, r ? r.w : pw, r ? r.h : ph) }
  const FULL = 'out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}'
  // Light in the diorama: baked occlusion, moon shadow and lanterns, plus moving lights.
  const SCENE_FS = `
in vec3 w;in vec2 v;in vec3 nn,l;out vec4 o;
uniform sampler2D atlas,norm;uniform vec3 eye,amb,moon,warm,fog,lp[5],lc[5];uniform float clip,time,focus;
void main(){
  if(clip>.5&&w.y<-.3)discard;
  vec4 t=texture(atlas,v);if(t.a<.5)discard;vec3 b=t.rgb/t.a;float g=texture(norm,v).b;
  float fl=.9+.1*sin(time*7.+w.x*.7+w.z*.4)*sin(time*4.3+w.z);
  vec3 c=amb*l.x+moon*l.y+warm*l.z*fl;
  for(int i=0;i<5;i++){vec3 d=lp[i]-w;float q=dot(d,d);c+=lc[i]*(.3+.7*max(0.,dot(nn,d/sqrt(q+.01))))/(1.+q*.22);}
  b*=c;b+=t.rgb*g*1.5;
  float D=distance(w,eye),f=1.-exp(-max(0.,D-26.)*.034);f=max(f,smoothstep(2.6,-.2,w.y)*smoothstep(27.,52.,D)*.75);
  b=mix(b,fog,clamp(f,0.,1.));
  float k=D>focus?min(1.,(D-focus-3.)/26.):min(1.,(focus-4.-D)/8.);
  o=vec4(b*.5,clamp(k,0.,1.));
}`
  function init(canvas) {
    cv = canvas
    gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' })
    if (!gl) throw Error('webgl2')
    half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
    gl.getExtension('OES_texture_float_linear')
    P.scene = prog(`layout(location=0)in vec3 p;layout(location=1)in vec2 uv;layout(location=2)in vec3 n;layout(location=3)in vec3 li;
uniform mat4 vp;uniform vec3 off;uniform float flip;uniform vec2 as;out vec3 w;out vec2 v;out vec3 nn,l;
void main(){w=p+off;v=uv/as;nn=n;l=li;vec3 q=w;if(flip>.5)q.y=-.6-q.y;gl_Position=vp*vec4(q,1);}`, SCENE_FS)
    P.water = prog(`layout(location=0)in vec2 p;uniform mat4 vp;out vec3 w;void main(){w=vec3(p.x,-.3,p.y);gl_Position=vp*vec4(w,1);}`, `
in vec3 w;out vec4 o;uniform sampler2D refl;uniform vec2 res;uniform vec3 eye,fog,deep,moon,lp[5],lc[5];uniform float time,scroll,focus;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 q=vec2(w.x,w.z-scroll);q=floor(q*12.)/12.;
  float a=ns(q*vec2(1.1,2.6)+vec2(time*.35,time*.5)),b=ns(q*vec2(2.3,5.1)-vec2(time*.5,time*.2));
  float r=(a+b-1.);
  for(int i=0;i<2;i++){float d=distance(lp[i].xz,w.xz);r+=sin(d*5.-time*9.)*exp(-d*.75)*min(1.,dot(lc[i],vec3(.4)))*.8;}
  vec2 s=gl_FragCoord.xy/res;s+=vec2(r*.012,r*.03);
  vec3 c=texture(refl,s).rgb*2.;
  vec3 e=normalize(eye-w);float fr=.34+.62*pow(1.-max(0.,e.y),2.2);
  c=mix(deep*(1.+r*.35),c,fr);
  c+=moon*step(1.36,a+b*.62)*.5;
  for(int i=0;i<5;i++){vec3 d=lp[i]-w;c+=lc[i]*.09/(1.+dot(d,d)*.16)*(1.+r);}
  float D=distance(w,eye),f=1.-exp(-max(0.,D-26.)*.034);c=mix(c,fog,clamp(f,0.,1.));
  float k=D>focus?min(1.,(D-focus-3.)/26.):min(1.,(focus-4.-D)/8.);
  o=vec4(c*.5,clamp(k,0.,1.));
}`)
    P.dof = prog(FULL, `in vec2 v;out vec4 o;uniform sampler2D src;uniform vec2 px;uniform float rad,taps;
void main(){vec4 c=texture(src,v);float R=c.a*rad;vec3 s=c.rgb;float w=1.;
  for(float i=1.;i<22.;i++){if(i>taps)break;float r=sqrt(i/taps),a=i*2.39996;vec2 d=vec2(cos(a),sin(a))*r;
    vec4 t=texture(src,v+d*px*max(R,rad*.25));float k=smoothstep(0.,1.,max(t.a,.0)*rad+1.-r*max(R,rad*.25));k*=1.+3.*smoothstep(.35,.9,max(t.r,t.g));s+=t.rgb*k;w+=k;}
  vec3 b=s/w;o=vec4(mix(c.rgb,b,smoothstep(.02,.16,c.a)),1);}`)
    P.back = prog(FULL, `in vec2 v;out vec4 o;uniform sampler2D src;uniform float dim,time;uniform vec3 shaft;
void main(){vec3 c=texture(src,v).rgb;float g=dot(c,vec3(.3,.6,.1));vec2 d=v-vec2(.5,.45);
  c=mix(vec3(g),c,.92);c*=mix(1.,dim,smoothstep(.75,.15,length(d*vec2(.9,.8))));
  float a=v.x*1.5+v.y*.9;float s=sin(a*9.+time*.12)*sin(a*23.-time*.2)*.5+.5;
  c+=shaft*s*s*smoothstep(.1,1.1,v.y+.25-v.x*.5)*.5;o=vec4(c,1);}`)
    P.sprite = prog(`layout(location=0)in vec4 r;layout(location=1)in vec4 uv;layout(location=2)in vec4 m;layout(location=3)in vec4 c;
uniform vec2 view,as,shake;out vec2 v,q,g;out vec4 mm,cc;out vec2 rs;flat out vec4 box;
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);q=k*2.-1.;float s=sin(m.x),e=cos(m.x);rs=vec2(e,s);vec2 d=(k-.5)*r.zw;d=vec2(d.x*e-d.y*s,d.x*s+d.y*e);
  g=r.xy+d;v=uv.xy+k*uv.zw;box=vec4(uv.xy,uv.xy+uv.zw);mm=m;cc=c;vec2 p=(g+shake)/view;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`, `
in vec2 v,q,g;in vec4 mm,cc;in vec2 rs;flat in vec4 box;out vec4 o;uniform sampler2D atlas,norm;uniform vec2 as;uniform vec3 key,amb;uniform vec4 sl[5];uniform vec3 sc[5];
void main(){
  float a=mm.y,add=mm.z,fl=mm.w;
  if(cc.a>.5){ // 1 soft glow, 2 ring, 3 solid
    float d=length(q),k=cc.a<1.5?pow(max(0.,1.-d),2.):cc.a<2.5?smoothstep(.18,.0,abs(d-.8)):1.;
    k*=a;o=vec4(cc.rgb*k*.5,k*(1.-add));return;}
  vec2 f=fwidth(v),p=floor(v)+clamp((fract(v)-.5)/max(f,.001)+.5,0.,1.)-.5+.0;p=floor(v)+smoothstep(vec2(0),min(f,1.),fract(v)-(1.-min(f,1.)))+.5;
  p=clamp(p,box.xy+.5,box.zw-.5);vec4 t=texture(atlas,p/as);if(t.a<.01)discard;
  vec3 z=texture(norm,p/as).rgb;vec2 n=(z.rg*255.-128.)/127.;n=vec2(n.x*rs.x+n.y*rs.y,n.y*rs.x-n.x*rs.y);
  vec3 L=amb+key*(.45+.55*max(0.,dot(vec3(n,sqrt(max(0.,1.-dot(n,n)))),normalize(vec3(-.5,.6,.6)))));
  for(int i=0;i<5;i++){vec2 d=(sl[i].xy-g)*vec2(1,-1);float D=dot(d,d);L+=sc[i]*max(0.,.25+dot(n,normalize(d+.001)))/(1.+D*sl[i].z);}
  L=min(L,vec3(1.22));vec3 c=t.rgb*mix(L,vec3(1),max(step(.05,z.b),cc.a))*cc.rgb+t.rgb*z.b*.85;c=mix(c,vec3(1.5)*t.a,fl);
  o=vec4(c*a*.5,t.a*a*(1.-add));}`)
    P.flat = prog(`layout(location=0)in vec2 p;layout(location=1)in vec4 c;uniform vec2 view,shake;out vec4 k;void main(){k=c;vec2 q=(p+shake)/view;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}`,
      'in vec4 k;out vec4 o;void main(){o=vec4(k.rgb*k.a*.5,0);}')
    P.bright = prog(FULL, 'in vec2 v;out vec4 o;uniform sampler2D src;uniform vec2 px;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec3 t=texture(src,v+px*vec2(i&1,i>>1)*2.-px).rgb*2.;float l=max(t.r,max(t.g,t.b));c+=t*smoothstep(1.02,1.9,l);}o=vec4(c*.125,1);}')
    P.blur = prog(FULL, 'in vec2 v;out vec4 o;uniform sampler2D src;uniform vec2 d;void main(){vec3 c=texture(src,v).rgb*.227;c+=(texture(src,v+d*1.385).rgb+texture(src,v-d*1.385).rgb)*.316;c+=(texture(src,v+d*3.23).rgb+texture(src,v-d*3.23).rgb)*.0703;o=vec4(c,1);}')
    P.final = prog(FULL, `in vec2 v;out vec4 o;uniform sampler2D src,b0,b1,b2;uniform vec3 tint;uniform float hurt;
void main(){vec3 c=texture(src,v).rgb*2.;c+=(texture(b0,v).rgb*.9+texture(b1,v).rgb*1.0+texture(b2,v).rgb*1.15)*1.5;
  vec2 d=v-.5;c*=1.-dot(d,d)*.85;c=mix(c,c*tint,.6);c=c*(1.+c*.12)/(1.+c*.36);c=pow(max(c,0.),vec3(.94));c+=vec3(.5,.02,.05)*hurt*dot(d,d)*2.5;o=vec4(c,1);}`)
    // sprites
    inst = gl.createVertexArray(); instBuf = gl.createBuffer()
    gl.bindVertexArray(inst); gl.bindBuffer(gl.ARRAY_BUFFER, instBuf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)
    for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(i, 1) }
    flatVao = gl.createVertexArray(); flatBuf = gl.createBuffer()
    gl.bindVertexArray(flatVao); gl.bindBuffer(gl.ARRAY_BUFFER, flatBuf); gl.bufferData(gl.ARRAY_BUFFER, flatData.byteLength, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8)
    quad = gl.createVertexArray()
    tex.waterVao = gl.createVertexArray(); const wb = gl.createBuffer()
    gl.bindVertexArray(tex.waterVao); gl.bindBuffer(gl.ARRAY_BUFFER, wb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-60, 14, 60, 14, -60, -90, 60, -90]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.bindVertexArray(null)
    return Promise.all(['color', 'normal'].map(async (k) => {
      const im = new Image(); im.src = ART[k]; await im.decode(); tex[k + 'Img'] = im
      const t = tex[k] = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, k === 'color')
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b)
      if (k === 'color') { // sprites use a second, filtered copy for clean rotated pixels
        const s = tex.smooth = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, s)
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
        for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b)
      }
    }))
  }
  function mesh(verts, idx) {
    const vao = gl.createVertexArray(), a = gl.createBuffer(), b = gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, a); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW)
    ;[[3, 0], [2, 12], [3, 20], [3, 32]].forEach(([s, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 44, o) })
    gl.bindVertexArray(null)
    return { vao, n: idx.length }
  }
  function resize(cssW, cssH, dpr) {
    W = 360; H = (360 * cssH) / cssW
    const k = [1, 1.35, 2][quality]
    pw = Math.round(cssW * Math.min(dpr, k)); ph = Math.round(cssH * Math.min(dpr, k))
    cv.width = pw; cv.height = ph
    for (const r of Object.values(rt)) { gl.deleteTexture(r.t); gl.deleteFramebuffer(r.f); if (r.d) gl.deleteRenderbuffer(r.d) }
    const s = Math.min(1, [560, 760, 1000][quality] / ph)
    rt = {
      scene: target(pw * s, ph * s, false, true), refl: target(pw * s * 0.5, ph * s * 0.5, false, true), dof: target(pw * s, ph * s),
      main: target(pw, ph, true), a0: target(pw / 4, ph / 4, true), b0: target(pw / 4, ph / 4, true), a1: target(pw / 8, ph / 8, true), b1: target(pw / 8, ph / 8, true), a2: target(pw / 16, ph / 16, true), b2: target(pw / 16, ph / 16, true),
    }
    return H
  }
  // ---- camera
  let vp, basis, tan
  function camera(t) {
    const eye = [cam.sway, cam.eye[1], cam.eye[2]], f = V.unit(V.sub([cam.sway * 0.4, cam.at[1], cam.at[2]], eye)), r = V.unit(V.cross(f, [0, 1, 0])), u = V.cross(r, f)
    const tx = Math.tan((38 * Math.PI) / 360) * Math.min(1.25, Math.max(1, 0.62 / (H / W) * 1.6)), ty = (tx * H) / W, N = 1, F = 160
    basis = { eye, f, r, u }; tan = [tx, ty]
    const v = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -V.dot(r, eye), -V.dot(u, eye), V.dot(f, eye), 1]
    const p = [1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, 0, 0, (F + N) / (N - F), -1, 0, 0, (2 * F * N) / (N - F), 0]
    vp = new Float32Array(16)
    for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) { let s = 0; for (let k = 0; k < 4; k++) s += p[k * 4 + i] * v[c * 4 + k]; vp[c * 4 + i] = s }
  }
  // Where a point of the play field sits above the diorama, and back again.
  function toWorld(x, y, h = 1.2) {
    const a = ((x / W) * 2 - 1) * tan[0], b = (1 - (y / H) * 2) * tan[1], { eye, f, r, u } = basis
    const d = [0, 1, 2].map((i) => f[i] + r[i] * a + u[i] * b), k = d[1] < -0.02 ? (h - eye[1]) / d[1] : 90
    return [eye[0] + d[0] * k, h, eye[2] + d[2] * k]
  }
  function toField(p) {
    const d = V.sub(p, basis.eye), z = V.dot(d, basis.f)
    return [((V.dot(d, basis.r) / z / tan[0] + 1) * W) / 2, ((1 - V.dot(d, basis.u) / z / tan[1]) * H) / 2, z]
  }
  // ---- 2D drawing
  function push(x, y, w, h, u, v, uw, vh, rot, alpha, add, flash, r, g, b, mode) {
    if (n >= MAXI) return
    const last = batches.at(-1)
    if (last?.kind !== 's') batches.push({ kind: 's', from: n, to: n + 1 }); else last.to++
    data.set([x, y, w, h, u, v, uw, vh, rot, alpha, add, flash, r, g, b, mode], n++ * 16)
  }
  const O = {}
  function sprite(name, x, y, o = O) {
    const f = ART.f[name], s = TEXEL * (o.s ?? 1), c = o.c
    push(x, y, f[2] * s * (o.sx ?? 1), f[3] * s * (o.sy ?? 1), f[0], f[1], f[2], f[3], o.rot || 0, o.a ?? 1, o.add || 0, o.flash || 0, c ? c[0] : 1, c ? c[1] : 1, c ? c[2] : 1, 0)
  }
  const glow = (x, y, r, c, a = 1, mode = 1, add = 1) => push(x, y, r * 2, r * 2, 0, 0, 0, 0, 0, a, add, 0, c[0], c[1], c[2], mode)
  const rect = (x, y, w, h, c, a = 1, rot = 0, add = 0) => push(x, y, w, h, 0, 0, 0, 0, rot, a, add, 0, c[0], c[1], c[2], 3)
  function tri(x, y, c, a) {
    if (nf >= 9990) return
    const last = batches.at(-1)
    if (last?.kind !== 'f') batches.push({ kind: 'f', from: nf, to: nf + 1 }); else last.to++
    flatData.set([x, y, c[0], c[1], c[2], a], nf++ * 6)
  }
  function ribbon(pts, width, c, alpha) { // pts: [x,y,k], k scales width and alpha
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], prev = pts[Math.max(0, i - 2)], nxt = pts[Math.min(pts.length - 1, i + 1)]
      const nrm = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l] }
      const m = nrm(prev, q), k = nrm(p, nxt), w1 = width * p[2], w2 = width * q[2]
      const A = [p[0] + m[0] * w1, p[1] + m[1] * w1], B = [p[0] - m[0] * w1, p[1] - m[1] * w1], C = [q[0] + k[0] * w2, q[1] + k[1] * w2], D = [q[0] - k[0] * w2, q[1] - k[1] * w2]
      const a = alpha * p[2], b = alpha * q[2]
      // bright core, dark edge
      tri(p[0], p[1], c, a); tri(q[0], q[1], c, b); tri(A[0], A[1], c, 0); tri(A[0], A[1], c, 0); tri(q[0], q[1], c, b); tri(C[0], C[1], c, 0)
      tri(p[0], p[1], c, a); tri(q[0], q[1], c, b); tri(B[0], B[1], c, 0); tri(B[0], B[1], c, 0); tri(q[0], q[1], c, b); tri(D[0], D[1], c, 0)
    }
  }
  const begin = () => { n = nf = 0; batches = [] }
  const pass = (q, r, vals) => { into(r); use(q, vals); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  // env: colours, time, scroll; chunks: [{mesh, z}]; lights: [{x,y,c,r}] in field units
  function render(env, chunks, lights, shake, hurt) {
    const L = [], C = [], S = [], SC = []
    for (let i = 0; i < 5; i++) {
      const l = lights[i]
      if (l) { const w = toWorld(l.x, l.y, 1.5); L.push(...w); C.push(...l.c.map((v) => v * l.p)); S.push(l.x, l.y, 1 / (l.r * l.r), 0); SC.push(...l.c.map((v) => v * l.p * 0.3)) }
      else { L.push(0, -99, 0); C.push(0, 0, 0); S.push(0, 0, 1, 0); SC.push(0, 0, 0) }
    }
    const focus = 27, scene = { vp, as: [ART.w, ART.h], atlas: tex.color, norm: tex.normal, eye: basis.eye, amb: env.amb, moon: env.moon, warm: env.warm, fog: env.fog, lp: L, lc: C, time: env.time, focus }
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true)
    const world = (flip) => { for (const c of chunks) { gl.uniform3f(P.scene.u.off[0], 0, 0, c.z); gl.bindVertexArray(c.mesh.vao); gl.drawElements(gl.TRIANGLES, c.mesh.n, gl.UNSIGNED_INT, 0) } }
    gl.clearColor(env.sky[0] / 2, env.sky[1] / 2, env.sky[2] / 2, 1)
    into(rt.refl); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    if (quality) { use(P.scene, { ...scene, flip: 1, clip: 1 }); world() }
    gl.clearColor(env.fog[0] / 2, env.fog[1] / 2, env.fog[2] / 2, 1)
    into(rt.scene); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); use(P.scene, { ...scene, flip: 0, clip: 0 }); world()
    use(P.water, { vp, refl: rt.refl.t, res: [rt.scene.w, rt.scene.h], eye: basis.eye, fog: env.fog, deep: env.deep, moon: env.moon, lp: L, lc: C, time: env.time, scroll: env.scroll, focus })
    gl.bindVertexArray(tex.waterVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    gl.disable(gl.DEPTH_TEST)
    pass(P.dof, rt.dof, { src: rt.scene.t, px: [1 / rt.scene.w, 1 / rt.scene.h], rad: rt.scene.h * 0.0105, taps: [9, 15, 21][quality] })
    pass(P.back, rt.main, { src: rt.dof.t, dim: env.dim, time: env.time, shaft: env.shaft })
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.bindBuffer(gl.ARRAY_BUFFER, instBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 16)
    gl.bindBuffer(gl.ARRAY_BUFFER, flatBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, flatData, 0, nf * 6)
    const su = { atlas: tex.smooth, norm: tex.normal, as: [ART.w, ART.h], view: [W, H], shake, key: env.key, amb: env.samb, sl: S, sc: SC }
    for (const b of batches) {
      if (b.kind === 's') {
        use(P.sprite, su); gl.bindVertexArray(inst); gl.bindBuffer(gl.ARRAY_BUFFER, instBuf)
        for (let i = 0; i < 4; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, b.from * 64 + i * 16)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, b.to - b.from)
      } else { use(P.flat, { view: [W, H], shake }); gl.bindVertexArray(flatVao); gl.drawArrays(gl.TRIANGLES, b.from, b.to - b.from) }
    }
    gl.disable(gl.BLEND)
    pass(P.bright, rt.a0, { src: rt.main.t, px: [1 / rt.main.w, 1 / rt.main.h] })
    for (let i = 0; i < 3; i++) {
      const a = rt['a' + i], b = rt['b' + i]
      if (i) pass(P.blur, a, { src: rt['a' + (i - 1)].t, d: [1 / a.w, 0] })
      pass(P.blur, b, { src: a.t, d: [1 / a.w, 0] }); pass(P.blur, a, { src: b.t, d: [0, 1 / a.h] })
    }
    pass(P.final, null, { src: rt.main.t, b0: rt.a0.t, b1: rt.a1.t, b2: rt.a2.t, tint: env.tint, hurt })
  }
  return { init, mesh, resize, camera, cam, toWorld, toField, sprite, glow, rect, tri, ribbon, begin, render, tex, get W() { return W }, get H() { return H }, get quality() { return quality }, set quality(q) { quality = q }, count: () => n, gl: () => gl, WATER }
})()
