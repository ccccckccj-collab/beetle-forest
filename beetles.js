// 甲蟲建模。輪廓數字是從標本照量得的像素座標，再換算成模型單位（鞘翅半寬約 1.35）
// 座標：+z 朝頭、+y 朝背、x 左右對稱；y=0 為鞘翅側緣
const BLK = hex('#0b0a0b');
const part = (G, k, piv) => G[k] || (G[k] = Object.assign(new Geo(), { piv: piv || [0, 0, 0] }));

function legSet(G, o) {
  const { hip, knee, ank, toe } = o.j, r = (o.r || 1) * 1.12;
  const up = [0, 1, 0], hairCol = o.hairC || hex('#68503a');
  for (let i = o.skip ? 1 : 0; i < 3; i++) for (const s of [-1, 1]) {
    const X = p => [p[0] * s, p[1], p[2]];
    const h = X(hip[i]), k = X(knee[i]), a = X(ank[i]), t = X(toe[i]);
    const g = part(G, 'leg' + i + (s < 0 ? 'L' : 'R'), h);
    const c = o.col, fc = o.fem || c, m = o.mat || [.72, .25, 26, 0];
    // 股節中段飽滿，兩端收束；原關節座標與動畫軸心不變。
    g.tube({ path: [[...h, .12 * r, .12 * r], [...V.add(V.lerp(h, k, .42), [0, .045 * r, 0]), .18 * r, .145 * r], [...V.lerp(h, k, .8), .145 * r, .12 * r], [...k, .075 * r, .075 * r]], rows: 8, cols: 8, col: fc, mat: m, ref: up });
    g.ball(k, [.09 * r, .08 * r, .09 * r], c, m, 4, 6);
    const T = V.norm(V.sub(a, k));
    let out = V.cross(T, up);
    if (V.len(out) < .05) out = [s, 0, 0]; else out = V.norm(out);
    if (out[0] * s < 0) out = V.mul(out, -1);
    // 前脛節較寬扁，後兩對細長；末端擴張承接跗節。
    const width = i == 0 ? 1.18 : .94;
    g.tube({ path: [[...k, .065 * r, .06 * r], [...V.lerp(k, a, .24), .075 * r * width, .06 * r], [...V.lerp(k, a, .7), .095 * r * width, .06 * r], [...V.lerp(k, a, .94), .12 * r * width, .07 * r], [...a, .065 * r, .05 * r]], rows: 8, cols: 8, col: c, mat: m, ref: up,
      prof: angle => 1 + .055 * Math.cos(3 * angle) });
    const teeth = (o.teeth && o.teeth[i]) || [];
    teeth.forEach(([u, l]) => {
      const w = (.075 + .04 * u) * r * width;
      g.tooth(V.add(V.lerp(k, a, u), V.mul(out, w * .82)), V.add(out, V.mul(T, .42)), l * r, .043 * r, c, m, V.mul(T, .025 * r));
    });
    for (const q of [-1, 1]) g.tooth(V.add(a, V.mul(out, .045 * q * r)), V.add(T, V.mul(out, .36 * q)), (q < 0 ? .17 : .22) * r, .027 * r, c, m, [0, -.035 * r, 0]);
    // 僅三根脛節剛毛，每根兩個三角形，避免密集毛叢。
    for (let j = 0; j < 3; j++) {
      const u = .35 + j * .22;
      const p = V.add(V.lerp(k, a, u), V.add(V.mul(out, -.055 * r), [0, .045 * r, 0]));
      g.hair(p, V.add(V.mul(out, -.55), V.add(V.mul(T, .35), up)), (.065 + j * .012) * r, .0035 * r, hairCol);
    }
    // 五個獨立跗節，節端收頸形成節間縫；末節細長而非珠串。
    const sag = (i == 0 ? .06 : .09) * r;
    const foot = u => V.add(V.lerp(a, t, u), [0, sag * Math.sin(u * Math.PI), 0]);
    const ends = [0, .24, .43, .59, .73, 1];
    for (let n = 0; n < 5; n++) {
      const u0 = ends[n], u1 = ends[n + 1], d = u1 - u0;
      const w = (n == 4 ? .034 : .05 - n * .004) * r;
      g.tube({ path: [[...foot(u0), .021 * r, .019 * r], [...foot(u0 + d * .25), w, .034 * r], [...foot(u0 + d * .72), w * .92, .032 * r], [...foot(u1), .019 * r, .017 * r]], rows: 4, cols: 6, col: c, mat: m, ref: up });
      if (n < 4) g.hair(V.add(foot(u0 + d * .7), [0, -.025 * r, 0]), [s * .2, -.8, -.2], .048 * r, .003 * r, hairCol);
    }
    const D = V.norm(V.sub(t, foot(.88)));
    let sd = V.cross(D, up);
    sd = V.len(sd) < .05 ? [s, 0, 0] : V.norm(sd);
    // 成對鉤爪先分叉再內彎、下鉤，末端尖細；取代原直錐爪。
    for (const q of [-1, 1]) {
      const P = (f, side, drop) => V.add(t, V.add(V.mul(D, f * r), V.add(V.mul(sd, q * side * r), [0, drop * r, 0])));
      g.tube({ path: [[...P(0, .018, 0), .026 * r, .022 * r], [...P(.09, .065, .015), .025 * r, .021 * r], [...P(.18, .075, -.035), .017 * r, .015 * r], [...P(.2, .035, -.115), .003 * r, .003 * r]], rows: 5, cols: 6, col: c, mat: m, ref: up });
    }
  }
}



// 左右鞘翅
function elytra(G, st, o) {
  for (const s of [-1, 1]) {
    const g = part(G, s < 0 ? 'elyL' : 'elyR', [s * .25, .3, 0]);
    // 沿鞘翅弧線配置刻點；保留每個物種的斑紋函式及較高的取樣設定。
    const ridge = Math.min(1.5, G.coat?.rows ?? o.stri ?? 0);
    g.micro = 1 + ridge * .25;
    g.grid(Math.max(48, o.rows || 0), Math.max(ridge > .24 ? 60 : 40, o.cols || 0), (u, v) => {
      const q = cr(st, u), w = Math.pow(v, 1.35), a = mix(Math.PI / 2, -.42, w), c = Math.cos(a), n = Math.sin(a), e = o.e || .82;
      let x = Math.pow(Math.max(0, c), e) * q[1], y = n > 0 ? Math.pow(n, e) * q[2] : n * .3;
      const end = sstep(1, .84, u), edge = Math.min(1, q[2] * 1.4);
      // 縫合線、略隆起的縫緣，以及外側向腹面內折的側緣。
      y += edge * (.012 * Math.exp(-(((v-.061)/.026)**2)) - .054 * Math.exp(-v*v*1400));
      x += .003;
      x += end * .018 * Math.exp(-(((v-.855)/.032)**2));
      if (v > .9) x -= (v - .9) * .5 * q[1] * .5;
      // 肩部隆起
      const hu = Math.exp(-Math.pow((u - .07) / .06, 2) - Math.pow((v - .52) / .13, 2)); y += hu * .05;
      if (ridge && n > 0) {
        const groove = Math.pow(.5 + .5 * Math.cos(TAU * (w*10.7+.08*u)), 2);
        const depth = .011 * ridge * groove * sstep(0,.14,u)*end*sstep(.03,.11,v)*sstep(.86,.7,v);
        x -= depth*c; y -= depth*n;
      }
      return [s * x, y + (q[3] || 0), q[0]];
    }, (p, u, v) => {
      const color = o.col(p,u,v), shade = (.58+.42*sstep(0,.048,v))*(1-.42*sstep(.85,1,v))*(.72+.28*sstep(0,.07,u));
      return V.mul(color,shade);
    }, o.mat);
    g.micro = 0;
  }
}
function belly(G, st, o) {
  const g = part(G, 'body');
  const n = st.length, L = st.map(q => [q[0], q[1] * .9, .1, o.deep * Math.pow(q[1] / o.hw, .45), 0]);
  g.shell({ st: L, rows: 48, cols: 28, e: 1, eb: .8, col: o.under || BLK, mat: [.5, .5, 18, 0], warp: (p, t, q, a) => { if (a < 0) {
    const lateral = Math.abs(q), segment = (t - .042*lateral*lateral) * 6.2;
    const lip = Math.pow(.5+.5*Math.cos(TAU*segment), 4);
    p[1] += (.05*lip-.013)*sstep(.04,.2,t)*sstep(1,.87,t)*sstep(0,-.38,a);
  } return p; } });
}
function scutellum(G, w, l, y, z, col, mat) {
  const g = part(G, 'body');
  g.grid(8, 10, (u, v) => { const q = (v * 2 - 1), ww = w * (1 - Math.pow(u, 1.25)); return [q * ww, y + .05 * (1 - q * q) * (1 - u) - u * .03, z - u * l]; }, col, mat);
}
const eye = (g, x, y, z, r, col) => {
  const d = Array.isArray(r) ? r : [r,r,r];
  for (const s of [-1,1]) {
    // 暗色眼緣內嵌透鏡層，使用獨立球面座標。
    g.ball([s*(x-d[0]*.24),y,z], [d[0]*.96,d[1]*1.09,d[2]*1.07], BLK,[.58,.22,35,0],8,14);
    g.micro = 2;
    g.grid(14,20,(u,v)=>{
      const a=u*Math.PI,b=v*TAU;
      return [s*(x+d[0]*Math.sin(a)*Math.cos(b)), y+d[1]*Math.cos(a), z+d[2]*Math.sin(a)*Math.sin(b)];
    }, col,[.89,.035,60,0],true);
    g.micro=0;
  }
};

