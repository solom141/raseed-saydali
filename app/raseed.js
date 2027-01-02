// ما يحتاجه التطبيق من المتصفح: المشاركة، معاينة PDF، صوت القارئ، والتحديث.
'use strict';
(() => {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const base = new URL('.', document.baseURI).href;

  // الحركة أولاً: دقة الرسم القصوى (3 أضعاف) تزيد كل إطار ولا تلاحظها العين.
  // الهاتف الذي يتأخر مع ذلك ينتقل إلى ضعفين من الفتحة التالية.
  const real = window.devicePixelRatio, LIGHT = 'raseed_light';
  const cap = localStorage.getItem(LIGHT) ? 2 : 2.5;
  if (real > cap) Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => cap });
  function judge() {
    let on = false, last = 0, n = 0, late = 0, until = 0;
    const tick = (t) => {
      if (t > until) { on = false; return; }
      const d = t - last; last = t;
      if (d < 200) { n++; if (d > 42) late++; }
      if (n >= 400) { removeEventListener('touchmove', move); if (late / n > .12) localStorage.setItem(LIGHT, '1'); return; }
      requestAnimationFrame(tick);
    };
    const move = () => { until = performance.now() + 500; if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); } };
    addEventListener('touchmove', move, { passive: true });
  }
  if (real > 2 && !localStorage.getItem(LIGHT)) addEventListener('flutter-first-frame', () => setTimeout(judge, 3000));
  const el = (tag, css, text) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text) e.textContent = text; return e; };
  const button = (text, css, onclick) => { const b = el('button', 'font:700 17px RaseedUI,sans-serif;border:0;border-radius:16px;min-height:52px;padding:0 22px;cursor:pointer;' + css, text); b.onclick = onclick; return b; };

  // آيفون يسمح بالمشاركة بعد لمسة مباشرة فقط: إن طال تجهيز الملف تُطلب لمسة أخرى.
  function askTap(title, label, run) {
    return new Promise((done) => {
      const back = el('div', 'position:fixed;inset:0;z-index:99998;background:rgba(6,20,34,.5);display:flex;align-items:flex-end;direction:rtl');
      const box = el('div', 'background:#fff;width:100%;border-radius:26px 26px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom));display:grid;gap:12px;font:700 18px RaseedUI,sans-serif;color:#0D1220;text-align:center');
      const close = (v) => { back.remove(); done(v); };
      box.append(el('div', 'padding:4px 0 6px;overflow-wrap:anywhere', title),
        button(label, 'background:#0F766E;color:#fff', () => run().then(() => close(true), (e) => close(e && e.name === 'AbortError'))),
        button('إلغاء', 'background:#EEF2F5;color:#0D1220', () => close(true)));
      back.append(box); document.body.append(back);
    });
  }

  async function share(bytes, name, mime, text) {
    const file = new File([bytes], name, { type: mime });
    const data = { files: [file] };
    if (text) data.text = text;
    if (!navigator.canShare || !navigator.canShare(data)) return ios ? false : save(bytes, name, mime);
    try { await navigator.share(data); return true; } catch (e) {
      if (e && e.name === 'AbortError') return true;
      if (e && e.name === 'NotAllowedError') return askTap(name, 'مشاركة الملف', () => navigator.share(data));
      return false;
    }
  }

  async function save(bytes, name, mime) {
    // على الآيفون: «حفظ في الملفات» من نافذة المشاركة.
    if (ios) return share(bytes, name, mime);
    const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
    const a = el('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return true;
  }

  let pdfjs;
  async function showPdf(bytes, name) {
    const copy = bytes.slice();
    const view = el('div', 'position:fixed;inset:0;z-index:99990;background:#DDE6EA;display:flex;flex-direction:column;direction:rtl');
    const bar = el('div', 'display:flex;align-items:center;gap:10px;background:#fff;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;box-shadow:0 2px 12px rgba(6,40,66,.14);font:700 15px RaseedUI,sans-serif;color:#0D1220');
    const pages = el('div', 'flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px 10px calc(20px + env(safe-area-inset-bottom));display:grid;gap:12px;justify-items:center;align-content:start');
    const wait = el('div', 'font:700 16px RaseedUI,sans-serif;color:#47566A;padding:60px 0', 'جارٍ فتح الملف…');
    pages.append(wait);
    const close = () => { view.remove(); removeEventListener('popstate', close); };
    bar.append(button('إغلاق', 'background:#EEF2F5;color:#0D1220;min-height:44px;font-size:15px;padding:0 16px', close),
      el('div', 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center', name.replace(/\.pdf$/i, '')),
      button('مشاركة', 'background:#0F766E;color:#fff;min-height:44px;font-size:15px;padding:0 16px', () => share(copy, name, 'application/pdf')));
    view.append(bar, pages); document.body.append(view);
    try {
      if (!pdfjs) { pdfjs = await import(base + 'vendor/pdf.min.mjs'); pdfjs.GlobalWorkerOptions.workerSrc = base + 'vendor/pdf.worker.min.mjs'; }
      const doc = await pdfjs.getDocument({ data: bytes.slice(), isEvalSupported: false }).promise;
      wait.remove();
      const width = Math.min(pages.clientWidth - 20, 900);
      for (let i = 1; i <= doc.numPages && view.isConnected; i++) {
        const page = await doc.getPage(i), one = page.getViewport({ scale: 1 });
        const c = el('canvas', `width:${width}px;direction:ltr;background:#fff;border-radius:6px;box-shadow:0 4px 18px rgba(6,40,66,.16)`);
        // الآيفون يحدّ مساحة الرسم: دقة كافية للتكبير دون تجاوزها.
        const vp = page.getViewport({ scale: Math.min((width / one.width) * Math.max(devicePixelRatio, 2), 3) });
        c.width = vp.width; c.height = vp.height; pages.append(c);
        await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      }
      return true;
    } catch (e) { console.warn('pdf', e); close(); return share(copy, name, 'application/pdf'); }
  }

  // قاعدة البيانات لنسخة واحدة. من يُفتح أخيراً يطلبها، والسابقة تتركها فوراً.
  let pass = () => {};
  try {
    const me = Math.random(), line = new BroadcastChannel('raseed-one');
    line.onmessage = (e) => { if (e.data !== me) { line.close(); document.documentElement.innerHTML = ''; location.replace(base + 'idle.html'); } };
    pass = () => line.postMessage(me); pass();
  } catch (_) {}
  const TRY = 'raseed_retry';
  // تعذّر البدء: إعادة واحدة تلقائية، ثم زر وسبب مختصر بدل الانتظار بلا نهاية.
  function failed(why) {
    if (!document.getElementById('splash')) return;
    if (!sessionStorage.getItem(TRY)) { sessionStorage.setItem(TRY, '1'); location.reload(); return; }
    const box = document.getElementById('slow'); if (!box || box.dataset.failed) return; box.dataset.failed = '1';
    box.textContent = 'تعذّر فتح التطبيق. أغلقه بالكامل من شاشة التطبيقات المفتوحة ثم افتحه، أو اضغط إعادة المحاولة. بياناتك محفوظة.';
    const b = document.createElement('button'); b.id = 'again'; b.textContent = 'إعادة المحاولة'; b.onclick = () => location.reload();
    const s = document.createElement('small'); s.textContent = String(why).slice(0, 160); s.dir = 'ltr';
    // الملف ممسوك ولا يُترك: ملف جديد تُنزَّل فيه بيانات الخادم، والقديم يبقى كما هو.
    const n = document.createElement('button'); n.id = 'fresh'; n.textContent = 'الدخول ببيانات الخادم'; let sure = false;
    n.onclick = () => {
      if (!sure) { sure = true; n.textContent = 'تأكيد الدخول ببيانات الخادم'; s.dir = 'rtl'; s.textContent = 'ستسجّل الدخول من جديد وتنزل بياناتك المرفوعة. ما لم يُرفع يبقى محفوظاً على هذا الهاتف ولا يظهر الآن.'; return; }
      localStorage.setItem('raseed_db', String(Date.now())); sessionStorage.removeItem(TRY); location.reload();
    };
    box.after(b, n, s);
  }
  // مراقبة الفتح من أوله. التنزيل لا ينتهي وقته: يكمل مهما طال. بعده مهلة قصيرة.
  let stage = 'page', moved = performance.now(), opened = false;
  const say = (t) => { const e = document.getElementById('slow'); if (e && !e.dataset.failed) e.textContent = t; };
  const mb = (n) => (n / 1e6).toFixed(1);
  let shown = -1, quiet = 0;
  function step(name) { stage = name; moved = performance.now(); if (name !== 'download') { const b = document.querySelector('#splash .bar'); if (b) b.classList.remove('real'); } }
  function progress(part, got, need) {
    const p = Math.max(0, Math.min(1, part)); stage = 'download'; moved = performance.now();
    const b = document.querySelector('#splash .bar'); if (b) { b.classList.add('real'); b.firstElementChild.style.width = (p * 100).toFixed(1) + '%'; }
    const now = mb(got); if (now === shown && !quiet) return; shown = now; quiet = 0;
    say('جارٍ تنزيل التطبيق لأول مرة ' + Math.floor(p * 100) + '%\n' + now + ' من ' + mb(need) + ' ميغابايت\nإن انقطع الإنترنت يكمل من مكانه');
  }
  function waiting() { quiet = 1; say(navigator.onLine === false ? 'لا يوجد اتصال بالإنترنت\nيكمل التنزيل تلقائياً عند عودته' : 'الاتصال ضعيف جداً الآن\nنعيد المحاولة، وما نُزّل محفوظ'); }
  const watch = setInterval(() => {
    if (opened) return clearInterval(watch);
    const still = (performance.now() - moved) / 1000;
    if (stage === 'download') { if (still > 12 && !quiet) waiting(); return; }
    if (still > 5) say('جارٍ فتح التطبيق');
    if (still > 25) { clearInterval(watch); failed('timeout: ' + stage); }
  }, 1000);
  addEventListener('flutter-first-frame', () => { opened = true; clearInterval(watch); sessionStorage.removeItem(TRY); keep().then(() => navigator.serviceWorker && navigator.serviceWorker.ready).then((g) => g && g.active && setTimeout(() => g.active.postMessage('rest'), 4000)); });
  let kept = null;
  const keep = () => kept = kept || (async () => {
    if (!('serviceWorker' in navigator) || /[?&]nosw/.test(location.search)) return;
    try { await navigator.serviceWorker.register(base + 'sw.js'); } catch (e) { console.warn('sw', e); }
  })();
  // لا تظهر الشاشة الأولى؟ يُطلب التصليح مع ذلك.
  setTimeout(() => { if (navigator.serviceWorker && navigator.serviceWorker.controller) keep(); }, 8000);

  // تطبيق لا صفحة: لا تكبير. محرك Flutter يضع إطار عرض يسمح به، فيُعاد هنا.
  const VIEW = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
  const fixView = () => { for (const m of document.querySelectorAll('meta[name=viewport]')) if (m.content !== VIEW) m.content = VIEW; };
  new MutationObserver(fixView).observe(document.head, { childList: true }); fixView();
  for (const e of ['gesturestart', 'gesturechange']) document.addEventListener(e, (x) => x.preventDefault(), { passive: false });

  // صوت القارئ: مقطع قصير يُشغَّل مع كل مسحة. يأذن له سفاري بلمسة واحدة ثم يبقى
  // مأذوناً، ويُسمع مع زر الصامت، ولا يُظهر شريط الموسيقى لقصره. أما AudioContext فيعدّه صوت
  // خلفية ويكتمه، فهو هنا بديل فقط.
  let clips = null, turn = 0, armed = false, blessed = false, audio = null;
  function wav() {
    // صمت قصير قبل النغمة وبعدها: بدء مكبر الصوت وإيقافه لا يقتطعان منها.
    const rate = 22050, lead = .03, beep = .13, n = Math.round(rate * .4), d = new DataView(new ArrayBuffer(44 + n * 2));
    const s = (o, t) => [...t].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
    s(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, rate, true); d.setUint32(28, rate * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); s(36, 'data'); d.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const t = i / rate - lead, v = t < 0 || t > beep ? 0 : Math.min(1, t / .003, (beep - t) / .015);
      d.setInt16(44 + i * 2, (Math.sin(2 * Math.PI * 2600 * t) >= 0 ? 15000 : -15000) * v, true);
    }
    return new Blob([d.buffer], { type: 'audio/wav' });
  }
  function load() {
    if (clips) return; const url = URL.createObjectURL(wav());
    clips = [0, 1].map(() => { const a = new Audio(); a.preload = 'auto'; a.src = url; a.load(); return a; });
  }
  // داخل لمسة: يُؤذن للمقطعين دون أن يُسمعا. التشغيل المكتوم مسموح دون لمسة أيضاً،
  // فلا يُعدّ إذناً إلا مع رفع الإصبع أو النقر، لا مع pointerup.
  function bless(e) {
    if (!armed || blessed) return; load(); const sure = e.type !== 'pointerup'; let left = clips.length;
    for (const a of clips) { if (!a.paused && !a.muted) continue; a.muted = true; a.play().then(() => { a.pause(); a.currentTime = 0; a.muted = false; if (sure && --left === 0) blessed = true; }, () => { a.muted = false; }); }
  }
  function arm(on) { armed = on; if (on) load(); }
  for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, bless, { capture: true, passive: true });
  async function tone() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state !== 'running') await audio.resume();
      const t = audio.currentTime + .005, o = audio.createOscillator(), g = audio.createGain();
      o.type = 'square'; o.frequency.value = 2600; g.gain.setValueAtTime(.28, t); g.gain.setValueAtTime(.28, t + .085); g.gain.linearRampToValueAtTime(0, t + .1);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .11);
      setTimeout(() => audio.suspend().catch(() => {}), 600);
    } catch (_) {}
  }
  async function beep() {
    load(); const a = clips[turn++ % clips.length];
    try { a.pause(); a.muted = false; a.currentTime = 0; await a.play(); } catch (e) { console.warn('beep', e && e.name); tone(); }
  }

  // إشعارات النظام: على الآيفون بعد إضافة التطبيق إلى الشاشة الرئيسية فقط.
  const canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const pushState = () => canPush ? Notification.permission : 'unsupported';
  // يُستدعى من ضغطة زر مباشرة، فالمتصفح لا يسأل دونها.
  const askPush = async () => { if (!canPush) return 'unsupported'; try { return await Notification.requestPermission(); } catch (_) { return pushState(); } };
  const bytes = (b) => Uint8Array.from(atob(b.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  // مفتاح الخادم العام. دونه (بلا إنترنت) لا يُعرض التفعيل أصلاً.
  const pushKey = async (url) => { try { const r = await fetch(url); return r.ok ? (await r.json()).key || null : null; } catch (_) { return null; } };
  async function subscribe(url) {
    if (pushState() !== 'granted') return null;
    const key = await pushKey(url); if (!key) return null;
    const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription(); const k = bytes(key);
    if (sub) { const old = sub.options && sub.options.applicationServerKey; if (old && String(new Uint8Array(old)) !== String(k)) { await sub.unsubscribe(); sub = null; } }
    sub = sub || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
    const j = sub.toJSON(); return 'web:' + btoa(JSON.stringify({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function unsubscribe() { try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (_) {} }
  async function notify(title, body, data) {
    if (pushState() !== 'granted') return;
    try { await (await navigator.serviceWorker.ready).showNotification(title, { body, data, icon: base + 'icons/icon-192.png', lang: 'ar', dir: 'rtl' }); } catch (_) {}
  }
  // الضغط على إشعار: من sw.js، أو من عنوان الفتح إن كان التطبيق مغلقاً.
  let tapped = null, onTap = null;
  const tap = (d) => { if (onTap) onTap(d); else tapped = d; };
  const from = /^#n=(.+)$/.exec(location.hash);
  if (from) { try { tap(decodeURIComponent(from[1])); } catch (_) {} history.replaceState(null, '', location.pathname + location.search); }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.tap) tap(e.data.tap); });
  function taps(f) { onTap = f; if (tapped) { const d = tapped; tapped = null; f(d); } }

  const model = () => {
    const v = (ua.match(/OS (\d+)[_.](\d+)/) || ua.match(/Version\/(\d+)\.(\d+)/) || []).slice(1).join('.');
    if (/iPad/.test(ua) || (ios && /Macintosh/.test(ua))) return 'iPad' + (v ? ' (iOS ' + v + ')' : '');
    if (/iPhone/.test(ua)) return 'iPhone' + (v ? ' (iOS ' + v + ')' : '');
    return /Android/.test(ua) ? 'متصفح أندرويد' : 'متصفح';
  };

  async function version() {
    try { const r = await fetch(base + 'app.json', { cache: 'no-store' }); return r.ok ? await r.text() : null; } catch (_) { return null; }
  }
  async function update() {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.update();
        const sw = reg.installing || reg.waiting;
        if (sw) await new Promise((ok) => { const t = setTimeout(ok, 90000); const f = () => { if (sw.state === 'activated' || sw.state === 'redundant') { clearTimeout(t); ok(); } }; sw.onstatechange = f; f(); });
      }
    } catch (e) { console.warn('update', e); }
    location.reload();
  }
  function open(url) {
    if (/^(tel|sms|mailto):/.test(url)) location.href = url; else window.open(url, '_blank', 'noopener');
  }

  window.Raseed = { ios, installed, device: model(), share, save, showPdf, beep, arm, open, version, update, pushState, pushKey, askPush, subscribe, unsubscribe, notify, taps, step, progress, waiting, keep, failed, pass };
})();
