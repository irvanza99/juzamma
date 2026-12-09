"use strict";
/* =========================================================
   Petualangan Juz 'Amma — game sambung ayat untuk anak
   Data: js/data.js (JUZ) · Gambar: js/art.js
   ========================================================= */

/* ================= KONFIGURASI ================= */
const SURAH = Object.fromEntries(JUZ.map((s) => [s.n, s]));
const URUT = JUZ.map((s) => s.n).sort((a, b) => b - a); // petualangan dimulai dari An-Nas
const UKURAN_SAMBUNG = 12; // ayat per misi Sambung Ayat (dibagi menjadi beberapa soal)
const UKURAN_SUSUN = 3; // ayat per misi Susun Ayat
const NYAWA = 3;
const KUNCI = "petualanganJuzAmma:v1";

const QARI = [
  { id: "husary", nama: "Mahmoud Al-Husary (pelan, jelas)", cdn: "ar.husary", ea: "Husary_128kbps" },
  { id: "minshawi", nama: "Muhammad Siddiq Al-Minshawi", cdn: "ar.minshawi", ea: "Minshawy_Murattal_128kbps" },
  { id: "alafasy", nama: "Mishary Rashid Alafasy", cdn: "ar.alafasy", ea: "Alafasy_128kbps" },
];

const TAHAP = [
  { min: 0, nama: "Telur" },
  { min: 3, nama: "Larva" },
  { min: 12, nama: "Kepompong" },
  { min: 30, nama: "Lebah Kecil" },
  { min: 70, nama: "Lebah Penjaga Ayat" },
];
const LENCANA = { 3: "Penjaga Ayat", 2: "Pejuang Ayat", 1: "Pembelajar Ayat" };
/* Target final: Juz 'Amma dibagi 4 wilayah, dimulai dari surah pendek */
const TARGET = [
  { no: 1, nama: "Pulau Cahaya", dari: 114, sampai: 105, warna: "#2fa36b", hadiah: "medali", aksesori: "Hiasan bulan sabit" },
  { no: 2, nama: "Lembah Hikmah", dari: 104, sampai: 93, warna: "#2b8cf0", hadiah: "lencana", aksesori: "Lentera emas" },
  { no: 3, nama: "Gunung Kesabaran", dari: 92, sampai: 85, warna: "#9a4dff", hadiah: "piala", aksesori: "Mahkota bintang" },
  { no: 4, nama: "Langit Penjaga Ayat", dari: 84, sampai: 78, warna: "#ff8b1f", hadiah: "peti-bintang", aksesori: "Cahaya emas" },
];
const MAKS_TILAWAH = 2; // bantuan tilawah per soal
const SPANDUK = { 3: "MasyaAllah, Hebat!", 2: "Alhamdulillah, Bagus!", 1: "Terus Semangat!" };

