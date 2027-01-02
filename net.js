// 線上服務（Firebase REST）：帳號、雲端存檔、玩家配對。FBASE 兩格填好才會啟用；網頁用的 apiKey 本來就是公開識別碼，權限由資料庫規則把關
const FBASE = { key: 'AIzaSyD3RY74cRhKLMJThs2DNBRpqFWT76j0-xo', url: 'https://beetle-forest-default-rtdb.firebaseio.com' };
const Net = (() => {
  const KEY = 'beetle-forest-acct', T0 = window.__FB || {}, cfg = { key: T0.key || FBASE.key, url: (T0.url || FBASE.url).replace(/\/$/, ''), id: T0.id || 'https://identitytoolkit.googleapis.com/v1', tk: T0.tk || 'https://securetoken.googleapis.com/v1' };
  let A = null, tok = '', exp = 0; try { A = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
  const keep = () => { try { A ? localStorage.setItem(KEY, JSON.stringify(A)) : localStorage.removeItem(KEY); } catch (e) { } };
  const wait = ms => new Promise(r => setTimeout(r, ms)), err = c => Object.assign(new Error(c), { code: c });
  async function http(u, o = {}) { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); let r, d; try { r = await fetch(u, { ...o, signal: c.signal }); d = await r.json().catch(() => null); } catch (e) { throw err('NET'); } finally { clearTimeout(t); } if (!r.ok) throw err(r.status == 401 || r.status == 403 ? 'DENY' : String(d?.error?.message || d?.error || r.status).split(' ')[0]); return d; }
  const post = (u, b) => http(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }), idt = (m, b) => post(`${cfg.id}/accounts:${m}?key=${cfg.key}`, b);
  const got = (d, mail) => { tok = d.idToken; exp = Date.now() + (+d.expiresIn - 120) * 1000; A = { ...(A?.uid == d.localId ? A : {}), uid: d.localId, mail, rt: d.refreshToken }; keep(); return A; };
  async function auth() {
    if (!A) throw err('OUT'); if (tok && Date.now() < exp) return tok;
    try { const d = await http(`${cfg.tk}/token?key=${cfg.key}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(A.rt)}` }); tok = d.id_token; exp = Date.now() + (+d.expires_in - 120) * 1000; A.rt = d.refresh_token; keep(); return tok; }
    catch (e) { if (['TOKEN_EXPIRED', 'USER_DISABLED', 'USER_NOT_FOUND', 'INVALID_REFRESH_TOKEN'].includes(e.code)) { A = null; keep(); throw err('OUT'); } throw e; }
  }
  const db = async (m, p, v, qs = '') => http(`${cfg.url}/${p}.json?auth=${await auth()}${qs}`, { method: m, ...(v === undefined ? {} : { body: JSON.stringify(v) }) });
  const N = {
    on: !!(cfg.key && cfg.url), wait, me: () => A, set(o) { if (A) { Object.assign(A, o); keep(); } },
    up: async (mail, password) => got(await idt('signUp', { email: mail, password, returnSecureToken: true }), mail),
    in: async (mail, password) => got(await idt('signInWithPassword', { email: mail, password, returnSecureToken: true }), mail),
    reset: mail => idt('sendOobCode', { requestType: 'PASSWORD_RESET', email: mail }),
    out() { A = null; tok = ''; keep(); },
    async del() { const t = await auth(); await db('DELETE', `saves/${A.uid}`); await db('DELETE', `queue/${A.uid}`).catch(() => { }); await idt('delete', { idToken: t }); N.out(); },
    get: p => db('GET', p), put: (p, v) => db('PUT', p, v), rm: p => db('DELETE', p),
    saveT: () => db('GET', `saves/${A.uid}/t`), pull: () => db('GET', `saves/${A.uid}`),
    async push(d) { const t = Date.now(); N.set({ pend: [...(A.pend || []), t].slice(-6) }); await db('PUT', `saves/${A.uid}`, { t, d }); N.set({ last: t }); return t; },
    hash: async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join(''),
    // 玩家競標：時間一律以伺服器為準。clock 寫入後會傳回伺服器時間，用來校正這台裝置的時鐘
    off: 0, now: () => Date.now() + N.off, async clock() { const a = Date.now(), t = await db('PUT', `clock/${A.uid}`, { '.sv': 'timestamp' }); if (t > 0) N.off = t - (a + Date.now()) / 2; },
    aucs: () => db('GET', 'auc', undefined, '&orderBy=%22t%22&limitToLast=150'), auc1: id => db('GET', `auc/${id}`),
    aucPut: (id, o) => db('PUT', `auc/${id}`, { ...o, u: A.uid, t: { '.sv': 'timestamp' } }), aucBid: (id, name, p) => db('PUT', `auc/${id}/top`, { u: A.uid, n: name, p, t: { '.sv': 'timestamp' } }), aucMark: (id, k) => db('PUT', `auc/${id}/${k}`, 1), aucDel: id => db('DELETE', `auc/${id}`),
    // 玩家市場（鑽石）：mkt 是定價販售，bid 是競標。出價時同時寫入最高價與出價紀錄，規則保證兩者一致
    mList: q => db('GET', q, undefined, '&orderBy=%22t%22&limitToLast=150'), mGet: (q, id) => db('GET', `${q}/${id}`), mPut: (q, id, o) => db('PUT', `${q}/${id}`, { ...o, u: A.uid, t: { '.sv': 'timestamp' } }), mMark: (q, id, k) => db('PUT', `${q}/${id}/${k}`, 1), mDel: (q, id) => db('DELETE', `${q}/${id}`),
    mBuy: (id, name) => db('PUT', `mkt/${id}/buy`, { u: A.uid, n: name, t: { '.sv': 'timestamp' } }),
    mBid(id, name, p) { const k = Date.now().toString(36) + Math.random().toString(36).slice(2, 6).padEnd(4, '0'), o = { u: A.uid, n: name, p, t: { '.sv': 'timestamp' } }; return db('PATCH', `bid/${id}`, { top: { ...o, k }, [`h/${k}`]: o }); },
    // 排行榜
    rankTop: (k, s, c) => db('GET', `rank/${k}/${s}`, undefined, `&orderBy=%22s%22&limitToLast=${c}`), rankNear: (k, s, v, up) => db('GET', `rank/${k}/${s}`, undefined, `&orderBy=%22s%22&${up ? `startAt=${v}&limitToFirst` : `endAt=${v}&limitToLast`}=12`),
    rlOld: d => db('GET', 'rlx', undefined, `&orderBy=%22%24key%22&endAt=%22${d}%22&limitToFirst=3`),
    // 配對：每個人都排進 queue；uid 較大的一方先把自己標成 x（不能再被別人選），再去認領 uid 較小的對手。規則保證 m 只能寫一次
    async match(pay, pw, live) {
      const ver = p => (/"r":(\d+)/.exec(p) || [])[1]; // 能力公式的版本不同就不配在一起
      const u = A.uid, q = `queue/${u}`, enter = () => db('PUT', q, { t: { '.sv': 'timestamp' }, pw, p: pay }); await enter(); const t0 = Date.now(); let bad = 0;
      try {
        while (live()) {
          await wait(1600 + Math.random() * 900); if (!live()) break;
          try {
            await db('PUT', q + '/t', { '.sv': 'timestamp' }); const Q = await db('GET', 'queue') || {}, me = Q[u]; bad = 0; if (!me || !me.p) { await enter(); continue; }
            if (me.m) { if (me.m != 'x') { const R = await db('GET', `rooms/${me.m}`).catch(() => null); if (R && R.a == u && R.pa === pay) { await db('DELETE', q); return { r: me.m, s: 'a', o: R.pb, u: R.b }; } } await db('DELETE', q); await enter(); continue; }
            for (const k in Q) if (Q[k]?.t < me.t - 9e4) db('DELETE', `queue/${k}`).catch(() => { });
            const old = Date.now() - t0 > 12000, L = Object.entries(Q).filter(([k, v]) => k < u && v?.p && !v.m && ver(v.p) == ver(pay) && v.t > me.t - 15000 && (old || Math.max(v.pw, pw) / Math.min(v.pw, pw) < 1.3)).sort((a, b) => Math.abs(a[1].pw - pw) - Math.abs(b[1].pw - pw)); if (!L.length) continue;
            try { await db('PUT', q + '/m', 'x'); } catch (e) { continue; } // 剛好被別人選走，下一圈會看到房號
            const [k, v] = L[0], r = u.slice(0, 10) + Date.now().toString(36); let ok = false;
            try { await db('PUT', `rooms/${r}`, { a: k, b: u, pa: v.p, pb: pay, t: { '.sv': 'timestamp' } }); await db('PUT', `queue/${k}/m`, r); ok = true; } catch (e) { db('DELETE', `rooms/${r}`).catch(() => { }); }
            await db('DELETE', q); if (ok) return { r, s: 'b', o: v.p, u: k }; await enter();
          } catch (e) { if (e.code == 'OUT' || ++bad > 5) throw e; }
        }
      } catch (e) { db('DELETE', q).catch(() => { }); throw e; }
      db('DELETE', q).catch(() => { }); return null;
    },
    // 一回合：先交換雜湊，再公開出拳，誰都不能看完對方再決定。傳回 {o: 對手的拳, seed}
    async turn(R, n, h, live, t0 = Date.now(), max = 60000, tell = () => { }) { // t0：這回合開始的時間；max：從回合開始最多等對手多久
      const o = R.s == 'a' ? 'b' : 'a', salt = [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join(''), mine = `${h}:${salt}`;
      const put = async (p, v) => { for (let i = 0; ; i++) try { return await db('PUT', p, v); } catch (e) { if (e.code == 'DENY' && i && await db('GET', p).catch(() => 0) === v) return; if (i > 5) throw err('NET'); await wait(900); } };
      let at = t0, late = 0; const beat = g => { if (Date.now() - at > g) late = 1; at = Date.now(); }, lim = max / 2.5 + 8000; // 兩步之間隔太久，代表自己的遊戲被切到背景
      const see = async (p, t, ms) => { let ok = Date.now(); while (live()) { beat(lim); tell(Math.ceil((t + ms - Date.now()) / 1000)); try { const x = await db('GET', `rooms/${R.r}`); ok = Date.now(); if (!x) throw err(late ? 'LATE' : 'LEFT'); if (x.q?.[o] == 1 && (late || p == 'c' && x.c?.[n]?.[o])) throw err('LATE'); if (x[p]?.[n]?.[o]) return x[p][n][o]; if (x.q?.[o]) throw err(x.q[o] == 2 ? 'GAVE' : 'LEFT'); } catch (e) { if (['LEFT', 'GAVE', 'OUT', 'LATE'].includes(e.code)) throw e; if (e.code == 'DENY') throw err(late ? 'LATE' : 'LEFT'); if (Date.now() - ok > 25000) throw err('NET'); } if (Date.now() - at > lim) continue; if (Date.now() - t > ms) throw err('LEFT'); await wait(800); } throw err('QUIT'); };
      beat(lim); await put(`rooms/${R.r}/c/${n}/${R.s}`, await N.hash(mine)); const c = await see('c', t0, max); await put(`rooms/${R.r}/v/${n}/${R.s}`, mine); beat(lim); const v = await see('v', Date.now(), 20000);
      if (typeof v != 'string' || !/^[0-3]:[0-9a-f]{24}$/.test(v) || await N.hash(v) !== c) throw err('CHEAT');
      const s = await N.hash(R.s == 'a' ? mine + v : v + mine); return { o: +v[0], seed: parseInt(s.slice(0, 8), 16) };
    },
    async leave(R, v = 1) { // v：1 離開，2 投降
      const o = R.s == 'a' ? 'b' : 'a'; try { const x = await db('GET', `rooms/${R.r}/q/${o}`); if (x) await db('DELETE', `rooms/${R.r}`); else try { await db('PUT', `rooms/${R.r}/q/${R.s}`, v); } catch (e) { if (v != 1 && e.code == 'DENY') await db('PUT', `rooms/${R.r}/q/${R.s}`, 1); } } catch (e) { } }
  };
  return N;
})();
