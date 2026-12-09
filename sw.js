/* Service worker: menyimpan file game agar bisa dibuka tanpa internet.
   Strategi: halaman & kode diambil dari jaringan dulu (selalu versi terbaru saat online),
   simpanan hanya dipakai saat offline. Gambar & font memakai simpanan dulu (jarang berubah).
   Naikkan VERSI setiap ada perubahan file. */
const VERSI = "juz-amma-v13";
const FILE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/style.css",
  "js/data.js",
  "js/art.js",
  "js/app.js",
  "fonts/lilita-one.woff2",
  "fonts/nunito-700.woff2",
  "fonts/nunito-900.woff2",
  "fonts/amiri.woff2",
  "img/latar-dunia.webp",
  "img/latar-dunia-kecil.webp",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-512-maskable.png",
  "icons/apple-touch-icon.png",
  "icons/favicon-48.png",
  ...[
    "anak-laki", "anak-perempuan", "awan", "bintang", "btn-atur", "btn-bantuan", "btn-kiri", "btn-main", "btn-rumah", "btn-suara",
    "bulan", "gerbang", "gulungan", "hadiah", "hati", "lebah", "lencana", "lentera", "masjid-awan", "masjid-pulau", "medali",
    "panel-krem", "papan-arah", "papan-kayu", "peti-bintang", "piala", "pohon", "pulau-air-terjun", "rehal",
    "rumput1", "rumput2", "rumput3", "rumput4",
  ].map((n) => `img/aset/${n}.webp`),
];

self.addEventListener("install", (e) => {
  // cache: "reload" melewati cache browser agar yang tersimpan benar-benar versi terbaru
  e.waitUntil(
    caches.open(VERSI)
      .then((c) => Promise.all(FILE.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((k) => Promise.all(k.filter((x) => x !== VERSI).map((x) => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

const simpan = (req, r) => { if (r.ok) { const salin = r.clone(); caches.open(VERSI).then((c) => c.put(req, salin)); } return r; };

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // audio qari ditangani aplikasi (IndexedDB)
  if (/\.(woff2|webp|png)$/.test(url.pathname)) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((ada) => ada || fetch(e.request).then((r) => simpan(e.request, r))));
    return;
  }
  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then((r) => simpan(e.request, r))
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((ada) => ada || caches.match("index.html")))
  );
});
