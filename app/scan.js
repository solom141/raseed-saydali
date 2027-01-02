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

  class Scan {
    constructor(video, found) {
      this.video = video; this.found = found; this.on = false; this.hasTorch = false; this.turn = 0;
      Object.assign(video, { muted: true, autoplay: true, playsInline: true }); video.setAttribute('playsinline', ''); video.setAttribute('muted', '');
      video.style.cssText = 'width:100%;height:100%;object-fit:cover;pointer-events:none;background:#0D1220';
      this.canvas = document.createElement('canvas'); this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    }
    // '' عند النجاح، أو 'denied' أو 'unavailable'.
    async start() {
      if (this.on) return '';
      this.on = true; const run = this.run = {};
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
      } catch (e) { console.warn('camera', e && e.name); if (this.run === run) this.on = false; return e && e.name === 'NotAllowedError' ? 'denied' : 'unavailable'; }
      if (this.run !== run || !this.on) { stream.getTracks().forEach((t) => t.stop()); return ''; }
      this.stream = stream; const track = this.track = stream.getVideoTracks()[0];
      const caps = track.getCapabilities ? track.getCapabilities() : {};
      this.hasTorch = !!caps.torch;
      const want = {};
      if (caps.zoom && caps.zoom.max > 1) want.zoom = Math.min(2, caps.zoom.max);
      if (caps.focusMode && caps.focusMode.includes && caps.focusMode.includes('continuous')) want.focusMode = 'continuous';
      for (const k in want) try { await track.applyConstraints({ advanced: [{ [k]: want[k] }] }); } catch (_) {}
      if (this.run !== run) return '';
      this.video.srcObject = stream;
      try { await this.video.play(); } catch (_) {}
      this.loop(run);
      return '';
    }
    stop() {
      this.on = false; this.run = null; this.hasTorch = false;
      if (this.stream) this.stream.getTracks().forEach((t) => t.stop());
      this.stream = this.track = null; this.video.srcObject = null;
    }
    async torch(v) { try { await this.track.applyConstraints({ advanced: [{ torch: v }] }); return true; } catch (_) { return false; } }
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
  window.RaseedScan = Scan;
})();
