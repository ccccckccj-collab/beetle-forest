// 小型 WebGL2 引擎：向量、矩陣、幾何產生器、著色器
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
};
const M = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  t: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  s: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  rx: a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  ry: a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  rz: a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  chain: (...m) => m.reduce((a, b) => M.mul(a, b)),
  basis: (x, y, z, p) => [...x, 0, ...y, 0, ...z, 0, ...p, 1],
  persp(f, asp, n, r) { const t = 1 / Math.tan(f / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; },
  ortho: (s, n, f) => [1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1],
  look(e, c, up = [0, 1, 0]) {
    const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(up, z)), y = V.cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1];
  },
  pt: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]
};
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.pow(v / 255, 2.2)); };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y = 0, z = 0) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h3(i, j, k), h3(i + 1, j, k), u), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v),
    L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w);
};
// Catmull-Rom：pts 為任意維度陣列
const cr = (pts, t) => {
  const n = pts.length - 1, f = clamp(t) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
  const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n, i + 2)];
  return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u));
};

// 材質 mat = [光澤, 凹凸量, 凹凸頻率, 種類]；種類 0 角質, 0~1 金屬感, 2 葉片透光, -1 絨毛
class Geo {
  constructor() { this.d = []; this.i = []; this.n = 0; }
  vert(p, n, c, m) { this.d.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], m[0], m[1], m[2], m[3]); return this.n++; }
  grid(R, C, fn, col, mat, closed) {
    const P = [], N = [], W = C + 1;
    for (let r = 0; r <= R; r++) for (let c = 0; c <= C; c++) { P.push(fn(r / R, c / C)); N.push([0, 0, 0]); }
    const base = this.n;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const a = r * W + c, b = a + 1, d = a + W, e = d + 1;
      for (const [x, y, z] of [[a, d, b], [b, d, e]]) {
        const q = V.cross(V.sub(P[y], P[x]), V.sub(P[z], P[x]));
        for (const k of [x, y, z]) { N[k][0] += q[0]; N[k][1] += q[1]; N[k][2] += q[2]; }
        this.i.push(base + x, base + y, base + z);
      }
    }
    for (let r = 0; r <= R; r++) if (closed) { const a = r * W, b = a + C, s = V.add(N[a], N[b]); N[a] = s; N[b] = s; }
    P.forEach((p, k) => {
      const r = Math.floor(k / W) / R, c = (k % W) / C;
      if (this.micro) {
        const d = this.detail || (this.detail = []);
        while (d.length < this.n*4) d.push(0);
        d.push(r,c,this.micro,.32);
      }
      this.vert(p, V.norm(N[k]), typeof col == 'function' ? col(p, r, c) : col, typeof mat == 'function' ? mat(p, r, c) : mat);
    });
  }
  // 截面殼：st = [z, 半寬, 上高, 下深, 中心y]
  shell({ st, rows = 26, cols = 36, e = .8, eb = .9, col, mat, warp }) {
    this.grid(rows + 2, cols, (u, v) => {
      const k = Math.round(u * (rows + 2)), t = clamp((k - 1) / rows), s = cr(st, t), cap = k == 0 || k == rows + 2 ? 0.001 : 1;
      const a = v * TAU, c = Math.cos(a), n = Math.sin(a), ex = n > 0 ? e : eb;
      const q = Math.sign(c) * Math.pow(Math.abs(c), ex);
      const p = [q * Math.max(.002, s[1]) * cap, (s[4] || 0) + (n > 0 ? s[2] : s[3]) * Math.sign(n) * Math.pow(Math.abs(n), ex) * cap, s[0]];
      return warp ? warp(p, t, q * cap, n) : p;
    }, col, mat, true);
  }
  // 管：path = [x,y,z, 平面內半徑a, 沿ref半徑b]
  tube({ path, rows = 20, cols = 12, ref = [0, 1, 0], col, mat, tip = 1, warp, prof }) {
    this.grid(rows + 2, cols, (u, v) => {
      const k = Math.round(u * (rows + 2)), t = clamp((k - 1) / rows), s = cr(path, t);
      const T = V.norm(V.sub(cr(path, t + .01).slice(0, 3), cr(path, t - .01).slice(0, 3)));
      let S = V.cross(ref, T); if (V.len(S) < .05) S = [1, 0, 0]; S = V.norm(S);
      const U = V.cross(T, S), cap = k == 0 || k == rows + 2 ? .001 : 1, a = v * TAU, k2 = cap * (prof ? prof(a, t) : 1);
      const p = [0, 1, 2].map(i => s[i] + (S[i] * Math.cos(a) * s[3] + U[i] * Math.sin(a) * s[4]) * k2);
      return warp ? warp(p, t, a) : p;
    }, col, mat, true);
  }
  // 整塊繞 x 軸抬起（擺姿勢用），軸心一起轉
  tilt(o, a) {
    const c = Math.cos(a), n = Math.sin(a), R = (y, z) => [y * c + z * n, z * c - y * n];
    for (const d of this.d.length ? [this.d] : []) for (let i = 0; i < d.length; i += 13) { const [y, z] = R(d[i + 1] - o[1], d[i + 2] - o[2]), [ny, nz] = R(d[i + 4], d[i + 5]); d[i + 1] = y + o[1]; d[i + 2] = z + o[2]; d[i + 4] = ny; d[i + 5] = nz; }
    const [y, z] = R(this.piv[1] - o[1], this.piv[2] - o[2]); this.piv = [this.piv[0], y + o[1], z + o[2]];
  }
  ball(c, r, col, mat, R = 12, C = 16) {
    const q = Array.isArray(r) ? r : [r, r, r];
    this.grid(R, C, (u, v) => { const a = u * Math.PI, b = v * TAU; return [c[0] + q[0] * Math.sin(a) * Math.cos(b), c[1] + q[1] * Math.cos(a), c[2] + q[2] * Math.sin(a) * Math.sin(b)]; }, col, mat, true);
  }
  tooth(b, dir, len, r, col, mat, bend = [0, 0, 0], flat = .8) {
    const d = V.norm(dir), P = [];
    for (let i = 0; i <= 4; i++) { const t = i / 4, w = r * Math.pow(1 - t, .75) + r * .05; P.push([b[0] + d[0] * len * t + bend[0] * t * t, b[1] + d[1] * len * t + bend[1] * t * t, b[2] + d[2] * len * t + bend[2] * t * t, w, w * flat]); }
    this.tube({ path: P, rows: 6, cols: 7, col, mat, ref: Math.abs(d[1]) > .8 ? [1, 0, 0] : [0, 1, 0] });
  }
  tri(a, b, c, col, mat, n) { n = n || V.norm(V.cross(V.sub(b, a), V.sub(c, a))); const k = this.n; for (const p of [a, b, c]) this.vert(p, n, col, mat); this.i.push(k, k + 1, k + 2); }
  hair(p, d, len, w, col) { const e = V.add(p, V.mul(V.norm(d), len)); this.tri([p[0] - w, p[1], p[2]], [p[0] + w, p[1], p[2]], e, col, [.3, 0, 1, 0]); this.tri([p[0], p[1], p[2] - w], [p[0], p[1], p[2] + w], e, col, [.3, 0, 1, 0]); }
}

