// يُكتب بواسطة tool/build_web.py. كل ملف يُحفظ ببصمته: ما لم يتغيّر لا يُنزَّل ثانية.
'use strict';
const FILES = {"app.css":"dffbcf338fb4","assets/AssetManifest.bin":"17231ea209a1","assets/AssetManifest.bin.json":"42b2e7b20a95","assets/FontManifest.json":"a8511da53860","assets/assets/brand/logo-dark.png":"f0980082e387","assets/assets/brand/logo-vertical-dark.png":"aca1bb82a8e7","assets/assets/brand/logo-vertical.png":"264bc05c1066","assets/assets/brand/logo.png":"be20fc1440bf","assets/assets/fonts/GESSTwo-Bold.otf":"f07d3a3d3b03","assets/assets/fonts/GESSTwo-Light.otf":"2a6ac252aff5","assets/assets/fonts/GESSTwo-Medium.otf":"db409ed6c632","assets/assets/fonts/Montserrat-Black.ttf":"cdaf08b88e29","assets/assets/fonts/Montserrat-Bold.ttf":"1ec4acf5533f","assets/assets/fonts/Montserrat-Light.ttf":"44866c8c7f41","assets/assets/fonts/Montserrat-Regular.ttf":"40fb5673475b","assets/assets/fonts/Montserrat-Thin.ttf":"cac5c85a9548","assets/assets/fonts/Phosphor-Bold.ttf":"104762de8eb3","assets/assets/fonts/Phosphor-Fill.ttf":"cebe06211f29","assets/assets/fonts/Phosphor-Regular.ttf":"eead0a8e5736","assets/assets/pdf/Raseed-Bold.ttf":"2f4ae89fe27f","assets/assets/pdf/Raseed-Regular.ttf":"7fa245bfeb46","assets/assets/pdf/raseed.png":"76418766ae68","assets/fonts/MaterialIcons-Regular.otf":"0314367282ea","assets/fonts/fallback/Roboto-Regular.ttf":"3e1af3ef546b","assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js":"dd1abdb29d2b","assets/packages/material_ui/shaders/ink_sparkle.frag":"2815c3cf1e7a","assets/shaders/ink_sparkle.frag":"2815c3cf1e7a","assets/shaders/stretch_effect.frag":"f0ab847ccb98","canvaskit/canvaskit.js":"7dadf4a04a03","canvaskit/canvaskit.wasm":"b4751756f5a7","canvaskit/chromium/canvaskit.js":"ceafeb10aaad","canvaskit/chromium/canvaskit.wasm":"687faaed6161","favicon.png":"ef2c23d453d9","flutter.js":"755336c430d7","flutter.js.map":"dc4c394199e3","flutter_bootstrap.js":"2de941a66ad7","icons/apple-touch-icon.png":"fd7b8bd22369","icons/icon-192.png":"6a82a2e566b2","icons/icon-512.png":"157441580d83","icons/maskable-512.png":"0f2fe9e30ffd","index.html":"c15b6ddf560f","main.dart.js":"446dafdea967","manifest.json":"f60165905255","raseed.js":"e946461f9d5e","scan.js":"37f72520fc5e","scan_worker.js":"cee7d8e73eab","sqflite_sw.js":"1aafa61d5397","sqlite3.wasm":"b652fbfce4db","start.js":"7798d406eb4d","vendor/pdf.min.mjs":"f3471e9138c9","vendor/pdf.worker.min.mjs":"6629862fb6a0","vendor/zxing.js":"c2768efc4885","vendor/zxing_reader.wasm":"96705a57a7f9"};
const LATE = new Set(["vendor/pdf.min.mjs", "vendor/pdf.worker.min.mjs"]);
// لكل محرك نسخته من أداة الرسم: كروميوم، وما عداه (سفاري).
const OTHER = /Chrome\//.test(self.navigator.userAgent) ? /^canvaskit\/canvaskit\./ : /^canvaskit\/chromium\//;
const CACHE = 'raseed-app';
const scope = self.registration.scope;
const key = (f) => scope + f + '?h=' + FILES[f];

async function put(cache, f) {
  if (await cache.match(key(f))) return;
  const r = await fetch(scope + f, { cache: 'no-cache' });
  if (!r.ok) throw new Error(f + ' ' + r.status);
  await cache.put(key(f), r);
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
  if (q.mode === 'navigate' || f === '') f = 'index.html';
  if (!(f in FILES)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), hit = await cache.match(key(f));
    if (hit) return hit;
    const r = await fetch(q);
    if (r.ok && r.status === 200) e.waitUntil(cache.put(key(f), r.clone()));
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
