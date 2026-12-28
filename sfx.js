// 對戰音效：全部即時合成，不需下載音檔
const Sfx = (() => {
  let C, out, wet, nz, G = 1; // G：各音效的音量平衡
  const LV = { body: 3, release: 2.8, whoosh: 3.2, toss: 4, land: 2, wing: 2.6, count: 5, result: 1.7, move: 2.6, evade: 3.4, guard: 2.6, grind: 3, el: 1.35, charge: 1.3 }; const R = (a, b) => a + Math.random() * (b - a), now = () => C.currentTime + .005;
  function use(ctx) {
    if (C === ctx) return api; C = ctx; out = C.createGain(); out.gain.value = .9; const cp = C.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 6; cp.attack.value = .002; out.connect(cp).connect(C.destination);
    wet = C.createGain(); wet.gain.value = .3; const cv = C.createConvolver(), n = C.sampleRate * .9, b = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } cv.buffer = b; wet.connect(cv).connect(out); // 林間殘響
    nz = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return api;
  }
  // 音：頻率滑動；t 為延後秒數
  function tone(f0, f1, d, v, type = 'sine', t = 0, w = .4, at = .004) { v *= G; const o = C.createOscillator(), g = C.createGain(), T = now() + t; o.type = type; o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), T + d); g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v, T + at); g.gain.exponentialRampToValueAtTime(.0001, T + d); o.connect(g); g.connect(out); if (w) { const x = C.createGain(); x.gain.value = w; g.connect(x).connect(wet); } o.start(T); o.stop(T + d + .03); return o; }
  // 噪音：濾波頻率滑動
  function air(f0, f1, d, v, type = 'bandpass', Q = 1, t = 0, w = .4, at = .004) { v *= G; const s = C.createBufferSource(), q = C.createBiquadFilter(), g = C.createGain(), T = now() + t; s.buffer = nz; s.loop = true; q.type = type; q.Q.value = Q; q.frequency.setValueAtTime(f0, T); q.frequency.exponentialRampToValueAtTime(f1, T + d); g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v, T + at); g.gain.exponentialRampToValueAtTime(.0001, T + d); s.connect(q).connect(g); g.connect(out); if (w) { const x = C.createGain(); x.gain.value = w; g.connect(x).connect(wet); } s.start(T, Math.random()); s.stop(T + d + .03); }
  const ring = (f, d, v, t = 0) => [1, 2.76, 5.4, 8.93].forEach((k, i) => tone(f * k, f * k * .995, d / (1 + i * .6), v / (1 + i * 1.3), 'sine', t, .6, .001)); // 金屬
  const crack = (v = .4, t = 0) => { air(R(2200, 3000), 900, .045, v, 'bandpass', 2.5, t); tone(R(700, 900), 260, .05, v * .5, 'square', t, .2, .001); }; // 甲殼相撞
  const boom = (v = .7, f = 120, d = .4, t = 0) => { tone(f, f * .32, d, v, 'sine', t, .3, .002); air(420, 90, d * .7, v * .5, 'lowpass', 1, t, .3); };
  const EL = {
    thunder: (k, L) => { air(7000, 500, .5 * k, .5, 'highpass', .7, 0, .8); air(1800, 90, .9 * k, .45, 'lowpass', 1, .03, .8); for (let i = 0; i < 5; i++) air(R(3000, 8000), 1500, .03, .35, 'bandpass', 3, R(0, .22)); if (L) boom(.6, 90, .9, .05); },
    fire: k => { air(300, 1500, .16, .4, 'bandpass', .8); air(1400, 180, .6 * k, .5, 'lowpass', 1, .06, .5); for (let i = 0; i < 7; i++) air(R(1500, 4000), 900, .02, .22, 'bandpass', 4, R(.05, .5)); },
    wind: k => { air(500, 2600, .22, .4, 'bandpass', 3, 0, .7, .08); air(2600, 400, .4 * k, .34, 'bandpass', 3, .18, .7); },
    earth: k => { boom(.8 * Math.min(1.2, k), 95, .55); for (let i = 0; i < 6; i++) air(R(300, 1100), 160, .07, .3, 'bandpass', 3, R(.04, .4)); },
    water: k => { air(900, 260, .5 * k, .45, 'lowpass', 2, 0, .6); air(3500, 1200, .35, .2, 'bandpass', 1, .05, .6); for (let i = 0; i < 6; i++) { const f = R(500, 1300); tone(f, f * 1.9, .07, .12, 'sine', R(.04, .4), .7); } },
    ice: k => { ring(R(1500, 1900), .5, .16); for (let i = 0; i < 7; i++) ring(R(2200, 4200), .22, .05, R(.02, .4)); air(6000, 2500, .25, .3, 'highpass', 1); },
    gold: k => { ring(620, .9, .2); tone(930, 928, .7, .1, 'triangle', .04, .8); air(5000, 2500, .1, .2, 'bandpass', 2); },
    prism: () => [0, 4, 7, 11, 14].forEach((s, i) => tone(660 * Math.pow(2, s / 12), 660 * Math.pow(2, s / 12), .45, .11, 'triangle', i * .035, .9)),
    dark: k => { tone(210, 42, .7 * k, .4, 'sawtooth', 0, .7); tone(216, 44, .7 * k, .3, 'square', 0, .7); air(300, 1400, .4, .22, 'bandpass', 5, 0, .8, .2); },
    metal: k => { ring(R(980, 1250), .55, .22); air(4200, 2000, .07, .4, 'bandpass', 3); air(5200, 7500, .16, .16, 'bandpass', 6, .03); },
    leaf: () => { air(3200, 6500, .14, .34, 'bandpass', 2.5, 0, .5, .03); for (let i = 0; i < 6; i++) air(R(3500, 6500), 3000, .05, .13, 'bandpass', 2, .05 + i * .045); },
    blood: k => { tone(150, 48, .34, .55, 'square', 0, .3); air(1300, 240, .16, .5, 'lowpass', 3); tone(75, 40, .5, .5, 'sine', .02); }
  };
  const CH = { thunder: () => { for (let i = 0; i < 14; i++) air(R(2500, 7000), 1500, .03, .06 + i * .012, 'bandpass', 4, i * .075 + R(0, .04)); }, fire: () => air(160, 900, 1.05, .3, 'lowpass', 2, 0, .4, .8), wind: () => air(350, 2200, 1.05, .26, 'bandpass', 5, 0, .7, .8), earth: () => { for (let i = 0; i < 7; i++) boom(.18 + i * .05, 70, .22, i * .15); }, water: () => { for (let i = 0; i < 12; i++) { const f = R(300, 700) + i * 40; tone(f, f * 1.7, .1, .09, 'sine', i * .085, .7); } }, ice: () => { for (let i = 0; i < 9; i++) ring(1400 + i * 180, .25, .035, i * .11); }, gold: () => [0, 4, 7, 12, 16, 19].forEach((s, i) => tone(330 * Math.pow(2, s / 12), 330 * Math.pow(2, s / 12), .5, .1, 'triangle', i * .15, .8)), prism: () => [0, 2, 4, 7, 9, 12, 14, 16].forEach((s, i) => tone(440 * Math.pow(2, s / 12), 445 * Math.pow(2, s / 12), .4, .09, 'triangle', i * .12, .9)), dark: () => { tone(48, 130, 1.1, .3, 'sawtooth', 0, .8, .9); tone(51, 137, 1.1, .22, 'sawtooth', 0, .8, .9); }, metal: () => { for (let i = 0; i < 4; i++) air(2500 + i * 700, 5200 + i * 700, .2, .16, 'bandpass', 8, i * .26); }, leaf: () => { for (let i = 0; i < 12; i++) air(R(2500, 5500), 4000, .07, .04 + i * .009, 'bandpass', 2, i * .085); }, blood: () => [0, .3, .56, .78, .95].forEach(t => { tone(70, 42, .16, .5, 'sine', t); tone(64, 40, .14, .35, 'sine', t + .09); }) };
  const api = {
    use,
    body(k = 1) { crack(.34 * k); boom(.6 * k, 150, .24); if (k > .9) crack(.2, .03); },
    el(th, k = 1, last) { (EL[th] || EL.gold)(Math.min(1.4, .6 + k * .4), last); if (last) { boom(.75, 80, .7, .02); air(2500, 200, .7, .25, 'lowpass', 1, .03, .8); } },
    charge(th) { tone(80, 300, 1.12, .16, 'sawtooth', 0, .5, .9); air(200, 2600, 1.12, .12, 'bandpass', 2, 0, .5, .95); (CH[th] || CH.gold)(); },
    release() { boom(.55, 110, .4); air(700, 4200, .22, .34, 'bandpass', 1.5, 0, .6, .03); },
    whoosh(d = .2) { air(420, 2400, d + .08, .3, 'bandpass', 1.6, 0, .4, d * .8); }, toss(d = 1) { air(350, 1700, d * .5, .24, 'bandpass', 2.5, 0, .6, d * .3); air(1700, 300, d * .5, .2, 'bandpass', 2.5, d * .5, .6); },
    land(k = 1) { boom(.7 * k, 86, .5); air(900, 180, .28, .3 * k, 'lowpass', 1, .01, .4); for (let i = 0; i < 4; i++) air(R(1200, 3200), 900, .03, .1, 'bandpass', 2, R(.05, .3)); },
    wing() { const o = tone(R(118, 128), 124, .26, .09, 'sawtooth', 0, .2, .05), l = C.createOscillator(), g = C.createGain(); l.frequency.value = 42; g.gain.value = 26; l.connect(g).connect(o.frequency); l.start(); l.stop(now() + .3); air(700, 1100, .26, .08, 'bandpass', 3, 0, .2, .05); },
    count(i) { const f = [520, 520, 780][i] || 520; tone(f * 1.6, f, .07, .34, 'sine', 0, .4, .001); air(1800, 900, .03, .2, 'bandpass', 4); }, // 木魚
    result(r) { if (r == 0) { tone(392, 392, .16, .2, 'triangle'); tone(392, 392, .2, .2, 'triangle', .14); } else if (r == 2) [523, 659, 988].forEach((f, i) => tone(f, f, .2, .2, 'triangle', i * .07)); else [392, 330, 247].forEach((f, i) => tone(f, f * .98, .24, .2, 'triangle', i * .09)); },
    move(h) { if (h == 0) { boom(.7, 130, .3); crack(.35); } else if (h == 1) { air(3200, 6800, .06, .35, 'bandpass', 5); ring(1500, .22, .13, .04); crack(.4, .05); crack(.25, .16); } else { air(300, 2100, .34, .36, 'bandpass', 2, 0, .5, .2); tone(140, 420, .3, .16, 'triangle'); } },
    evade() { air(900, 4200, .16, .34, 'bandpass', 3, 0, .5, .05); tone(700, 1500, .13, .1, 'sine', .04); }, guard() { ring(420, .35, .2); boom(.35, 180, .16); },
    grind() { for (let i = 0; i < 9; i++) { air(R(1500, 2600), 1100, .04, .22, 'bandpass', 5, i * .045); tone(R(180, 240), 150, .05, .12, 'sawtooth', i * .045, .2); } },
    enter() { for (let i = 0; i < 12; i++) air(R(1800, 4200), 1500, .045, .13, 'bandpass', 2, i * .1 + R(0, .03)); tone(70, 110, 1.2, .16, 'sawtooth', 0, .5, .8); [0, .16].forEach(t => boom(.45, 95, .3, 1.15 + t)); },
    ko() { boom(.95, 120, .9); tone(620, 70, .8, .2, 'sawtooth', .04, .7); air(4000, 300, .8, .35, 'lowpass', 1, .02, .9); crack(.5); },
    win() { [[523, 0], [659, .13], [784, .26], [1047, .4], [784, .56], [1047, .68]].forEach(([f, t], i) => { const d = i == 5 ? .9 : .22; tone(f, f, d, .2, 'triangle', t, .7); tone(f / 2, f / 2, d, .12, 'square', t, .3); }); [0, .4, .68].forEach(t => boom(.4, 100, .3, t)); ring(1568, 1.1, .07, .7); },
    lose() { [[392, 0], [370, .22], [330, .44], [247, .7]].forEach(([f, t], i) => tone(f, f * .97, i == 3 ? 1 : .3, .2, 'triangle', t, .7)); boom(.4, 70, .8, .7); },
    themes: Object.keys(EL)
  };
  for (const k in LV) { const f = api[k]; api[k] = (...a) => { G = LV[k]; try { f(...a); } finally { G = 1; } }; }
  return api;
})();
window.Sfx = Sfx;
