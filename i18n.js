// 語言：遊戲程式一律用中文輸出，這裡在畫面更新時把文字換成日文或英文，切換語言時再用記下的原文重換一次
const I18N = (() => {
  const C = /[\u3400-\u9fff]/, L = { ja: { m: new Map(), p: [] }, en: { m: new Map(), p: [] } }, src = new WeakMap(), out = new WeakMap(); let lang = 'zh', memo = new Map(), keys = null;
  const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function add(l, k, v) { if (/\{\d\}/.test(k)) { const id = [], w = k.replace(/\{\d\}|\s/g, '').length, any = w > 2 ? '([^]*?)' : '([^，、。；]*?)'; L[l].p.push({ w, r: new RegExp('^' + k.split(/(\{\d\})/).map(s => /^\{\d\}$/.test(s) ? (id.push(s[1]), any) : rx(s)).join('') + '$'), id, v }); } else L[l].m.set(k, v); }
  const LV = [/^([^（：。，]{1,8}：)/, /([（）])/, /(：)/, /([。；！？])/, /([，、・／])/, /(\s+)/];
  const PUNC = [[/（/g, ' ('], [/）/g, ')'], [/，|、/g, ', '], [/。/g, '. '], [/：/g, ': '], [/；/g, '; '], [/！/g, '! '], [/？/g, '?'], [/／/g, '/'], [/・/g, ' · '], [/　/g, ' ']];
  const fin = s => lang == 'en' ? PUNC.reduce((t, [a, b]) => t.replace(a, b), s) : s;
  function tr(s, dep = 0) {
    if (lang == 'zh' || !s) return s; if (!C.test(s)) return fin(s); if (memo.has(s)) return memo.get(s); const T = L[lang], a = s.match(/^\s*/)[0], z = s.match(/\s*$/)[0], k = s.trim(); let r = T.m.get(k);
    if (r == null && dep < 12) for (const p of T.p) { const m = p.r.exec(k); if (m) { r = p.v.replace(/\{(\d)\}/g, (_, d) => tr(m[p.id.indexOf(d) + 1] || '', dep + 1).trim()); break; } }
    if (r == null && dep < 12) for (const [i, x] of LV.entries()) { const q = k.split(x); if (q.length < 2) continue; r = fin(q.map(y => C.test(y) ? tr(y, dep + 1) : y).join('')); break; } // 先拆括號，再依標點由大到小拆
    if (r == null) { keys = keys || [...T.m.keys()].sort((x, y) => y.length - x.length); r = ''; let i = 0; while (i < k.length) { const h = C.test(k[i]) && keys.find(x => k.startsWith(x, i)); if (h) { const v = T.m.get(h); r += (lang == 'en' && /\w$/.test(r) ? ' ' : '') + v; i += h.length; if (lang == 'en' && C.test(k[i] || '')) r += ' '; } else r += k[i++]; } if (window.__miss && C.test(r) && lang == 'en') window.__miss.add(k); }
    r = a + (lang == 'en' && C.test(r) == false ? fin(r) : r) + z; if (memo.size > 6000) memo.clear(); memo.set(s, r); return r;
  }
  const raw = n => (n.nodeType == 3 ? n.parentElement : n)?.closest('[data-raw],textarea,script,style'), AT = ['aria-label', 'placeholder'];
  function text(n) { if (out.get(n) === n.data && n.data !== undefined && src.has(n)) { const v = tr(src.get(n)); if (v !== n.data) { out.set(n, v); n.data = v; } return; } if (!C.test(n.data) && !/[／（）：，]/.test(n.data) || raw(n)) return; const s = n.data, v = tr(s); src.set(n, s); out.set(n, v); if (v !== s) n.data = v; }
  function el(e) { for (const a of AT) if (e.hasAttribute(a)) { const m = src.get(e) || {}, v = e.getAttribute(a); if (m['>' + a] !== v) m[a] = v; if (C.test(m[a]) && !raw(e)) { const t = tr(m[a]); m['>' + a] = t; src.set(e, m); if (t !== v) e.setAttribute(a, t); } } }
  function walk(n) { if (n.nodeType == 3) return text(n); if (n.nodeType != 1) return; el(n); const w = document.createTreeWalker(n, 5); let q; const A = []; while (q = w.nextNode()) A.push(q); A.forEach(x => x.nodeType == 3 ? text(x) : el(x)); }
  new MutationObserver(M => { if (lang == 'zh') return; for (const m of M) m.type == 'childList' ? m.addedNodes.forEach(walk) : m.type == 'attributes' ? el(m.target) : text(m.target); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: AT });
  return {
    get lang() { return lang; }, tr, guess() { const l = (navigator.language || 'zh').slice(0, 2); return l == 'zh' || l == 'ja' ? l : 'en'; },
    ui(t) { for (const q of t.split('\n')) { const [k, e, j] = q.split('|'); if (k && j != null) { add('en', k, e); add('ja', k, j); } } },
    sp(l, t) { for (const q of t.trim().split('\n')) { const [id, ...v] = q.split('|'), D = SP[id]; if (!D) continue; [D.zh, D.from, D.sk.n, D.sk.txt, D.fact].forEach((k, i) => v[i] && L[l].m.set(k, v[i])); } },
    set(l) { if (!L[l]) l = 'zh'; lang = l; memo.clear(); keys = null; for (const k in L) L[k].p.sort((a, b) => b.w - a.w); document.documentElement.lang = { zh: 'zh-Hant', ja: 'ja', en: 'en' }[l]; walk(document.body); }
  };
})();
