// يُكتب بواسطة tool/build_web.py. كل ملف يُحفظ ببصمته: ما لم يتغيّر لا يُنزَّل ثانية.
'use strict';
const FILES = {"app.css":"e0f92d944503","assets/AssetManifest.bin":"17231ea209a1","assets/AssetManifest.bin.json":"42b2e7b20a95","assets/FontManifest.json":"a8511da53860","assets/assets/brand/logo-dark.png":"f0980082e387","assets/assets/brand/logo-vertical-dark.png":"aca1bb82a8e7","assets/assets/brand/logo-vertical.png":"264bc05c1066","assets/assets/brand/logo.png":"be20fc1440bf","assets/assets/fonts/GESSTwo-Bold.otf":"f07d3a3d3b03","assets/assets/fonts/GESSTwo-Light.otf":"2a6ac252aff5","assets/assets/fonts/GESSTwo-Medium.otf":"db409ed6c632","assets/assets/fonts/Montserrat-Black.ttf":"cdaf08b88e29","assets/assets/fonts/Montserrat-Bold.ttf":"1ec4acf5533f","assets/assets/fonts/Montserrat-Light.ttf":"44866c8c7f41","assets/assets/fonts/Montserrat-Regular.ttf":"40fb5673475b","assets/assets/fonts/Montserrat-Thin.ttf":"cac5c85a9548","assets/assets/fonts/Phosphor-Bold.ttf":"104762de8eb3","assets/assets/fonts/Phosphor-Fill.ttf":"cebe06211f29","assets/assets/fonts/Phosphor-Regular.ttf":"eead0a8e5736","assets/assets/pdf/Raseed-Bold.ttf":"2f4ae89fe27f","assets/assets/pdf/Raseed-Regular.ttf":"7fa245bfeb46","assets/assets/pdf/raseed.png":"76418766ae68","assets/fonts/MaterialIcons-Regular.otf":"0314367282ea","assets/fonts/fallback/Roboto-Regular.ttf":"3e1af3ef546b","assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js":"dd1abdb29d2b","assets/packages/material_ui/shaders/ink_sparkle.frag":"2815c3cf1e7a","assets/shaders/ink_sparkle.frag":"2815c3cf1e7a","assets/shaders/stretch_effect.frag":"f0ab847ccb98","canvaskit/canvaskit.js":"7dadf4a04a03","canvaskit/canvaskit.wasm":"b4751756f5a7","canvaskit/chromium/canvaskit.js":"ceafeb10aaad","canvaskit/chromium/canvaskit.wasm":"687faaed6161","favicon.png":"ef2c23d453d9","flutter.js":"755336c430d7","flutter.js.map":"dc4c394199e3","flutter_bootstrap.js":"2de941a66ad7","icons/apple-touch-icon.png":"fd7b8bd22369","icons/icon-192.png":"6a82a2e566b2","icons/icon-512.png":"157441580d83","icons/maskable-512.png":"0f2fe9e30ffd","idle.html":"b1599f9e4c35","index.html":"c15b6ddf560f","main.dart.js":"0bb09b5ac246","manifest.json":"f60165905255","raseed.js":"1f3b5ac97661","scan.js":"94e38d476a83","scan_worker.js":"cee7d8e73eab","sqflite_sw.js":"1aafa61d5397","sqlite3.wasm":"b652fbfce4db","start.js":"594bf2af2627","vendor/pdf.min.mjs":"f3471e9138c9","vendor/pdf.worker.min.mjs":"6629862fb6a0","vendor/zxing.js":"c2768efc4885","vendor/zxing_reader.wasm":"96705a57a7f9"};
const SUMS = {"app.css":"929958d3b2bba1fd","assets/AssetManifest.bin":"9920e743e17398f5","assets/AssetManifest.bin.json":"81fa97cb11dd997c","assets/FontManifest.json":"d14b35b88ca67b71","assets/assets/brand/logo-dark.png":"56e5ebdffb90fd5d","assets/assets/brand/logo-vertical-dark.png":"3a1ebf6739aacddd","assets/assets/brand/logo-vertical.png":"8f0ae0ed0a15d98a","assets/assets/brand/logo.png":"5cda59420acecd3b","assets/assets/fonts/GESSTwo-Bold.otf":"c0c9a3b767135157","assets/assets/fonts/GESSTwo-Light.otf":"02c222d590beeff9","assets/assets/fonts/GESSTwo-Medium.otf":"56d3c1626459faa8","assets/assets/fonts/Montserrat-Black.ttf":"434217e2b0787579","assets/assets/fonts/Montserrat-Bold.ttf":"050ba3533c835a0c","assets/assets/fonts/Montserrat-Light.ttf":"e19f85dfb45b8e73","assets/assets/fonts/Montserrat-Regular.ttf":"184f90dc2aa66944","assets/assets/fonts/Montserrat-Thin.ttf":"c919f6e789976a77","assets/assets/fonts/Phosphor-Bold.ttf":"78c2d5390dc9f6ba","assets/assets/fonts/Phosphor-Fill.ttf":"133795729b99e2b4","assets/assets/fonts/Phosphor-Regular.ttf":"a0a9c02ab83f5ff9","assets/assets/pdf/Raseed-Bold.ttf":"ecb52bf60fa31331","assets/assets/pdf/Raseed-Regular.ttf":"bbd2f96a38cb2803","assets/assets/pdf/raseed.png":"8c8b94fbe852e091","assets/fonts/MaterialIcons-Regular.otf":"e6c30cdbdea06722","assets/fonts/fallback/Roboto-Regular.ttf":"79e851404657dac2","assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js":"1c31d184e79fd1f2","assets/packages/material_ui/shaders/ink_sparkle.frag":"2dca5ab93d4ec29e","assets/shaders/ink_sparkle.frag":"2dca5ab93d4ec29e","assets/shaders/stretch_effect.frag":"ab412f07a5b9b50b","canvaskit/canvaskit.js":"4719b51c8e2a4e23","canvaskit/canvaskit.wasm":"f3c2ff164f324217","canvaskit/chromium/canvaskit.js":"b836e30a284ba783","canvaskit/chromium/canvaskit.wasm":"e269e717aad84898","favicon.png":"5716e63a82d1062e","flutter.js":"d2e7708f08b4a5b2","flutter.js.map":"c8f1de3ab2e18aff","flutter_bootstrap.js":"1e179cb0f3d2019d","icons/apple-touch-icon.png":"2dcae170492f51b0","icons/icon-192.png":"7d7c25e23830a841","icons/icon-512.png":"76fa5b1217cd0794","icons/maskable-512.png":"3ed280d7fe798db3","idle.html":"82b3aeebbf580226","index.html":"1511e9c346fd5968","main.dart.js":"216a00808e283616","manifest.json":"b93b6cf21c6d77dc","raseed.js":"f76d75f21a6bf3c0","scan.js":"9ddb58d1ab89c55d","scan_worker.js":"60f79767dc4695cb","sqflite_sw.js":"b70aef7f641bd4d2","sqlite3.wasm":"e7451780e78c56ff","start.js":"5c2be3cd183ebffd","vendor/pdf.min.mjs":"44ec6f011027ee77","vendor/pdf.worker.min.mjs":"bd88805178a26c72","vendor/zxing.js":"7eae17ea3809796e","vendor/zxing_reader.wasm":"8451d7fe72f3d8e9"};
const LATE = new Set(["vendor/pdf.min.mjs", "vendor/pdf.worker.min.mjs"]);
// لكل محرك نسخته من أداة الرسم: كروميوم، وما عداه (سفاري).
const OTHER = /Chrome\//.test(self.navigator.userAgent) ? /^canvaskit\/canvaskit\./ : /^canvaskit\/chromium\//;
const CACHE = 'raseed-app';
const scope = self.registration.scope;
const key = (f) => scope + f + '?h=' + FILES[f];

