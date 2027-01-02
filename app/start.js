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
  const slow = setTimeout(() => { document.getElementById('slow').textContent = 'أول فتح يحتاج إلى وقت أطول قليلاً'; }, 6000);
  addEventListener('flutter-first-frame', () => { clearTimeout(slow); splash.style.opacity = '0'; setTimeout(() => splash.remove(), 260); });
})();
