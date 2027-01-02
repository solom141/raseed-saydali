'use strict';
(() => {
  const splash = document.getElementById('splash'), guide = document.getElementById('guide');
  // على الآيفون يُستعمل من أيقونته: تخزين المتصفح العادي مؤقت، وتخزين الأيقونة دائم.
  if (Raseed.ios && !Raseed.installed && !sessionStorage.getItem('browse')) guide.hidden = false;
  document.getElementById('skip').onclick = () => { sessionStorage.setItem('browse', '1'); guide.hidden = true; };
  const slow = setTimeout(() => { document.getElementById('slow').textContent = 'أول فتح يحتاج إلى وقت أطول قليلاً'; }, 6000);
  addEventListener('flutter-first-frame', () => { clearTimeout(slow); splash.style.opacity = '0'; setTimeout(() => splash.remove(), 260); });
})();
