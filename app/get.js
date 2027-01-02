// تنزيل التطبيق على شبكة ضعيفة أو متقطعة: الملفات الكبيرة قطع صغيرة مضغوطة،
// كل قطعة تُحفظ فور وصولها، فالانقطاع يكمل من مكانه ولا يبدأ من الصفر.
// تستعمله الصفحة في أول فتح، وعامل الخدمة في التحديثات.
'use strict';
(() => {
  const M = self.RASEED_FILES, CACHE = 'raseed-app', PARTS = 'raseed-parts';
  const base = self.registration ? self.registration.scope : new URL('.', document.baseURI).href;
  const other = /Chrome\//.test(navigator.userAgent) ? /^canvaskit\/canvaskit\./ : /^canvaskit\/chromium\//;
  const key = (f) => base + f + '?h=' + M.files[f];
  const mine = Object.keys(M.files).filter((f) => !other.test(f));
  const first = mine.filter((f) => !M.rest.includes(f));
  const sizeOf = (f) => M.parts[f] ? M.parts[f][1] : M.size[f];
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

  // عشر ثوانٍ دون أي بايت: الاتصال ميت، فيُعاد الطلب بدل انتظاره.
  async function bytes(url, on, mode) {
    const stop = new AbortController(); let timer; const alive = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), 10000); };
    let n = 0;
    try {
      alive();
      const r = await fetch(url, { cache: mode || 'no-cache', signal: stop.signal });
      if (!r.ok) throw new Error(r.status + ' ' + url);
      if (!r.body) return { data: new Uint8Array(await r.arrayBuffer()), type: r.headers.get('content-type') };
      const rd = r.body.getReader(), all = [];
      for (;;) { const { done, value } = await rd.read(); if (done) break; alive(); all.push(value); n += value.length; on && on(value.length); }
      const data = new Uint8Array(n); let i = 0; for (const c of all) { data.set(c, i); i += c.length; }
      return { data, type: r.headers.get('content-type') };
    } catch (e) { on && on(-n); throw e; } finally { clearTimeout(timer); }
  }
  async function patiently(job, tries) {
    for (let i = 0; ; i++) { try { return await job(i); } catch (e) { if (i + 1 >= tries) throw e; await wait(Math.min(8000, 400 * 2 ** i)); } }
  }
  const sha = async (d) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', d)).slice(0, 8), (x) => x.toString(16).padStart(2, '0')).join('');
  async function unpack(blobs) {
    const s = new self['xz-decompress'].XzReadableStream(new Blob(blobs).stream());
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  const TYPES = { js: 'text/javascript', mjs: 'text/javascript', wasm: 'application/wasm', json: 'application/json', ttf: 'font/ttf', otf: 'font/otf', html: 'text/html; charset=utf-8', css: 'text/css', png: 'image/png' };
  const store = (c, f, data) => c.put(key(f), new Response(data, { headers: { 'Content-Type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'Content-Length': String(data.length) } }));

  async function put(f, on, tries) {
    const c = await caches.open(CACHE);
    if (await c.match(key(f))) { on && on(sizeOf(f)); return; }
    const p = M.parts[f];
    if (!p) return patiently(async (i) => {
      const { data } = await bytes(base + f, null, i ? 'reload' : 'no-cache');
      if (await sha(data) !== M.sums[f]) throw new Error('mismatch ' + f);
      await store(c, f, data); on && on(sizeOf(f));
    }, tries);
    const box = await caches.open(PARTS), urls = Array.from({ length: p[0] }, (_, i) => base + 'p/' + M.files[f] + '.' + i), blobs = [];
    let at = 0;
    await Promise.all([0, 1, 2].map(async () => {
      while (at < urls.length) {
        const i = at++, hit = await box.match(urls[i]);
        if (hit) { blobs[i] = await hit.blob(); on && on(blobs[i].size); continue; }
        const { data } = await patiently(() => bytes(urls[i], on), tries);
        blobs[i] = new Blob([data]); await box.put(urls[i], new Response(blobs[i]));
      }
    }));
    let data; try { data = await unpack(blobs); } catch (e) { data = null; }
    if (!data || await sha(data) !== M.sums[f]) { for (const u of urls) await box.delete(u); throw new Error('mismatch ' + f); }
    await store(c, f, data); for (const u of urls) await box.delete(u);
  }
  // كبير واحد ومعه الصغيرة. [tries] للقطعة الواحدة.
  async function all(list, on, tries) {
    const q = list.slice().sort((a, b) => sizeOf(b) - sizeOf(a)), big = q.filter((f) => M.parts[f]), small = q.filter((f) => !M.parts[f]);
    const run = async (l) => { while (l.length) await put(l.shift(), on, tries); };
    await Promise.all([run(big), run(small), run(small)]);
  }
  self.RaseedGet = { base, key, mine, first, rest: mine.filter((f) => M.rest.includes(f)), sizeOf, all, put, CACHE, PARTS, files: M.files };
})();