function lucAntenna(g, x, y, z, k = 1, col = BLK, n = 4) { // n：鰓葉節數
  for (const s of [-1, 1]) {
    const P = (a, b, c) => [s * (x + a * k), y + b * k, z + c * k];
    const m = [.6, .2, 40, 0], membrane = [.35, .26, 32, 0];
    // 明確的長柄與肘節，基部較粗、柄中收束。
    g.tube({ path: [[...P(0, 0, 0), .038 * k, .033 * k], [...P(.22, .05, .16), .025 * k, .023 * k], [...P(.46, .08, .38), .031 * k, .028 * k], [...P(.5, .08, .42), .042 * k, .036 * k]], rows: 6, cols: 6, col, mat: m });
    const A = P(.5, .08, .42), B = P(.62, .02, 1.12);
    const F = u => V.lerp(A, B, u);
    // 連續的細軸避免珠節浮空；各節收頸可見但不另加球體。
    g.tube({ path: [[...A, .018 * k, .018 * k], [...B, .015 * k, .014 * k]], rows: 4, cols: 5, col, mat: membrane });
    for (let i = 0; i < 7; i++) {
      const u = .025 + i * .086;
      g.tube({ path: [[...F(u), .018 * k, .017 * k], [...F(u + .025), .032 * k, .028 * k], [...F(u + .063), .028 * k, .025 * k], [...F(u + .079), .017 * k, .016 * k]], rows: 3, cols: 6, col, mat: m });
    }
    // 鰓瓣自細軸向內伸展，薄扁、尖端圓收，彼此留出狹縫。
    const leafCol = hex('#3a2a20');
    for (let i = 0; i < n; i++) {
      const u = n <= 1 ? .86 : .65 + i * (.32 / (n - 1));
      const c = F(u), fan = n <= 1 ? 0 : i / (n - 1) - .5;
      const len = (.16 + .05 * Math.sin((i + 1) / (n + 1) * Math.PI)) * k;
      const Q = (t, lift) => [c[0] - s * len * t, c[1] + lift * k, c[2] + fan * .075 * k * t];
      const half = Math.min(.036, n > 1 ? .7 * .32 / (n - 1) * .38 : .036) * k;
      g.tube({ path: [[...Q(0, 0), .018 * k, .014 * k], [...Q(.3, .007), half * .85, .025 * k], [...Q(.78, .012), half, .023 * k], [...Q(1, .006), half * .45, .011 * k]], rows: 4, cols: 6, col: leafCol, mat: membrane, ref: [0, 1, 0] });
    }
    g.hair(F(.28), [s * .5, .6, .1], .045 * k, .0025 * k, leafCol);
    g.hair(F(.5), [s * .5, .4, .2], .04 * k, .0025 * k, leafCol);
  }
}
function scarAntenna(g, x, y, z, k = 1, col = hex('#1d0f0a')) {
  for (const s of [-1, 1]) {
    const m = [.6, .2, 30, 0], P = (a, b, c) => [s * (x + a * k), y + b * k, z + c * k];
    g.tube({ path: [[...P(0, 0, 0), .04 * k, .033 * k], [...P(.2, -.02, .06), .028 * k, .024 * k], [...P(.3, -.03, .095), .035 * k, .03 * k], [...P(.37, -.03, .13), .023 * k, .023 * k]], rows: 6, cols: 6, col, mat: m });
    // 三個短鞭節保留細頸，與鰓瓣基部連成一體。
    for (let i = 0; i < 3; i++) {
      const a = .29 + i * .035;
      g.tube({ path: [[...P(a, -.03, .095 + i * .012), .018 * k, .018 * k], [...P(a + .015, -.03, .107 + i * .012), .03 * k, .025 * k], [...P(a + .034, -.03, .12 + i * .012), .018 * k, .018 * k]], rows: 2, cols: 5, col, mat: m });
    }
    g.tube({ path: [[...P(.36, -.03, .13), .018 * k, .018 * k], [...P(.51, -.025, .16), .016 * k, .016 * k]], rows: 3, cols: 5, col, mat: m });
    // 鰓瓣如三片薄匙，長軸朝前，略張開；不再用橢球堆出實心球棒。
    for (let i = 0; i < 3; i++) {
      const a = .4 + i * .05, f = i - 1;
      g.tube({ path: [[...P(a, -.03, .145), .016 * k, .016 * k], [...P(a + f * .01, -.022, .22), .022 * k, .055 * k], [...P(a + f * .023, -.014, .34), .021 * k, .062 * k], [...P(a + f * .03, -.02, .405), .009 * k, .023 * k]], rows: 5, cols: 6, col, mat: m });
    }
    g.hair(P(.3, -.01, .1), [s * .5, .7, .2], .042 * k, .0025 * k, hex('#68503a'));
  }
}

// ───── 鍬形蟲通用 ─────


