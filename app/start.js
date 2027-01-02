'use strict';
(() => {
  const splash = document.getElementById('splash'), guide = document.getElementById('guide');
  // على الآيفون يُستعمل من أيقونته: تخزين المتصفح العادي مؤقت، وتخزين الأيقونة دائم.
  if (Raseed.ios && !Raseed.installed && !sessionStorage.getItem('browse')) guide.hidden = false;
  if (/FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|Snapchat/.test(navigator.userAgent)) {
    const box = document.getElementById('insafari'), copy = document.getElementById('copy');
    box.hidden = false; document.querySelector('#guide ol').before(box);
    copy.onclick = () => navigator.clipboard.writeText(location.href).then(() => { copy.textContent = 'تم النسخ'; });
  }
  document.getElementById('skip').onclick = () => { sessionStorage.setItem('browse', '1'); guide.hidden = true; };
  // أول فتح: تنزيل كل ما يلزم أولاً، ثم التشغيل من المحفوظ. بعدها يعمل دون شبكة.
  const run = () => { const s = document.createElement('script'); s.src = 'flutter_bootstrap.js'; document.body.append(s); Raseed.step('engine'); };
  const sw = navigator.serviceWorker, plain = !sw || !window.caches || !window.RaseedGet || /[?&]nosw/.test(location.search);
  const saved = async () => { for (const f of RaseedGet.first) if (!await caches.match(RaseedGet.key(f))) return false; return true; };
  if (plain) run();
  else (async () => {
    if (sw.controller && await saved().catch(() => true)) return run();
    const G = RaseedGet; let got = 0; const need = G.first.reduce((n, f) => n + G.sizeOf(f), 0);
    try {
      for (let round = 0; ; round++) {
        got = 0;
        try { await G.all(G.first, (n) => { got += n; Raseed.progress(got / need, got, need); }, 5); break; }
        catch (e) { console.warn('get', e); if (round > 40) throw e; Raseed.waiting(); await new Promise((ok) => setTimeout(ok, 3000)); }
      }
      Raseed.step('engine');
      const ready = new Promise((ok) => { if (sw.controller) ok(); else sw.addEventListener('controllerchange', ok, { once: true }); });
      await Raseed.keep(); await Promise.race([ready, new Promise((ok) => setTimeout(ok, 8000))]);
    } catch (e) { console.warn('first', e); }
    run();
  })();
  addEventListener('flutter-first-frame', () => { splash.style.opacity = '0'; setTimeout(() => splash.remove(), 260); });
})();