const VS = `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in vec4 m;layout(location=4) in vec4 detail;out vec4 uvKind;
uniform mat4 uM,uVP,uS;uniform float uT,uSway;out vec3 wp,wn,op,col;out vec4 mt,sp;
void main(){vec3 q=p;if(uSway>0.&&m.w>1.5){float k=uSway*clamp(p.y*.25,0.,1.);q.x+=sin(uT*1.1+p.x*2.+p.z)*.05*k;q.z+=cos(uT*.9+p.x+p.y)*.04*k;}
uvKind=detail;vec4 w=uM*vec4(q,1.);wp=w.xyz;wn=mat3(uM)*n;op=p;col=c;mt=m;sp=uS*w;gl_Position=uVP*w;}`;
const FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec4 uvKind;in vec3 wp,wn,op,col;in vec4 mt,sp;out vec4 o;
uniform vec3 uE,uL,uLC,uSky,uGnd,uFog,uTint,uPP,uPC,uFP,uFD,uFC;uniform float uFogStart,uFogD,uSh,uAO,uBox,uFlash;uniform sampler2DShadow uD;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
// 柔光箱、側面反射與林冠的暗部。光源邊界隨材質粗糙度擴散。
vec3 env(vec3 r,float g){
  vec3 ambient=mix(uGnd,uSky,smoothstep(-.28,.48,r.y));
  float k=mix(.42,.038,g*g);
  float key=smoothstep(.52-k,.83+k,r.y-.13*r.x)*(1.-smoothstep(.47-k,.74+k,abs(r.z+.19)));
  float strip=1.-smoothstep(.025,.06+k*.62,abs(r.y-.36+.21*r.z));
  float edge=smoothstep(.68-k,.99,r.x)*smoothstep(-.2,.3,r.y);
  float rim=smoothstep(.78-k,1.,r.z)*smoothstep(.04,.7,r.y);
  vec3 lights=uSky*(key*1.24+strip*edge*2.35+rim*.76)+uGnd*strip*.48;
  return ambient*mix(.96,.19,g)+lights*uBox*g;
}
// 在螢幕空間重建局部曲面的微小凹凸，紋理與模型一同旋轉。
vec3 relief(vec3 N,vec3 dx,vec3 dy,float height){
  vec3 a=cross(dy,N), b=cross(N,dx);
  float det=dot(dx,a);
  vec3 slope=(dFdx(height)*a+dFdy(height)*b)*sign(det)/max(abs(det),1e-10);
  return normalize(N-slope*min(1.,.24/max(length(slope),.001)));
}
vec3 lit(vec3 N,vec3 V,vec3 L,vec3 C,vec3 alb,vec3 F0,float r,float fol){float nl=dot(N,L);float d=max(nl,0.);if(fol>0.)d=d*.6+.4*max(-nl,0.)+.12;
vec3 H=normalize(L+V);float a=r*r,nh=max(dot(N,H),0.),q=max(nh*nh*(a*a-1.)+1.,1e-4);float D=a*a/(3.14*q*q);float vh=max(dot(V,H),0.);vec3 F=F0+(1.-F0)*pow(clamp(1.-vh,0.,1.),5.);
float k=a*.5+.03,nv=max(dot(N,V),.05);float G=1./((nv*(1.-k)+k)*(max(nl,0.)*(1.-k)+k)*4.);return C*(alb*d+F*min(D*G,24.)*max(nl,0.));}
void main(){vec3 N=normalize(wn),V=normalize(uE-wp);if(dot(N,V)<0.)N=-N;float g=mt.x,ao=1.;vec3 alb=col*uTint;
vec3 dx=dFdx(wp),dy=dFdy(wp);
float pixel=max(length(dFdx(op)),length(dFdy(op)));
float unit=clamp((length(dx)+length(dy))/max(.00001,length(dFdx(op))+length(dFdy(op))),.0001,100.);
bool spectral=uvKind.z>2.9;
float kind=uvKind.z-(spectral?2.:0.);
if(mt.y>0.){
  vec3 q=op*mt.z;
  if(mt.w>.0005&&mt.w<.002)q.y*=.2;
  if(mt.w>.002&&mt.w<.004)q.x*=.16;
  float fade=1.-smoothstep(.28,1.45,pixel*mt.z);
  float n0=ns(q);
  if(mt.w>.002&&mt.w<.004){
    // 橫臥枯木：縱裂隨纖維偏轉，向遠方淡出。
    float warp=ns(q*vec3(.74,.52,.56));
    float groove=abs(fract(op.z*3.5+warp*1.8+n0*.24)-.5);
    float bark=(1.-smoothstep(.0,.13,groove))*fade;
    alb*=1.-bark*.59;
    n0-=bark*.28;
  }
  float skin=mt.z>13.&&g>.38?.36:.84;
  N=relief(N,dx,dy,n0*unit/max(mt.z,.01)*mt.y*skin*fade);
  ao=mix(1.,.72+.56*n0,min(mt.y,1.)*fade);
  if(mt.y>.95){float d=ns(q*4.7),d2=ns(q*.37+7.);alb*=mix(1.,(.45+1.05*d)*(.6+.8*d2),fade*.8+.2);}
}
if(kind>.5 && kind<1.6){
  float u=uvKind.x,v=uvKind.y;
  float w=pow(max(v,.00001),1.35);
  float stria=(kind-1.)*4.;
  float mask=smoothstep(.025,.1,v)*(1.-smoothstep(.74,.88,v))*smoothstep(.02,.15,u)*(1.-smoothstep(.84,.99,u));
  float phase=w*10.7+.08*u;
  float puncture=clamp(uvKind.w,0.,1.);
  float regularity=smoothstep(.02,.85,stria);
  float spacing=mix(1.13,.78,puncture);
  vec2 cell=vec2(phase*mix(4.*spacing,4.,regularity),-op.z*19.*spacing+.18*sin(phase*19.));
  vec2 id=floor(cell+.5);
  vec2 jitter=vec2(h(vec3(id,1.)),h(vec3(id,4.)))-.5;
  vec2 local=cell-id+jitter*vec2(mix(.75,.16,regularity),.58);
  float pit=1.-smoothstep(.024,mix(.125,.39,puncture),dot(local,local)*3.);
  float resolved=1.-smoothstep(.009,.033,pixel);
  float lines=1.-smoothstep(.0,.125,abs(fract(phase+.5)-.5));
  float cut=mask*(pit*resolved*(puncture*.83+.24*stria*puncture)+lines*stria*.34);
  float grain=mix(.5,ns(vec3(op.xy*34.,op.z*3.8)),resolved);
  N=relief(N,dx,dy,unit*(.0022*grain*resolved-.0025*cut));
  g=clamp(g+(.5-grain)*.065-.19*cut,0.,1.);
  ao*=1.-cut*.38;
  ao*=.34+.66*smoothstep(.002,.043,v);
  alb*=.91+.17*grain;
}else if(kind>1.8){
  // 交錯三角晶格，近看才解析出六角形小眼。
  vec2 z=uvKind.yx*vec2(42.,24.2487);
  vec2 scale=vec2(1.,1.73205),p=mod(z,scale)-scale*.5,q=mod(z+scale*.5,scale)-scale*.5;
  float lens=min(dot(p,p),dot(q,q));
  float k=1.-smoothstep(.003,.014,pixel);
  N=relief(N,dx,dy,-lens*.003*k*unit);
  ao*=1.-.45*k*smoothstep(.16,.28,lens);
  g-=.12*k*lens;
}
float fol=mt.w>1.5?1.:0.,fuz=mt.w<0.?-mt.w:0.,met=mt.w>0.&&mt.w<1.5?mt.w:0.;float r=mix(.95,.13,g);
// 金屬色甲殼的角度色偏，不改變一般黑褐甲殼。
float grazing=1.-clamp(dot(N,V),0.,1.);
if(spectral){
  // 彩虹鍬的銅綠色沿局部法線轉色，不將反射烙成固定色帶。
  float angle=clamp(dot(N,V),0.,1.);
  float hue=smoothstep(.26,.96,angle+.07*(ns(op*2.)-.5));
  vec3 emerald=vec3(.009,.183,.049),copper=vec3(.237,.025,.016),gold=vec3(.258,.14,.014);
  vec3 film=mix(mix(emerald,gold,smoothstep(.04,.65,hue)),copper,smoothstep(.56,.97,hue));
  alb=mix(alb,film*uTint,.92*smoothstep(.006,.06,uvKind.y));
}else if(met>.08 && mt.z>8.){
  alb=mix(alb,alb.brg,.48*met*grazing*grazing);
}
vec3 F0=mix(vec3(.041),min(vec3(.92),alb*1.65+.035),met);vec3 dif=alb*(1.-met*.75);
float sh=1.;
if(uSh>0.){
  vec3 s=sp.xyz/sp.w*.5+.5;
  if(s.x>.001&&s.x<.999&&s.y>.001&&s.y<.999&&s.z<1.){
    sh=0.;
    float z=s.z-.0016-.002*(1.-max(dot(N,uL),0.));
    if(uBox>3.9 && mt.z<3.1 && mt.x<.1){
      // 標本底板上放寬光源取樣；昆蟲本身保持清晰。
      vec2 ray=vec2(.85,.36);
      for(int i=0;i<12;i++){
        vec2 k=ray*sqrt(float(i)+.5)*1.68;
        sh+=texture(uD,vec3(s.xy+k*uSh,z));
        ray=mat2(-.737,.675,-.675,-.737)*ray;
      }
      sh=sh/12.*.87+.13;
      ao*=1.-.43*(1.-sh)*exp(-.45*wp.x*wp.x-.24*(wp.z+.38)*(wp.z+.38));
    }else{
      for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1)*2.-1.;sh+=texture(uD,vec3(s.xy+k*uSh,z));}
      sh*=.25;
    }
  }
}
float up=N.y*.5+.5;vec3 amb=mix(uGnd,uSky,up)*ao*uAO;vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.);vec3 F=F0+(max(vec3(g),F0)-F0)*pow(clamp(1.-nv,0.,1.),5.);
vec3 c=dif*amb+env(R,g)*F*mix(.25,1.1,g)*ao*mix(.54,1.,sh);c+=lit(N,V,uL,uLC*sh,dif,F0,r,fol)*min(1.,ao);
if(uPC.x+uPC.y>0.){vec3 d=uPP-wp;float l2=dot(d,d);c+=lit(N,V,normalize(d),uPC/(1.+l2*.35),dif,F0,r,fol);}
if(uFlash>0.){vec3 d=uFP-wp;float l=length(d);d/=l;float s=smoothstep(.86,.975,dot(-d,uFD));c+=lit(N,V,d,uFC*(s+.04)*uFlash/(1.+l*l*.12),dif,F0,r,fol);}
if(fuz>0.)c+=alb*fuz*pow(clamp(1.-nv,0.,1.),2.5)*(amb+uLC*sh*.6)*2.2;
float D=length(uE-wp);float f=1.-exp(-pow(max(0.,D-uFogStart)*uFogD,1.4));c=mix(c,uFog,f);
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const VD = `#version 300 es
layout(location=0) in vec3 p;uniform mat4 uM,uS;void main(){gl_Position=uS*uM*vec4(p,1.);}`;
const FD = `#version 300 es
precision lowp float;void main(){}`;
const VB = `#version 300 es
out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;u=p;gl_Position=vec4(p,.9999,1.);}`;
const FB = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform vec3 a,b;uniform float k;
void main(){float t=smoothstep(-.5,1.,u.y*.8+k);vec3 c=mix(b,a,t);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(c,vec3(1./2.2)),1.);}`;
const VP = `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec4 c;uniform mat4 uVP;uniform float uPx;out vec4 k;void main(){k=c;gl_Position=uVP*vec4(p,1.);gl_PointSize=min(uPx*c.w/gl_Position.w,64.);}`;
const FP = `#version 300 es
precision mediump float;in vec4 k;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);o=vec4(k.rgb*a*a,1.);}`;

class Engine {
  constructor(cv) {
    this.cv = cv;
    const gl = this.gl = cv.getContext('webgl2', { antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) throw new Error('webgl2');
    const prog = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
      gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p, u };
    };
    this.P = prog(VS, FS); this.D = prog(VD, FD); this.B = prog(VB, FB); this.Q = prog(VP, FP);
    this.SZ = 1536;
    const t = this.dt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.SZ, this.SZ);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.pv = gl.createVertexArray(); this.pb = gl.createBuffer(); gl.bindVertexArray(this.pv); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
    this.ev = gl.createVertexArray(); this.maxDpr = 2;
  }
  mesh(g) {
    const gl = this.gl, v = gl.createVertexArray(), b = gl.createBuffer(), i = gl.createBuffer(); gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.d), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.i), gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 4, 36]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 52, o); });
    // 紋理座標僅配置給複眼和鞘翅，其他網格沿用原來的頂點格式。
    let detail;
    if(g.detail){
      detail=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,detail);
      const uv=new Float32Array(g.n*4); uv.set(g.detail);
      gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);
      gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4,4,gl.FLOAT,false,16,0);
    }
    gl.bindVertexArray(null); return { v, b, i, detail, n: g.i.length };
  }
  free(m) { const gl = this.gl; gl.deleteVertexArray(m.v); gl.deleteBuffer(m.b); gl.deleteBuffer(m.i); if(m.detail) gl.deleteBuffer(m.detail); }
  size() {
    if (this.fixed) { const [w, h] = this.fixed; if (this.cv.width != w || this.cv.height != h) { this.cv.width = w; this.cv.height = h; } return w / h; }
    const d = Math.min(this.maxDpr, devicePixelRatio || 1), w = Math.max(1, Math.round(this.cv.clientWidth * d)), h = Math.max(1, Math.round(this.cv.clientHeight * d));
    if (this.cv.width != w || this.cv.height != h) { this.cv.width = w; this.cv.height = h; }
    return w / h;
  }
  // s: {items:[{mesh,m,tint,noShadow}], eye, at, fov, env:{...}, shadow:{c,r}, pts, vp:[y0,h]}
  render(s) {
    const gl = this.gl, e = s.env, asp0 = this.size(); let W = this.cv.width, H = this.cv.height;
    // 畫面主體偏移：bias 讓主體避開下方面板
    const Ld = V.norm(e.L); let S = M.id();
    if (s.shadow) {
      const c = s.shadow.c, r = s.shadow.r; S = M.mul(M.ortho(r, .1, r * 6), M.look(V.add(c, V.mul(Ld, r * 3)), c, Math.abs(Ld[1]) > .95 ? [0, 0, 1] : [0, 1, 0]));
      if (!s.shadow.keep || s.shadow.dirty !== false) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.SZ, this.SZ); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.useProgram(this.D.p); gl.uniformMatrix4fv(this.D.u.uS, false, S);
        for (const it of s.items) if (!it.noShadow) { gl.uniformMatrix4fv(this.D.u.uM, false, it.m); gl.bindVertexArray(it.mesh.v); gl.drawElements(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_INT, 0); }
        s.shadow.S = S; s.shadow.dirty = false;
      } else S = s.shadow.S;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    gl.depthMask(false); gl.useProgram(this.B.p); gl.uniform3fv(this.B.u.a, e.bgTop || e.sky); gl.uniform3fv(this.B.u.b, e.fog); gl.uniform1f(this.B.u.k, e.hor || 0); gl.bindVertexArray(this.ev); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); if (s.bgOnly) return;
    const P = M.persp(s.fov || .7, asp0, s.near || .05, s.far || 80); if (s.bias) P[9] = -s.bias; if (s.biasX) P[8] = s.biasX;
    const VPm = M.mul(P, M.look(s.eye, s.at, s.up || [0, 1, 0])); this.VP = VPm;
    const u = this.P.u; gl.useProgram(this.P.p);
    gl.uniformMatrix4fv(u.uVP, false, VPm); gl.uniformMatrix4fv(u.uS, false, S);
    gl.uniform3fv(u.uE, s.eye); gl.uniform3fv(u.uL, Ld); gl.uniform3fv(u.uLC, e.LC); gl.uniform3fv(u.uSky, e.sky); gl.uniform3fv(u.uGnd, e.gnd); gl.uniform3fv(u.uFog, e.fog);
    gl.uniform1f(u.uFogStart,e.focusFog ? V.len(V.sub(s.eye,s.at)) : 0); gl.uniform1f(u.uFogD, e.fogD || 0); gl.uniform1f(u.uAO, e.amb ?? 1); gl.uniform1f(u.uBox, e.box ?? 1); gl.uniform1f(u.uSh, s.shadow ? 1.1 / this.SZ : 0);
    gl.uniform3fv(u.uPP, e.PP || [0, 0, 0]); gl.uniform3fv(u.uPC, e.PC || [0, 0, 0]); gl.uniform1f(u.uFlash, e.flash || 0);
    gl.uniform3fv(u.uFP, e.FP || s.eye); gl.uniform3fv(u.uFD, V.norm(V.sub(s.at, s.eye))); gl.uniform3fv(u.uFC, e.FC || [1, 1, 1]);
    gl.uniform1f(u.uT, s.time || 0); gl.uniform1f(u.uSway, s.sway || 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.dt); gl.uniform1i(u.uD, 0);
    for (const it of s.items) { gl.uniformMatrix4fv(u.uM, false, it.m); gl.uniform3fv(u.uTint, it.tint || [.58, .58, .58]); gl.bindVertexArray(it.mesh.v); gl.drawElements(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_INT, 0); }
    if (s.pts && s.pts.length) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.useProgram(this.Q.p); gl.uniformMatrix4fv(this.Q.u.uVP, false, VPm); gl.uniform1f(this.Q.u.uPx, H);
      gl.bindVertexArray(this.pv); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(s.pts), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, s.pts.length / 7); gl.depthMask(true); gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
  }
  project(p) { const m = this.VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5, .5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5, w]; }
}
