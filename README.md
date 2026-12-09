# Petualangan Juz 'Amma 🐝

Game hafalan Juz 'Amma (surah 78–114) untuk anak. Anak mendengar ayat dari qari, lalu **menyambung** dan **menyusun** ayat sesuai urutan. Game ini bisa dimainkan **tanpa internet** setelah dibuka sekali.

## Fitur

- **Peta petualangan** berisi 37 surah, dimulai dari An-Nas. Surah berikutnya terbuka setelah surah sebelumnya selesai.
- **Sambung Ayat (puzzle):** dengar ayat, lalu susun 3–4 ayat berikutnya sesuai urutan dengan diketuk atau diseret. Ayat panjang dipecah di tanda waqaf. Salah susun berarti mengulang dari ayat pertama.
- **Susun Ayat:** susun kartu ayat sesuai urutan nomor.
- **Suara di semua ayat:** ketuk kartu atau pilihan untuk mendengar, jadi anak yang belum lancar membaca tetap bisa bermain.
- **Nyawa, bintang, poin, dan lencana** (Pembelajar, Pejuang, dan Penjaga Ayat).
- **Bantuan Tilawah:** memutar satu surah penuh; layar terkunci dan suara tidak bisa dihentikan agar anak mendengar dengan seksama (2 kali per soal, tidak mengurangi bintang).
- **4 Target Final:** Pulau Cahaya, Lembah Hikmah, Gunung Kesabaran, Langit Penjaga Ayat. Setiap target tuntas memberi trofi, aksesori Nahla, dan sertifikat bernama anak (gambar PNG dan PDF A4).
- **Muraja'ah:** mengulang surah yang sudah dipelajari kapan saja; soal acak, memberi madu untuk Nahla tanpa mengubah bintang.
- **Urutan bermain:** Berurutan atau Bebas (diatur di Pengaturan).
- **Nahla, lebah peliharaan,** tumbuh dari telur menjadi Lebah Penjaga Ayat. Semangatnya naik saat anak bermain.
- **Beberapa pemain** dalam satu perangkat, dengan peringkat dan progres per anak.
- **Offline (PWA):** file game disimpan oleh *service worker*, dan suara qari disimpan di perangkat.

## Menjalankan di komputer

Buka `index.html` langsung di browser. Agar fitur offline (PWA) aktif, jalankan lewat server lokal:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

## Unggah ke GitHub Pages

1. Buat repositori baru di GitHub, lalu unggah semua isi folder ini.
2. Buka **Settings → Pages**.
3. Pada **Source**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu **Save**.
4. Tunggu 1–2 menit. Game tersedia di `https://<username>.github.io/<nama-repo>/`.

Setiap kali ada file yang diubah, naikkan `VERSI` di `sw.js` (misalnya `juz-amma-v2`) agar perangkat pemain mengambil versi terbaru.

## Cara main offline di HP

1. Buka alamat game di Chrome saat ada internet.
2. Pilih **⋮ → Tambahkan ke layar utama** (atau tombol **Pasang sebagai aplikasi** di Pengaturan).
3. Di **Pengaturan → Suara qari**, tekan **Unduh semua** (sekitar 50–80 MB per qari).
4. Setelah itu game bisa dimainkan tanpa internet.

Jika unduhan suara gagal, impor file mp3 per ayat lewat **Impor mp3**. Nama file mengikuti pola `SSSAAA.mp3`, misalnya `114001.mp3` untuk surah 114 ayat 1.

## Struktur folder

```
index.html            halaman utama
manifest.webmanifest  data aplikasi (PWA)
sw.js                 service worker (offline)
css/style.css         tampilan
js/data.js            teks & terjemahan Juz 'Amma
js/art.js             ilustrasi SVG (lebah, pulau, masjid, ikon)
js/app.js             logika game
fonts/                font Amiri, Lilita One, Nunito
img/                  latar dunia & aset gambar (img/aset)
icons/                ikon aplikasi
```

## Sumber & lisensi pihak ketiga

- **Teks Al-Qur'an (rasm Utsmani) dan terjemahan Indonesia:** paket [quran-json](https://github.com/risan/quran-json) v3.1.2 (CC BY 4.0). Teks berasal dari [The Noble Qur'an Encyclopedia](https://quranenc.com). Tanda baca rasm Utsmani bisa sedikit berbeda dengan Mushaf Standar Indonesia, jadi sebaiknya diperiksa ustadz/ustadzah sebelum dipakai luas.
- **Suara qari:** diputar dan diunduh dari `cdn.islamic.network` dan `everyayah.com`. Suara per kata untuk potongan puzzle dari Quran.com (`audio.qurancdn.com/wbw`). File audio **tidak** disertakan di repositori ini. Rekaman qari memiliki hak cipta tersendiri, jadi periksa ketentuan masing-masing layanan sebelum digunakan di luar kegiatan pendidikan nonkomersial.
- **Font:** Amiri, Lilita One, dan Nunito (SIL Open Font License 1.1). Lisensinya ada di folder `fonts/`.
- **Aset gambar** di `img/aset/` (tokoh anak, lebah, pulau rumput, papan kayu, gulungan, tombol, hati, bintang, piala, dan lain-lain) dipotong dari lembar aset yang dibuat dengan ChatGPT oleh pembuat game. Pemakaiannya mengikuti ketentuan layanan tersebut.
- **Ilustrasi vektor** (tahap telur–kepompong Nahla, ikon kecil) digambar dengan kode SVG di `js/art.js`.
- **Latar dunia** (`img/latar-dunia.webp`) dibuat dengan generator gambar AI Canva milik pembuat game. Pemakaiannya mengikuti ketentuan Canva.

Lisensi untuk kode game ini belum ditentukan. Tambahkan file `LICENSE` sesuai pilihanmu sebelum repositori dipublikasikan.
