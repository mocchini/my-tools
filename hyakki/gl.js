// WebGL2 renderer: a lit 3D town, pixel sprites that stand in it and cast shadows,
// wet-street reflections, depth of field and bloom.
window.GFX = (() => {
  const PX = 24, PITCH = 0.87, SP = Math.sin(PITCH), CP = Math.cos(PITCH), DIST = 30, SPAN = 6.3, NL = 8, STRIDE = 20
  let gl, cv, W = 390, H = 844, pw = 0, ph = 0, quality = 2, half = false
  const P = {}, tex = {}, foot = {}
  let rt = {}, quad
  const pool = (max) => ({ d: new Float32Array(max * STRIDE), n: 0, max })
  const body = pool(900), fx = pool(5000), over = pool(1600)
  const HEAD = '#version 300 es\nprecision highp float;precision highp int;\n'
  function prog(vs, fs) {
    const p = gl.createProgram()
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const o = gl.createShader(t); gl.shaderSource(o, HEAD + s); gl.compileShader(o)
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o))
      gl.attachShader(p, o)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
    const u = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = [gl.getUniformLocation(p, a.name), a.type] }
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
      else if (t === gl.FLOAT) gl.uniform1f(l, v)
      else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v)
      else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v)
      else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v)
      else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v)
    }
  }
  function target(w, h, float, depth) {
    w = Math.max(2, w | 0); h = Math.max(2, h | 0)
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texStorage2D(gl.TEXTURE_2D, 1, float && half ? gl.RGBA16F : gl.RGBA8, w, h)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
    let d
    if (depth) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d) }
    return { t, f, d, w, h }
  }
  const into = (r) => { gl.bindFramebuffer(gl.FRAMEBUFFER, r ? r.f : null); gl.viewport(0, 0, r ? r.w : pw, r ? r.h : ph) }
  const FULL = 'out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}'
  const COMMON = `
uniform vec3 eye,amb,moon,warm,fog,lp[${NL}],lc[${NL}];uniform float time,focus;
float haze(vec3 w,float D){float f=1.-exp(-max(0.,D-35.)*.045);return clamp(max(f,smoothstep(1.5,-.2,w.y)*smoothstep(33.,52.,D)*.6),0.,1.);}
float blurAt(float D){return clamp(D>focus?(D-focus-5.)/20.:(focus-6.-D)/9.,0.,1.);}
float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float bayer(vec2 p){ivec2 i=ivec2(p)&3;int k=i.x+i.y*4;float m[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return (m[k]+.5)/16.;}
`
  // k scales a sprite pixel's screen footprint; keeps pixel edges crisp at any zoom.
  const CRISP = 'vec2 crisp(vec2 v){vec2 f=max(fwidth(v),1e-4);return floor(v)+clamp((fract(v)-(1.-min(f,1.)))/min(f,1.),0.,1.)+.5;}'
  function init(canvas) {
    cv = canvas
    gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' })
    if (!gl) throw Error('webgl2')
    half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
    P.scene = prog(`layout(location=0)in vec3 p;layout(location=1)in vec2 uv;layout(location=2)in vec3 n;layout(location=3)in vec3 li;
uniform mat4 vp;uniform vec2 off,as;uniform float flip;out vec3 w;out vec2 v;out vec3 nn,l;
void main(){w=p+vec3(off.x,0,off.y);v=uv/as;nn=n;l=li;vec3 q=w;if(flip>.5)q.y=-q.y;gl_Position=vp*vec4(q,1);}`, COMMON + `
in vec3 w;in vec2 v;in vec3 nn,l;out vec4 o;uniform sampler2D atlas,norm,refl;uniform vec2 res;uniform vec4 hole;uniform float flip,wet;
void main(){
  if(flip>.5&&w.y<.02)discard;
  float D=distance(w,eye);
  if(flip<.5&&w.y>.25&&D<hole.w){float q=length((gl_FragCoord.xy-hole.xy)*vec2(1.,.8))/hole.z;if(q<1.&&bayer(gl_FragCoord.xy)>.12+smoothstep(.55,1.,q)*.9)discard;}
  vec4 t=texture(atlas,v);if(t.a<.5)discard;vec3 b=t.rgb/t.a;float g=texture(norm,v).b;if(g<.06)g=0.;
  float fl=.92+.08*sin(time*7.+w.x*.7+w.z*.4)*sin(time*4.3+w.z);
  vec3 c=amb*l.x+moon*l.y+warm*l.z*fl;
  for(int i=0;i<${NL};i++){vec3 d=lp[i]-w;float q=dot(d,d);c+=lc[i]*(.3+.7*max(0.,dot(nn,d/sqrt(q+.01))))/(1.+q*.2);}
  c*=1.35/max(1.35,max(c.r,c.g));b*=c;b+=t.rgb*g*1.25*fl;
  if(flip<.5&&nn.y>.95&&w.y<.05&&wet>0.){
    float m=ns(w.xz*.42)+.4*ns(w.xz*1.7),k=smoothstep(.68,.95,m);vec2 s=gl_FragCoord.xy/res;
    s+=(vec2(ns(w.xz*7.+time*.4),ns(w.xz*7.-time*.3))-.5)*mix(.03,.008,k);
    vec3 r=texture(refl,s).rgb*2.;float e=pow(1.-max(0.,normalize(eye-w).y),1.6);b=mix(b,b*.55+r*(.65+e),mix(.1,.62,k)*wet);
  }
  b=mix(b,fog,haze(w,D));o=vec4(b*.5,blurAt(D));
}`)
    P.water = prog(`layout(location=0)in vec2 p;uniform mat4 vp;uniform vec2 off;out vec3 w;void main(){w=vec3(p.x+off.x,-.38,p.y+off.y);gl_Position=vp*vec4(w,1);}`, COMMON + `
in vec3 w;out vec4 o;uniform sampler2D refl;uniform vec2 res;uniform vec3 deep;
void main(){
  vec2 q=floor(w.xz*12.)/12.;float a=ns(q*vec2(1.1,2.6)+vec2(time*.5,time*.2)),b=ns(q*vec2(2.3,5.1)-vec2(time*.7,time*.1)),r=a+b-1.;
  vec2 s=gl_FragCoord.xy/res+vec2(r*.012,r*.03);vec3 c=texture(refl,s).rgb*2.;
  float e=.42+.55*pow(1.-max(0.,normalize(eye-w).y),2.);c=mix(deep*(1.+r*.4),c,e);c+=moon*step(1.4,a+b*.6)*.6;
  for(int i=0;i<${NL};i++){vec3 d=lp[i]-w;c+=lc[i]*.08/(1.+dot(d,d)*.16)*(1.+r);}
  float D=distance(w,eye);c=mix(c,fog,haze(w,D));o=vec4(c*.5,blurAt(D));}`)
    const INST = 'layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;layout(location=4)in vec4 a4;uniform mat4 vp;uniform vec2 as;'
    // a0 xyz,rot | a1 uv rect | a2 w,h,foot,fade | a3 outline rgb,flash | a4 tint rgb,light(warm + 8*moon)
    P.body = prog(INST + `uniform float flip;out vec2 v;out vec3 w;flat out vec4 box,oc,tc;flat out float fade;
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 d=vec2((k.x-.5)*a2.x,k.y*a2.y-a2.z);float s=sin(a0.w),c=cos(a0.w),m=a2.y*.42;d.y-=m;d=vec2(d.x*c-d.y*s,d.x*s+d.y*c);d.y+=m;
  w=vec3(a0.x+d.x,a0.y+d.y*${(1 / CP).toFixed(4)},a0.z);v=vec2(a1.x+k.x*a1.z,a1.y+(1.-k.y)*a1.w);box=vec4(min(a1.x,a1.x+a1.z),a1.y,max(a1.x,a1.x+a1.z),a1.y+a1.w);
  oc=a3;tc=a4;fade=a2.w;vec3 q=w;if(flip>.5)q.y=-q.y;gl_Position=vp*vec4(q,1);}`, COMMON + CRISP + `
in vec2 v;in vec3 w;flat in vec4 box,oc,tc;flat in float fade;out vec4 o;uniform sampler2D atlas,norm;uniform vec2 as;uniform float flip;
void main(){
  if(flip>.5&&w.y<.0)discard;
  vec2 p=clamp(crisp(v),box.xy+.5,box.zw-.5);vec4 t=texture(atlas,p/as);if(t.a<.5||fade<bayer(gl_FragCoord.xy))discard;
  vec3 z=texture(norm,p/as).rgb;t.rgb/=t.a;bool edge=z.b>.02&&z.b<.06;
  vec2 n=(z.rg*255.-128.)/127.;vec3 N=normalize(vec3(n.x*sign(box.z-box.x),n.y*.8,sqrt(max(.05,1.-dot(n,n)))));
  float mo=floor(tc.w)/8.,wa=fract(tc.w)*4.;vec3 L=amb*1.15+moon*mo*(.35+.75*max(0.,dot(N,normalize(vec3(-.52,.74,.42)))))+warm*wa*.8;
  for(int i=0;i<${NL};i++){vec3 d=lp[i]-w;float q=dot(d,d);L+=lc[i]*(.3+.6*max(0.,dot(N,d/sqrt(q+.01))))/(1.+q*.2);}
  L*=1.2/max(1.2,max(L.r,L.g));vec3 c=t.rgb*L*tc.rgb+t.rgb*tc.rgb*(z.b>.06?z.b:0.)*.42;
  if(edge)c=oc.rgb;
  c=mix(c,vec3(1.15),oc.w);float D=distance(w,eye);c=mix(c,fog,haze(w,D));o=vec4(c*.5,blurAt(D));}`)
    P.shadow = prog(INST + `out vec2 v;flat out vec4 box;flat out float fade;
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);float x=(k.x-.5)*a2.x,y=k.y*a2.y-a2.z;float g=a0.y;vec3 w=vec3(a0.x+x+(y+g)*.62,.035,a0.z-(y+g)*.42+.04);
  v=vec2(a1.x+k.x*a1.z,a1.y+(1.-k.y)*a1.w);box=vec4(min(a1.x,a1.x+a1.z),a1.y,max(a1.x,a1.x+a1.z),a1.y+a1.w);fade=a2.w;gl_Position=vp*vec4(w,1);}`, `in vec2 v;flat in vec4 box;flat in float fade;out vec4 o;uniform sampler2D atlas;uniform vec2 as;
void main(){vec2 p=clamp(v,box.xy+.5,box.zw-.5);float a=texture(atlas,p/as).a;o=vec4(0,0,0,smoothstep(.2,.8,a)*.42*fade);}`)
    // a0 xyz,rot | a1 uv rect or p0..p3 | a2 w,h,add,alpha | a3 rgb,mode
    P.fx = prog(INST + `uniform vec2 px;out vec2 v,q;out vec3 w;flat out vec4 box,c,pp;flat out float add,al;
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);q=k*2.-1.;float s=sin(a0.w),e=cos(a0.w);vec2 d=(k-.5)*a2.xy;d=vec2(d.x*e-d.y*s,d.x*s+d.y*e);
  float m=a3.w;w=a0.xyz;if(m>1.5&&m<7.5||m>.1&&m<.5)w+=vec3(d.x,0,-d.y);else if(m>7.5&&m<8.5)w=vec3(a0.x+d.x,(d.y+a2.y*.5)*${(1/CP).toFixed(4)},a0.z);else w+=vec3(d.x,d.y*${CP.toFixed(4)},-d.y*${SP.toFixed(4)});
  v=vec2(a1.x+k.x*a1.z,a1.y+(1.-k.y)*a1.w);box=vec4(a1.xy,a1.xy+a1.zw);pp=a1;c=a3;add=a2.z;al=a2.w;gl_Position=vp*vec4(w,1);}`, COMMON + CRISP + `
in vec2 v,q;in vec3 w;flat in vec4 box,c,pp;flat in float add,al;out vec4 o;uniform sampler2D atlas,norm;uniform vec2 as;
void main(){float m=c.w,r=length(q),k=1.;vec3 b=c.rgb;
  if(m<.5){vec2 p=clamp(crisp(v),box.xy+.5,box.zw-.5);vec4 t=texture(atlas,p/as);if(t.a<.02)discard;float g=texture(norm,p/as).b;b=t.rgb*c.rgb*(1.+.7*g);o=vec4(b*al*.5,t.a*al*(1.-add));return;}
  else if(m<1.5)k=pow(max(0.,1.-r),2.);                                             // glow
  else if(m<2.5){k=smoothstep(1.,.96,r)*(pp.y+(1.-pp.y)*smoothstep(1.-pp.x,1.-pp.x*.4,r));}   // disc with a rim
  else if(m<3.5)k=smoothstep(pp.x,0.,abs(r-1.+pp.x));                                // ring
  else if(m<4.5)k=smoothstep(1.,pp.x,abs(q.y))*smoothstep(1.,.93,abs(q.x));           // bar
  else if(m<5.5){float a=atan(q.y,q.x);k=smoothstep(1.,.9,r)*smoothstep(pp.x,.95,r)*smoothstep(pp.y,pp.y-.5,abs(a));} // crescent
  else if(m<6.5){float n=ns(w.xz*3.+vec2(0,time*1.6));k=smoothstep(1.,.5,r+n*.35)*(.45+n);b=mix(b,vec3(1.6,1.2,.4),smoothstep(.75,.2,r+n*.4)*.7);} // burning ground
  else if(m>7.2&&m<7.5){float a=atan(q.y,q.x)/.7854,d=abs(fract(a)-.5),e=.5-d,sp=smoothstep(.035,.012,r*sin(e*.7854)),R=r*(1.+.16*sin(3.14159*fract(a))),g=1.;for(int i=1;i<6;i++)g=min(g,abs(R-float(i)*.19));k=max(sp,smoothstep(.028,.01,g))*step(r,.97)+.12*step(r,.97);}  // spider web
  else if(m<7.5){float a=atan(q.y,q.x)+pp.x+r*3.;k=smoothstep(1.,.8,r)*smoothstep(.12,.5,r)*(.35+.65*smoothstep(.2,.9,sin(a*3.)));} // whirl
  else if(m<8.5)k=smoothstep(1.,.2,abs(q.x))*smoothstep(1.,-1.,q.y);                  // pillar of light
  else k=1.;
  k*=al;if(k<.004)discard;float f=m<8.6?1.-haze(w,distance(w,eye)):1.;o=vec4(b*k*f*.5,k*(1.-add)*f);}`)
    P.dof = prog(FULL, `in vec2 v;out vec4 o;uniform sampler2D src;uniform vec2 px;uniform float rad,taps;
void main(){vec4 c=texture(src,v);float R=c.a*rad;vec3 s=c.rgb;float w=1.;
  for(float i=1.;i<22.;i++){if(i>taps)break;float r=sqrt(i/taps),a=i*2.39996;vec2 d=vec2(cos(a),sin(a))*r;
    vec4 t=texture(src,v+d*px*max(R,rad*.25));float k=smoothstep(0.,1.,t.a*rad+1.-r*max(R,rad*.25));k*=1.+3.*smoothstep(.35,.9,max(t.r,t.g));s+=t.rgb*k;w+=k;}
  o=vec4(mix(c.rgb,s/w,smoothstep(.02,.16,c.a)),1);}`)
    P.bright = prog(FULL, 'in vec2 v;out vec4 o;uniform sampler2D src;uniform vec2 px;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec3 t=texture(src,v+px*vec2(i&1,i>>1)*2.-px).rgb*2.;float l=max(t.r,max(t.g,t.b));c+=t*smoothstep(1.05,1.95,l);}o=vec4(c*.125,1);}')
    P.blur = prog(FULL, 'in vec2 v;out vec4 o;uniform sampler2D src;uniform vec2 d;void main(){vec3 c=texture(src,v).rgb*.227;c+=(texture(src,v+d*1.385).rgb+texture(src,v-d*1.385).rgb)*.316;c+=(texture(src,v+d*3.23).rgb+texture(src,v-d*3.23).rgb)*.0703;o=vec4(c,1);}')
    P.final = prog(FULL, `in vec2 v;out vec4 o;uniform sampler2D src,b0,b1,b2;uniform vec3 tint;uniform float hurt;
void main(){vec3 c=texture(src,v).rgb*2.;c+=(texture(b0,v).rgb*.8+texture(b1,v).rgb+texture(b2,v).rgb*1.15)*.85;
  vec2 d=v-.5;c*=1.-dot(d,d)*.8;c=mix(c,c*tint,.6);c=c*(1.+c*.12)/(1.+c*.36);c=pow(max(c,0.),vec3(.92));c+=vec3(.5,.02,.05)*hurt*dot(d,d)*2.5;o=vec4(c,1);}`)
    for (const b of [body, fx, over]) {
      b.vao = gl.createVertexArray(); b.buf = gl.createBuffer(); gl.bindVertexArray(b.vao); gl.bindBuffer(gl.ARRAY_BUFFER, b.buf); gl.bufferData(gl.ARRAY_BUFFER, b.d.byteLength, gl.DYNAMIC_DRAW)
      for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, STRIDE * 4, i * 16); gl.vertexAttribDivisor(i, 1) }
    }
    quad = gl.createVertexArray()
    return Promise.all(['color', 'normal'].map(async (k) => {
      const im = new Image(); im.src = ART[k]; await im.decode(); tex[k + 'Img'] = im
      const load = (filter, pre) => {
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t)
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
        for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b)
        return t
      }
      tex[k] = load(gl.NEAREST, k === 'color')
      if (k === 'color') {
        tex.smooth = load(gl.LINEAR, true)
        // where each figure's feet are, shared by all frames of one walk
        const c = document.createElement('canvas'); c.width = ART.w; c.height = ART.h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0)
        const px = x.getImageData(0, 0, ART.w, ART.h).data, low = {}, base = (n) => n.replace(/\d$/, '')
        for (const [n, f] of Object.entries(ART.f)) { let e = 0; for (let j = f[3] - 1; j >= 0 && !e; j--) for (let i = 0; i < f[2]; i++) if (px[((f[1] + j) * ART.w + f[0] + i) * 4 + 3] > 128) { e = j + 1; break } low[base(n)] = Math.max(low[base(n)] || 0, e) }
        for (const [n, f] of Object.entries(ART.f)) foot[n] = f[3] - low[base(n)]
      }
    }))
  }
  function mesh(verts, idx) {
    const vao = gl.createVertexArray(), a = gl.createBuffer(), b = gl.createBuffer(); gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, a); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW)
    ;[[3, 0], [2, 12], [3, 20], [3, 32]].forEach(([s, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 44, o) })
    gl.bindVertexArray(null); return { vao, n: idx.length }
  }
  function flat(list) { // rectangles of water: [x,z,w,d]
    const v = []; for (const [x, z, w, d] of list) v.push(x, z, x + w, z, x + w, z + d, x, z, x + w, z + d, x, z + d)
    const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return { vao, n: v.length / 2 }
  }
  function resize(cw, ch, dpr) {
    W = cw; H = ch; const k = Math.min(dpr, [1, 1.5, 2][quality]); pw = Math.round(cw * k); ph = Math.round(ch * k); cv.width = pw; cv.height = ph
    for (const r of Object.values(rt)) { gl.deleteTexture(r.t); gl.deleteFramebuffer(r.f); if (r.d) gl.deleteRenderbuffer(r.d) }
    const s = Math.min(1, [760, 1150, 1600][quality] / ph), q = [0.34, 0.42, 0.5][quality] * s
    rt = { scene: target(pw * s, ph * s, false, true), refl: target(pw * q, ph * q, false, true), dof: target(pw * s, ph * s, false), a0: target(pw / 4, ph / 4, true), b0: target(pw / 4, ph / 4, true), a1: target(pw / 8, ph / 8, true), b1: target(pw / 8, ph / 8, true), a2: target(pw / 16, ph / 16, true), b2: target(pw / 16, ph / 16, true) }
  }
  let vp, eye, tx, ty
  function camera(x, z, zoom = 1) {
    const D = DIST * zoom, r = [1, 0, 0], u = [0, CP, -SP], f = [0, -SP, -CP], N = 2, F = 120, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    eye = [x, SP * D + 0.6, z + CP * D]; tx = SPAN / DIST; ty = (tx * H) / W
    const v = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1], p = [1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, 0, 0, (F + N) / (N - F), -1, 0, 0, (2 * F * N) / (N - F), 0]
    vp = new Float32Array(16)
    for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) { let s = 0; for (let k = 0; k < 4; k++) s += p[k * 4 + i] * v[c * 4 + k]; vp[c * 4 + i] = s }
  }
  function toScreen(x, y, z) { if (!vp) camera(x, z); const q = [0, 1, 3].map((i) => vp[i] * x + vp[4 + i] * y + vp[8 + i] * z + vp[12 + i]); return [((q[0] / q[2] + 1) * W) / 2, ((1 - q[1] / q[2]) * H) / 2] }
  const O = {}, WHITE = [1, 1, 1]
  const put = (b, ...v) => { if (b.n < b.max) b.d.set(v, b.n++ * STRIDE) }
  function stand(name, x, y, z, o = O) { // upright figure, feet at x,y,z
    const f = ART.f[name], s = (o.s ?? 1) / PX, c = o.edge || [0.03, 0.02, 0.06], t = o.tint || WHITE, w = f[2] * s * (o.sx ?? 1), h = f[3] * s * (o.sy ?? 1)
    put(body, x, y, z, o.rot || 0, o.flip ? f[0] + f[2] : f[0], f[1], o.flip ? -f[2] : f[2], f[3], w, h, foot[name] * s * (o.sy ?? 1), o.fade ?? 1.1, c[0], c[1], c[2], o.flash || 0, t[0], t[1], t[2], o.light ?? 8)
  }
  function spark(b, mode, x, y, z, w, h, c, a, add, rot = 0, p0 = 0, p1 = 0) { put(b, x, y, z, rot, p0, p1, 0, 0, w, h, add, a, c[0], c[1], c[2], mode, 0, 0, 0, 0) }
  function icon(b, name, x, y, z, s, a = 1, add = 0, rot = 0, c = WHITE) { const f = ART.f[name]; put(b, x, y, z, rot, f[0], f[1], f[2], f[3], (f[2] * s) / PX, (f[3] * s) / PX, add, a, c[0], c[1], c[2], 0, 0, 0, 0, 0) }
  const begin = () => { body.n = fx.n = over.n = 0 }
  const pass = (q, r, vals) => { into(r); use(q, vals); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  const draw = (b) => { if (!b.n) return; gl.bindVertexArray(b.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, b.n) }
  // chunks: [{mesh,water,x,z}]; lights: [{x,y,z,c}]; hero: point the camera keeps clear of roofs
  function render(env, chunks, lights, hero, hurt) {
    const L = new Float32Array(NL * 3).fill(-99), C = new Float32Array(NL * 3)
    lights.slice(0, NL).forEach((l, i) => { L.set([l.x, l.y, l.z], i * 3); C.set(l.c, i * 3) })
    for (const b of [body, fx, over]) if (b.n) { gl.bindBuffer(gl.ARRAY_BUFFER, b.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, b.d, 0, b.n * STRIDE) }
    const D = Math.hypot(eye[0] - hero[0], eye[1] - 0.8, eye[2] - hero[1]), u = { vp, as: [ART.w, ART.h], atlas: tex.color, norm: tex.normal, eye, amb: env.amb, moon: env.moon, warm: env.warm, fog: env.fog, lp: L, lc: C, time: env.time, focus: D }
    const bu = { ...u, atlas: tex.smooth }, sc = rt.scene, h = toScreen(hero[0], 0.8, hero[1])
    const world = (vals) => { use(P.scene, vals); for (const c of chunks) { gl.uniform2f(P.scene.u.off[0], c.x, c.z); gl.bindVertexArray(c.mesh.vao); gl.drawElements(gl.TRIANGLES, c.mesh.n, gl.UNSIGNED_INT, 0) } }
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.colorMask(true, true, true, true)
    gl.clearColor(env.fog[0] / 2, env.fog[1] / 2, env.fog[2] / 2, 1)
    into(rt.refl); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    world({ ...u, flip: 1, hole: [0, 0, 1, 0], wet: 0, refl: tex.color, res: [1, 1] }); use(P.body, { ...bu, flip: 1 }); draw(body)
    into(sc); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    world({ ...u, flip: 0, wet: env.wet, refl: rt.refl.t, res: [sc.w, sc.h], hole: [(h[0] / W) * sc.w, (1 - h[1] / H) * sc.h, (sc.w * 3.9) / (SPAN * 2), D - 0.9] })
    use(P.water, { ...u, refl: rt.refl.t, res: [sc.w, sc.h], deep: env.deep })
    for (const c of chunks) if (c.water) { gl.uniform2f(P.water.u.off[0], c.x, c.z); gl.bindVertexArray(c.water.vao); gl.drawArrays(gl.TRIANGLES, 0, c.water.n) }
    gl.enable(gl.BLEND); gl.depthMask(false); gl.colorMask(true, true, true, false); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); use(P.shadow, bu); draw(body)
    gl.disable(gl.BLEND); gl.depthMask(true); gl.colorMask(true, true, true, true); use(P.body, { ...bu, flip: 0 }); draw(body)
    gl.enable(gl.BLEND); gl.depthMask(false); gl.colorMask(true, true, true, false); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(P.fx, bu); draw(fx)
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.colorMask(true, true, true, true)
    pass(P.dof, rt.dof, { src: sc.t, px: [1 / sc.w, 1 / sc.h], rad: sc.h * 0.0075, taps: [8, 13, 19][quality] })
    if (over.n) { gl.enable(gl.BLEND); use(P.fx, bu); draw(over); gl.disable(gl.BLEND) }
    pass(P.bright, rt.a0, { src: rt.dof.t, px: [1 / sc.w, 1 / sc.h] })
    for (let i = 0; i < 3; i++) { const a = rt['a' + i], b = rt['b' + i]; if (i) pass(P.blur, a, { src: rt['a' + (i - 1)].t, d: [1 / a.w, 0] }); pass(P.blur, b, { src: a.t, d: [1 / a.w, 0] }); pass(P.blur, a, { src: b.t, d: [0, 1 / a.h] }) }
    pass(P.final, null, { src: rt.dof.t, b0: rt.a0.t, b1: rt.a1.t, b2: rt.a2.t, tint: env.tint, hurt })
  }
  return { init, mesh, flat, resize, camera, toScreen, stand, spark, icon, begin, render, tex, foot, fx, over, body, PX, SPAN, get W() { return W }, get H() { return H }, get quality() { return quality }, set quality(q) { quality = q }, gl: () => gl }
})()