async function put(cache, f) {
  if (await cache.match(key(f))) return;
  // نسخة ناقصة أو قديمة من الشبكة لا تُحفظ: يبقى الإصدار السابق كاملاً حتى تنجح.
  for (const mode of ['no-cache', 'reload']) {
    const r = await fetch(scope + f, { cache: mode });
    if (!r.ok) throw new Error(f + ' ' + r.status);
    const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer()));
    if (Array.from(d.slice(0, 8), (x) => x.toString(16).padStart(2, '0')).join('') === SUMS[f]) return cache.put(key(f), r);
  }
  throw new Error(f + ' mismatch');
}
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE), list = Object.keys(FILES).filter((f) => !LATE.has(f) && !OTHER.test(f));
    // أربعة معاً: الاتصال الضعيف لا يختنق، وما نزل يبقى محفوظاً لو انقطع.
    await Promise.all([0, 1, 2, 3].map(async () => { while (list.length) await put(cache, list.shift()); }));
  })());
});
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), keep = new Set(Object.keys(FILES).map(key));
  for (const r of await cache.keys()) if (!keep.has(r.url)) await cache.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const q = e.request;
  if (q.method !== 'GET' || !q.url.startsWith(scope)) return;
  let f = decodeURI(new URL(q.url).pathname.slice(new URL(scope).pathname.length));
  if (f === '' || (q.mode === 'navigate' && !(f in FILES))) f = 'index.html';
  if (!(f in FILES)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), hit = await cache.match(key(f));
    if (hit) return hit;
    const r = await fetch(q);
    if (LATE.has(f) && r.status === 200) e.waitUntil(cache.put(key(f), r.clone()));
    return r;
  })());
});

// الإشعارات الفورية من الخادم. يجب عرض كل ما يصل، وإلا أوقفها الآيفون.
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title || 'رصيد صيدلي', { body: d.body || '', data: JSON.stringify(Object.assign({ title: d.title || '' }, d.data)), icon: scope + 'icons/icon-192.png', lang: 'ar', dir: 'rtl' }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const tap = e.notification.data || '{}';
  e.waitUntil((async () => {
    for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) if (c.url.startsWith(scope)) { c.postMessage({ tap }); try { await c.focus(); } catch (_) {} return; }
    await self.clients.openWindow(scope + '#n=' + encodeURIComponent(tap));
  })());
});