/* ================= UTILITAS ================= */
const app = document.getElementById("app");
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ambil = (a) => a[Math.floor(Math.random() * a.length)];
const pad3 = (n) => String(n).padStart(3, "0");
function acak(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function hariIni() {
  const d = new Date(); // tanggal lokal perangkat, bukan UTC
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const selisihHari = (a, b) => Math.round((Date.parse(b + "T00:00:00") - Date.parse(a + "T00:00:00")) / 864e5);

let timer = [];
const tunda = (fn, ms) => timer.push(setTimeout(fn, ms));
const hapusTimer = () => { timer.forEach(clearTimeout); timer = []; };

function toast(teks, ms = 2600) {
  document.querySelectorAll(".toast").forEach((t) => t.remove());
  const el = document.createElement("div");
  el.className = "toast"; el.textContent = teks;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

/* ================= DATA PEMAIN ================= */
const BAWAAN = { pemain: {}, aktif: null, qari: "husary", tingkat: "mudah", efek: true, bukaSemua: false };
let S;
try { S = Object.assign({}, BAWAAN, JSON.parse(localStorage.getItem(KUNCI)) || {}); } catch (e) { S = { ...BAWAAN }; }
function simpan() { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch (e) { toast("Penyimpanan penuh atau diblokir browser."); } }
const P = () => S.pemain[S.aktif] || null;
function buatPemain(nama) {
  S.pemain[nama] = S.pemain[nama] || { nama, poin: 0, bintang: {}, lebah: { semangat: 60, streak: 0, hari: null } };
  S.aktif = nama; simpan();
}
if (S.aktif && !S.pemain[S.aktif]) S.aktif = null;

/* ================= MISI ================= */
function potong(jumlah, ukuran) {
  const hasil = [];
  for (let a = 1; a <= jumlah; a += ukuran) hasil.push([a, Math.min(a + ukuran - 1, jumlah)]);
  if (hasil.length > 1) { // sisa terlalu kecil digabung ke misi sebelumnya
    const akhir = hasil[hasil.length - 1];
    if (akhir[1] - akhir[0] + 1 < (ukuran > 3 ? 4 : 2)) { hasil.pop(); hasil[hasil.length - 1][1] = akhir[1]; }
  }
  return hasil;
}
const cacheMisi = {};
function daftarMisi(mode, n) {
  const k = mode + n;
  if (cacheMisi[k]) return cacheMisi[k];
  const jml = SURAH[n].ayat.length;
  const bagian = mode === "sambung" ? potong(jml, UKURAN_SAMBUNG) : potong(jml, UKURAN_SUSUN);
  return (cacheMisi[k] = bagian.map(([dari, sampai], i) => ({
    mode, n, k: i, dari, sampai, id: `${mode}:${n}:${i}`,
    label: dari === sampai ? `Ayat ${dari}` : `Ayat ${dari}–${sampai}`,
  })));
}
const bintangMisi = (id) => (P() && P().bintang[id]) || 0;
const misiTerbuka = (m) => S.bukaSemua || m.k === 0 || bintangMisi(daftarMisi(m.mode, m.n)[m.k - 1].id) >= 1;
const surahSelesai = (n) => daftarMisi("sambung", n).every((m) => bintangMisi(m.id) >= 1);
const adaBintang = (n) => ["sambung", "susun"].some((md) => daftarMisi(md, n).some((m) => bintangMisi(m.id) > 0));
function surahTerbuka(n) {
  const i = URUT.indexOf(n);
  return S.bukaSemua || i === 0 || surahSelesai(URUT[i - 1]) || adaBintang(n);
}
function bintangSurah(n) {
  const l = daftarMisi("sambung", n);
  return l.every((m) => bintangMisi(m.id) >= 1) ? Math.min(...l.map((m) => bintangMisi(m.id))) : 0;
}
function misiBerikutnya() {
  for (const n of URUT) {
    if (!surahTerbuka(n)) break;
    const m = daftarMisi("sambung", n).find((x) => bintangMisi(x.id) === 0 && misiTerbuka(x));
    if (m) return m;
  }
  for (const n of URUT) { // semua selesai: ulangi misi yang belum 3 bintang
    const m = daftarMisi("sambung", n).find((x) => bintangMisi(x.id) < 3);
    if (m) return m;
  }
  return daftarMisi("sambung", URUT[0])[0];
}
const jumlahSurahSelesai = () => URUT.filter(surahSelesai).length;

/* ---------- Target final ---------- */
const surahTarget = (t) => URUT.filter((n) => n <= t.dari && n >= t.sampai);
const ayatTarget = (t) => surahTarget(t).reduce((a, n) => a + SURAH[n].ayat.length, 0);
const targetSelesai = (t) => surahTarget(t).every(surahSelesai);
const targetSurah = (n) => TARGET.find((t) => n <= t.dari && n >= t.sampai);
const targetAktif = () => TARGET.find((t) => !targetSelesai(t)) || TARGET[TARGET.length - 1];
const targetTerbuka = (t) => S.bukaSemua || t.no === 1 || targetSelesai(TARGET[t.no - 2]) || surahTarget(t).some(adaBintang);
/* Catat tanggal target selesai; kembalikan target yang baru saja selesai */
function catatTarget() {
  const p = P(); if (!p) return [];
  p.target = p.target || {};
  const baru = TARGET.filter((t) => targetSelesai(t) && !p.target[t.no]);
  baru.forEach((t) => { p.target[t.no] = hariIni(); });
  if (baru.length) simpan();
  return baru;
}
const aksesoriUntuk = (p) => TARGET.filter((t) => p && p.target && p.target[t.no]).map((t) => t.no);
const aksesoriAktif = () => aksesoriUntuk(P());
const tanggalIndo = (iso) => { try { return new Date(iso + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return iso; } };

/* ================= LEBAH PELIHARAAN ================= */
const totalBintang = () => (P() ? Object.values(P().bintang).reduce((a, b) => a + b, 0) : 0);
function tahapLebah() { const t = totalBintang(); let i = 0; TAHAP.forEach((x, k) => { if (t >= x.min) i = k; }); return i; }
function semangat() {
  const l = P() && P().lebah; if (!l) return 60;
  if (!l.hari) return l.semangat;
  return Math.max(10, l.semangat - 15 * Math.max(0, selisihHari(l.hari, hariIni())));
}
function streak() { const l = P() && P().lebah; return l && l.hari && selisihHari(l.hari, hariIni()) <= 1 ? l.streak : 0; }
const suasana = () => { const s = semangat(); return s >= 60 ? "senang" : s >= 30 ? "biasa" : "ngantuk"; };
function beriMakan(b) {
  const l = P().lebah, h = hariIni(), sm = semangat();
  if (l.hari !== h) l.streak = l.hari && selisihHari(l.hari, h) === 1 ? l.streak + 1 : 1;
  l.semangat = Math.min(100, sm + 8 + 4 * b);
  l.hari = h;
}
const KATA = {
  senang: ["aku senang sekali! Ayo tambah hafalan 🌟", "kamu hebat! Lanjut petualangan, yuk!", "suara ayatmu membuatku semangat!"],
  biasa: ["ayo muraja'ah bersamaku!", "aku ingin mendengar ayat baru 🎧", "satu misi lagi, yuk!"],
  ngantuk: ["hoaam… aku rindu suara ayat 😴", "bangunkan aku dengan muraja'ah, ya!"],
};
function sapaanLebah() {
  const t = tahapLebah(), nama = esc(P().nama);
  if (t === 0) return `Assalamu'alaikum, <b>${nama}</b>! Aku Lebi, masih di dalam telur. Kumpulkan ⭐ supaya aku menetas!`;
  return `Assalamu'alaikum, <b>${nama}</b>, ${ambil(KATA[suasana()])}`;
}

/* ================= EFEK SUARA (dibuat langsung, tanpa file) ================= */
let ac = null;
function nada(urutan) {
  if (!S.efek) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = ac.currentTime;
    urutan.forEach(([f, d, mulai, tipe = "sine", vol = 0.16]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = tipe; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + mulai);
      g.gain.exponentialRampToValueAtTime(vol, t0 + mulai + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + mulai + d);
      o.connect(g).connect(ac.destination);
      o.start(t0 + mulai); o.stop(t0 + mulai + d + 0.05);
    });
  } catch (e) { /* abaikan */ }
}
const SFX = {
  benar: () => nada([[660, 0.14, 0], [990, 0.28, 0.11]]),
  salah: () => nada([[260, 0.22, 0, "triangle"], [200, 0.3, 0.14, "triangle"]]),
  menang: () => nada([[523, 0.14, 0], [659, 0.14, 0.12], [784, 0.14, 0.24], [1047, 0.45, 0.36]]),
  klik: () => nada([[880, 0.05, 0, "sine", 0.06]]),
};

/* ================= AUDIO QARI (online + simpan offline di IndexedDB) ================= */
const qariAktif = () => QARI.find((q) => q.id === S.qari) || QARI[0];
function sumberOnline(q, n, no) {
  const s = SURAH[n];
  return [
    `https://cdn.islamic.network/quran/audio/128/${q.cdn}/${s.g + no - 1}.mp3`,
    `https://everyayah.com/data/${q.ea}/${pad3(n)}${pad3(no)}.mp3`,
  ];
}
let idb = null, tersimpan = new Set();
function bukaDB() {
  return new Promise((ok) => {
    try {
      const r = indexedDB.open("petualanganJuzAmmaAudio", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("audio");
      r.onsuccess = () => {
        idb = r.result;
        const k = idb.transaction("audio").objectStore("audio").getAllKeys();
        k.onsuccess = () => { tersimpan = new Set(k.result); ok(); };
        k.onerror = () => ok();
      };
      r.onerror = () => ok();
    } catch (e) { ok(); }
  });
}
const kunciAudio = (qid, n, no) => `${qid}:${n}:${no}`;
function dbAmbil(k) {
  return new Promise((ok) => {
    if (!idb || !tersimpan.has(k)) return ok(null);
    const r = idb.transaction("audio").objectStore("audio").get(k);
    r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null);
  });
}
function dbSimpan(k, blob) {
  return new Promise((ok, gagal) => {
    const t = idb.transaction("audio", "readwrite");
    t.objectStore("audio").put(blob, k);
    t.oncomplete = () => { tersimpan.add(k); ok(); };
    t.onerror = () => gagal(t.error);
  });
}
function dbHapusQari(qid) {
  return new Promise((ok) => {
    const t = idb.transaction("audio", "readwrite"), st = t.objectStore("audio");
    [...tersimpan].filter((k) => k.startsWith(qid + ":")).forEach((k) => { st.delete(k); tersimpan.delete(k); });
    t.oncomplete = ok; t.onerror = ok;
  });
}
function hitungAudio(daftarN) {
  const q = qariAktif(); let ada = 0, total = 0;
  for (const n of daftarN) for (let no = 1; no <= SURAH[n].ayat.length; no++) { total++; if (tersimpan.has(kunciAudio(q.id, n, no))) ada++; }
  return { ada, total };
}

let pemutar = null, urlAktif = null, tokenPutar = 0;
function hentikanAudio() {
  tokenPutar++;
  if (pemutar) { pemutar.onended = null; pemutar.onerror = null; pemutar.pause(); pemutar = null; }
  if (urlAktif) { URL.revokeObjectURL(urlAktif); urlAktif = null; }
}
/* Kata per kata (Quran.com word-by-word), untuk potongan puzzle */
const kataAyat = (n, no) => SURAH[n].ayat[no - 1][0].split(" ").filter(Boolean);
const kunciKata = (n, no, w) => `kata:${n}:${no}:${w}`;
const sumberKata = (n, no, w) => [`https://audio.qurancdn.com/wbw/${pad3(n)}_${pad3(no)}_${pad3(w)}.mp3`];
function hitungKata(daftarN) {
  let ada = 0, total = 0;
  for (const n of daftarN) SURAH[n].ayat.forEach((_, i) => kataAyat(n, i + 1).forEach((__, w) => { total++; if (tersimpan.has(kunciKata(n, i + 1, w + 1))) ada++; }));
  return { ada, total };
}

async function putarSumber(kunci, sumber, sesudah, diam = false, gagal = null) {
  hentikanAudio();
  const token = tokenPutar;
  const blob = await dbAmbil(kunci);
  if (token !== tokenPutar) return;
  let daftar;
  if (blob) { urlAktif = URL.createObjectURL(blob); daftar = [urlAktif]; }
  else if (navigator.onLine) daftar = sumber;
  else { if (gagal) gagal(); else if (!diam) toast("Suara belum tersimpan. Unduh dulu di Pengaturan saat ada internet."); else if (sesudah) sesudah(); return; }
  const a = new Audio(); pemutar = a; let i = 0;
  const coba = () => {
    if (i >= daftar.length) { if (gagal) gagal(); else if (!diam) toast("Suara gagal diputar. Periksa koneksi internet."); else if (sesudah) sesudah(); return; }
    a.src = daftar[i++]; a.play().catch(() => {});
  };
  a.onerror = () => { if (pemutar === a) coba(); };
  a.onended = () => { if (pemutar === a && sesudah) sesudah(); };
  coba();
}
function putar(n, no, sesudah) { const q = qariAktif(); return putarSumber(kunciAudio(q.id, n, no), sumberOnline(q, n, no), sesudah); }
function putarBerurutan(daftar, selesai) {
  let i = 0;
  const lanjut = () => { if (i < daftar.length) { const [n, no] = daftar[i++]; putar(n, no, lanjut); } else if (selesai) selesai(); };
  lanjut();
}
/* Memutar beberapa kata berurutan: [[n, no, w], ...] */
function putarKata(daftar) {
  let i = 0;
  const lanjut = () => { if (i < daftar.length) { const [n, no, w] = daftar[i++]; putarSumber(kunciKata(n, no, w), sumberKata(n, no, w), lanjut, i > 1); } };
  lanjut();
}

const unduhan = { jalan: false, berhenti: false, selesai: 0, total: 0, gagal: 0 };
async function unduhSatu(sumber) {
  for (const url of sumber) {
    try {
      const r = await fetch(url, { mode: "cors" });
      if (!r.ok) continue;
      const b = await r.blob();
      if (b.size > 300) return b;
    } catch (e) { /* coba sumber berikutnya */ }
  }
  return null;
}
async function unduhAudio(daftarN) {
  if (unduhan.jalan) return;
  if (!navigator.onLine) { toast("Perangkat sedang offline. Sambungkan internet dulu."); return; }
  if (!idb) { toast("Browser ini tidak mendukung penyimpanan offline."); return; }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  const q = qariAktif(), antre = [];
  for (const n of daftarN) for (let no = 1; no <= SURAH[n].ayat.length; no++) {
    const k = kunciAudio(q.id, n, no);
    if (!tersimpan.has(k)) antre.push([k, sumberOnline(q, n, no)]);
    kataAyat(n, no).forEach((_, w) => { const kk = kunciKata(n, no, w + 1); if (!tersimpan.has(kk)) antre.push([kk, sumberKata(n, no, w + 1)]); });
  }
  Object.assign(unduhan, { jalan: true, berhenti: false, selesai: 0, total: antre.length, gagal: 0 });
  perbaruiUnduhUI();
  const pekerja = async () => {
    while (antre.length && !unduhan.berhenti) {
      const [k, sumber] = antre.shift();
      const b = await unduhSatu(sumber);
      if (b) { try { await dbSimpan(k, b); } catch (e) { unduhan.gagal++; } } else unduhan.gagal++;
      unduhan.selesai++; if (unduhan.selesai % 5 === 0 || !antre.length) perbaruiUnduhUI();
    }
  };
  await Promise.all([pekerja(), pekerja(), pekerja(), pekerja(), pekerja(), pekerja()]);
  unduhan.jalan = false; perbaruiUnduhUI();
  toast(unduhan.berhenti ? "Unduhan dihentikan." : unduhan.gagal ? `${unduhan.gagal} suara gagal diunduh. Coba lagi atau pakai Impor mp3.` : "Selesai! Suara tersimpan untuk offline.", 4000);
}
function perbaruiUnduhUI() {
  const st = $("#statusAudio");
  if (st) {
    const { ada, total } = hitungAudio(URUT);
    const kt = hitungKata(URUT);
    st.textContent = unduhan.jalan ? `Mengunduh… ${unduhan.selesai}/${unduhan.total}` : `Tersimpan: ${ada}/${total} ayat · ${kt.ada}/${kt.total} kata` + (ada === total && kt.ada === kt.total ? " ✅ siap offline" : "");
    $("#barAudio").style.width = (unduhan.jalan ? (unduhan.selesai / Math.max(1, unduhan.total)) : ada / total) * 100 + "%";
    const b = $("#btnUnduh");
    if (b) { b.dataset.aksi = unduhan.jalan ? "hentikanUnduh" : "unduhSemua"; b.innerHTML = unduhan.jalan ? `${ikon("x")} Hentikan` : `${ikon("download")} Unduh semua`; }
  }
  const s = $("#statusSurah");
  if (s) {
    const n = +s.dataset.n, h1 = hitungAudio([n]), h2 = hitungKata([n]);
    const ada = h1.ada + h2.ada, total = h1.total + h2.total;
    s.innerHTML = unduhan.jalan ? `Mengunduh suara… ${unduhan.selesai}/${unduhan.total}` : ada === total ? "🎧 Suara tersimpan, bisa main offline" : `🎧 Suara offline: ${ada}/${total}`;
    const b = $("#btnUnduhSurah"); if (b) b.hidden = ada === total || unduhan.jalan;
  }
}
async function imporMp3(files) {
  if (!idb) return;
  const q = qariAktif(); let masuk = 0; const lewat = [];
  for (const f of files) {
    const m = f.name.match(/(\d{3})(\d{3})/), n = m ? +m[1] : 0, no = m ? +m[2] : 0;
    if (SURAH[n] && no >= 1 && no <= SURAH[n].ayat.length) { await dbSimpan(kunciAudio(q.id, n, no), f); masuk++; }
    else lewat.push(f.name);
  }
  perbaruiUnduhUI();
  toast(`${masuk} file disimpan untuk ${q.nama}.` + (lewat.length ? ` ${lewat.length} file dilewati (nama tidak cocok).` : ""), 4500);
}

/* ================= NAVIGASI ================= */
function ke(nama, param = {}, ganti = false) {
  const st = { nama, param };
  ganti ? history.replaceState(st, "") : history.pushState(st, "");
  tampil(st);
}
window.addEventListener("popstate", (e) => tampil(e.state || { nama: "beranda", param: {} }));
function tampil(st) {
  hentikanAudio(); hapusTimer();
  document.body.classList.toggle("sedang-main", st.nama === "main");
  perbaruiBanner();
  document.querySelectorAll(".konfeti").forEach((k) => k.remove());
  const lt = document.getElementById("lapisTilawah"); if (lt) lt.remove();
  if (G) G.tilawah = false;
  if (!P() && st.nama !== "pemain") st = { nama: "pemain", param: {} };
  (LAYAR[st.nama] || LAYAR.beranda)(st.param || {});
  window.scrollTo(0, 0);
}
function pasang(html, animasi = true) { app.innerHTML = animasi ? `<div class="layar">${html}</div>` : html; }

const kepalaKartu = (judul, sub = "", aksiKembali = "kembali", ikonKembali = "back") =>
  `<div class="kepala"><button class="tombol-gbr" data-aksi="${aksiKembali}" aria-label="${ikonKembali === "home" ? "Beranda" : "Kembali"}">${gbr(ikonKembali === "home" ? "btn-rumah" : "btn-kiri")}</button>
   <div class="judul">${judul}${sub ? `<small>${sub}</small>` : ""}</div></div>`;

/* ================= LAYAR ================= */
const LAYAR = {};

LAYAR.pemain = () => {
  const daftar = Object.values(S.pemain);
  pasang(`
    <div class="papan" style="margin-top:22px"><div class="kayu-gbr">${gbr("papan-kayu")}<h1><span class="kecil">Petualangan</span><span class="besar">Juz 'Amma</span></h1></div><div class="pita">Sambung Ayat • Raih Bintang Ilmu</div></div>
    <div class="kartu">${kepalaKartu("Siapa yang bermain?", "", daftar.length && P() ? "kembali" : "beranda", "home")}
      <div class="badan">
        ${daftar.length ? `<div class="pemain-daftar">${daftar.map((p) => `
          <button class="pemain ${p.nama === S.aktif ? "aktif" : ""}" data-aksi="pilihPemain" data-nama="${esc(p.nama)}">
            ${lebahSVG(tahapUntuk(p), "senang", "", aksesoriUntuk(p))}<span style="flex:1"><b>${esc(p.nama)}</b><br><span class="info">⭐ ${Object.values(p.bintang).reduce((a, b) => a + b, 0)} · ${p.poin} poin</span></span>
            ${p.nama === S.aktif ? ikon("check") : ""}</button>`).join("")}</div>
          <p class="subjudul" style="margin-top:18px">Pemain baru</p>` : `<p class="subjudul">Tulis namamu dulu, ya!</p>`}
        <input class="isian" id="namaBaru" maxlength="24" placeholder="Nama anak" autocomplete="off">
        <div style="margin-top:12px"><button class="btn blok" data-aksi="tambahPemain">${ikon("play")} Ayo mulai</button></div>
      </div></div>`);
  $("#namaBaru").addEventListener("keydown", (e) => { if (e.key === "Enter") AKSI.tambahPemain(); });
};
function tahapUntuk(p) { const t = Object.values(p.bintang).reduce((a, b) => a + b, 0); let i = 0; TAHAP.forEach((x, k) => { if (t >= x.min) i = k; }); return i; }

LAYAR.beranda = () => {
  catatTarget();
  const selesai = jumlahSurahSelesai(), next = misiBerikutnya();
  const tinggi = 112, TINGGI_ZONA = 92;
  // posisi node + kepala wilayah target
  const titik = []; let yy = 0; const kepalaZona = {};
  URUT.forEach((n, i) => {
    const t = targetSurah(n);
    if (i === 0 || targetSurah(URUT[i - 1]) !== t) { kepalaZona[i] = t; yy += TINGGI_ZONA; }
    titik.push({ x: 50 + 27 * Math.sin(i * 1.15), y: yy + 40 }); yy += tinggi;
  });
  const tinggiPeta = yy + 260;
  const zonaHtml = (t) => {
    const sr = surahTarget(t), ok = sr.filter(surahSelesai).length, buka = targetTerbuka(t), tuntas = targetSelesai(t);
    return `<div class="zona-target ${buka ? "" : "terkunci"} ${tuntas ? "tuntas" : ""}" style="--w:${t.warna}">
      ${gbr(t.hadiah, "trofi-zona")}<div style="flex:1"><small>Target ${t.no}</small><b>${esc(t.nama)}</b></div>
      <span class="zona-skor">${tuntas ? "🏆" : buka ? `${ok}/${sr.length}` : ikon("lock")}</span></div>`;
  };
  let jalur = `M${titik[0].x} ${titik[0].y}`;
  for (let i = 1; i < titik.length; i++) jalur += ` C${titik[i - 1].x} ${titik[i - 1].y + tinggi / 2} ${titik[i].x} ${titik[i].y - tinggi / 2} ${titik[i].x} ${titik[i].y}`;
  const hijau = ["#5cc94f", "#6fd35a", "#4dbb5a", "#7ccf4a"];
  const nodes = URUT.map((n, i) => {
    const s = SURAH[n], buka = surahTerbuka(n), ok = surahSelesai(n), skrg = next && next.n === n;
    return `${kepalaZona[i] ? zonaHtml(kepalaZona[i]) : ""}<div class="node ${buka ? "" : "terkunci"} ${ok ? "selesai" : ""} ${skrg ? "sekarang" : ""}">
      <button data-aksi="bukaSurah" data-n="${n}" style="left:${titik[i].x}%" ${buka ? "" : "disabled"} aria-label="Surah ${esc(s.nama)}">
        ${gbr("rumput" + ((i % 4) + 1), "pulau-gbr")}<span class="koin">${ok ? ikon("check") : n}</span>
        <span class="papan-nama">${esc(s.nama)}</span>
        ${buka ? (adaBintang(n) ? bintangDeret(bintangSurah(n)) : "") : `<span class="info">${ikon("lock")}</span>`}
      </button></div>`;
  }).join("");

  pasang(`
    <div class="hero">
      <div class="bar-atas">
        <button class="bulat" data-aksi="kePemain" aria-label="Ganti pemain">${ikon("user")}</button>
        <span class="pil">${gbr("bintang", "pil-gbr")} ${P().poin}</span>
        <span class="pil pil-progres"><span class="rel"><span class="isi" style="display:block;width:${(selesai / URUT.length) * 100}%"></span><span class="teks">${selesai}/${URUT.length} surah</span></span></span>
        <button class="bulat" style="background:linear-gradient(#ffd15e,#ff9f1c);box-shadow:0 4px 0 #c56d00" data-aksi="ke" data-ke="sarang" aria-label="Sarang lebah">${ikon("hive")}</button>
      </div>
      <div class="papan"><div class="kayu-gbr">${gbr("papan-kayu")}<h1><span class="kecil">Petualangan</span><span class="besar">Juz 'Amma</span></h1></div><div class="pita">Sambung Ayat • Raih Bintang Ilmu</div></div>
      <div class="sapaan kanan"><span data-aksi="ke" data-ke="sarang" id="lebahBeranda">${lebahSVG(tahapLebah(), suasana(), tahapLebah() >= 3 ? "terbang" : "")}</span><div class="gelembung">${sapaanLebah()}</div></div>
    </div>
    <div class="ruang-pulau"><div class="tokoh">${gbr("anak-laki", "kiri", "Anak laki-laki")}${gbr("anak-perempuan", "kanan", "Anak perempuan")}</div></div>
    <div class="mulai-wrap">
      <button class="btn besar" data-aksi="mulai">${ikon("play")} Mulai Bermain</button>
      <p class="info di-langit" style="text-align:center;margin:8px 0 0">Lanjut: ${esc(SURAH[next.n].nama)} · Misi ${next.k + 1} (${next.label})</p>
    </div>
    ${kartuTarget()}
    <div class="kartu dunia">
      <div class="kepala"><div class="judul" style="padding:0">Peta Petualangan</div></div>
      <div class="peta" style="height:${tinggiPeta}px">
        <svg class="jalur" viewBox="0 0 100 ${tinggiPeta}" preserveAspectRatio="none" aria-hidden="true">
          <path d="${jalur}" fill="none" stroke="#f3dca2" stroke-width="16" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
          <path d="${jalur}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
        </svg>
        <img src="img/aset/papan-arah.webp" class="gbr hiasan" alt="" style="top:${TINGGI_ZONA + 18}px">
        ${nodes}
        <div class="finis">${gbr("gerbang")}<span class="papan-nama">Khatam Juz 'Amma!</span></div>
      </div>
    </div>
    <nav class="nav-bawah">
      <button data-aksi="ke" data-ke="peringkat">${gbr("piala", "nav-gbr")}Peringkat</button>
      <button data-aksi="ke" data-ke="progres">${gbr("medali", "nav-gbr")}Progres</button>
      <button data-aksi="ke" data-ke="pengaturan">${gbr("btn-atur", "nav-gbr")}Pengaturan</button>
      <button data-aksi="ke" data-ke="bantuan">${gbr("btn-bantuan", "nav-gbr")}Bantuan</button>
    </nav>`);
};

function kartuTarget() {
  const semua = TARGET.every(targetSelesai), t = targetAktif(), sr = surahTarget(t), ok = sr.filter(surahSelesai).length;
  return `<div class="kartu target-kartu" style="--w:${t.warna}"><div class="badan">
    ${semua ? `<div class="baris" style="gap:12px">${gbr("piala", "trofi-kecil")}<div style="flex:1"><b>Khatam Juz 'Amma! 🎉</b><span class="info">Semua target sudah tuntas. MasyaAllah!</span></div></div>`
      : `<div class="baris" style="gap:12px" data-aksi="ke" data-ke="prestasi" role="button">${gbr(t.hadiah, "trofi-kecil")}
        <div style="flex:1"><span class="info">Target ${t.no} dari ${TARGET.length}</span><b>${esc(t.nama)}</b>
          <div class="meter" style="margin:6px 0 4px"><div style="width:${(ok / sr.length) * 100}%;background:var(--w)"></div></div>
          <span class="info">${ok}/${sr.length} surah · ${esc(SURAH[t.dari].nama)} – ${esc(SURAH[t.sampai].nama)}</span></div></div>`}
    <div class="rak-mini">${TARGET.map((x) => `<span class="${targetSelesai(x) ? "dapat" : ""}" title="Target ${x.no}">${gbr(x.hadiah)}</span>`).join("")}</div>
    <div class="kontrol" style="margin-top:12px">
      <button class="btn biru" data-aksi="ke" data-ke="murajaah">🔁 Muraja'ah</button>
      <button class="btn emas-btn" data-aksi="ke" data-ke="prestasi">🏆 Prestasi</button>
    </div></div></div>`;
}

LAYAR.surah = ({ n, mode = "sambung" }) => {
  const s = SURAH[n], daftar = daftarMisi(mode, n);
  pasang(`
    <div class="kartu" style="margin-top:16px">${kepalaKartu(`${s.n}. ${esc(s.nama)}`, esc(s.arti), "keBeranda", "home")}
      <div class="badan">
        <div class="kepala-surah"><span class="arab">${s.ar}</span><div style="flex:1"><b>${s.ayat.length} ayat</b><div class="info" id="statusSurah" data-n="${n}"></div></div>
          <button class="btn biru kecil" id="btnUnduhSurah" data-aksi="unduhSurah" data-n="${n}">${ikon("download")} Simpan</button></div>
        <div class="tab" style="margin-top:14px">
          <button class="${mode === "sambung" ? "aktif" : ""}" data-aksi="tabMode" data-n="${n}" data-mode="sambung">🧩 Sambung Ayat</button>
          <button class="${mode === "susun" ? "aktif" : ""}" data-aksi="tabMode" data-n="${n}" data-mode="susun">🔢 Susun Ayat</button>
        </div>
        <p class="info" style="margin:-4px 0 12px">${mode === "sambung" ? "Dengarkan ayat, lalu susun ayat-ayat berikutnya sesuai urutan." : "Susun ayat-ayat sesuai urutan yang benar."}</p>
        <div class="misi-daftar">${daftar.map((m) => {
          const buka = misiTerbuka(m);
          return `<button class="misi" data-aksi="mainMisi" data-id="${m.id}" ${buka ? "" : "disabled"}>
            <span class="nomor">${buka ? m.k + 1 : ikon("lock")}</span>
            <span class="teks"><b>Misi ${m.k + 1}</b><span class="info">${m.label}</span></span>
            ${bintangDeret(bintangMisi(m.id))}</button>`;
        }).join("")}</div>
      </div></div>`);
  perbaruiUnduhUI();
};

/* ---------- Permainan ---------- */
let G = null;
const cariMisi = (id) => { const [mode, n, k] = id.split(":"); return daftarMisi(mode, +n)[+k]; };

function mulaiMisi(id, ganti = false) {
  const m = cariMisi(id);
  if (!m) return ke("beranda");
  G = { m, nyawa: NYAWA, poin: 0, petunjuk: 0, tahapAwal: tahapLebah() };
  if (m.mode === "sambung") {
    const ukuran = S.tingkat === "sulit" ? 4 : 3;
    G.soal = [];
    for (let a = m.dari; a <= m.sampai; a += ukuran) G.soal.push([a, Math.min(a + ukuran - 1, m.sampai)]);
    if (G.soal.length > 1 && G.soal[G.soal.length - 1][0] === G.soal[G.soal.length - 1][1]) { const akhir = G.soal.pop(); G.soal[G.soal.length - 1][1] = akhir[1]; }
    G.i = 0; siapkanSoal();
  } else {
    const s = SURAH[m.n];
    G.ayat = []; for (let no = m.dari; no <= m.sampai; no++) G.ayat.push({ n: m.n, no, teks: s.ayat[no - 1][0], arti: s.ayat[no - 1][1] });
    const mudah = S.tingkat === "mudah" && G.ayat.length > 1;
    G.slot = G.ayat.map((a, i) => (mudah && i === 0 ? a : null));
    G.kartu = acak(mudah ? G.ayat.slice(1) : G.ayat);
    if (G.kartu.length > 1 && G.kartu.every((a, i) => a.no === (mudah ? G.ayat.slice(1) : G.ayat)[i].no)) G.kartu.reverse();
    G.pilih = null; G.salahSlot = {}; G.sorot = null; G.tilawahDipakai = 0;
  }
  ke("main", { id }, ganti);
}

function teksAyat(n, no) { return SURAH[n].ayat[no - 1][0]; }
const nSoal = () => (G && G.soal && G.soal[G.i] && G.soal[G.i][2]) || G.m.n;

/* ---------- Puzzle Sambung Ayat: susun potongan ayat berikutnya ---------- */
let idKeping = 0;
const TANDA_WAQAF = /[\u06D6-\u06DC]/;
/* Potongan satu ayat: utuh, atau dipecah di tanda waqaf bila ayatnya panjang */
function potonganAyat(n, no, batasKata) {
  const kata = kataAyat(n, no);
  if (kata.length < batasKata || !kata.some((k) => TANDA_WAQAF.test(k))) return [{ teks: kata.join(" "), n, no, utuh: true }];
  const hasil = []; let mulai = 0;
  kata.forEach((k, i) => {
    if ((TANDA_WAQAF.test(k) && i < kata.length - 1) || i === kata.length - 1) {
      hasil.push({ teks: kata.slice(mulai, i + 1).join(" "), n, no, utuh: false, kata: kata.slice(mulai, i + 1).map((_, w) => [n, no, mulai + w + 1]) });
      mulai = i + 1;
    }
  });
  return hasil;
}
function siapkanSoal() {
  const n = nSoal(), [a, b] = G.soal[G.i], sulit = S.tingkat === "sulit", batas = sulit ? 5 : 8;
  const benar = [];
  for (let no = a; no <= b; no++) benar.push(...potonganAyat(n, no, batas).map((x) => ({ ...x, id: ++idKeping })));
  const umpan = [];
  if (sulit) {
    const sudah = new Set(benar.map((x) => x.teks));
    const luar = acak(SURAH[n].ayat.map((_, i) => i + 1).filter((no) => (no < a - 1 || no > b)));
    for (const no of luar) { const x = ambil(potonganAyat(n, no, batas)); if (!sudah.has(x.teks)) { umpan.push({ ...x, id: ++idKeping, umpan: true }); break; } }
  }
  G.keping = Object.fromEntries([...benar, ...umpan].map((x) => [x.id, x]));
  G.urutan = benar.map((x) => x.teks);
  let bank = acak([...benar, ...umpan].map((x) => x.id));
  if (bank.length > 1 && bank.every((id, i) => benar[i] && G.keping[id].teks === benar[i].teks)) bank.reverse();
  G.bank = bank; G.jawab = []; G.kunci = 0;
  G.terjawab = false; G.salahSoal = 0; G.pakaiPetunjuk = false; G.pesan = ""; G.pesanTipe = ""; G.tilawahDipakai = 0;
}
const putarKeping = (k) => (k.utuh ? putar(k.n, k.no) : putarKata(k.kata));
const ayatSoal = () => { const [a, b] = G.soal[G.i]; return Array.from({ length: b - a + 1 }, (_, i) => a + i); };
function periksaJawaban() {
  if (G.terjawab || G.jawab.length < G.urutan.length) return;
  let cocok = 0;
  while (cocok < G.urutan.length && G.keping[G.jawab[cocok]].teks === G.urutan[cocok]) cocok++;
  const n = nSoal();
  if (cocok === G.urutan.length) {
    G.terjawab = true; G.kunci = cocok;
    G.poin += G.salahSoal ? 50 : 100;
    G.pesan = ambil(["Benar! 👏", "MasyaAllah! ✨", "Hebat sekali! 🌟", "Tepat! 🎉"]); G.pesanTipe = "ok";
    SFX.benar(); renderSambung(); animasiLebah("lompat");
    tunda(() => putarBerurutan(ayatSoal().map((no) => [n, no])), 350);
  } else {
    G.salahSoal++; G.nyawa--;
    // salah susun: semua potongan kembali, anak mengulang dari ayat pertama
    const semua = G.jawab.slice();
    G.jawab = []; G.kunci = 0; G.bank = acak([...G.bank, ...semua]); G.goyang = semua.slice(cocok);
    G.pesan = G.nyawa > 0 ? "Belum tepat. Ulangi dari ayat pertama, ya!" : "Nyawa habis…"; G.pesanTipe = "salah";
    SFX.salah(); renderSambung(); animasiLebah("goyang");
    if (G.nyawa <= 0) tunda(misiGagal, 1100);
  }
}
function pindahKeping(id, keJawab, posisi) {
  if (G.terjawab) return;
  const iJ = G.jawab.indexOf(id);
  if (iJ >= 0 && iJ < G.kunci) return; // potongan terkunci
  G.jawab = G.jawab.filter((x) => x !== id); G.bank = G.bank.filter((x) => x !== id);
  if (keJawab) {
    const pos = Math.max(G.kunci, Math.min(posisi == null ? G.jawab.length : posisi, G.jawab.length));
    G.jawab.splice(pos, 0, id);
  } else G.bank.push(id);
  G.pesan = ""; G.pesanTipe = "";
  renderSambung();
  if (G.jawab.length === G.urutan.length) tunda(periksaJawaban, 350);
}

LAYAR.main = ({ id }) => {
  if (id === "murajaah") { if (!G || !G.m.murajaah) { ke("murajaah", {}, true); return; } }
  else if (!G || G.m.id !== id) { mulaiMisi(id, true); return; }
  G.m.mode === "sambung" ? renderSambung(true) : renderSusun(true);
};

function kerangkaMain(isi, sub, animasi) {
  const s = SURAH[nSoal()], t = tahapLebah();
  const judul = G.m.murajaah ? "Muraja'ah" : G.m.mode === "sambung" ? "Misi Sambung Ayat" : "Misi Susun Ayat";
  pasang(`
    <div class="kartu" style="margin-top:16px">
      ${kepalaKartu(judul, `${esc(s.nama)} · ${G.m.murajaah ? "soal acak" : "Misi " + (G.m.k + 1)}`, "keluarMain", "home")}
      <div class="badan">
        <div class="status-misi"><span class="level">${sub}</span>
          <span class="nyawa" aria-label="Nyawa ${G.nyawa}">${[...Array(NYAWA)].map((_, i) => gbr("hati", i < G.nyawa ? "hati" : "hati habis")).join("")}</span></div>
        ${isi}
      </div>
    </div>`, animasi);
  return t;
}
function animasiLebah(kelas) {
  const el = $("#pemandu .lebah");
  if (!el) return;
  el.classList.remove("lompat", "goyang"); void el.getBoundingClientRect(); el.classList.add(kelas);
}

function renderSambung(animasi = false) {
  const n = nSoal(), [a, b] = G.soal[G.i], p = a > 1 ? a - 1 : null, t = tahapLebah(), sisa = G.urutan.length - G.jawab.length;
  const rentang = a === b ? `ayat ${a}` : `ayat ${a}–${b}`;
  const keping = (id, i, diJawab) => {
    const k = G.keping[id], kunci = diJawab && (i < G.kunci || G.terjawab);
    return `<div class="keping ${k.utuh ? "" : "waqaf"} ${kunci ? "terkunci" : ""} ${G.goyang && G.goyang.includes(id) ? "goyang" : ""}" data-keping="${id}" role="button" tabindex="0" aria-label="Potongan ayat: ketuk untuk mendengar, seret untuk memilih">
      ${diJawab ? `<span class="urut">${i + 1}</span>` : ""}<span class="teks">${k.teks}</span><span class="spk-ikon" aria-hidden="true">${ikon("speaker")}</span></div>`;
  };
  kerangkaMain(`
    <div class="pemandu"><span id="pemandu">${lebahSVG(t, G.terjawab ? "senang" : "biasa", t >= 3 ? "terbang" : "")}</span>
      ${p ? `<div class="gulungan" data-aksi="dengarSoal" role="button" aria-label="Dengar ayat ${p}">
        <span class="label">${ikon("speaker")} Ayat ${p}</span><span class="arab">${teksAyat(n, p)}</span></div>`
        : `<div class="gulungan awal"><span class="label">Awal surah</span><span class="judul-surah">${esc(SURAH[n].nama)}</span><span class="arab">${SURAH[n].ar}</span></div>`}</div>
    <div class="tanya">${p ? `Susun ${rentang} sesudahnya!` : `Susun ${rentang} dari awal surah!`}</div>
    <div class="zona-jawab ${G.terjawab ? "benar" : ""}" data-zona="jawab">
      ${G.jawab.map((id, i) => keping(id, i, true)).join("")}
      ${[...Array(Math.max(0, sisa))].map((_, i) => `<div class="keping-kosong">${G.jawab.length + i + 1}</div>`).join("")}
    </div>
    ${G.terjawab ? "" : `<div class="info" style="text-align:center;margin:8px 0 4px">👆 Ketuk untuk mendengar · ✋ seret ke kotak atas untuk memilih</div>
    <div class="zona-bank" data-zona="bank">${G.bank.map((id) => keping(id, -1, false)).join("") || `<span class="info">Semua potongan sudah dipakai</span>`}</div>`}
    <div class="pesan ${G.pesanTipe || ""}" id="pesan">${G.pesan || ""}</div>
    ${G.terjawab
      ? `<div class="terjemah">${ayatSoal().map((no) => `<div><b>${no}.</b> ${esc(SURAH[n].ayat[no - 1][1])}</div>`).join("")}</div>
         <div style="margin-top:14px"><button class="btn besar" data-aksi="soalBerikut">${ikon("play")} ${G.i + 1 < G.soal.length ? "Lanjut" : "Selesai"}</button></div>`
      : `<div class="kontrol empat">${p ? `<button class="btn biru" data-aksi="dengarSoal">${ikon("speaker")} Ayat ${p}</button>` : ""}
         <button class="btn oranye" data-aksi="dengarTarget" ${p ? "" : 'style="grid-column:1/-1"'}>${ikon("speaker")} ${a === b ? `Ayat ${a}` : `Ayat ${a}–${b}`}</button>
         ${tombolTilawah()}
         <button class="btn ungu" data-aksi="petunjuk">${ikon("bulb")} Petunjuk</button></div>`}
  `, `Soal ${G.i + 1} dari ${G.soal.length}`, animasi);
  G.goyang = null;
  if (animasi) tunda(() => (p ? putar(n, p) : null), 350);
}

function renderSusun(animasi = false) {
  const t = tahapLebah(), kosong = G.slot.findIndex((x) => !x);
  kerangkaMain(`
    <div class="pemandu" style="align-items:center"><span id="pemandu">${lebahSVG(t, kosong < 0 ? "senang" : "biasa", t >= 3 ? "terbang" : "")}</span>
      <div class="gelembung" style="margin:0">Ketuk kartu untuk mendengar, lalu ketuk nomor ayatnya.</div></div>
    <div class="slot-daftar" style="margin-top:12px">${G.slot.map((a, i) => `
      <button class="slot ${a ? "terisi" : ""} ${G.goyangSlot === i ? "salah" : ""}" data-aksi="slot" data-i="${i}">
        <span class="nomor-ayat">${G.ayat[i].no}</span>
        ${a ? `<span class="arab">${a.teks}</span>${ikon("speaker")}` : `<span class="kosong">ketuk di sini</span>`}
      </button>`).join("")}</div>
    <div class="kartu-ayat-daftar">${G.kartu.map((a, i) => `
      <button class="kartu-ayat ${G.pilih === i ? "dipilih" : ""}" style="${G.sorot === i ? "outline:4px dashed #9a4dff;outline-offset:3px" : ""}" data-aksi="pilihKartu" data-i="${i}">${a.teks}</button>`).join("")}</div>
    <div class="pesan ${G.pesanTipe || ""}" id="pesan">${G.pesan || ""}</div>
    ${kosong < 0 ? "" : `<div class="kontrol empat"><button class="btn biru" data-aksi="dengarSlot">${ikon("speaker")} Ayat ${G.ayat[kosong].no}</button>
      ${tombolTilawah()}
      <button class="btn ungu" data-aksi="petunjukSusun" style="grid-column:1/-1">${ikon("bulb")} Petunjuk</button></div>`}
  `, `${G.slot.filter(Boolean).length} dari ${G.slot.length} ayat`, animasi);
  G.goyangSlot = null;
  if (animasi && G.slot[0]) tunda(() => putar(G.m.n, G.slot[0].no), 350);
}

function hitungBintang() { let b = G.nyawa; if (G.petunjuk > 0) b = Math.min(b, 2); return Math.max(1, b); }

function misiSelesai() {
  if (G.m.murajaah) return murajaahSelesai();
  const b = hitungBintang(), p = P();
  const bonus = b === 3 ? 200 : 0;
  G.poin += bonus;
  const lama = p.bintang[G.m.id] || 0;
  if (b > lama) p.bintang[G.m.id] = b;
  p.poin += G.poin;
  beriMakan(b); simpan();
  const targetBaru = catatTarget();
  SFX.menang();
  ke("hasil", { id: G.m.id, b, poin: G.poin, naik: tahapLebah() > G.tahapAwal ? tahapLebah() : 0, target: targetBaru.length ? targetBaru[0].no : 0 }, true);
}
function misiGagal() { ke("gagal", { id: G.m.id }, true); }

LAYAR.hasil = ({ id, b, poin, naik, target }) => {
  const m = cariMisi(id), s = SURAH[m.n];
  const berikut = misiLanjutan(m);
  const ayatMisi = []; for (let no = m.dari; no <= m.sampai; no++) ayatMisi.push(no);
  pasang(`
    <div class="kartu" style="margin-top:16px"><div class="hasil"><div class="sinar"></div>
      <div class="hasil-atas"><span id="pemandu">${lebahSVG(tahapLebah(), "senang")}</span>${gbr("peti-bintang", "peti")}</div>
      <div class="spanduk"><span>${SPANDUK[b]}</span></div>
      <div class="bintang-besar">${bintangDeret(b)}</div>
      <div class="poin">${poin} POIN</div>
      <span class="pita-hasil">${esc(s.nama)} • Misi ${m.k + 1} · ${m.label}</span>
      <div class="lencana">${gbr(b === 3 ? "piala" : b === 2 ? "lencana" : "medali", "lencana-gbr")}${LENCANA[b]}</div>
      ${target ? `<div class="target-tuntas" style="--w:${TARGET[target - 1].warna}">${gbr(TARGET[target - 1].hadiah, "trofi")}
          <div><b>🏆 Target ${target} tuntas!</b><span>${esc(TARGET[target - 1].nama)} · Lebi mendapat ${esc(TARGET[target - 1].aksesori)}</span></div>
          <button class="btn emas-btn kecil" data-aksi="sertifikat" data-t="${target}">🎓 Sertifikat</button></div>` : ""}
      ${naik ? `<p class="subjudul" style="justify-content:center">🎊 Lebi tumbuh jadi ${TAHAP[naik].nama}!</p>` : `<p class="info">Lebi kenyang dan makin semangat! 🐝</p>`}
      <button class="btn biru kecil" data-aksi="dengarUlang" data-n="${m.n}" data-ayat="${ayatMisi.join(",")}">${ikon("speaker")} Dengar ulang semua ayat</button>
      <div class="aksi-hasil">
        ${berikut ? `<button class="btn" data-aksi="mainMisi" data-id="${berikut.id}" data-ganti="1">${ikon("play")} Lanjut</button>` : `<button class="btn" data-aksi="keBeranda">${ikon("home")} Peta</button>`}
        <button class="btn oranye" data-aksi="mainMisi" data-id="${m.id}" data-ganti="1">${ikon("replay")} Ulangi</button>
      </div>
      <button class="btn kecil biru" style="margin-top:12px" data-aksi="bukaSurah" data-n="${m.n}" data-mode="${m.mode}">Daftar misi</button>
    </div></div>`);
  konfeti(target ? 120 : b === 3 ? 60 : 30);
  tunda(() => animasiLebah("lompat"), 300);
};
function misiLanjutan(m) {
  const l = daftarMisi(m.mode, m.n);
  if (m.k + 1 < l.length) return l[m.k + 1];
  const i = URUT.indexOf(m.n);
  if (i + 1 < URUT.length && surahTerbuka(URUT[i + 1])) return daftarMisi(m.mode, URUT[i + 1])[0];
  return null;
}
function konfeti(jumlah) {
  const warna = ["#ffc83d", "#3fbf4a", "#2b8cf0", "#ff6fa5", "#9a4dff", "#ff8b1f"];
  for (let i = 0; i < jumlah; i++) {
    const c = document.createElement("span");
    c.className = "konfeti";
    c.style.cssText = `left:${Math.random() * 100}%;background:${ambil(warna)};animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random() * 0.8}s`;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 5500);
  }
}

LAYAR.gagal = ({ id }) => {
  if (id === "murajaah") {
    pasang(`
      <div class="kartu" style="margin-top:16px"><div class="hasil">
        <div class="hasil-atas"><span id="pemandu">${lebahSVG(tahapLebah(), "biasa")}</span>${gbr("rehal", "peti")}</div>
        <div class="spanduk"><span>Hampir Berhasil!</span></div>
        <p style="font-size:1.05rem">Nyawamu habis. Tidak apa-apa, muraja'ah memang untuk melatih ingatan. 💪</p>
        <div class="aksi-hasil">
          <button class="btn oranye" data-aksi="murajaahLagi">${ikon("replay")} Ulangi</button>
          <button class="btn" data-aksi="keBeranda">${ikon("home")} Beranda</button>
        </div></div></div>`);
    return;
  }
  const m = cariMisi(id);
  pasang(`
    <div class="kartu" style="margin-top:16px"><div class="hasil">
      <div class="hasil-atas"><span id="pemandu">${lebahSVG(tahapLebah(), "biasa")}</span>${gbr("rehal", "peti")}</div>
      <div class="spanduk"><span>Hampir Berhasil!</span></div>
      <p style="font-size:1.05rem">Nyawamu habis. Tidak apa-apa!<br>Dengarkan lagi ayatnya, lalu coba sekali lagi, ya. 💪</p>
      <button class="btn biru kecil" data-aksi="dengarUlang" data-n="${m.n}" data-ayat="${Array.from({ length: m.sampai - m.dari + 1 }, (_, i) => m.dari + i).join(",")}">${ikon("speaker")} Dengar semua ayat</button>
      <div class="aksi-hasil">
        <button class="btn oranye" data-aksi="mainMisi" data-id="${m.id}" data-ganti="1">${ikon("replay")} Ulangi</button>
        <button class="btn" data-aksi="bukaSurah" data-n="${m.n}" data-mode="${m.mode}">Daftar misi</button>
      </div></div></div>`);
};

/* ---------- Sarang lebah ---------- */
LAYAR.sarang = () => {
  const t = tahapLebah(), tb = totalBintang(), next = TAHAP[t + 1], sm = semangat();
  const dari = TAHAP[t].min, persen = next ? ((tb - dari) / (next.min - dari)) * 100 : 100;
  pasang(`
    <div class="kartu" style="margin-top:16px">${kepalaKartu("Sarang Lebah", `Lebi milik ${esc(P().nama)}`)}
      <div class="badan">
        <div class="sarang"><span id="pemandu">${lebahSVG(t, suasana(), t >= 3 ? "terbang" : "")}</span>
          <div class="subjudul" style="justify-content:center;margin:0">${TAHAP[t].nama}</div></div>
        <div class="gelembung" style="margin:12px 0" id="kataLebah">${sapaanLebah()}</div>
        <div class="baris" style="justify-content:space-between"><b>Semangat</b><span class="info">${sm}%</span></div>
        <div class="meter"><div style="width:${sm}%"></div></div>
        <div class="statistik">
          <div><b>${tb}</b><span class="info">⭐ Bintang</span></div>
          <div><b>${streak()}</b><span class="info">🔥 Hari</span></div>
          <div><b>${P().madu || 0}</b><span class="info">🍯 Madu</span></div>
        </div>
        <div class="baris" style="justify-content:space-between"><b>${next ? `Menuju ${next.nama}` : "Tahap tertinggi! 🎉"}</b><span class="info">${next ? `${tb}/${next.min} ⭐` : ""}</span></div>
        <div class="meter"><div style="width:${persen}%;background:linear-gradient(#fff3a6,#ffc83d)"></div></div>
        <div class="tahap-daftar">${TAHAP.map((x, i) => `<div class="${i <= t ? "capai" : ""}">${lebahSVG(i, "senang")}${x.nama}</div>`).join("")}</div>
        <div class="kontrol"><button class="btn oranye" data-aksi="elus">🤲 Elus</button><button class="btn" data-aksi="mulai">${ikon("play")} Main</button>
          <button class="btn biru" data-aksi="ke" data-ke="murajaah">🔁 Muraja'ah</button><button class="btn emas-btn" data-aksi="ke" data-ke="prestasi">🏆 Prestasi</button></div>
        <p class="info" style="margin-top:12px">Semangat Lebi naik setiap kamu menyelesaikan misi atau muraja'ah (muraja'ah juga memberi 🍯 madu), dan turun pelan kalau beberapa hari tidak bermain. Lebi tidak akan pernah mati, ia hanya mengantuk. 😊</p>
      </div></div>`);
};

/* ---------- Peringkat ---------- */
LAYAR.peringkat = () => {
  const daftar = Object.values(S.pemain).sort((a, b) => b.poin - a.poin);
  const medal = ["🥇", "🥈", "🥉"];
  pasang(`
    <div class="kartu" style="margin-top:16px">${kepalaKartu("Peringkat", "Pemain di perangkat ini")}
      <div class="badan"><div class="pemain-daftar">${daftar.map((p, i) => `
        <div class="pemain ${p.nama === S.aktif ? "aktif" : ""}"><span class="medal">${medal[i] || i + 1}</span>${lebahSVG(tahapUntuk(p), "senang", "", aksesoriUntuk(p))}
          <span style="flex:1"><b>${esc(p.nama)}</b><br><span class="info">⭐ ${Object.values(p.bintang).reduce((a, b) => a + b, 0)} bintang</span></span>
          <span class="pil" style="background:#2fa36b">${p.poin}</span></div>`).join("")}</div>
        <div style="margin-top:14px"><button class="btn biru blok" data-aksi="kePemain">${ikon("user")} Tambah / ganti pemain</button></div>
      </div></div>`);
};

/* ---------- Progres ---------- */
LAYAR.progres = () => {
  let misiOk = 0, misiTotal = 0;
  const baris = URUT.map((n) => {
    const s = SURAH[n], sb = daftarMisi("sambung", n), ss = daftarMisi("susun", n);
    const a = sb.filter((m) => bintangMisi(m.id) > 0).length, b = ss.filter((m) => bintangMisi(m.id) > 0).length;
    misiOk += a + b; misiTotal += sb.length + ss.length;
    return `<div class="progres-surah"><div><b>${n}. ${esc(s.nama)}</b>
        <div class="info">Sambung ${a}/${sb.length} · Susun ${b}/${ss.length}</div>
        <div class="bar-tipis"><div style="width:${(a / sb.length) * 100}%"></div></div>
        <div class="bar-tipis emas"><div style="width:${(b / ss.length) * 100}%"></div></div></div>
      <span class="arab" style="font-size:1.4rem">${s.ar}</span></div>`;
  }).join("");
  pasang(`
    <div class="kartu" style="margin-top:16px">${kepalaKartu("Progres", esc(P().nama))}
      <div class="badan">
        <div class="statistik">
          <div><b>${jumlahSurahSelesai()}</b><span class="info">Surah</span></div>
          <div><b>${misiOk}/${misiTotal}</b><span class="info">Misi</span></div>
          <div><b>${totalBintang()}</b><span class="info">⭐ Bintang</span></div>
        </div>
        <button class="btn emas-btn blok" data-aksi="ke" data-ke="prestasi" style="margin-bottom:12px">🏆 Target, Trofi & Sertifikat</button>
        <p class="info">Batang hijau = Sambung Ayat, batang kuning = Susun Ayat. Surah dihitung selesai jika semua misi Sambung Ayat sudah berbintang.</p>
        ${baris}
      </div></div>`);
};

/* ---------- Pengaturan ---------- */
LAYAR.pengaturan = () => {
  pasang(`
    <div class="kartu" style="margin-top:16px">${kepalaKartu("Pengaturan")}
      <div class="badan">
        <p class="subjudul">${ikon("user")} Pemain</p>
        <div class="baris"><b style="flex:1">${esc(P().nama)}</b><button class="btn biru kecil" data-aksi="kePemain">Ganti</button></div>

        <p class="subjudul" style="margin-top:20px">🎯 Tingkat kesulitan</p>
        <div class="pilihan">
          <button class="${S.tingkat === "mudah" ? "aktif" : ""}" data-aksi="tingkat" data-v="mudah">😊 Mudah</button>
          <button class="${S.tingkat === "sulit" ? "aktif" : ""}" data-aksi="tingkat" data-v="sulit">💪 Sulit</button>
        </div>
        <p class="info">Mudah: 3 ayat per soal, ayat sangat panjang dipecah di tanda waqaf, dan ayat pertama Susun Ayat sudah terpasang. Sulit: 4 ayat per soal, lebih banyak ayat dipecah di tanda waqaf, ada 1 potongan pengecoh, dan mendengar ayat jawaban dihitung sebagai petunjuk.</p>

        <p class="subjudul" style="margin-top:20px">🗺️ Urutan bermain</p>
        <div class="pilihan">
          <button class="${S.bukaSemua ? "" : "aktif"}" data-aksi="urutan" data-v="urut">🔒 Berurutan</button>
          <button class="${S.bukaSemua ? "aktif" : ""}" data-aksi="urutan" data-v="bebas">🔓 Bebas</button>
        </div>
        <p class="info">Berurutan: surah, misi, dan target terbuka satu per satu. Bebas: anak boleh memilih surah dan misi mana saja sesuai kemampuannya.</p>

        <p class="subjudul" style="margin-top:20px">🎧 Suara qari</p>
        <select class="isian" data-aksi-ubah="qari">${QARI.map((q) => `<option value="${q.id}" ${q.id === S.qari ? "selected" : ""}>${q.nama}</option>`).join("")}</select>
        <div class="info" id="statusAudio" style="margin-top:8px"></div>
        <div class="meter" style="margin-top:6px"><div id="barAudio"></div></div>
        <div class="baris" style="margin-top:12px">
          <button class="btn kecil" id="btnUnduh" data-aksi="unduhSemua">${ikon("download")} Unduh semua</button>
          <button class="btn biru kecil" data-aksi="impor">📁 Impor mp3</button>
          <button class="btn merah kecil" data-aksi="hapusAudio">${ikon("x")} Hapus</button>
          <input type="file" id="fileMp3" accept="audio/*" multiple hidden>
        </div>
        <p class="info">Unduh sekali saat ada internet (sekitar 50–80 MB per qari, termasuk suara per kata untuk puzzle), lalu suara bisa diputar tanpa internet. Jika unduhan gagal, impor file mp3 per ayat bernama seperti <b>114001.mp3</b> (surah 114, ayat 1).</p>

        <p class="subjudul" style="margin-top:20px">⚙️ Lainnya</p>
        <label class="saklar"><span>Efek suara (benar/salah)</span><input type="checkbox" data-aksi-ubah="efek" ${S.efek ? "checked" : ""}></label>
        ${diAplikasi() ? `<p class="info" style="margin-top:12px">✅ Game ini sudah terpasang sebagai aplikasi.</p>` : `<div style="margin-top:12px"><button class="btn biru blok" data-aksi="pasangApp">📲 Pasang sebagai aplikasi</button></div>`}
        <div style="margin-top:16px"><button class="btn merah blok" data-aksi="hapusPemain">Hapus data ${esc(P().nama)}</button></div>
      </div></div>`);
  perbaruiUnduhUI();
  $("#fileMp3").addEventListener("change", (e) => { imporMp3(e.target.files); e.target.value = ""; });
};

/* ---------- Bantuan ---------- */
LAYAR.bantuan = () => {
  pasang(`
    <div class="kartu" style="margin-top:16px">${kepalaKartu("Bantuan")}
      <div class="badan">
        <p class="subjudul">🧩 Sambung Ayat</p>
        <p>Dengarkan ayat di gulungan, lalu susun <b>ayat-ayat berikutnya</b> sesuai urutan di kotak jawaban. Ayat yang panjang dipecah di tanda waqaf. <b>Ketuk</b> pilihan untuk mendengar bacaannya, jadi anak yang belum bisa membaca tetap bisa bermain. <b>Seret</b> pilihan ke kotak jawaban untuk memilihnya, atau seret kembali ke bawah untuk membatalkan. Kalau susunannya salah, semua potongan kembali dan anak mengulang dari ayat pertama.</p>
        <p class="subjudul">📖 Bantuan Tilawah</p>
        <p>Tombol <b>Tilawah</b> memutar bacaan satu surah penuh. Selama tilawah berbunyi, layar terkunci dan suara tidak bisa dihentikan, supaya anak mendengarkan dengan seksama. Bisa dipakai 2 kali per soal dan tidak mengurangi bintang.</p>
        <p class="subjudul">🏆 Target Final</p>
        <p>Juz 'Amma dibagi menjadi 4 target: ${TARGET.map((t) => `<b>${esc(t.nama)}</b> (${esc(SURAH[t.dari].nama)}–${esc(SURAH[t.sampai].nama)})`).join(", ")}. Setiap target yang tuntas memberi trofi, aksesori untuk Lebi, dan sertifikat bernama anak (gambar dan PDF).</p>
        <p class="subjudul">🔁 Muraja'ah</p>
        <p>Menu untuk mengulang surah yang sudah dipelajari, kapan saja. Soalnya acak, bintang tidak berubah, dan Lebi mendapat madu.</p>
        <p class="subjudul">🔢 Susun Ayat</p>
        <p>Ketuk kartu ayat untuk mendengarnya, lalu ketuk kotak bernomor yang sesuai urutannya.</p>
        <p class="subjudul">❤️ Nyawa & ⭐ Bintang</p>
        <p>Setiap jawaban salah mengurangi satu nyawa. Bintang = sisa nyawa. Memakai Petunjuk membuat bintang paling banyak 2.</p>
        <p class="subjudul">🐝 Lebi</p>
        <p>Lebi adalah lebah peliharaanmu. Ia tumbuh dari telur menjadi Lebah Penjaga Ayat saat bintangmu bertambah.</p>
        <p class="subjudul">📴 Main tanpa internet</p>
        <p>Buka game ini sekali saat online, lalu unduh suara qari di Pengaturan. Setelah itu game bisa dimainkan offline. Di HP, pilih “Tambahkan ke layar utama” agar terasa seperti aplikasi.</p>
        <p class="subjudul">📚 Sumber</p>
        <p class="info">Teks Al-Qur'an (rasm Utsmani) dan terjemahan Indonesia: paket quran-json (CC BY 4.0) dari The Noble Qur'an Encyclopedia. Suara qari diputar dari cdn.islamic.network dan everyayah.com, suara per kata dari Quran.com (audio.qurancdn.com). Font: Amiri, Lilita One, Nunito (SIL OFL). Tanda baca teks Utsmani bisa berbeda sedikit dengan Mushaf Standar Indonesia.</p>
      </div></div>`);
};

/* ================= BANTUAN TILAWAH (satu surah, tidak bisa dijeda) ================= */
function tombolTilawah() {
  const sisa = MAKS_TILAWAH - (G.tilawahDipakai || 0);
  return `<button class="btn hijau-tua" data-aksi="tilawah" ${sisa > 0 ? "" : "disabled"}>📖 Tilawah ${sisa > 0 ? `(${sisa})` : ""}</button>`;
}
const renderUlang = () => { if (G) (G.m.mode === "sambung" ? renderSambung() : renderSusun()); };
function mulaiTilawah() {
  if (!G || G.tilawah) return;
  if ((G.tilawahDipakai || 0) >= MAKS_TILAWAH) { toast("Bantuan tilawah sudah dipakai 2 kali di soal ini."); return; }
  const n = G.m.mode === "sambung" ? nSoal() : G.m.n, s = SURAH[n], jml = s.ayat.length, q = qariAktif();
  G.tilawah = true; G.tilawahDipakai = (G.tilawahDipakai || 0) + 1;
  const lapis = document.createElement("div");
  lapis.className = "tirai tilawah"; lapis.id = "lapisTilawah"; lapis.setAttribute("role", "dialog"); lapis.setAttribute("aria-live", "polite");
  lapis.innerHTML = `<div class="kartu"><div class="kepala"><div class="judul" style="padding:0">📖 Tilawah ${esc(s.nama)}</div></div>
    <div class="badan" style="text-align:center">
      <div class="gelombang"><span></span><span></span><span></span><span></span><span></span></div>
      <p class="subjudul" style="justify-content:center;margin:8px 0 2px">Dengarkan dengan seksama…</p>
      <p class="info" style="margin:0 0 10px">Perhatikan urutan ayatnya. Setelah tilawah selesai, lanjutkan menyusun.</p>
      <div class="arab" style="font-size:2rem;color:var(--hijau-tua)">${s.ar}</div>
      <div class="info" id="tilawahAyat" style="margin-top:6px">Memuat…</div>
      <div class="meter" style="margin-top:8px"><div id="tilawahBar" style="width:0"></div></div>
    </div></div>`;
  document.body.appendChild(lapis);
  let no = 0, berhasil = 0, jaga = null;
  const selesai = () => {
    clearTimeout(jaga);
    if (G) G.tilawah = false;
    lapis.remove();
    if (!berhasil) toast("Suara tilawah belum bisa diputar. Periksa internet atau unduh suara di Pengaturan.", 4000);
    renderUlang();
  };
  const lanjut = (ok) => {
    clearTimeout(jaga);
    if (!document.body.contains(lapis)) return;
    if (ok) berhasil++;
    no++;
    if (no > jml) return selesai();
    const ta = $("#tilawahAyat"), tb = $("#tilawahBar");
    if (ta) ta.textContent = `Ayat ${no} dari ${jml}`;
    if (tb) tb.style.width = ((no - 1) / jml) * 100 + "%";
    const sekarang = no;
    jaga = setTimeout(() => { if (no === sekarang) { hentikanAudio(); lanjut(false); } }, 60000); // pengaman bila suara macet
    putarSumber(kunciAudio(q.id, n, no), sumberOnline(q, n, no), () => lanjut(true), true, () => lanjut(false));
  };
  renderUlang(); // perbarui sisa bantuan di tombol
  lanjut(false);
}

/* ================= MURAJA'AH (kapan saja, tidak mengubah bintang) ================= */
let pilihanMurajaah = [];
const surahBolehMurajaah = () => URUT.filter((n) => surahSelesai(n) || adaBintang(n));
function mulaiMurajaah(daftarN, ganti = false) {
  if (!daftarN.length) { toast("Pilih minimal satu surah dulu, ya."); return; }
  pilihanMurajaah = daftarN.slice();
  const ukuran = S.tingkat === "sulit" ? 4 : 3, blok = [];
  daftarN.forEach((n) => {
    const jml = SURAH[n].ayat.length, b = [];
    for (let a = 1; a <= jml; a += ukuran) b.push([a, Math.min(a + ukuran - 1, jml), n]);
    if (b.length > 1 && b[b.length - 1][0] === b[b.length - 1][1]) { const akhir = b.pop(); b[b.length - 1][1] = akhir[1]; }
    blok.push(...b);
  });
  G = { m: { mode: "sambung", n: daftarN[0], k: 0, id: "murajaah", murajaah: true }, nyawa: NYAWA, poin: 0, petunjuk: 0, tahapAwal: tahapLebah(),
        soal: acak(blok).slice(0, 5), i: 0 };
  siapkanSoal();
  ke("main", { id: "murajaah" }, ganti);
}
function murajaahSelesai() {
  const p = P(), madu = G.soal.length + G.nyawa;
  p.madu = (p.madu || 0) + madu; p.poin += G.poin;
  const l = p.lebah, h = hariIni(), sm = semangat();
  if (l.hari !== h) l.streak = l.hari && selisihHari(l.hari, h) === 1 ? l.streak + 1 : 1;
  l.semangat = Math.min(100, sm + 15); l.hari = h;
  simpan(); SFX.menang();
  ke("hasilMurajaah", { madu, poin: G.poin, soal: G.soal.length, surah: [...new Set(G.soal.map((x) => x[2]))] }, true);
}

LAYAR.murajaah = () => {
  const boleh = surahBolehMurajaah();
  if (!pilihanMurajaah.length) pilihanMurajaah = boleh.slice(0, 3);
  pilihanMurajaah = pilihanMurajaah.filter((n) => boleh.includes(n));
  pasang(`
    <div class="kartu" style="margin-top:16px">${kepalaKartu("Muraja'ah", "Ulangi hafalan kapan saja", "keBeranda", "home")}
      <div class="badan">
        <div class="pemandu" style="align-items:center"><span id="pemandu">${lebahSVG(tahapLebah(), "senang", tahapLebah() >= 3 ? "terbang" : "")}</span>
          <div class="gelembung" style="margin:0">Pilih surah yang ingin diulang. Setiap muraja'ah memberiku 🍯 madu!</div></div>
        ${boleh.length ? `
          <div class="baris" style="justify-content:space-between;margin:14px 0 8px"><b>Surah yang sudah dipelajari</b>
            <button class="btn biru kecil" data-aksi="murajaahSemua">${pilihanMurajaah.length === boleh.length ? "Kosongkan" : "Pilih semua"}</button></div>
          <div class="chip-daftar">${boleh.map((n) => `<button class="chip ${pilihanMurajaah.includes(n) ? "aktif" : ""}" data-aksi="murajaahPilih" data-n="${n}">
            <span class="arab">${SURAH[n].ar}</span>${esc(SURAH[n].nama)}</button>`).join("")}</div>
          <p class="info" style="margin-top:10px">5 soal acak dari surah yang dipilih. Bintang tidak berubah, tetapi Lebi mendapat madu dan semangat.</p>
          <button class="btn besar" data-aksi="murajaahMulai" ${pilihanMurajaah.length ? "" : "disabled"}>🔁 Mulai Muraja'ah</button>`
        : `<p style="margin-top:14px">Belum ada surah untuk diulang. Selesaikan minimal satu misi dulu, ya! 😊</p>
           <button class="btn besar" data-aksi="mulai">${ikon("play")} Mulai Bermain</button>`}
      </div></div>`);
};

LAYAR.hasilMurajaah = ({ madu, poin, soal, surah }) => {
  pasang(`
    <div class="kartu" style="margin-top:16px"><div class="hasil"><div class="sinar"></div>
      <div class="hasil-atas"><span id="pemandu">${lebahSVG(tahapLebah(), "senang")}</span><span class="madu-besar" aria-hidden="true">🍯</span></div>
      <div class="spanduk"><span>Muraja'ah Selesai!</span></div>
      <div class="poin">+${madu} MADU</div>
      <span class="pita-hasil">${soal} soal · ${(surah || []).map((n) => esc(SURAH[n].nama)).join(", ")}</span>
      <p class="info">Lebi senang sekali! Semangatnya bertambah. Kamu juga mendapat ${poin} poin.</p>
      <div class="aksi-hasil">
        <button class="btn" data-aksi="murajaahLagi">${ikon("replay")} Lagi</button>
        <button class="btn oranye" data-aksi="keBeranda">${ikon("home")} Beranda</button>
      </div></div></div>`);
  konfeti(40);
  tunda(() => animasiLebah("lompat"), 300);
};

/* ================= PRESTASI & SERTIFIKAT ================= */
LAYAR.prestasi = () => {
  catatTarget();
  const p = P();
  pasang(`
    <div class="kartu" style="margin-top:16px">${kepalaKartu("Prestasi", `Target final ${esc(p.nama)}`)}
      <div class="badan">
        <div class="rak-trofi">${TARGET.map((t) => `<div class="${targetSelesai(t) ? "dapat" : ""}">${gbr(t.hadiah, "trofi")}<small>Target ${t.no}</small></div>`).join("")}</div>
        ${TARGET.map((t) => {
          const sr = surahTarget(t), ok = sr.filter(surahSelesai).length, tuntas = targetSelesai(t);
          return `<div class="target-baris ${tuntas ? "tuntas" : ""} ${targetTerbuka(t) ? "" : "terkunci"}" style="--w:${t.warna}">
            <div class="baris" style="gap:12px">${gbr(t.hadiah, "trofi-kecil")}
              <div style="flex:1"><span class="info">Target ${t.no} · ${sr.length} surah · ${ayatTarget(t)} ayat</span><b>${esc(t.nama)}</b>
                <div class="info">${esc(SURAH[t.dari].nama)} – ${esc(SURAH[t.sampai].nama)}</div></div>
              ${tuntas ? "✅" : targetTerbuka(t) ? "" : ikon("lock")}</div>
            <div class="meter" style="margin-top:8px"><div style="width:${(ok / sr.length) * 100}%;background:var(--w)"></div></div>
            <div class="baris" style="justify-content:space-between;margin-top:6px"><span class="info">${ok}/${sr.length} surah selesai</span>
              ${tuntas ? `<button class="btn emas-btn kecil" data-aksi="sertifikat" data-t="${t.no}">🎓 Sertifikat</button>` : `<span class="info">Hadiah: ${esc(t.aksesori)}</span>`}</div>
          </div>`;
        }).join("")}
        <p class="subjudul" style="margin-top:18px">🐝 Koleksi Lebi</p>
        <div class="baris" style="gap:14px;align-items:center">${lebahSVG(Math.max(3, tahapLebah()), "senang", "lebah-koleksi")}
          <div class="info" style="flex:1">${TARGET.map((t) => `<div>${targetSelesai(t) ? "✅" : "⬜"} ${esc(t.aksesori)} <small>(Target ${t.no})</small></div>`).join("")}</div></div>
      </div></div>`);
};

LAYAR.sertifikat = ({ t }) => {
  const tg = TARGET[(+t || 1) - 1];
  if (!targetSelesai(tg)) { ke("prestasi", {}, true); return; }
  pasang(`
    <div class="kartu" style="margin-top:16px">${kepalaKartu("Sertifikat", `Target ${tg.no} · ${esc(tg.nama)}`)}
      <div class="badan">
        <div class="bingkai-sertifikat"><img id="gambarSertifikat" alt="Sertifikat ${esc(tg.nama)} untuk ${esc(P().nama)}"><p class="info" id="statusSertifikat">Menyiapkan sertifikat…</p></div>
        <div class="kontrol" style="margin-top:14px">
          <button class="btn" data-aksi="simpanSertifikat" data-jenis="png" disabled>🖼️ Gambar</button>
          <button class="btn merah" data-aksi="simpanSertifikat" data-jenis="pdf" disabled>📄 PDF</button>
        </div>
        ${navigator.share ? `<button class="btn biru blok" style="margin-top:12px" data-aksi="bagikanSertifikat" disabled>📤 Bagikan</button>` : ""}
        <p class="info" style="margin-top:12px">Gambar cocok untuk dikirim lewat WhatsApp. PDF berukuran A4 mendatar, siap dicetak. Ada kolom tanda tangan untuk orang tua atau guru.</p>
      </div></div>`);
  buatSertifikat(tg).then((kanvas) => {
    sertifikatAktif = { kanvas, tg };
    $("#gambarSertifikat").src = kanvas.toDataURL("image/jpeg", 0.85);
    $("#statusSertifikat").remove();
    document.querySelectorAll("[data-aksi=simpanSertifikat],[data-aksi=bagikanSertifikat]").forEach((b) => (b.disabled = false));
  }).catch(() => { const st = $("#statusSertifikat"); if (st) st.textContent = "Sertifikat gagal dibuat. Coba muat ulang halaman."; });
};

let sertifikatAktif = null;
const muatGambar = (src) => new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = src; });
async function buatSertifikat(tg) {
  const W = 2000, H = 1414, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  try { await Promise.all(['400 80px "Lilita One"', '800 40px "Nunito"', '700 40px "Nunito"', '400 60px "Amiri"'].map((f) => document.fonts.load(f))); } catch (e) { /* pakai font cadangan */ }
  const [lebah, trofi] = await Promise.all([muatGambar("img/aset/lebah.webp"), muatGambar(`img/aset/${tg.hadiah}.webp`)]);
  const p = P(), sr = surahTarget(tg), tanggal = tanggalIndo((p.target && p.target[tg.no]) || hariIni());

  // latar kertas
  const g = x.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1300);
  g.addColorStop(0, "#fffdf3"); g.addColorStop(1, "#f6e6bb");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // motif bintang delapan samar
  const bintang8 = (cx, cy, r, warna, lebar) => {
    x.save(); x.translate(cx, cy); x.strokeStyle = warna; x.lineWidth = lebar;
    for (const rot of [0, Math.PI / 4]) { x.save(); x.rotate(rot); x.strokeRect(-r, -r, r * 2, r * 2); x.restore(); }
    x.restore();
  };
  for (let yy = 150; yy < H; yy += 170) for (let xx = 150; xx < W; xx += 170) bintang8(xx, yy, 34, "rgba(201,154,74,.10)", 3);
  // bingkai
  x.lineWidth = 34; x.strokeStyle = tg.warna; x.strokeRect(40, 40, W - 80, H - 80);
  x.lineWidth = 8; x.strokeStyle = "#d9a520"; x.strokeRect(80, 80, W - 160, H - 160);
  x.lineWidth = 3; x.strokeRect(100, 100, W - 200, H - 200);
  for (const [cx, cy] of [[100, 100], [W - 100, 100], [100, H - 100], [W - 100, H - 100]]) {
    x.fillStyle = "#fff6d6"; x.beginPath(); x.arc(cx, cy, 46, 0, Math.PI * 2); x.fill();
    bintang8(cx, cy, 30, "#d9a520", 7); x.fillStyle = tg.warna; x.beginPath(); x.arc(cx, cy, 11, 0, Math.PI * 2); x.fill();
  }
  const teks = (t, y, font, warna, maks = W - 700) => {
    x.font = font; x.fillStyle = warna; x.textAlign = "center"; x.textBaseline = "alphabetic";
    let f = font, ukuran = parseInt(font.match(/(\d+)px/)[1], 10);
    while (x.measureText(t).width > maks && ukuran > 20) { ukuran -= 4; f = font.replace(/\d+px/, ukuran + "px"); x.font = f; }
    x.fillText(t, W / 2, y);
  };
  // doa pembuka
  x.direction = "rtl"; teks("بَارَكَ اللّٰهُ فِيكَ", 215, '400 62px "Amiri", serif', tg.warna); x.direction = "ltr";
  // judul
  x.save(); x.shadowColor = "rgba(160,110,10,.45)"; x.shadowOffsetY = 6;
  teks("SERTIFIKAT", 375, '400 170px "Lilita One", sans-serif', "#14322a"); x.restore();
  teks("PENJAGA AYAT JUZ 'AMMA", 450, '800 50px "Nunito", sans-serif', "#9a5b12");
  teks("Diberikan dengan bangga kepada", 560, '700 44px "Nunito", sans-serif', "#5b4a33");
  teks(p.nama, 700, '400 130px "Lilita One", sans-serif', "#14322a", W - 900);
  x.strokeStyle = "#d9a520"; x.lineWidth = 5; x.beginPath(); x.moveTo(W / 2 - 430, 735); x.lineTo(W / 2 + 430, 735); x.stroke();
  teks("yang telah menuntaskan", 815, '700 44px "Nunito", sans-serif', "#5b4a33");
  teks(`Target ${tg.no} · ${tg.nama}`, 905, '400 78px "Lilita One", sans-serif', tg.warna);
  teks(`Surah ${SURAH[tg.dari].nama} sampai ${SURAH[tg.sampai].nama} · ${sr.length} surah · ${ayatTarget(tg)} ayat`, 975, '700 42px "Nunito", sans-serif', "#5b4a33");
  // gambar lebah & trofi
  const gambar = (img, cx, cy, maks) => { const s = maks / Math.max(img.width, img.height); x.drawImage(img, cx - img.width * s / 2, cy - img.height * s / 2, img.width * s, img.height * s); };
  gambar(lebah, 300, 640, 360); gambar(trofi, W - 300, 640, 300);
  // segel
  x.fillStyle = "#d9a520"; x.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 92 : 108; x.lineTo(W / 2 + Math.cos(a) * r, 1150 + Math.sin(a) * r); } x.closePath(); x.fill();
  x.fillStyle = tg.warna; x.beginPath(); x.arc(W / 2, 1150, 78, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#fff"; x.font = '400 92px "Lilita One", sans-serif'; x.textAlign = "center"; x.fillText(String(tg.no), W / 2, 1182);
  // tanggal & tanda tangan
  const kolom = (cx, isi, label) => {
    x.font = '800 40px "Nunito", sans-serif'; x.fillStyle = "#14322a"; x.textAlign = "center"; x.fillText(isi, cx, 1150);
    x.strokeStyle = "#5b4a33"; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 230, 1175); x.lineTo(cx + 230, 1175); x.stroke();
    x.font = '700 34px "Nunito", sans-serif'; x.fillStyle = "#7a6a52"; x.fillText(label, cx, 1222);
  };
  kolom(520, tanggal, "Tanggal");
  kolom(W - 520, "", "Orang tua / Guru");
  x.font = '700 28px "Nunito", sans-serif'; x.fillStyle = "#9a8a70"; x.textAlign = "center";
  x.fillText("Petualangan Juz 'Amma · irvanza99.github.io/juzamma", W / 2, H - 130);
  return c;
}
/* PDF A4 mendatar berisi gambar sertifikat (tanpa pustaka tambahan) */
function buatPDF(jpeg, wPx, hPx) {
  const W = 842, H = 595, enc = new TextEncoder(), bagian = [], posisi = [];
  let panjang = 0;
  const tulis = (v) => { const b = typeof v === "string" ? enc.encode(v) : v; bagian.push(b); panjang += b.length; };
  const objek = (n, isi) => { posisi[n] = panjang; tulis(`${n} 0 obj\n`); isi.forEach(tulis); tulis("\nendobj\n"); };
  tulis("%PDF-1.4\n%âãÏÓ\n");
  objek(1, ["<< /Type /Catalog /Pages 2 0 R >>"]);
  objek(2, ["<< /Type /Pages /Kids [3 0 R] /Count 1 >>"]);
  objek(3, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`]);
  objek(4, [`<< /Type /XObject /Subtype /Image /Width ${wPx} /Height ${hPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, "\nendstream"]);
  const isi = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  objek(5, [`<< /Length ${isi.length} >>\nstream\n${isi}\nendstream`]);
  const xref = panjang;
  tulis(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map((n) => String(posisi[n]).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(bagian, { type: "application/pdf" });
}
const keBlob = (kanvas, tipe, mutu) => new Promise((ok) => kanvas.toBlob(ok, tipe, mutu));
async function berkasSertifikat(jenis) {
  const { kanvas, tg } = sertifikatAktif;
  const nama = `Sertifikat Target ${tg.no} ${P().nama}`.replace(/[^\p{L}\p{N} ._-]/gu, "").replace(/\s+/g, " ").trim();
  if (jenis === "pdf") {
    const jpg = new Uint8Array(await (await keBlob(kanvas, "image/jpeg", 0.92)).arrayBuffer());
    return new File([buatPDF(jpg, kanvas.width, kanvas.height)], nama + ".pdf", { type: "application/pdf" });
  }
  return new File([await keBlob(kanvas, "image/png")], nama + ".png", { type: "image/png" });
}
function unduhBerkas(berkas) {
  const url = URL.createObjectURL(berkas), a = document.createElement("a");
  a.href = url; a.download = berkas.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/* ================= AKSI (klik) ================= */
const AKSI = {
  kembali: () => (history.length > 1 ? history.back() : ke("beranda", {}, true)),
  keBeranda: () => ke("beranda"),
  beranda: () => ke("beranda", {}, true),
  ke: (d) => ke(d.ke),
  kePemain: () => ke("pemain"),
  mulai: () => mulaiMisi(misiBerikutnya().id),
  bukaSurah: (d) => ke("surah", { n: +d.n, mode: d.mode || "sambung" }),
  tabMode: (d) => ke("surah", { n: +d.n, mode: d.mode }, true),
  mainMisi: (d) => mulaiMisi(d.id, d.ganti === "1"),
  unduhSurah: (d) => unduhAudio([+d.n]),
  unduhSemua: () => unduhAudio(URUT),
  hentikanUnduh: () => { unduhan.berhenti = true; },
  impor: () => $("#fileMp3").click(),
  hapusAudio: async () => {
    if (!confirm(`Hapus semua suara ${qariAktif().nama} dari perangkat ini?`)) return;
    await dbHapusQari(qariAktif().id); perbaruiUnduhUI(); toast("Suara dihapus.");
  },
  tingkat: (d) => { S.tingkat = d.v; simpan(); ke("pengaturan", {}, true); },
  pasangApp: () => pasangAplikasi(),
  hapusPemain: () => {
    if (!confirm(`Hapus semua bintang, poin, dan Lebi milik ${P().nama}?`)) return;
    delete S.pemain[S.aktif]; S.aktif = Object.keys(S.pemain)[0] || null; simpan(); ke("beranda", {}, true);
  },
  pilihPemain: (d) => { S.aktif = d.nama; simpan(); ke("beranda", {}, true); },
  tambahPemain: () => {
    const nama = ($("#namaBaru").value || "").trim().replace(/\s+/g, " ");
    if (!nama) { toast("Tulis nama dulu, ya."); return; }
    buatPemain(nama); ke("beranda", {}, true);
  },
  elus: () => {
    const el = $("#kataLebah");
    if (el) el.textContent = ambil(["Hihi, geli! 😆", "Terima kasih sudah mengelusku 💛", "Aku sayang kamu karena Allah!", "Bzzz… ayo main lagi!"]);
    SFX.klik(); animasiLebah("lompat");
  },
  dengarUlang: (d) => putarBerurutan(d.ayat.split(",").map((no) => [+d.n, +no])),
  keluarMain: () => {
    if (!confirm(G.m.murajaah ? "Keluar dari muraja'ah?" : "Keluar dari misi ini? Kemajuan misi ini tidak disimpan.")) return;
    G.m.murajaah ? ke("murajaah", {}, true) : ke("surah", { n: G.m.n, mode: G.m.mode }, true);
  },

  urutan: (d) => { S.bukaSemua = d.v === "bebas"; simpan(); ke("pengaturan", {}, true); },
  tilawah: () => mulaiTilawah(),
  sertifikat: (d) => ke("sertifikat", { t: +d.t }),
  simpanSertifikat: async (d) => { if (!sertifikatAktif) return; try { unduhBerkas(await berkasSertifikat(d.jenis)); toast(d.jenis === "pdf" ? "PDF sertifikat disimpan." : "Gambar sertifikat disimpan."); } catch (e) { toast("Gagal menyimpan sertifikat."); } },
  bagikanSertifikat: async () => {
    if (!sertifikatAktif) return;
    try {
      const f = await berkasSertifikat("png");
      if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: "Sertifikat Penjaga Ayat" });
      else unduhBerkas(f);
    } catch (e) { /* dibatalkan */ }
  },
  murajaahPilih: (d) => { const n = +d.n; pilihanMurajaah = pilihanMurajaah.includes(n) ? pilihanMurajaah.filter((x) => x !== n) : [...pilihanMurajaah, n]; ke("murajaah", {}, true); },
  murajaahSemua: () => { const b = surahBolehMurajaah(); pilihanMurajaah = pilihanMurajaah.length === b.length ? [] : b.slice(); ke("murajaah", {}, true); },
  murajaahMulai: () => mulaiMurajaah(pilihanMurajaah),
  murajaahLagi: () => (pilihanMurajaah.length ? mulaiMurajaah(pilihanMurajaah, true) : ke("murajaah", {}, true)),

  /* Sambung Ayat (puzzle) */
  putarKeping: (d) => dengarKeping(+d.id),
  dengarSoal: () => { const a = G.soal[G.i][0]; if (a > 1) putar(nSoal(), a - 1); },
  dengarTarget: () => {
    if (S.tingkat === "sulit" && !G.pakaiPetunjuk) { G.pakaiPetunjuk = true; G.petunjuk++; toast("Di tingkat Sulit, mendengar ayat jawaban dihitung sebagai petunjuk."); }
    putarBerurutan(ayatSoal().map((no) => [nSoal(), no]));
  },
  petunjuk: () => {
    if (G.terjawab) return;
    // kembalikan potongan yang salah tempat, lalu pasang potongan benar berikutnya
    let cocok = G.kunci;
    while (cocok < G.jawab.length && G.keping[G.jawab[cocok]].teks === G.urutan[cocok]) cocok++;
    const lepas = G.jawab.slice(cocok); G.jawab = G.jawab.slice(0, cocok); G.bank.push(...lepas);
    const id = G.bank.find((x) => G.keping[x].teks === G.urutan[cocok] && !G.keping[x].umpan) ?? G.bank.find((x) => G.keping[x].teks === G.urutan[cocok]);
    if (id == null) return;
    G.bank = G.bank.filter((x) => x !== id); G.jawab.push(id); G.kunci = G.jawab.length;
    if (!G.pakaiPetunjuk) { G.petunjuk++; G.pakaiPetunjuk = true; }
    G.pesan = "Satu potongan sudah dipasang di tempatnya."; G.pesanTipe = "";
    SFX.klik(); renderSambung(); putarKeping(G.keping[id]);
    if (G.jawab.length === G.urutan.length) tunda(periksaJawaban, 350);
  },
  soalBerikut: () => {
    if (G.i + 1 < G.soal.length) { G.i++; siapkanSoal(); renderSambung(); tunda(() => AKSI.dengarSoal(), 250); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else misiSelesai();
  },

  /* Susun Ayat */
  pilihKartu: (d) => {
    const i = +d.i;
    G.pilih = G.pilih === i ? null : i;
    if (G.pilih !== null) putar(G.kartu[i].n, G.kartu[i].no);
    renderSusun();
  },
  slot: (d) => {
    const i = +d.i;
    if (G.slot[i]) { putar(G.slot[i].n, G.slot[i].no); return; }
    if (G.pilih === null) { G.pesan = "Pilih kartu ayat dulu, ya."; G.pesanTipe = ""; renderSusun(); return; }
    const k = G.kartu[G.pilih];
    if (k.teks === G.ayat[i].teks) { // dibandingkan teksnya, agar ayat berulang tetap dianggap benar
      G.slot[i] = G.ayat[i]; G.kartu.splice(G.pilih, 1); G.pilih = null; G.sorot = null;
      G.poin += G.salahSlot[i] ? 50 : 100;
      G.pesan = ambil(["Benar! 👏", "MasyaAllah! ✨", "Hebat! 🌟"]); G.pesanTipe = "ok";
      SFX.benar();
      if (G.slot.every(Boolean)) { renderSusun(); animasiLebah("lompat"); tunda(misiSelesai, 1000); return; }
      renderSusun(); animasiLebah("lompat"); putar(G.ayat[i].n, G.ayat[i].no);
    } else {
      G.salahSlot[i] = (G.salahSlot[i] || 0) + 1; G.nyawa--; G.pilih = null; G.goyangSlot = i;
      G.pesan = G.nyawa > 0 ? "Belum tepat, coba lagi ya." : "Nyawa habis…"; G.pesanTipe = "salah";
      SFX.salah(); renderSusun(); animasiLebah("goyang");
      if (G.nyawa <= 0) tunda(misiGagal, 1100);
    }
  },
  dengarSlot: () => { const i = G.slot.findIndex((x) => !x); if (i >= 0) putar(G.ayat[i].n, G.ayat[i].no); },
  petunjukSusun: () => {
    const i = G.slot.findIndex((x) => !x); if (i < 0) return;
    G.petunjuk++; G.sorot = G.kartu.findIndex((k) => k.teks === G.ayat[i].teks);
    G.pesan = `Kartu bergaris ungu adalah ayat ${G.ayat[i].no}.`; G.pesanTipe = "";
    SFX.klik(); renderSusun();
  },
};

app.addEventListener("click", (e) => {
  const el = e.target.closest("[data-aksi]");
  if (!el || el.disabled || !app.contains(el)) return;
  const f = AKSI[el.dataset.aksi];
  if (f) { e.stopPropagation(); f(el.dataset, el); }
});
app.addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches('[role="button"][data-aksi]')) { e.preventDefault(); e.target.click(); }
});
app.addEventListener("change", (e) => {
  const k = e.target.dataset.aksiUbah; if (!k) return;
  if (k === "qari") { S.qari = e.target.value; simpan(); perbaruiUnduhUI(); }
  else { S[k] = e.target.checked; simpan(); }
});

/* ================= SERET & LEPAS POTONGAN AYAT =================
   Ketuk potongan = dengar bacaannya. Seret potongan = memilih / mengatur urutan. */
function dengarKeping(id) {
  const k = G && G.keping[id]; if (!k) return;
  document.querySelectorAll(".keping.diputar").forEach((x) => x.classList.remove("diputar"));
  const el = document.querySelector(`.keping[data-keping="${id}"]`);
  putarKeping(k);
  if (!el) return;
  el.classList.add("diputar");
  let diam = 0;
  const cek = setInterval(() => {
    diam = !pemutar || pemutar.paused || pemutar.ended ? diam + 1 : 0;
    if (diam >= 3 || !document.body.contains(el)) { el.classList.remove("diputar"); clearInterval(cek); }
  }, 250);
}
let seret = null;
app.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".keping");
  if (!el || !G || G.tilawah) return;
  if (G.terjawab || el.classList.contains("terkunci")) { dengarKeping(+el.dataset.keping); return; }
  seret = { el, id: +el.dataset.keping, x: e.clientX, y: e.clientY, aktif: false, bayang: null, pid: e.pointerId };
  el.setPointerCapture(e.pointerId);
});
app.addEventListener("pointermove", (e) => {
  if (!seret || e.pointerId !== seret.pid) return;
  const dx = e.clientX - seret.x, dy = e.clientY - seret.y;
  if (!seret.aktif && Math.hypot(dx, dy) > 12) {
    seret.aktif = true;
    const r = seret.el.getBoundingClientRect();
    const b = seret.el.cloneNode(true); b.classList.add("melayang");
    b.style.cssText = `width:${r.width}px;left:${r.left}px;top:${r.top}px`;
    document.body.appendChild(b); seret.bayang = b; seret.ox = e.clientX - r.left; seret.oy = e.clientY - r.top;
    seret.el.classList.add("diseret");
  }
  if (seret.aktif) {
    seret.bayang.style.left = e.clientX - seret.ox + "px"; seret.bayang.style.top = e.clientY - seret.oy + "px";
    const zona = zonaDi(e.clientX, e.clientY);
    document.querySelectorAll("[data-zona]").forEach((z) => z.classList.toggle("sasaran", z === zona));
  }
});
function zonaDi(x, y) {
  return [...document.querySelectorAll("[data-zona]")].find((z) => { const r = z.getBoundingClientRect(); return x >= r.left - 10 && x <= r.right + 10 && y >= r.top - 20 && y <= r.bottom + 20; }) || null;
}
function posisiSisip(x, y) {
  // potongan tersusun dari atas ke bawah
  const daftar = [...document.querySelectorAll('[data-zona="jawab"] .keping')].filter((k) => k !== seret.el);
  for (let i = 0; i < daftar.length; i++) {
    const r = daftar[i].getBoundingClientRect();
    if (y < r.top + r.height / 2) return i;
  }
  return daftar.length;
}
function akhiriSeret(e, batal) {
  if (!seret || e.pointerId !== seret.pid) return;
  const s0 = seret; seret = null;
  document.querySelectorAll("[data-zona]").forEach((z) => z.classList.remove("sasaran"));
  if (s0.bayang) s0.bayang.remove();
  s0.el.classList.remove("diseret");
  if (batal) return;
  const diJawab = G.jawab.includes(s0.id);
  if (!s0.aktif) { dengarKeping(s0.id); return; } // ketuk: hanya mendengar
  const zona = zonaDi(e.clientX, e.clientY);
  if (zona && zona.dataset.zona === "jawab") {
    seret = s0; const pos = posisiSisip(e.clientX, e.clientY); seret = null;
    pindahKeping(s0.id, true, pos);
  } else if (zona && zona.dataset.zona === "bank") pindahKeping(s0.id, false);
  else renderSambung();
}
app.addEventListener("pointerup", (e) => akhiriSeret(e, false));
app.addEventListener("pointercancel", (e) => akhiriSeret(e, true));
app.addEventListener("keydown", (e) => {
  const el = e.target.closest && e.target.closest(".keping");
  if (el && e.key === " ") { e.preventDefault(); dengarKeping(+el.dataset.keping); return; }
  if (el && e.key === "Enter" && !el.classList.contains("terkunci")) {
    e.preventDefault(); const id = +el.dataset.keping; pindahKeping(id, !G.jawab.includes(id));
  }
});

/* ================= BANNER PASANG APLIKASI (PWA) ================= */
let promptPasang = null;
const KUNCI_BANNER = "petualanganJuzAmma:bannerDitutup";
function diAplikasi() {
  return ["standalone", "fullscreen", "minimal-ui"].some((m) => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
}
const perangkatIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function perbaruiBanner() {
  let el = document.getElementById("bannerPasang");
  let ditutup = 0; try { ditutup = +localStorage.getItem(KUNCI_BANNER) || 0; } catch (e) { /* abaikan */ }
  const tampilkan = !diAplikasi() && location.protocol.startsWith("http") && Date.now() - ditutup > 3 * 864e5 && !document.body.classList.contains("sedang-main");
  document.body.classList.toggle("ada-banner", tampilkan);
  if (!tampilkan) { if (el) el.remove(); return; }
  if (el) return;
  el = document.createElement("div");
  el.id = "bannerPasang"; el.className = "banner-pasang"; el.setAttribute("role", "region"); el.setAttribute("aria-label", "Pasang aplikasi");
  el.innerHTML = `<img src="icons/icon-192.png" alt="" width="48" height="48">
    <div class="teks"><b>Pasang Aplikasi Juz 'Amma</b><small>Buka lebih cepat dan main tanpa internet</small></div>
    <button class="btn kecil" data-pasang>Pasang</button>
    <button class="tutup" aria-label="Tutup">×</button>`;
  el.querySelector("[data-pasang]").onclick = pasangAplikasi;
  el.querySelector(".tutup").onclick = () => { try { localStorage.setItem(KUNCI_BANNER, String(Date.now())); } catch (e) { /* abaikan */ } el.remove(); document.body.classList.remove("ada-banner"); };
  app.before(el);
}
async function pasangAplikasi() {
  if (diAplikasi()) { toast("Game ini sudah terpasang sebagai aplikasi."); return; }
  if (promptPasang) {
    const p = promptPasang; promptPasang = null;
    p.prompt();
    const { outcome } = await p.userChoice;
    if (outcome === "accepted") { const el = $("#bannerPasang"); if (el) el.remove(); document.body.classList.remove("ada-banner"); }
    return;
  }
  const ios = perangkatIOS();
  const tirai = document.createElement("div");
  tirai.className = "tirai";
  tirai.innerHTML = `<div class="kartu"><div class="kepala"><div class="judul" style="padding:0">Pasang Aplikasi</div></div>
    <div class="badan" style="text-align:center">
      <img src="icons/icon-192.png" alt="" width="84" height="84" style="border-radius:20px;box-shadow:0 6px 14px rgba(0,0,0,.2)">
      <ol class="langkah-pasang">${ios
        ? `<li>Buka game ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</li><li>Pilih <b>Tambah ke Layar Utama</b>, lalu ketuk <b>Tambah</b>.</li>`
        : `<li>Ketuk menu <b>⋮</b> di pojok kanan atas Chrome.</li><li>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</li><li>Ketuk <b>Instal</b>. Ikon mushaf akan muncul di layar HP.</li>`}</ol>
      <button class="btn blok" data-tutup>Mengerti</button></div></div>`;
  tirai.onclick = (e) => { if (e.target === tirai || e.target.closest("[data-tutup]")) tirai.remove(); };
  document.body.appendChild(tirai);
}
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); promptPasang = e; perbaruiBanner(); });
window.addEventListener("appinstalled", () => {
  promptPasang = null; const el = $("#bannerPasang"); if (el) el.remove(); document.body.classList.remove("ada-banner");
  toast("Alhamdulillah, aplikasi sudah terpasang! Buka dari ikon mushaf di layar HP.", 4000);
});
matchMedia("(display-mode: standalone)").addEventListener?.("change", perbaruiBanner);

/* ================= LATAR DUNIA ================= */
function pasangLatarDunia() {
  if (document.querySelector(".dunia-latar")) return;
  const el = document.createElement("div");
  el.className = "dunia-latar"; el.setAttribute("aria-hidden", "true");
  const awan = gbr("awan");
  const kilau = [[18, 58], [82, 52], [30, 72], [70, 66], [50, 80], [88, 74], [12, 84], [60, 46]]
    .map(([x, y], i) => `<span class="kilau" style="left:${x}%;top:${y}%;animation-delay:${i * 0.45}s"></span>`).join("");
  el.innerHTML = `<div class="bingkai"><div class="foto"></div>
    <span class="cahaya" style="left:-8%;top:3%"></span><span class="cahaya" style="right:-8%;top:3%;animation-delay:1.2s"></span>
    <span class="awan-jalan" style="top:30%;animation-duration:70s">${awan}</span>
    <span class="awan-jalan" style="top:56%;width:34%;opacity:.65;animation-duration:95s;animation-delay:-40s">${awan}</span>
    ${kilau}</div>`;
  document.body.prepend(el);
}

/* ================= MULAI ================= */
pasangLatarDunia();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  // Saat versi baru aktif, muat ulang sekali (kecuali anak sedang bermain misi)
  const adaSebelumnya = !!navigator.serviceWorker.controller;
  let sudahMuatUlang = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!adaSebelumnya || sudahMuatUlang || document.body.classList.contains("sedang-main")) return;
    sudahMuatUlang = true; location.reload();
  });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((r) => r.update()).catch(() => {});
}
bukaDB().then(() => {
  const st = { nama: P() ? "beranda" : "pemain", param: {} };
  history.replaceState(st, "");
  tampil(st);
});
