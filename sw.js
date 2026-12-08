/* Service worker: menyimpan file game agar bisa dibuka tanpa internet.
   Naikkan VERSI setiap kali ada file yang diubah, supaya perangkat mengambil versi baru. */
const VERSI = "juz-amma-v7";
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
  "img/aset/anak-laki.webp",
  "img/aset/anak-perempuan.webp",
  "img/aset/awan.webp",
  "img/aset/bintang.webp",
  "img/aset/btn-atur.webp",
  "img/aset/btn-bantuan.webp",
  "img/aset/btn-kiri.webp",
  "img/aset/btn-main.webp",
  "img/aset/btn-rumah.webp",
  "img/aset/btn-suara.webp",
  "img/aset/bulan.webp",
  "img/aset/gerbang.webp",
  "img/aset/gulungan.webp",
  "img/aset/hadiah.webp",
  "img/aset/hati.webp",
  "img/aset/lebah.webp",
  "img/aset/lencana.webp",
  "img/aset/lentera.webp",
  "img/aset/masjid-awan.webp",
  "img/aset/masjid-pulau.webp",
  "img/aset/medali.webp",
  "img/aset/panel-krem.webp",
  "img/aset/papan-arah.webp",
  "img/aset/papan-kayu.webp",
  "img/aset/peti-bintang.webp",
  "img/aset/piala.webp",
  "img/aset/pohon.webp",
  "img/aset/pulau-air-terjun.webp",
  "img/aset/rehal.webp",
  "img/aset/rumput1.webp",
  "img/aset/rumput2.webp",
  "img/aset/rumput3.webp",
  "img/aset/rumput4.webp",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-512-maskable.png",
  "icons/apple-touch-icon.png",
  "icons/favicon-48.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSI).then((c) => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((k) => Promise.all(k.filter((x) => x !== VERSI).map((x) => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // audio qari ditangani oleh aplikasi (IndexedDB)
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((ada) => {
      const ambil = fetch(e.request)
        .then((r) => {
          if (r.ok) { const salin = r.clone(); caches.open(VERSI).then((c) => c.put(e.request, salin)); }
          return r;
        })
        .catch(() => ada || caches.match("index.html"));
      return ada || ambil;
    })
  );
});