function luc(sp, G) {
  const c0 = sp.c, k = 1.35 / Math.max(...sp.el.map(e => e[1])), J = (sp.pn[sp.pn.length - 1][0] + sp.el[0][0]) / 2, Z = y => (J - y) * k, vol = sp.vol ?? 1.24, H = (sp.h || .62) * vol, rel = sp.rel ?? .13, lift = sp.lift || [.05, .1];
  const mx = Math.max(...sp.el.map(e => e[1])) * k, mat = sp.mat || [.8, .3, 34, 0];
  const E0 = sp.el.slice(0, -1), a_ = E0[E0.length - 1], b_ = sp.el[sp.el.length - 1], dy = b_[0] - a_[0]; // 鞘翅末端收圓
  const EL = [...E0, [a_[0] + dy * .5, a_[1] * .82], [a_[0] + dy * .82, a_[1] * .55], [b_[0], a_[1] * .14]];
  const DM = sp.dome ? t => 1 - sp.dome * Math.pow((t - .36) / .64, 2) : t => 1 - .36 * Math.pow(Math.max(0, t - .4) / .6, 2); // 背部拱起的弧線
  const el = EL.map(([y, w], i) => [Z(y) + (i == 0 ? .06 : 0), w * k, H * Math.pow(w * k / mx, .62) * (i == 0 ? .84 : 1) * DM((y - EL[0][0]) / (b_[0] - EL[0][0]))]);
  elytra(G, el, { col: sp.elCol, mat: sp.elMat || mat, e: sp.e ?? .94, stri: sp.stri, rows: sp.rowsE, cols: sp.colsE });
  belly(G, el.map(e => [e[0], e[1]]), { deep: sp.deep || .6, hw: mx, under: sp.under });
  scutellum(G, .2, .27, H * .82 * DM(0) + .035, .06, sp.pnC, [.7, .5, 40, 0]);
  const gb = part(G, 'body'); gb.shell({ st: [[-.2, .85, H * .6, .56], [.1, .9, H * .62, .6], [.35, .85, H * .6, .58]], rows: 4, cols: 24, col: hex('#120c08'), mat: [.3, .6, 20, 0] });
  // 前胸
  const pn = sp.pn.map(([y, w], i, a) => [Z(y), w * k, H * (sp.pnH || 1) * (i == 0 ? sp.pnFr || .8 : i == a.length - 1 ? .84 : 1), .56]).reverse();
  const gp = part(G, 'pron', [0, 0, .1]), PC = sp.pnColF || (() => sp.pnC);
  const pf = Z(sp.pn[0][0]), pw = sp.pnWave ?? .1;
  gp.shell({ st: pn, rows: 34, cols: 56, e: sp.pe ?? .78, eb: .9, col: PC, mat, warp: (p, t, q, n) => { if (n > 0) { const a = Math.abs(q), bell = Math.sin(clamp(t) * Math.PI); p[1] += H * (.17 * bell * (1 - q * q) - .1 * bell * Math.exp(-Math.pow((a - .8) / .13, 2)) - .035 * bell * Math.exp(-Math.pow(p[0] / .07, 2)) - .05 * Math.exp(-Math.pow((a - .48) / .16, 2) - Math.pow((t - .3) / .16, 2))); } const w = sstep(.55, 1, t); p[2] += w * pw * Math.cos(Math.min(1, Math.abs(q)) * Math.PI * 1.35); const b = sstep(.35, 0, t); p[2] -= b * .05 * Math.cos(q * 2.2); return p; } });
  for (const s of [-1, 1]) gp.tube({ path: pn.map(q => [s * (q[1] + .005), 0, q[0], .032, .045]), rows: 22, cols: 6, col: sp.rim || BLK, mat });
  (sp.pnSpine || []).forEach(([y, w, l, dz]) => { for (const s of [-1, 1]) gp.tooth([s * (w * k - .06), 0, Z(y)], [s, 0, dz], l, .09, sp.pnC, mat); });
  // 頸部金毛縫
  gp.tube({ path: Array.from({ length: 13 }, (_, i) => { const q = -1 + i / 6; return [q * sp.pn[0][1] * k * .93, H * .7 * Math.pow(Math.max(0, 1 - q * q * .97), .6), pf + pw * Math.cos(Math.abs(q) * Math.PI * 1.35) - .01, .03, .03]; }), rows: 24, cols: 6, col: hex('#8a6426'), mat: [.1, .5, 60, -.6] });
  // 頭
  const hz = pf - .05, gh = part(G, 'head', [0, 0, hz]), hd = sp.hd.map(([y, w], i) => [Z(y), w * k, H * (i == 0 ? .46 : i == sp.hd.length - 1 ? .8 : .84), .46]).reverse(), front = Z(sp.hd[0][0]), hB = sp.hdFront ?? .22;
  hd.unshift([hd[0][0] - .22, hd[0][1] * .88, H * .66, .44]);
  gh.shell({ st: hd, rows: sp.hdR || 36, cols: sp.hdK || 60, e: sp.he ?? .72, eb: .85, col: sp.hdC || sp.pnC, mat: sp.hdMat || mat, warp: (p, t, q, n) => { if (n > 0) { const a = Math.abs(q), g2 = (x, m, w) => Math.exp(-Math.pow((x - m) / w, 2)); p[1] += H * (rel * g2(a, .56, .2) * g2(t, .42, .2) - (.1 + rel * .45) * g2(q, 0, .4) * g2(t, .74, .22) + rel * .35 * g2(a, .72, .14) * g2(t, .82, .12) - .04 * g2(q, 0, .1) * g2(t, .3, .2)); } const w = sstep(.5, 1, t); p[2] += w * hB * (q * q - .6); if (sp.hdWarp) sp.hdWarp(p, t, q); return p; } });
  headPlate(gh,sp.id,front-hB*.6,mat);
  const cw = sp.clyp || .2; gh.shell({ st: [[front - hB * .6 - .12, cw, .1, .16, .02], [front - hB * .6 + .04, cw, .09, .12, .02], [front - hB * .6 + .14, cw * .7, .05, .08, .01]], rows: 6, cols: 16, col: sp.pnC, mat });
  for (let i = 0; i < 14; i++) gh.hair([(i - 6.5) * .016, -.06, front - hB * .6 + .1], [(i - 6.5) * .05, -.1, 1], .16, .008, hex('#c07a22'));
  for (const s of [-1, 1]) gh.tube({ path: [[s * .14, -.1, front - hB * .5, .02, .02], [s * .22, -.12, front + .06, .022, .022], [s * .16, -.12, front + .2, .03, .03]], rows: 6, cols: 6, col: BLK, mat });
  const ew = sp.eye || { y: sp.hd[1][0], w: sp.hd[1][1] };
  eye(gh, ew.w * k - .06, .04, Z(ew.y), [.12, .11, .15], sp.eyeC || hex('#2a130a'));
  for (const s of [-1, 1]) gh.tube({ path: [[s * (ew.w * k - .12), .07, Z(ew.y) + .3, .05, .05], [s * (ew.w * k + .03), .05, Z(ew.y) + .1, .035, .06], [s * (ew.w * k + .0), .05, Z(ew.y) - .12, .03, .04]], rows: 8, cols: 6, col: sp.pnC, mat });
  lucAntenna(gh, ew.w * k - .02, -.03, Z(ew.y) + .24, sp.ant || .9, BLK, sp.antN);
  if (sp.hdExtra) sp.hdExtra(gh, k, Z, H);
  // 大顎
  const M = sp.mand, piv = [M[0][0] * k, 0, Z(M[0][1])];
  for (const s of [-1, 1]) {
    const g = part(G, s < 0 ? 'mandL' : 'mandR', [s * piv[0], 0, piv[2]]), drop = sp.drop || 0, n = M.length - 1;
    const mz = sp.mz || [[0, .02], [.3, .02 + (sp.arch || .1) * 1.3], [.65, .02 + (sp.arch || .1) - drop * .5], [1, -drop * 1.2]], hy = t => { let q = 1; while (q < mz.length - 1 && mz[q][0] < t) q++; const [a, b] = [mz[q - 1], mz[q]], f = clamp((t - a[0]) / (b[0] - a[0])), m = (u, v) => (v[1] - u[1]) / (v[0] - u[0]), w = b[0] - a[0], ma = (q > 1 ? (m(mz[q - 2], a) + m(a, b)) / 2 : m(a, b)) * w, mb = (q < mz.length - 1 ? (m(a, b) + m(b, mz[q + 1])) / 2 : m(a, b)) * w, f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * a[1] + (f3 - 2 * f2 + f) * ma + (3 * f2 - 2 * f3) * b[1] + (f3 - f2) * mb; };
    const MM = Array.from({ length: 17 }, (_, i) => cr(M, i / 16)), P = MM.map(([x, y, w], i) => { const t = i / 16; return [s * x * k, hy(t), Z(y), w * k * 1.02, Math.max(.022, Math.min(w * k * 1.02, (sp.mth || .17) * 1.45) * (1 - t * .25))]; });
    g.tube({ path: P, rows: 56, cols: 22, col: sp.mdC || sp.pnC, mat: sp.mdMat || mat, prof: (a, t) => { const inn = -s * Math.cos(a), up = Math.sin(a); return 1 - .2 * Math.max(0, inn) * Math.max(0, up) * 1.6 + .07 * Math.exp(-Math.pow((up - .55 - .3 * Math.max(0, -inn)) / .28, 2)); } });
    g.ball([P[0][0], P[0][1] - .02, P[0][2] - .02], [P[0][3] * 1.05, P[0][4] * 1.08, P[0][3] * .9], sp.mdC || sp.pnC, mat, 9, 14);
    sp.teeth.forEach(([t, l, f = 0, r, up = 0]) => {
      const a = cr(P, t), T = V.norm(V.sub(cr(P, Math.min(1, t + .02)).slice(0, 3), cr(P, Math.max(0, t - .02)).slice(0, 3)));
      let inn = V.norm(V.cross([0, 1, 0], T)); const cen = [-s, 0, 0]; if (V.dot(inn, cen) < 0 && !(t > .9)) inn = V.mul(inn, -1); if (t > .9) inn = s > 0 ? V.mul(V.norm(V.cross([0, 1, 0], T)), T[2] > -9 ? -1 : 1) : V.norm(V.cross([0, 1, 0], T));
      inn = V.norm([inn[0], inn[1] + up, inn[2]]); const d = V.add(inn, V.mul(T, f)), L = l * k; g.tooth(V.add(a.slice(0, 3), V.mul(inn, a[3] * .55)), d, L + a[3] * .45, r ? r * k : Math.max(.035, L * .34), sp.mdC || sp.pnC, mat, V.mul(T, L * .15));
    });
    (sp.upT || []).forEach(([t, l, f = .5, r = .3]) => { const a = cr(P, t), T = V.norm(V.sub(cr(P, Math.min(1, t + .02)).slice(0, 3), cr(P, Math.max(0, t - .02)).slice(0, 3))), L = l * k; g.tooth([a[0], a[1] + a[4] * .4, a[2]], V.add([0, 1, 0], V.mul(T, f)), L + a[4] * .5, L * r, sp.mdC || sp.pnC, mat, V.mul(T, L * .3)); });
    if (sp.mdExtra) sp.mdExtra(g, s, k, P);
  }
  const gy = sp.gy ?? -.84, gq = gy / -.66, z0 = Z(sp.pn[sp.pn.length - 1][0]) + .35, zl = el[el.length - 1][0];
  const J0 = { hip: [[.68, -.4, z0], [.8, -.42, -.55], [.75, -.42, -1.15]], knee: [[1.55, .06 * gq, z0 + .3], [1.72, .08 * gq, -.65], [1.58, .06 * gq, -1.65]], ank: [[1.98, -.36 * gq, z0 + 1.3], [2.2, -.44 * gq, -1.5], [1.95, -.44 * gq, zl + .1]], toe: [[2.3, gy, z0 + 2.15], [2.55, gy, -2.4], [2.2, gy, zl - .95]] }, lg = sp.lg || 1;
  if (lg != 1) for (const n of ['knee', 'ank', 'toe']) J0[n] = J0[n].map((q, i) => { const h = J0.hip[i], f = n == 'knee' ? 1 + (lg - 1) * .6 : lg; return [h[0] + (q[0] - h[0]) * f, q[1], h[2] + (q[2] - h[2]) * f]; }); // 長腿的種類
  legSet(G, {
    col: sp.legC || BLK, fem: sp.femC, r: sp.legR || .82, teeth: [[[.25, .07], [.38, .08], [.5, .09], [.62, .1], [.75, .12], [.95, .2]], [[.6, .14]], [[.62, .13]]],
    j: J0
  });
  if (sp.post) sp.post(G, k, Z, H);
  // 姿勢：前胸微抬、頭再抬，叉角屬抬得最高
  const o1 = [0, 0, .05]; for (const n of ['pron', 'head', 'mandL', 'mandR']) G[n].tilt(o1, lift[0]);
  const o2 = [0, Math.sin(lift[0]) * (hz - .05), .05 + Math.cos(lift[0]) * (hz - .05)]; for (const n of ['head', 'mandL', 'mandR']) G[n].tilt(o2, lift[1]);
  G.info = { gy, len: [zl, Z(M[M.length - 1][1])], w: 1.4 };
}
function lucF(sp, G) {
  const kf = { vol: sp.vol, e: sp.e, rel: .07, lift: [.03, .05], gy: -.8, rowsE: sp.rowsE, colsE: sp.colsE, c: sp.c, h: .66, mat: sp.mat, elMat: sp.elMat, elCol: sp.elColF || sp.elCol, pnC: sp.pnCF || sp.pnC, pnColF: sp.pnColFf || sp.pnColF, under: sp.under, legC: sp.legC, femC: sp.femC, legR: .85, ant: .7, stri: sp.striF,
    el: [[0, 102], [16, 112], [80, 120], [140, 117], [200, 98], [240, 66], [262, 30], [270, 8]], pn: [[-112, 70], [-98, 92], [-60, 112], [-25, 114], [-6, 98]], hd: [[-168, 48], [-150, 62], [-128, 60], [-112, 56]], hdFront: .05, pnWave: .06, clyp: .14, eyeC: sp.eyeC,
    mand: [[28, -162, 14], [36, -180, 13], [34, -198, 9], [20, -212, 3]], teeth: [[.5, 9, .3]], mth: .12, arch: .02 };
  luc(kf, G);
}

