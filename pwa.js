window.BFV = 'beetle-forest-v44';
// 安裝到桌面：Android 與電腦直接跳安裝視窗，iPhone／iPad 顯示操作步驟
{
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone, KEY = 'beetle-forest-install';
  if ('serviceWorker' in navigator) {
    const sw = navigator.serviceWorker, had = !!sw.controller; sw.register('sw.js').catch(() => { });
    // 從桌面切回來不會重新載入，所以回到遊戲時主動檢查更新；有新版就在選單畫面自動重新載入（存檔在本機，不受影響）
    let t0 = Date.now(); const chk = () => { if (document.hidden || Date.now() - t0 < 6e4) return; t0 = Date.now(); sw.getRegistration().then(r => r && r.update()).catch(() => { }); };
    document.addEventListener('visibilitychange', chk); setInterval(chk, 6e5); let go = 0;
    sw.addEventListener('controllerchange', () => { if (!had || go) return; go = 1; const id = setInterval(() => { if (!document.getElementById('nav').hidden && document.getElementById('dlg').hidden) { clearInterval(id); location.reload(); } }, 1500); });
  }
  if (app) navigator.storage?.persist?.().catch(() => { }); // 請瀏覽器不要自動清掉存檔
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1;
  let ask = null, later = 0; try { later = +localStorage.getItem(KEY) || 0; } catch (e) { }
  const bar = document.createElement('div'); bar.id = 'inst'; bar.hidden = true; bar.innerHTML = '<img src="icon-192.png" alt=""><p></p><button class="btn" data-y>安裝</button><button data-n aria-label="以後再說">✕</button>'; document.body.append(bar);
  const p = bar.querySelector('p'), y = bar.querySelector('[data-y]'), open = t => { if (app || Date.now() < later) return; p.textContent = t; bar.hidden = false; };
  bar.querySelector('[data-n]').onclick = () => { bar.hidden = true; try { localStorage.setItem(KEY, Date.now() + 7 * 864e5); } catch (e) { } };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; open('裝到桌面，沒有網路也能玩'); });
  addEventListener('appinstalled', () => { bar.hidden = true; });
  y.onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; bar.hidden = true; };
  if (ios) { y.hidden = true; open('按瀏覽器的「分享」，再選「加入主畫面」，就能裝到桌面。請先安裝再開始玩，存檔才會留在一起。'); }
  // 只在選單畫面顯示，採集和對戰時收起來
  new MutationObserver(() => bar.classList.toggle('off', document.getElementById('nav').hidden)).observe(document.getElementById('nav'), { attributes: true, attributeFilter: ['hidden'] });
}
