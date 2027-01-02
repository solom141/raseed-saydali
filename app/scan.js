// كاميرا الباركود في المتصفح. تقريب ضعفين لأن كاميرات الآيفون الحديثة لا تركّز
// على أقل من 20 سم تقريباً، ثم يُقرأ ما داخل الإطار وحده، مستقيماً ومدوّراً.
'use strict';
(() => {
  let worker, seq = 0;
  const waiting = new Map();
  function decode(img) {
    if (!worker) {
      worker = new Worker(new URL('scan_worker.js', document.baseURI).href);
      const end = (v) => { for (const f of waiting.values()) f(v); waiting.clear(); };
      worker.onmessage = (e) => { const f = waiting.get(e.data.id); waiting.delete(e.data.id); if (e.data.error) console.warn('scan', e.data.error); f && f(e.data.hit || null); };
      worker.onerror = (e) => { console.warn('scan worker', e.message); worker = null; end(null); };
    }
    const id = ++seq;
    return new Promise((ok) => { waiting.set(id, ok); worker.postMessage({ id, buf: img.data.buffer, w: img.width, h: img.height }, [img.data.buffer]); });
  }
  // (زاوية، تكبير، نصيب العرض والارتفاع من الظاهر). المستقيم أكثرها لأنه الغالب.
  const PASSES = [[0, 1, .9, .8], [25, 1, .9, .9], [0, 1.5, .7, .6], [-25, 1, .9, .9], [0, 1, .9, .8], [45, 1, .9, .9]];
  // رموز بلا رقم تحقق قوي: تُقبل بعد قراءتين متطابقتين.
  const WEAK = new Set(['Code39', 'Code39Std', 'Code39Ext', 'EAN8', 'UPCE']);

  // الآيفون يعيد سؤال الإذن إذا أُغلقت الكاميرا ثم طُلبت دون ضغطة. لذلك: كاميرا
  // واحدة للتطبيق كله، تُطلب داخل الضغطة نفسها، وتبقى جاهزة بضع دقائق بعد الإغلاق.
  const KEEP = 5 * 60e3;
  let camera = null, asking = null, users = 0, leave = 0, light = false;
  const alive = () => camera && camera.getVideoTracks()[0].readyState === 'live';
  function drop() { clearTimeout(leave); if (camera) camera.getTracks().forEach((t) => t.stop()); camera = null; }
  function ask() {
    if (alive()) return Promise.resolve(camera);
    return asking = asking || navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } })
      .then((s) => { camera = s; idle(); return s; }).finally(() => { asking = null; });
  }
  function idle() { clearTimeout(leave); if (users > 0) return; leave = setTimeout(drop, KEEP); if (camera) camera.getVideoTracks()[0].enabled = false; }
  document.addEventListener('visibilitychange', () => { if (document.hidden && users === 0) drop(); });
  // كل استدعاء يلغي ما قبله، فتُرسل الإعدادات معاً دائماً.
  async function tune() {
    const t = alive() && camera.getVideoTracks()[0]; if (!t) return false;
    const c = t.getCapabilities ? t.getCapabilities() : {}, set = [];
    if (c.zoom && c.zoom.max > 1) set.push({ zoom: Math.min(2, c.zoom.max) });
    if (c.focusMode && c.focusMode.includes && c.focusMode.includes('continuous')) set.push({ focusMode: 'continuous' });
    if (light || c.torch) set.push({ torch: light });
    try { if (set.length) await t.applyConstraints({ advanced: set }); } catch (_) { return false; }
    const now = t.getSettings ? t.getSettings().torch : undefined;
    return !light || now === true || (now === undefined && !!c.torch);
  }

  class Scan {
    constructor(video, found) {
      this.video = video; this.found = found; this.on = false; this.turn = 0;
      Object.assign(video, { muted: true, autoplay: true, playsInline: true }); video.setAttribute('playsinline', ''); video.setAttribute('muted', '');
      video.style.cssText = 'width:100%;height:100%;object-fit:cover;pointer-events:none;background:#0D1220';
      this.canvas = document.createElement('canvas'); this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    }
    // '' عند النجاح، أو 'denied' أو 'unavailable'.
    async start() {
      if (this.on) return '';
      this.on = true; users++; Raseed.arm(true); clearTimeout(leave); const run = this.run = {};
      let stream;
      try { stream = await ask(); } catch (e) { console.warn('camera', e && e.name); if (this.run === run) this.stop(); return e && e.name === 'NotAllowedError' ? 'denied' : 'unavailable'; }
      if (this.run !== run) return '';
      stream.getVideoTracks()[0].enabled = true;
      this.video.srcObject = stream;
      try { await this.video.play(); } catch (_) {}
      await tune();
      if (this.run === run) this.loop(run);
      return '';
    }
    stop() {
      if (!this.on) return;
      this.on = false; this.run = null; this.video.srcObject = null; users--;
      if (light && users === 0) { light = false; tune(); }
      if (users === 0) Raseed.arm(false);
      idle();
    }
    // false إن لم يسمح المتصفح بالكشاف على هذا الهاتف.
    async torch(v) { light = v; const ok = await tune(); if (!ok) light = false; return ok; }
    grab(pass) {
      const v = this.video, vw = v.videoWidth, vh = v.videoHeight, bw = v.clientWidth, bh = v.clientHeight;
      if (!vw || !bw || !bh || v.readyState < 2) return null;
      const [deg, up, fx, fy] = pass, k = Math.max(bw / vw, bh / vh);
      const sw = bw / k * fx, sh = bh / k * fy; let s = up; const area = sw * sh * s * s; if (area > 1.5e6) s *= Math.sqrt(1.5e6 / area);
      const w = Math.round(sw * s), h = Math.round(sh * s), c = this.ctx;
      if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
      c.setTransform(1, 0, 0, 1, 0, 0); if (deg) { c.fillStyle = '#ccc'; c.fillRect(0, 0, w, h); }
      c.translate(w / 2, h / 2); c.rotate(deg * Math.PI / 180); c.scale(s, s); c.drawImage(v, -vw / 2, -vh / 2);
      return c.getImageData(0, 0, w, h);
    }
    async loop(run) {
      let weak = '';
      while (this.run === run) {
        const t = performance.now(); let hit = null;
        const img = this.grab(PASSES[this.turn++ % PASSES.length]);
        if (img) hit = await decode(img);
        if (this.run !== run) return;
        if (hit) {
          const sure = !WEAK.has(hit.format) || weak === hit.text; weak = hit.text;
          if (sure) this.found(hit.text); else this.turn = 0;
        }
        // 12 محاولة في الثانية على الأكثر: سرعة كافية دون إرهاق البطارية.
        await new Promise((ok) => setTimeout(ok, Math.max(12, 80 - (performance.now() - t))));
      }
    }
  }
  // من الضغطة التي تفتح القارئ، قبل الانتقال إلى صفحته.
  Scan.warm = () => { Raseed.arm(true); if (!alive() && navigator.mediaDevices) ask().catch(() => {}); };
  window.RaseedScan = Scan;
})();