// ───── 兜蟲通用：鞘翅、腹、腿 ─────
function scar(sp, G) {
  const el = sp.el, mx = Math.max(...el.map(e => e[1]));
  elytra(G, el, { col: sp.elCol, mat: sp.elMat, e: sp.e || .88, stri: sp.stri, rows: sp.rowsE, cols: sp.colsE });
  belly(G, el, { deep: .78, hw: mx, under: sp.under });
  const gb = part(G, 'body');
  gb.shell({ st: [[-.3, 1.0, .8, .75], [.05, 1.02, .82, .78], [.45, .95, .8, .75], [.7, .5, .4, .5]], rows: 8, cols: 26, col: sp.under || BLK, mat: [.3, .7, 14, sp.fuzz ? -.8 : 0] });
  scutellum(G, sp.scW || .3, sp.scL || .38, el[0][2] + .045, .02, sp.scC || sp.pnC, [.8, .3, 40, 0]);
  // 臀板與毛
  const zl = el[el.length - 1][0]; gb.ball([0, -.05, zl + .28], [mx * .55, .5, .34], sp.pygC || sp.under || BLK, [.3, .4, 24, 0], 10, 16);
  const R = rng(7);
  if (sp.hairC) for (let i = 0; i < 260; i++) { const s = R() < .5 ? -1 : 1, z = R() * 1.0 - .2, x = .55 + R() * .5; gb.hair([s * x, -.35 - R() * .35, z], [s * (.3 + R() * .5), -.9, .3 * (R() - .3)], .16 + R() * .12, .008, sp.hairC); }
  if (sp.hairC) for (let i = 0; i < 70; i++) { const q = R() * 2 - 1; gb.hair([q * mx * .5, -.1 - R() * .2, zl + .0 + q * q * .15], [q * .4, -.1, -1], .2, .008, sp.hairC); }
  const gy = sp.gy || -1.0, L = sp.legL || 1, f = sp.foreL || 1;
  const J = { hip: [[.62, -.55, .8], [.8, -.6, -.4], [.75, -.6, -1.1]], knee: [[1.45 * f, -.2, 1.05], [1.72, -.22, -.62], [1.55, -.26, -1.72]], ank: [[1.78 * f, -.62, 1.0 + 1.0 * f], [2.2 * L, -.75, -1.3 * L], [1.95 * L, -.78, -2.65 * L]], toe: [[2.0 * f, gy, 1.75 + 1.05 * f], [2.5 * L, gy, -2.2 * L], [2.1 * L, gy, -3.6 * L]] };
  legSet(G, { skip: sp.skipFore, col: sp.legC || BLK, fem: sp.femC, r: sp.legR || 1, teeth: sp.lt || [[[.42, .2], [.68, .24], [.95, .28]], [[.5, .15], [.8, .16]], [[.5, .15], [.8, .16]]], j: J, mat: sp.legMat });
  G.info = { gy, len: [zl, sp.tip || 2.5], w: mx };
}
function scarHead(G, sp, z, y, o = {}) {
  const g = part(G, 'head', [0, y, z - .1]), c = sp.hdC || sp.pnC, m = [.7, .45, 24, 0], k = o.k || 1;
  g.shell({ st: [[z - .3, .42 * k, .3 * k, .3 * k, y], [z, .44 * k, .32 * k, .32 * k, y], [z + .3 * k, .36 * k, .24 * k, .26 * k, y - .04], [z + .55 * k, .24 * k, .12 * k, .16 * k, y - .12]], rows: 14, cols: 24, col: c, mat: m });
  eye(g, .4 * k, y - .02, z + .06, .13 * k, hex('#1c100a'));
  for (const s of [-1, 1]) { g.tooth([s * .36 * k, y + .05, z + .18], [s, .1, .5], .16 * k, .06 * k, c, m); g.tube({ path: [[s * .12, y - .26, z + .4 * k, .04, .04], [s * .2, y - .32, z + .56 * k, .04, .04], [s * .17, y - .3, z + .7 * k, .03, .03]], rows: 5, cols: 6, col: c, mat: m }); }
  for (let i = 0; i < 30; i++) g.hair([(i / 29 - .5) * .34 * k, y - .22, z + .48 * k], [(i / 29 - .5) * .6, -.3, 1], .15, .008, hex('#b06a1c'));
  scarAntenna(g, .3 * k, y - .12, z + .26 * k, k);
  return g;
}
// 前胸圓頂（雌蟲與獨角仙類）
function dome(G, st, col, mat, warp, e = .92, rc = [34, 48]) {
  const g = part(G, 'pron', [0, 0, .1]); g.shell({ st, rows: rc[0], cols: rc[1], e, eb: 1, col, mat, warp });
  for (const s of [-1, 1]) g.tube({ path: st.filter((_, i) => i < st.length - 1).map(q => [s * (q[1] + .004), (q[4] || 0), q[0], .03, .04]), rows: 20, cols: 6, col: BLK, mat });
  return g;
}
function scarF(sp, G) {
  const F = sp.F || {}, base = Object.assign({}, sp, { foreL: 1, legL: 1, gy: -1, elCol: F.elCol || sp.elCol, elMat: F.elMat || sp.elMat, tip: 2, el: [[-.02, .98, .86], [-.22, 1.2, 1.0], [-.9, 1.34, 1.1], [-1.6, 1.34, 1.08], [-2.15, 1.14, .92], [-2.5, .78, .62], [-2.68, .4, .3], [-2.74, .1, .06]], stri: sp.striF });
  scar(base, G);
  dome(G, [[-.02, 1.05, .84, .62], [.15, 1.2, .95, .66], [.6, 1.16, .92, .62], [1.0, .92, .72, .52], [1.32, .55, .42, .42], [1.42, .2, .12, .2]], F.pnCol || sp.pnColF || (() => sp.pnC), F.pnMat || sp.pnMat, null);
  const g = scarHead(G, sp, 1.5, -.12, { k: .8 }); g.tooth([0, .1, 1.62], [0, 1, .3], .12, .07, sp.pnC, [.7, .4, 24, 0]); if (sp.fx) sp.fx(g);
}

const spots = (p, d, s, t) => sstep(t, t + .06, noise(p[0] * s + 9, p[1] * s, p[2] * s + 3) * .65 + noise(p[0] * s * 2.7, p[1] * s * 2.7 + 5, p[2] * s * 2.7) * .35) * d;
const c3 = (a, b, t) => V.lerp(a, b, clamp(t));

