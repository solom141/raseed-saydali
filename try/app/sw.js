// انتقلت النسخة التجريبية إلى العنوان الرسمي: إزالة هذا العامل لتُفتح صفحة التحويل.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.registration.unregister().then(() => self.clients.matchAll()).then((l) => l.forEach((c) => c.navigate(c.url)))));
