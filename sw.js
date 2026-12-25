// Menyimpan aplikasi di perangkat supaya jalan tanpa internet. V diperbarui oleh: node uji/siapkan.cjs
const V = 'litto-9f6e20ab08', INTI = ["./","gaya.css","kata.js","salah.js","grafik.js","app.js","manifest.webmanifest","materi/1-alat.js","materi/2-eksponensial.js","materi/3-logaritma.js","gambar/anime.webp","gambar/bola.webp","gambar/buka.webp","gambar/chat.webp","gambar/cheatsheet.webp","gambar/drakor.webp","gambar/film.webp","gambar/ikon-180.png","gambar/ikon-192.png","gambar/ikon-512.png","gambar/ikon-mask.png","gambar/jam.webp","gambar/kopi.webp","gambar/lagu.webp","gambar/lembar.webp","gambar/mi.webp","gambar/piala.webp","gambar/rayakan.webp","gambar/semangat.webp","gambar/tabung.webp","gambar/tangan.webp","gambar/tangga.webp"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(INTI.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('litto-') && n !== V && n !== 'litto-huruf').map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(caches.open('litto-huruf').then(async c => await c.match(r) || fetch(r).then(x => { if (x.ok || x.type === 'opaque') c.put(r, x.clone()); return x; })));
  if (u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => await c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true }) || fetch(r)));
});