// ═════ 首批 13 種（其餘 15 種在 beetles2.js）═════
const MODEL = {
  // 獨角仙
  tdic: {
    under: hex('#2a130b'), pnC: hex('#26100b'), legC: hex('#1f0d09'), hairC: hex('#a5662a'), hdC: hex('#1c0c09'), tip: 4.3,
    el: [[0, 1.12, .92], [-.2, 1.3, 1.04], [-.9, 1.38, 1.12], [-1.7, 1.38, 1.1], [-2.3, 1.22, .96], [-2.75, .92, .7], [-3.0, .58, .4], [-3.08, .3, .14]],
    elCol: (p, u, v) => c3(c3(hex('#3b150c'), hex('#5a2413'), noise(p[0] * 2, p[1], p[2] * 1.5)), BLK, sstep(.05, 0, v) + sstep(.86, 1, v)), elMat: [.6, .22, 46, -.35],
    pnMat: [.5, .35, 40, -.25], F: { elCol: (p, u, v) => c3(hex('#3a1d10'), hex('#6b3f1e'), noise(p[0] * 5, p[1] * 5, p[2] * 5)), elMat: [.18, .6, 34, -1.2], pnMat: [.15, .7, 30, -1], pnCol: () => hex('#33190e') },
    m(G) {
      const sp = this, k = .0098; scar(sp, G);
      const g = dome(G, [[-.02, 1.12, .84, .62], [.12, 1.27, 1.0, .68], [.55, 1.22, 1.12, .68], [1.0, 1.02, 1.05, .62], [1.35, .7, .8, .5], [1.6, .34, .5, .35], [1.68, .1, .3, .2]], () => sp.pnC, sp.pnMat);
      // 胸角：自背板前中央向前上伸出、末端二叉
      g.tube({ path: [[0, .82, 1.15, .22, .18], [0, 1.05, 1.42, .15, .11], [0, 1.2, 1.75, .11, .075], [0, 1.2, 2.1, .1, .07], [0, 1.12, 2.3, .09, .09]], rows: 18, cols: 12, col: sp.pnC, mat: [.7, .3, 30, 0], ref: [1, 0, 0] });
      for (const s of [-1, 1]) g.tooth([s * .03, 1.13, 2.24], [s * .75, -.25, 1], .3, .085, sp.pnC, [.75, .2, 30, 0]);
      const h = scarHead(G, sp, 1.72, -.22);
      const HP = [[0, -.1, 1.95, .2, .2], [0, .12, 2.3, .17, .165], [0, .5, 2.8, .14, .15], [0, .95, 3.3, .13, .15], [0, 1.38, 3.72, .11, .17], [0, 1.62, 3.96, .1, .27]], m = [.72, .35, 34, 0];
      h.tube({ path: HP, rows: 30, cols: 14, col: sp.hdC, mat: m, ref: [1, 0, 0] });
      for (const s of [-1, 1]) { // 兩次分叉，共四個尖
        const A = [s * .1, 1.56, 3.9], B = [s * .42, 1.76, 4.14];
        h.tube({ path: [[...A, .1, .15], [...V.lerp(A, B, .5), .09, .16], [...B, .085, .15]], rows: 8, cols: 10, col: sp.hdC, mat: m, ref: [0, .75, -.6] });
        h.tube({ path: [[...B, .085, .13], [s * .68, 1.85, 4.17, .07, .085], [s * .97, 1.93, 4.16, .045, .05]], rows: 8, cols: 9, col: sp.hdC, mat: m, ref: [0, .75, -.6] });
        h.tube({ path: [[s * .4, 1.76, 4.12, .085, .12], [s * .44, 1.92, 4.36, .07, .08], [s * .5, 2.04, 4.6, .045, .05]], rows: 8, cols: 9, col: sp.hdC, mat: m, ref: [1, 0, 0] });
      }
    }
  },
  // 日本鋸鍬形蟲
  pinc: {
    c: 658, el: [[483, 103], [500, 109], [580, 119], [640, 118], [700, 104], [750, 80], [790, 47], [820, 14]], pn: [[362, 100], [380, 113], [420, 114], [455, 113], [478, 96]], hd: [[242, 96], [262, 104], [290, 96], [330, 107], [352, 100]],
    eye: { y: 285, w: 101 }, hdFront: .12, pnWave: .1, h: .66, drop: .42, arch: .16, mth: .2, ant: .95, clyp: .18,
    mand: [[50, 250, 30], [60, 205, 30], [76, 165, 25], [91, 125, 20], [97, 90, 14], [95, 60, 11], [86, 38, 7], [73, 18, 3]],
    teeth: [[.1, 10], [.22, 7], [.3, 9], [.36, 6], [.43, 8], [.5, 6], [.56, 6], [.62, 7], [.69, 13, .1], [.79, 9], [.86, 6]],
    pnC: hex('#241311'), mz: [[0, .04], [.2, .16], [.45, .04], [.7, -.32], [1, -.8]], lift: [.08, .18], rel: .2, gy: -.92, mdC: hex('#2b1412'), legC: hex('#140b0a'), eyeC: hex('#4a2a22'), mat: [.52, .75, 44, 0],
    elCol: (p, u, v) => c3(c3(hex('#2a1210'), hex('#5e1f18'), sstep(.05, .35, u) * sstep(.1, .28, v) * sstep(.8, .5, v)), BLK, sstep(.09, .02, v)), elMat: [.55, .55, 44, 0]
  },
  // 日本小鍬形蟲
  drec: {
    c: 0, el: [[500, 88], [520, 98], [600, 102], [680, 94], [740, 74], [780, 44], [800, 12]], pn: [[385, 85], [400, 98], [440, 105], [475, 102], [495, 87]], hd: [[290, 74], [310, 84], [340, 80], [378, 78]],
    eye: { y: 318, w: 82 }, hdFront: .1, pnWave: .08, h: .56, arch: .05, clyp: .26,
    mand: [[52, 300, 15], [66, 262, 14], [75, 225, 13], [77, 188, 11], [70, 155, 8.5], [54, 130, 6.5], [32, 114, 2.5]], teeth: [[.55, 17, .25, 7], [.9, 6, .1, 4]],
    pnC: hex('#141011'), mdC: hex('#2a1012'), legC: hex('#0f0b0b'), mat: [.6, .45, 50, 0], elCol: (p, u, v) => c3(hex('#1c1010'), BLK, sstep(.08, 0, v)), elMat: [.66, .3, 50, 0], stri: .3, striF: 1.2
  },
  // 三叉戟兜蟲 Beckius beccarii
  bbec: {
    under: hex('#120a07'), pnC: hex('#0c0a0b'), legC: hex('#0d0a0a'), hairC: hex('#8b5526'), scC: BLK, scW: .36, scL: .5, tip: 2.6,
    el: [[0, 1.12, .9], [-.24, 1.28, 1.04], [-1.0, 1.4, 1.15], [-1.75, 1.37, 1.1], [-2.3, 1.1, .9], [-2.66, .68, .5], [-2.84, .22, .12]],
    elCol: (p, u, v) => c3(c3(hex('#651d11'), hex('#782714'), noise(p[0] * 3, 1, p[2] * 3)), BLK, sstep(.085, .05, v) + sstep(.92, 1, v) + sstep(.03, 0, u)), elMat: [.7, .28, 30, 0], pnMat: [.9, .06, 20, 0],
    m(G) {
      const sp = this; scar(sp, G);
      const g = dome(G, [[-.02, .75, .74, .6], [.1, 1.02, .96, .66], [.42, 1.12, 1.18, .68], [.8, 1.0, 1.14, .62], [1.15, .78, .82, .52], [1.45, .5, .46, .42], [1.62, .2, .14, .2]], () => sp.pnC, sp.pnMat);
      for (const s of [-1, 1]) { // 一對胸角，內緣具鋸齒
        const P = [[s * .62, .72, .72, .32, .3], [s * .86, 1.0, 1.02, .2, .19], [s * 1.08, 1.32, 1.42, .13, .12], [s * 1.23, 1.62, 1.9, .085, .08], [s * 1.28, 1.8, 2.42, .03, .03]];
        g.tube({ path: P, rows: 28, cols: 12, col: sp.pnC, mat: [.9, .05, 20, 0], ref: [0, 1, 0] });
        for (let i = 0; i < 6; i++) { const a = cr(P, .42 + i * .085); g.tooth([a[0] - s * a[3] * .6, a[1], a[2]], [-s, .1, .3], .1, .035, sp.pnC, sp.pnMat); }
      }
      const h = scarHead(G, sp, 1.65, -.2, { k: .85 });
      h.tube({ path: [[0, -.08, 1.88, .15, .13], [0, .2, 2.2, .12, .1], [0, .62, 2.45, .1, .085], [0, 1.12, 2.52, .08, .07], [0, 1.6, 2.38, .055, .05], [0, 1.9, 2.18, .02, .02]], rows: 26, cols: 12, col: sp.pnC, mat: [.9, .05, 20, 0], ref: [1, 0, 0] });
    }
  },
  // 雲頂兜蟲 Allomyrina pfeifferi
  apfe: {
    fuzz: 1, under: hex('#4a3a1c'), pnC: hex('#6f5c34'), hdC: hex('#17120f'), legC: hex('#1c1511'), femC: hex('#54441f'), hairC: hex('#c9ac5a'), scC: hex('#241c12'), tip: 2.4,
    el: [[0, 1.02, .84], [-.2, 1.2, .96], [-.9, 1.32, 1.04], [-1.6, 1.33, 1.02], [-2.15, 1.14, .86], [-2.5, .78, .56], [-2.66, .3, .16]],
    elCol: (p, u, v) => { const t = c3(hex('#7d683f'), hex('#5a4526'), noise(p[0] * 7, p[1] * 7, p[2] * 4)); return c3(c3(t, hex('#3a2a18'), .5 * Math.pow(Math.max(0, Math.sin(v * 28)), 8)), hex('#120d0a'), sstep(.17 + .05 * noise(p[2] * 6), .09, v) * sstep(1, .8, u)); }, elMat: [.12, .55, 60, -1.3],
    pnMat: [.12, .6, 60, -1.3], pnColF: p => c3(hex('#77643a'), hex('#1d1610'), sstep(.62, .3, Math.hypot(p[0], (p[2] - .7) * .9))),
    m(G) {
      const sp = this; scar(sp, G);
      const pc = p => c3(c3(hex('#7d6a3e'), hex('#5e4c2a'), noise(p[0] * 6, p[1] * 6, p[2] * 6)), hex('#120d0b'), sstep(.3, .16, Math.abs(p[0])) * sstep(.8, 1.02, p[1]));
      const g = dome(G, [[-.02, 1.0, .78, .6], [.12, 1.14, .92, .64], [.5, 1.12, 1.1, .64], [.85, .96, 1.12, .58], [1.12, .74, .7, .5], [1.35, .46, .36, .4], [1.46, .2, .1, .2]], pc, sp.pnMat);
      // 背板隆丘上的短粗胸角，端部寬平、向前
      g.tube({ path: [[0, .85, .62, .4, .34], [0, 1.16, .72, .3, .24], [0, 1.38, .88, .2, .2], [0, 1.46, 1.1, .12, .21], [0, 1.42, 1.3, .06, .2]], rows: 18, cols: 14, col: p => c3(hex('#6b5830'), hex('#0f0b0a'), sstep(1.02, 1.2, p[1])), mat: [.55, .4, 40, 0], ref: [1, 0, 0] });
      for (const s of [-1, 1]) g.tooth([s * .13, 1.42, 1.24], [s * .3, -.25, 1], .2, .07, hex('#0f0b0a'), [.6, .3, 40, 0]);
      const h = scarHead(G, sp, 1.5, -.18, { k: .82 }), m = [.6, .5, 40, 0];
      h.tube({ path: [[0, -.05, 1.76, .14, .17], [0, .22, 2.0, .11, .13], [0, .52, 2.16, .1, .13], [0, .74, 2.2, .09, .2]], rows: 16, cols: 12, col: sp.hdC, mat: m, ref: [1, 0, 0] });
      for (const s of [-1, 1]) h.tube({ path: [[s * .06, .68, 2.19, .09, .12], [s * .22, .92, 2.18, .08, .09], [s * .34, 1.14, 2.1, .06, .06], [s * .4, 1.3, 2.0, .02, .02]], rows: 10, cols: 10, col: sp.hdC, mat: m, ref: [0, 0, 1] });
    }
  },
  // 美東白兜蟲 Dynastes tityus
  dtit: {
    under: hex('#22130b'), pnC: hex('#2a130d'), legC: hex('#1d0d0a'), hairC: hex('#c88f3e'), hdC: hex('#130b0a'), scC: hex('#1c100b'), tip: 2.8, dry: 1,
    el: [[0, 1.1, .88], [-.2, 1.26, 1.0], [-1.0, 1.36, 1.1], [-1.8, 1.35, 1.08], [-2.35, 1.14, .92], [-2.75, .74, .56], [-2.94, .24, .12]],
    elCol: (p, u, v) => c3(c3(hex('#7d7a4c'), hex('#928e60'), noise(p[0] * 2, p[1], p[2] * 2)), hex('#1d1109'), spots(p, 1, 2.6, .63) + sstep(.045, .02, v) + sstep(.93, 1, v)), elMat: [.74, .14, 30, 0],
    pnMat: [.78, .2, 34, 0], pnColF: p => c3(hex('#8a8550'), hex('#23130d'), spots(p, 1, 2.2, .55) + sstep(.45, .2, Math.abs(p[0]))),
    m(G) {
      const sp = this; scar(sp, G);
      const pc = p => c3(hex('#8d8955'), hex('#170c0a'), sstep(1.25, 1.55, p[2]) + spots(p, 1, 2.2, .6) + sstep(.42, .12, Math.abs(p[0])) * .95);
      const g = dome(G, [[-.02, 1.02, .82, .62], [.12, 1.2, .96, .66], [.5, 1.16, 1.06, .66], [.9, .9, 1.08, .58], [1.25, .52, 1.0, .1, .1], [1.55, .28, .5, .2, .6], [1.85, .19, .2, .17, .86], [2.2, .14, .14, .13, .92], [2.55, .08, .09, .08, .82], [2.76, .02, .03, .03, .66]], pc, sp.pnMat, null, .9);
      g.shell({ st: [[.7, .88, .5, .6, 0], [1.1, .7, .34, .52, -.02], [1.4, .42, .2, .36, -.06]], rows: 8, cols: 26, col: pc, mat: sp.pnMat });
      for (const s of [-1, 1]) g.tooth([s * .3, .82, 1.45], [s * .25, .2, 1], .34, .07, hex('#170c0a'), [.8, .1, 30, 0]);
      const R = rng(3); for (let i = 0; i < 420; i++) { const z = 1.35 + R() * 1.1, q = (R() - .5) * .16; g.hair([q, z < 1.6 ? .55 : .78 - (z > 2.2 ? (z - 2.2) * .2 : 0), z], [q * 2, -1, .15], .16 + R() * .12, .01, hex('#cf8a2f')); }
      const h = scarHead(G, sp, 1.5, -.2, { k: .88 });
      const HP = [[0, -.1, 1.75, .17, .14], [0, -.02, 2.1, .13, .1], [0, .2, 2.45, .11, .085], [0, .56, 2.74, .085, .07], [0, .92, 2.86, .05, .045], [0, 1.1, 2.84, .015, .015]];
      h.tube({ path: HP, rows: 26, cols: 12, col: sp.hdC, mat: [.88, .08, 30, 0], ref: [1, 0, 0] }); h.tooth([0, .12, 2.3], [0, 1, -.1], .13, .06, sp.hdC, [.88, .08, 30, 0]);
    }
  },
  // 扁鍬形蟲（臺灣亞種 sika）
  dtis: {
    c: 440, el: [[692, 124], [715, 135], [800, 136], [870, 121], [930, 91], [975, 56], [1003, 14]], pn: [[525, 140], [545, 150], [590, 152], [645, 151], [676, 134]], hd: [[402, 132], [430, 145], [470, 144], [515, 140]],
    eye: { y: 432, w: 141 }, hdFront: .16, pnWave: .1, h: .5, arch: .04, mth: .17, clyp: .24, ant: .85,
    mand: [[98, 408, 32], [122, 368, 26], [133, 325, 23], [130, 285, 19], [113, 250, 14], [92, 222, 9], [78, 202, 3]], teeth: [[.2, 27, .15, 13], [.34, 6], [.41, 7], [.48, 7], [.55, 7], [.62, 7], [.69, 6], [.76, 5]],
    pnC: hex('#0d0b0d'), legC: hex('#0c0a0a'), eyeC: hex('#5a3a1a'), mat: [.62, .55, 60, 0], elCol: () => hex('#0e0b0c'), elMat: [.82, .16, 60, 0], striF: .5, vol: 1.12, e: .84, mz: [[0, 0], [.35, .1], [.75, .04], [1, -.08]]
  },
  // 橘背叉角鍬形蟲 Hexarthrius parryi
  hpar: {
    c: 458, el: [[660, 108], [690, 118], [780, 120], [850, 111], [910, 86], [952, 50], [978, 16]], pn: [[525, 98], [545, 106], [580, 102], [630, 105], [650, 94]], hd: [[402, 98], [440, 105], [480, 97], [520, 84]],
    eye: { y: 445, w: 103 }, hdFront: .14, pnWave: .09, h: .64, arch: .1, drop: .15, mth: .2, clyp: .2, eyeC: hex('#6b2411'),
    mand: [[74, 402, 30], [91, 362, 25], [98, 320, 23], [95, 282, 20], [77, 252, 16], [47, 230, 9], [28, 219, 3]], teeth: [[.08, 7], [.16, 9], [.24, 8], [.31, 6], [.38, 6], [.62, 50, .05, 10, -.62]], mz: [[0, .06], [.14, .16], [.32, -.02], [.52, -.52], [.7, -.92], [.86, -.86], [1, -.5]], lift: [.15, .36], rel: .6, gy: -1.05,
    pnC: hex('#0b0a0a'), legC: hex('#0b0909'), mat: [.8, .55, 40, 0], elMat: [.88, .12, 40, 0],
    elCol: (p, u, v) => { const j = noise(p[0] * 7, 3, p[2] * 3) * .13; return c3(hex('#0c0909'), c3(hex('#b34a10'), hex('#d0691a'), noise(p[0] * 3, 1, p[2] * 2)), sstep(.17 + j, .23 + j, u + (.4 - Math.abs(v - .45)) * .12) * sstep(.13 + j * .5 * (1 - u), .19 + j * .5, v) * sstep(.76, .7, v) * sstep(.99, .95, u)); },
    hdExtra(g, k, Z, H) { for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) g.tooth([s * (.12 + i * .14), .02, Z(402) - .14], [0, .1, 1], .1, .05, this.pnC, this.mat); } }
  },
  // 巨大鍬形蟲 Dorcus grandis
  dgra: {
    c: 388, el: [[603, 83], [622, 89], [690, 90], [750, 82], [800, 59], [824, 36], [838, 11]], pn: [[506, 88], [524, 99], [555, 104], [582, 99], [598, 80]], hd: [[424, 84], [448, 102], [475, 102], [504, 92]],
    eye: { y: 466, w: 101 }, hdFront: .2, pnWave: .11, h: .6, arch: .08, mth: .19, clyp: .3, ant: .85,
    mand: [[92, 430, 21], [113, 404, 20], [122, 376, 17], [118, 346, 12], [103, 322, 8], [78, 304, 2.5]], teeth: [[.3, 34, .4, 13]],
    pnSpine: [[545, 103, .12, .1]], pnC: hex('#0a0a0d'), legC: hex('#0a090a'), eyeC: hex('#1c1210'), mat: [.68, .42, 60, 0], elCol: () => hex('#0b0a0d'), elMat: [.84, .14, 60, 0], stri: .45, striF: 1.6, mz: [[0, 0], [.35, .12], [.75, .1], [1, .02]],
    hdExtra(g, k, Z) { for (const s of [-1, 1]) g.tooth([s * 66 * k, .12, Z(424) - .02], [s * .2, .3, 1], .14, .07, this.pnC, this.mat); }
  },
  // 阿特拉斯南洋大兜蟲
  catl: {
    under: hex('#140d0a'), pnC: hex('#0a0b0a'), legC: hex('#0e0b0a'), hairC: hex('#8a4a1e'), scC: BLK, tip: 4.6, legL: 1.12, foreL: 1.12, gy: -1.08,
    el: [[0, 1.08, .92], [-.24, 1.25, 1.06], [-.95, 1.38, 1.18], [-1.55, 1.43, 1.18], [-2.1, 1.39, 1.08], [-2.6, 1.18, .88], [-2.98, .87, .6], [-3.22, .48, .3], [-3.33, .15, .08]],
    elCol: (p, u, v) => c3(c3(hex('#2e3217'), hex('#1c2c1e'), noise(p[0] * 1.6, p[1], p[2] * .8)), BLK, sstep(.03, 0, v)), elMat: [.88, .2, 9, .85], pnMat: [.92, .05, 14, 0],
    F: { elCol: () => hex('#1d130d'), elMat: [.15, .8, 22, -.9], pnMat: [.35, .9, 20, 0], pnCol: () => hex('#130e0b') },
    m(G) { chalco(this, G, false); }
  },
  // 毛象大兜蟲 Megasoma elephas
  mele: {
    fuzz: 1, under: hex('#6b4a26'), pnC: hex('#8a5420'), legC: hex('#0e0b0a'), hairC: hex('#d8b98a'), hdC: hex('#6e4016'), scC: hex('#15100c'), scW: .36, scL: .4, tip: 3.7, legL: 1.08, foreL: 1.16, gy: -1.1, pygC: hex('#8a5a28'), legR: 1.1,
    el: [[0, 1.16, .94], [-.24, 1.34, 1.08], [-.95, 1.46, 1.22], [-1.75, 1.46, 1.2], [-2.35, 1.27, 1.02], [-2.75, .92, .72], [-2.98, .5, .36], [-3.06, .16, .08]],
    elCol: (p, u, v) => c3(c3(hex('#6b4a22'), hex('#83602b'), noise(p[0] * 4, 2, p[2] * 1.2)), hex('#1a100a'), sstep(.62, .8, noise(p[0] * 9, 1, p[2] * 1.4)) * .7 + sstep(.03, .01, v) + sstep(.95, 1, v)), elMat: [.14, .45, 80, -1.4],
    pnMat: [.16, .4, 80, -1.2], F: { elCol: () => hex('#1b1410'), elMat: [.2, .8, 24, -.5], pnMat: [.3, .9, 22, 0], pnCol: () => hex('#15100d') },
    m(G) {
      const sp = this; scar(sp, G);
      const pc = p => c3(c3(hex('#74451b'), hex('#5f3615'), noise(p[0] * 3, p[1] * 3, p[2] * 3)), hex('#1c0f08'), sstep(.5, .15, Math.hypot(p[0], (p[2] - 1.05) * 1.1)) * .75);
      const g = dome(G, [[-.02, 1.08, .86, .7], [.12, 1.28, 1.0, .74], [.5, 1.32, 1.16, .74], [.9, 1.2, 1.18, .7], [1.2, .98, 1.0, .6], [1.42, .66, .66, .5], [1.52, .3, .3, .3]], pc, sp.pnMat, null, .82);
      for (const s of [-1, 1]) g.tube({ path: [[s * .98, .12, .82, .24, .2], [s * 1.16, .1, 1.16, .16, .14], [s * 1.22, .1, 1.46, .09, .08], [s * 1.2, .1, 1.74, .015, .015]], rows: 14, cols: 10, col: p => c3(hex('#8a5420'), BLK, sstep(1.15, 1.4, p[2])), mat: [.5, .3, 40, 0] });
      const h = scarHead(G, sp, 1.55, -.24, { k: .95 }), m = [.85, .12, 30, 0], hc = p => c3(hex('#7d4413'), BLK, sstep(2.05, 2.35, p[2]) + sstep(-.05, -.25, p[1]) * .8);
      h.tube({ path: [[0, -.12, 1.8, .26, .2], [0, -.12, 2.15, .24, .15], [0, -.24, 2.5, .14, .12], [0, -.38, 2.95, .11, .11], [0, -.34, 3.35, .1, .11], [0, -.08, 3.7, .09, .13], [0, .16, 3.88, .07, .17]], rows: 32, cols: 12, col: hc, mat: m, ref: [1, 0, 0] });
      for (const s of [-1, 1]) h.tooth([s * .07, .1, 3.84], [s * .75, 1, .35], .3, .085, BLK, m);
      h.tube({ path: [[0, -.02, 1.95, .16, .15], [0, .16, 2.25, .13, .13], [0, .3, 2.55, .08, .09], [0, .22, 2.68, .015, .015]], rows: 12, cols: 10, col: hc, mat: [.3, .3, 60, -.8], ref: [1, 0, 0] });
    }
  },
  // 長頸鹿鋸鍬形蟲（keisukei 長牙型）
  pgir: {
    c: 445, el: [[720, 107], [745, 113], [820, 113], [890, 104], [940, 81], [970, 47], [988, 14]], pn: [[604, 95], [622, 92], [660, 94], [690, 101], [713, 96]], hd: [[482, 78], [505, 91], [530, 87], [570, 89], [598, 82]],
    eye: { y: 522, w: 89 }, hdFront: .24, pnWave: .1, h: .6, arch: .2, drop: .1, mth: .17, clyp: .16, ant: .95, eyeC: hex('#7a3f12'),
    mand: [[44, 482, 30], [66, 446, 21], [88, 395, 17], [106, 335, 15], [118, 280, 14], [122, 232, 12], [110, 188, 9], [84, 160, 7], [54, 146, 2.5]],
    teeth: [[.03, 22, .4, 10], [.2, 5], [.26, 5], [.32, 5], [.38, 6], [.44, 6], [.5, 7], [.58, 42, .1, 9], [.66, 9], [.72, 12], [.8, 5], [.87, 22, .5, 6]],
    mz: [[0, .03], [.25, .24], [.5, .2], [.75, -.06], [.9, -.16], [1, -.1]], lift: [.08, .16], gy: -.92, pnSpine: [[606, 98, .2, .3], [692, 103, .14, -.4]], pnC: hex('#0d0a0c'), legC: hex('#0c090a'), mat: [.72, .5, 46, 0], elCol: () => hex('#0c0a0b'), elMat: [.9, .1, 40, 0]
  },
  // 長戟大兜蟲 Dynastes hercules hercules
  dhh: {
    under: hex('#1c120c'), pnC: hex('#0b0a0b'), legC: hex('#0c0a0b'), hairC: hex('#d5a24a'), scC: hex('#15120c'), tip: 6.1, dry: 1, legL: 1.05, foreL: 1.05, gy: -1.05,
    el: [[0, 1.1, .92], [-.22, 1.28, 1.06], [-.95, 1.4, 1.2], [-1.75, 1.4, 1.18], [-2.35, 1.22, 1.0], [-2.75, .86, .7], [-3.0, .46, .34], [-3.08, .16, .08]],
    elCol: (p, u, v) => c3(c3(hex('#5f5a26'), hex('#79702f'), noise(p[0] * 1.6, p[1], p[2] * 1.4)), hex('#0f0b07'), spots(p, 1, 3, .68) + sstep(.04, .015, v) + sstep(.9, 1, v) + sstep(.03, 0, u)), elMat: [.82, .16, 26, .1],
    pnMat: [.8, .22, 26, 0], F: { elCol: (p, u, v) => c3(hex('#15100c'), hex('#6f682f'), sstep(.55, .85, u) * .9), elMat: [.35, .8, 20, -.4], pnMat: [.2, .8, 26, -.5], pnCol: () => hex('#120d0a') },
    m(G) {
      const sp = this; scar(sp, G);
      // 前胸背板直接延伸成長胸角（俯視、側視輪廓皆照標本）
      const st = [[-.02, 1.0, .84, .7, 0], [.12, 1.16, 1.0, .72, 0], [.42, 1.1, 1.12, .7, 0], [.75, .88, 1.16, .56, .02], [1.05, .62, 1.0, .5, .22], [1.4, .4, .62, .42, .62], [1.85, .28, .36, .32, .96], [2.4, .23, .25, .25, 1.16], [3.1, .195, .2, .2, 1.32], [3.9, .17, .16, .17, 1.36], [4.7, .14, .13, .14, 1.22], [5.35, .1, .1, .1, .92], [5.8, .055, .06, .06, .55], [6.02, .015, .02, .02, .28]];
      const g = part(G, 'pron', [0, 0, .1]); g.shell({ st, rows: 90, cols: 36, e: .92, eb: .95, col: () => sp.pnC, mat: sp.pnMat });
      g.shell({ st: [[.3, 1.1, .5, .7, 0], [.8, .88, .4, .62, -.02], [1.15, .6, .3, .5, -.06], [1.35, .4, .2, .3, -.1]], rows: 10, cols: 28, col: () => sp.pnC, mat: sp.pnMat });
      for (const s of [-1, 1]) g.tooth([s * .15, 1.12, 2.75], [s, -.35, .35], .24, .1, sp.pnC, [.85, .1, 20, 0]);
      const R = rng(5); for (let i = 0; i < 1500; i++) { const z = 1.35 + Math.pow(R(), .9) * 4.1, q = cr(st, .001), u = st.findIndex(a => a[0] > z), A = st[u - 1], B = st[u], f = (z - A[0]) / (B[0] - A[0]), y = mix(A[4] - A[3], B[4] - B[3], f), w = mix(A[1], B[1], f), x = (R() - .5) * w * 1.1; g.hair([x, y + .05 + Math.abs(x) * .3, z], [x * .8, -1, (R() - .5) * .5], .1 + R() * .1, .013, c3(hex('#c97b1c'), hex('#e0a13c'), R())); }
      const h = scarHead(G, sp, 1.5, -.18), m = [.85, .12, 26, 0];
      const HP = [[0, -.08, 1.78, .2, .17], [0, -.08, 2.15, .17, .13], [0, -.02, 2.6, .16, .115], [0, .12, 3.1, .14, .1], [0, .4, 3.55, .12, .09], [0, .78, 3.9, .1, .085], [0, 1.0, 4.02, .07, .07], [0, 1.1, 4.0, .02, .02]];
      h.tube({ path: HP, rows: 40, cols: 14, col: BLK, mat: m, ref: [1, 0, 0] });
      for (const [t, l] of [[.29, .2], [.46, .22]]) { const a = cr(HP, t); h.tooth([0, a[1] + a[3] * .7, a[2]], [0, 1, .1], l, .085, BLK, m); }
      h.tooth([0, .95, 3.92], [0, .5, -1], .14, .06, BLK, m);
    }
  }
};
function chalco(sp, G, chi) {
  scar(sp, G);
  const g = dome(G, [[-.02, .8, .84, .66], [.1, 1.04, 1.02, .72], [.45, 1.1, 1.3, .74], [.8, 1.03, 1.36, .7], [1.08, .86, 1.12, .6], [1.35, .56, .72, .5], [1.55, .24, .3, .3]], () => sp.pnC, sp.pnMat, (p, t, q, n) => { if (n > 0) { const d = Math.exp(-Math.pow((p[2] - 1.12) / .32, 2) - Math.pow(p[0] / .5, 2)); p[1] -= d * .16; } return p; });
  for (const s of [-1, 1]) g.tube({ path: [[s * .6, .72, .78, .42, .4], [s * .95, .98, 1.12, .28, .26], [s * 1.32, 1.22, 1.62, .19, .18], ...(chi ? [[s * 1.64, 1.46, 2.4, .165, .155], [s * 1.86, 1.64, 3.25, .135, .13], [s * 1.9, 1.74, 4.05, .11, .11], [s * 1.74, 1.72, 4.7, .07, .07], [s * 1.46, 1.6, 5.1, .015, .015]] : [[s * 1.6, 1.48, 2.3, .15, .145], [s * 1.72, 1.72, 3.05, .125, .12], [s * 1.64, 1.9, 3.75, .1, .1], [s * 1.4, 1.95, 4.22, .065, .065], [s * 1.12, 1.88, 4.52, .015, .015]])], rows: 46, cols: 14, col: sp.pnC, mat: sp.pnMat });
  g.tube({ path: [[0, .62, 1.2, .2, .22], [0, .7, 1.45, .13, .13], [0, .84, 1.68, .08, .08], [0, .92, 1.86, .015, .015]], rows: 12, cols: 10, col: sp.pnC, mat: sp.pnMat, ref: [1, 0, 0] });
  const h = scarHead(G, sp, 1.6, -.2, { k: 1.02 });
  const HP = chi ? [[0, -.06, 1.88, .21, .21], [0, .02, 2.4, .17, .16], [0, .2, 3.0, .15, .145], [0, .56, 3.55, .14, .14], [0, 1.1, 3.95, .13, .14], [0, 1.65, 4.08, .1, .12], [0, 2.15, 3.96, .06, .08], [0, 2.42, 3.8, .015, .02]] : [[0, -.06, 1.88, .2, .2], [0, .06, 2.3, .16, .14], [0, .3, 2.8, .14, .13], [0, .75, 3.25, .13, .13], [0, 1.3, 3.46, .13, .16], [0, 1.72, 3.4, .1, .15], [0, 2.1, 3.2, .06, .08], [0, 2.32, 3.04, .015, .02]];
  h.tube({ path: HP, rows: 40, cols: 14, col: sp.pnC, mat: [.85, .15, 24, 0], ref: [1, 0, 0] });
  if (chi) { const a = cr(HP, .44); h.tooth([0, a[1] + .08, a[2] - .04], [0, 1, -.55], .42, .15, sp.pnC, [.85, .15, 24, 0]); } // 高卡薩斯頭角中段的齒突
}

