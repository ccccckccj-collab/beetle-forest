// 背景音樂：原創曲，用 Web Audio 即時合成，不需下載音檔
const Music = (() => {
  // 旋律：每小節 8 個八分音符，數字是距離主音的半音數，- 延長，. 休止
  const T = {
    home: { bpm: 84, key: 62, sw: .06, lead: 'pluck', chords: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14], [0, 4, 7], [4, 7, 11], [5, 9, 12], [7, 11, 14]],
      mel: '7 - 9 7 4 - 2 -|4 - 0 - . . 2 4|9 - 12 9 7 - 4 -|2 - - - . . 4 7|7 - 9 12 14 - 12 -|11 - 7 - . . 4 7|9 - 7 4 5 4 2 0|2 - - - . . . .|12 - 11 9 7 - 4 -|9 - 7 4 0 - - .|5 7 9 - 12 - 9 -|7 - - 4 2 - - .|4 5 7 - 12 - 7 -|11 - 9 7 4 - - .|9 7 5 4 2 - 7 -|0 - - - . . . .' },
    day: { bpm: 76, key: 67, sw: .1, lead: 'bell', chords: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]],
      mel: '4 . 7 . 9 - - .|. . 12 - 9 . 7 .|4 - - . . . 2 4|7 - - - . . . .|9 . 7 . 4 - - .|. . 5 - 9 . 12 .|9 - 7 . 4 . 2 .|2 - - - . . . .' },
    night: { bpm: 60, key: 64, sw: 0, lead: 'bell', dark: 1, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]],
      mel: '7 - - . . . 10 -|12 - - - . . . .|10 - 7 - . . 3 -|5 - - - . . . .|3 - - . 7 - - .|8 - 7 - 3 - - .|10 - - - 7 . 3 .|2 - - - . . . .' },
    battle: { bpm: 138, key: 57, sw: 0, lead: 'reed', drum: 1, chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5], [0, 3, 7], [3, 7, 10], [-4, 0, 3], [-5, -1, 2]],
      mel: '12 . 12 15 . 12 10 .|7 - - 10 12 - - .|8 . 8 12 . 15 12 .|10 - - 5 7 10 - .|12 . 12 15 . 17 19 .|15 - 12 - 10 12 15 -|12 . 8 . 7 8 12 .|11 - - - . 7 11 14|15 - 14 12 - 10 12 -|7 - . 7 10 12 15 -|12 - 8 - 3 8 12 -|14 - 10 - 5 10 14 -|15 15 . 12 15 . 17 .|19 - 15 - 12 10 7 -|8 10 12 - 15 12 8 .|11 - 7 - 11 - 14 -' },
    boss: { bpm: 152, key: 62, sw: 0, lead: 'reed', drum: 2, chords: [[0, 3, 7], [1, 5, 8], [0, 3, 7], [-2, 1, 5], [-4, 0, 3], [1, 5, 8], [-5, -1, 2], [-5, -1, 2]],
      mel: '0 . 0 3 . 0 7 .|8 - 7 5 - 1 5 -|7 . 7 12 . 10 7 .|5 - 3 1 - - . .|3 . 3 8 . 7 3 .|5 - 8 - 13 - 12 -|11 . 7 . 11 . 14 .|11 - - - 7 8 11 -|12 - - 15 14 12 7 -|13 - 12 8 - 5 8 -|12 . 15 . 19 - 15 -|13 - 10 - 5 - 1 -|8 8 . 12 8 . 3 .|13 13 . 17 13 . 8 .|14 - 11 - 7 11 14 -|11 - 7 - 11 12 14 -' },
    // 結算曲：it 是只在開頭奏一次的前奏小節數，之後從第 it 小節循環
    win: { bpm: 126, key: 62, sw: 0, lead: 'brass', drum: 3, it: 2, chords: [[0, 4, 7], [7, 11, 14], [0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14], [0, 4, 7], [5, 9, 12], [2, 5, 9], [7, 11, 14]],
      mel: '7 7 7 12 - - 7 -|14 14 14 19 - - - -|16 - 14 12 - 7 12 -|16 - 12 9 - - . .|17 - 16 14 - 12 9 -|14 - - 11 7 - . .|12 - 14 16 - 19 16 -|21 - 19 17 - 14 12 -|14 17 21 - 19 - 17 -|19 - - 14 11 - 14 .' },
    lose: { bpm: 63, key: 64, sw: 0, lead: 'pluck', dark: 1, it: 1, chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [5, 8, 12], [-5, -1, 2], [0, 3, 7], [3, 7, 10], [-4, 0, 3], [-5, -1, 2]],
      mel: '12 - 10 - 8 - 7 -|7 - - 3 0 - - .|. . 3 - 8 - 7 -|5 - - - 8 - 5 -|2 - - - . . . .|. . 7 - 12 - 10 -|7 - - 10 - - 3 -|8 - 7 - 3 - 0 -|-1 - - - . . . .' }
  };
  for (const k in T) { const t = T[k]; t.bars = t.mel.split('|').map(b => b.trim().split(/\s+/)); t.len = t.bars.length * 8; t.in = (t.it || 0) * 8; }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let C, out, comp, echo, nz, cur, bus, step = 0, next = 0, tm, live = false;

  function setup(ctx) {
    C = ctx; out = C.createGain(); out.gain.value = 0; comp = C.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 4; out.connect(comp).connect(C.destination);
    nz = C.createBuffer(1, C.sampleRate, C.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function newBus(name) { // 每首曲子自己的輸出與回音，換曲時可淡出
    const b = C.createGain(), e = C.createDelay(1.5), f = C.createGain(), l = C.createBiquadFilter(), w = C.createGain(); const q = 60 / T[name].bpm;
    e.delayTime.value = Math.min(1.4, q * .75); f.gain.value = T[name].drum ? .22 : .42; l.type = 'lowpass'; l.frequency.value = 2200; w.gain.value = T[name].drum ? .25 : .5;
    w.connect(e); e.connect(l); l.connect(f); f.connect(e); l.connect(b); b.connect(out); b.send = w; return b;
  }
  const env = (t, a, d, v, wet) => { const g = C.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(bus); if (wet) g.connect(bus.send); return g; };
  function osc(type, f, t, d, to, det = 0) { const o = C.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(t); o.stop(t + d + .05); return o; }
  const V = {
    pluck(f, t, d, v) { const D = .5 + d, g = env(t, .006, D, v, 1); osc('triangle', f, t, D, g); osc('sine', f * 2, t, D, env(t, .004, D * .4, v * .3, 1)); },
    bell(f, t, d, v) { const D = .9 + d; osc('sine', f, t, D, env(t, .004, D, v, 1)); osc('sine', f * 3.01, t, D * .3, env(t, .002, D * .3, v * .22, 1)); },
    reed(f, t, d, v) { const g = C.createGain(), l = C.createBiquadFilter(), D = Math.max(.14, d * .92); l.type = 'lowpass'; l.Q.value = 2; l.frequency.setValueAtTime(700, t); l.frequency.linearRampToValueAtTime(2600, t + .04); l.frequency.linearRampToValueAtTime(1300, t + D); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.setValueAtTime(v * .85, t + D * .7); g.gain.linearRampToValueAtTime(.0001, t + D); l.connect(g); g.connect(bus); g.connect(bus.send); osc('sawtooth', f, t, D, l, -5); osc('square', f, t, D, l, 6); },
    brass(f, t, d, v) { const g = C.createGain(), l = C.createBiquadFilter(), D = Math.max(.16, d * .94); l.type = 'lowpass'; l.Q.value = .8; l.frequency.setValueAtTime(500, t); l.frequency.linearRampToValueAtTime(3400, t + .05); l.frequency.linearRampToValueAtTime(1700, t + D); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.setValueAtTime(v * .8, t + D * .75); g.gain.linearRampToValueAtTime(.0001, t + D); l.connect(g); g.connect(bus); g.connect(bus.send); osc('sawtooth', f, t, D, l, -7); osc('sawtooth', f, t, D, l, 7); osc('triangle', f / 2, t, D, l); V.bell(f * 2, t, d * .5, v * .28); },
    pad(f, t, d, v) { const g = C.createGain(), l = C.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 850; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .35); g.gain.linearRampToValueAtTime(.0001, t + d * 1.15); l.connect(g).connect(bus); osc('triangle', f, t, d * 1.15, l, -6); osc('triangle', f, t, d * 1.15, l, 6); },
    bass(f, t, d, v) { const g = env(t, .008, d, v); osc('triangle', f, t, d, g); osc('sine', f, t, d, g); },
    drum(t, v, f = 92) { const g = env(t, .003, .34, v), o = osc('sine', f, t, .36, g); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + .22); V.noise(t, .05, v * .25, 700, 'lowpass'); },
    noise(t, d, v, f, type = 'highpass') { const s = C.createBufferSource(), q = C.createBiquadFilter(), g = env(t, .002, d, v); s.buffer = nz; q.type = type; q.frequency.value = f; s.connect(q).connect(g); s.start(t, Math.random() * .7, d + .05); }
  };

  function play1(t, n, q) { // 排一個八分音符；q 是八分音符秒數
    const S = T[cur], i = n < S.len ? n : S.in + (n - S.in) % (S.len - S.in), bar = i >> 3, k = i & 7, B = S.bars[bar], ch = S.chords[bar % S.chords.length], loop = Math.floor(n / S.len), K = S.key; t += k % 2 ? S.sw * q : 0;
    const x = B[k]; if (x != '.' && x != '-') { let d = 1, j = i + 1; while (d < 8 && j < S.len && S.bars[j >> 3][j & 7] == '-') d++, j++; if (S.drum || loop % 3 != 2 || bar % 4 < 2) V[S.lead](hz(K + +x + (S.lead == 'bell' ? 12 : S.lead == 'reed' || S.lead == 'brass' ? 0 : 12)), t, d * q, S.lead == 'brass' ? .085 : S.lead == 'reed' ? .1 : S.lead == 'bell' ? .15 : .17); }
    if (k == 0) ch.forEach(c => V.pad(hz(K + c - (S.dark ? 12 : 0)), t, q * 8, S.drum ? .035 : .06));
    if (S.drum) {
      const b = [0, 0, 12, 0, 0, 12, 7, 12][k]; V.bass(hz(K + ch[0] + b - (K > 60 ? 24 : 12)), t, q * .95, .2);
      const P = S.drum == 3 ? n < S.in ? [.8, .5, .5, 1, 0, 0, bar ? .7 : 0, bar ? .9 : 0] : [1, 0, .4, 0, .9, 0, .4, .5] : S.drum > 1 ? [1, 0, .6, .8, 0, .8, 1, .5] : [1, 0, 0, .7, .85, 0, .6, 0]; if (P[k]) V.drum(t, .5 * P[k], k == 4 || k == 6 ? 130 : 88);
      if (k == 2 || k == 6) V.noise(t, .12, .13, 1800); V.noise(t, .035, k % 2 ? .035 : .06, 7000); if (S.drum == 2) V.noise(t + q / 2, .03, .03, 7500);
      if (bar % 8 == 7 && k > 3) { V.drum(t, .45, 150 - k * 9); V.drum(t + q / 2, .35, 140 - k * 9); }
    } else {
      if (k % 4 == 0) V.bass(hz(K + ch[k ? 2 : 0] - 24 + (K < 60 ? 12 : 0)), t, q * 3.4, .17);
      if (!S.dark || k % 2 == 0) V.pluck(hz(K + ch[[0, 1, 2, 1, 0, 2, 1, 2][k]] + (S.dark ? 0 : k == 5 ? 12 : 0)), t, q * .8, S.dark ? .045 : .055);
      if (cur == 'home' && k % 2) V.noise(t, .04, .018, 6500); if (cur == 'home' && (k == 0 || k == 5)) V.drum(t, .1, 80);
    }
  }
  const tick = () => { if (!live || !cur || C.state != 'running') return; const q = 30 / T[cur].bpm; if (next < C.currentTime - .1) next = C.currentTime + .08; while (next < C.currentTime + .45) { play1(next, step++, q); next += q; } };
  return {
    on(ctx, yes) { if (!C) setup(ctx); if (yes == live) return; live = yes; const g = out.gain, t = C.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(yes ? .85 : 0, t + (yes ? .8 : .25)); if (yes && !tm) tm = setInterval(tick, 120); if (!yes) { clearInterval(tm); tm = 0; } },
    play(k) { if (!C || k == cur) return; const t = C.currentTime; if (bus) { const b = bus; b.gain.setValueAtTime(1, t); b.gain.linearRampToValueAtTime(0, t + (T[k].it ? .35 : .9)); setTimeout(() => b.disconnect(), 3000); } cur = k; bus = newBus(k); step = 0; next = t + (T[k].it ? .15 : .35); },
    get now() { return live ? cur : ''; },
    // 測試用：離線算出一段
    render(ctx, k, sec) { const o = C; setup(ctx); out.gain.value = .85; cur = k; bus = newBus(k); const q = 30 / T[k].bpm; for (let n = 0; n * q < sec; n++) play1(.05 + n * q, n, q); }
  };
})();
window.Music = Music;