function buildBeetle(id, sex) {
  const sp = jawProfile(MODEL[id],id,sex), G = {}; sp.id = id;
  Object.defineProperty(G,'coat',{value:specimenFor(id,sex)});
  if (sp.m) sex == 'f' ? (sp.mf ? sp.mf(G) : scarF(sp, G)) : sp.m(G); else sex == 'f' ? lucF(sp, G) : luc(sp, G);
  refineSpecimen(G,G.coat);
  if (sp.pnWet) G.info.pw = 1; // 前胸背板也會隨濕度變黑
  return G;
}
const isScarab = id => !!MODEL[id].m;

// ═════ 未成熟期 ═════
function buildEgg() { const G = {}, g = part(G, 'body'); g.grid(18, 24, (u, v) => { const a = u * Math.PI, b = v * TAU; return [.72 * Math.sin(a) * Math.cos(b), .72 * Math.sin(a) * Math.sin(b), -.86 * Math.cos(a)]; }, hex('#e9e0c4'), [.55, .06, 20, 0], true); G.info = { gy: -.7, len: [-.8, .8] }; return G; }
function buildLarva(id, instar) {
  const G = {}, g = part(G, 'body'), sc = isScarab(id), cap = sc ? hex('#6a2c10') : hex('#b8611c'), skin = hex('#e8d9b0'), rear = hex(sc ? '#8d8a84' : '#a59a86'), prime = instar == 'pre';
  const R = 1.25, W = .62, ang = t => mix(-2.1, 2.0, t), P = t => { const a = ang(t); return [0, 0, 0, a]; };
  const col = (p, r) => c3(c3(prime ? hex('#d9bd77') : skin, rear, sstep(.68, .86, 1 - r) * (prime ? .3 : 1)), hex('#c9a868'), noise(p[0] * 5, p[1] * 5, p[2] * 5) * .35);
  g.grid(96, 30, (u, v) => {
    const a = ang(u), seg = u * 13, bump = .05 * Math.pow(Math.abs(Math.sin(seg * Math.PI)), .6), w = W * (u < .1 ? Math.pow(sstep(-.02, .1, u), .5) : 1) * (u > .8 ? mix(1, .66, (u - .8) / .2) : 1) * (.97 + .06 * Math.sin(u * 3)) + bump - .03, b = v * TAU;
    const r = R + Math.cos(b) * w * (prime ? .9 : 1); return [Math.sin(b) * w * .95, Math.sin(a) * r * (prime ? .75 : 1), Math.cos(a) * r];
  }, col, [.62, .3, 14, 0], true);
  const H = [0, Math.sin(2.1) * R, Math.cos(2.1) * R], T = [0, Math.cos(2.0), -Math.sin(2.0)], N = [0, Math.sin(2.05), Math.cos(2.05)], at = (x, f, o) => [x, H[1] + T[1] * f + N[1] * o, H[2] + T[2] * f + N[2] * o];
  g.ball(at(0, .02, 0), [.45, .43, .43], cap, [.85, .4, 22, 0], 14, 20);
  for (const s of [-1, 1]) { g.tooth(at(s * .2, .34, -.12), V.add([-s * .25, 0, 0], T), .34, .13, hex('#160b07'), [.8, .1, 10, 0]); g.tube({ path: [[...at(s * .34, .2, .06), .03, .03], [...at(s * .46, .42, .02), .025, .025], [...at(s * .42, .64, -.04), .015, .015]], rows: 5, cols: 6, col: hex('#c98a45'), mat: [.5, 0, 1, 0] }); }
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const a = ang(.93 - i * .062), r = R - .52, b = [s * .34, Math.sin(a) * r, Math.cos(a) * r], n = [0, -Math.sin(a), -Math.cos(a)], k = V.add(b, V.add(V.mul(n, .3), [s * .3, 0, 0])), e = V.add(k, V.add(V.mul(n, .3), [-s * .05, 0, 0])); g.tube({ path: [[...b, .07, .07], [...k, .055, .055], [...e, .03, .03]], rows: 8, cols: 7, col: hex('#c48239'), mat: [.6, .2, 20, 0] }); }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const a = ang(.9 - i * .077 - (i ? .03 : 0)); g.ball([s * .585, Math.sin(a) * R, Math.cos(a) * R], [.03, .05, .05], hex('#a5521c'), [.5, 0, 1, 0], 6, 8); }
  const rr = rng(2); for (let i = 0; i < 260; i++) { const a = ang(rr()), b = (rr() - .5) * 2.4, r = R + Math.cos(b) * .6; g.hair([Math.sin(b) * .58, Math.sin(a) * r, Math.cos(a) * r], [Math.sin(b), Math.sin(a), Math.cos(a)], .13, .006, hex('#b5772f')); }
  G.info = { gy: -1.7, len: [-1.8, 1.8] }; return G;
}
function buildPupa(id, sex) {
  const vid = id; id = id.split('~')[0];
  const G = {}, g = part(G, 'body'), sc = isScarab(id), c1 = sc ? hex('#b8641f') : hex('#d59a55'), c2 = sc ? hex('#8a3f12') : hex('#b06b2c'), m = [.62, .2, 16, 0], col = p => c3(c1, c2, noise(p[0] * 2, p[1] * 2, p[2] * 2)), M_ = MODEL[vid];
  // 腹部分節
  g.grid(60, 30, (u, v) => { const w = mix(1.05, .3, Math.pow(u, 1.7)) + .05 * Math.abs(Math.sin(u * 7 * Math.PI)), b = v * TAU, c = u > .985 ? .02 : 1; return [Math.cos(b) * w * c, Math.sin(b) * w * .78 * c, -.2 - u * 2.5]; }, col, m, true);
  for (const s of [-1, 1]) g.tooth([s * .16, 0, -2.6], [s * .4, 0, -1], .22, .08, c2, m);
  g.shell({ st: [[-.35, .95, .7, .75], [.1, 1.1, .85, .8], [.6, 1.12, .88, .72], [1.1, .9, .7, .55], [1.45, .5, .42, .36], [1.55, .1, .1, .1]], rows: 18, cols: 30, col, mat: m });
  for (const s of [-1, 1]) {
    g.shell({ st: [[.15, .3, .34, .3, 0], [-.4, .42, .3, .3, 0], [-1.0, .34, .2, .2, 0], [-1.45, .08, .05, .05, 0]].map(q => [q[0], q[1], q[2], q[3], q[4]]), rows: 14, cols: 16, col: hex('#d9ad6a'), mat: m, warp: p => [p[0] * .55 + s * (.95 + .12 * p[2]), p[1] * 1.3 - .25 + p[2] * .12, p[2]] });
    for (let i = 0; i < 3; i++) g.tube({ path: [[s * .5, -.6, .9 - i * .55, .13, .13], [s * .95, -.72, .75 - i * .5, .12, .12], [s * .55, -.92, .35 - i * .45, .1, .1], [s * .3, -.95, -.2 - i * .4, .06, .06]], rows: 14, cols: 9, col: hex('#cf9148'), mat: m });
  }
  g.ball([0, -.35, 1.45], [.5, .42, .45], col, m, 12, 18); eye(g, .42, -.38, 1.5, .13, hex('#2a130a'));
  if (sex != 'f') {
    if (sc && M_.pu?.no) { /* 沒有角的種類 */ } else if (sc) { // 蛹期已可看到角的雛形
      const horn = (P, w = 1.25) => g.tube({ path: [...P.map(q => [q[0], q[1], q[2], q[3] * w, q[4] * w]), [P[P.length - 1][0], P[P.length - 1][1] + .02, P[P.length - 1][2] + .1, .05, P[P.length - 1][4] * .7]], rows: 24, cols: 12, col, mat: m, ref: [1, 0, 0] });
      const L = { tdic: 1.9, bbec: 1.2, apfe: .8, dtit: .9, catl: 1.7, mele: 1.7, dhh: 1.9 }[vid] ?? M_.pu.L;
      horn([[0, -.3, 1.7, .22, .2], [0, -.32, 1.7 + L * .4, .18, .16], [0, -.1, 1.7 + L * .8, .16, .16], [0, .12, 1.7 + L, .16, id == 'tdic' ? .42 : .15]]);
      if ((id == 'dhh' && !M_.pu?.th) || id == 'dtit') horn([[0, .6, 1.1, .34, .34], [0, .78, 1.6, .24, .24], [0, .82, id == 'dhh' ? 3 : 2.0, .2, .2], [0, .6, id == 'dhh' ? 4.3 : 2.4, .15, .15]]);
      if (id == 'catl' || id == 'bbec') for (const s of [-1, 1]) g.tube({ path: [[s * .6, .5, .9, .3, .3], [s * 1.0, .8, 1.3, .2, .2], [s * 1.2, 1, id == 'catl' ? 2.2 : 1.8, .16, .16], [s * 1.05, 1.02, id == 'catl' ? 2.9 : 2.1, .1, .1]], rows: 18, cols: 10, col, mat: m });
      if (id == 'tdic') horn([[0, .6, 1.2, .2, .2], [0, .8, 1.6, .15, .14], [0, .78, 1.9, .13, .2]]);
      if (id == 'apfe') horn([[0, .75, .7, .26, .26], [0, 1.05, 1.0, .16, .22]]);
      if (id == 'mele') for (const s of [-1, 1]) g.tooth([s * .95, .1, .9], [s * .3, 0, 1], .5, .2, c1, m);
      if (M_.pu?.th) horn(M_.pu.th); if (M_.pu?.pair) for (const s of [-1, 1]) g.tube({ path: M_.pu.pair.map(q => [s * q[0], ...q.slice(1)]), rows: 18, cols: 10, col, mat: m }); if (M_.pu?.pair2) for (const s of [-1, 1]) g.tube({ path: M_.pu.pair2.map(q => [s * q[0], ...q.slice(1)]), rows: 18, cols: 10, col, mat: m });
    } else { const len = { pgir: 1.9, pinc: 1.5, drec: 1.1, dtis: 1.2, hpar: 1.25, dgra: 1.1 }[id] ?? M_.puL; for (const s of [-1, 1]) g.tube({ path: [[s * .3, -.4, 1.75, .19, .17], [s * .55, -.62, 1.95, .17, .15], [s * .58, -.95, 1.75, .15, .14], [s * .42, -1.12, 1.75 - len * .75, .13, .12], [s * .2, -1.1, 1.75 - len, .07, .07]], rows: 22, cols: 10, col: hex('#d8923f'), mat: m }); }
  }
  G.info = { gy: -1.1, len: [-2.8, 2.5] }; return G;
}
