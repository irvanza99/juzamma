/* Ilustrasi SVG orisinal: ikon, maskot lebah, pulau melayang, masjid.
   Semua digambar dengan kode, tanpa file gambar, supaya ringan dan offline. */

const IKON = {
  home: '<path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1z"/>',
  back: '<path d="M15.5 4 7 12l8.5 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
  star: '<path d="m12 2.6 2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.3l-5.9 3.2 1.3-6.5L2.5 9.4l6.6-.8z"/>',
  heart: '<path d="M12 21s-8.5-5.2-8.5-11.3A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 8.5 3.1C20.5 15.8 12 21 12 21z"/>',
  speaker: '<path d="M3.5 9.5h4L13 5v14l-5.5-4.5h-4z"/><path d="M16.2 8.6a5 5 0 0 1 0 6.8M18.8 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  bulb: '<path d="M12 2.5a6.8 6.8 0 0 0-4 12.3c.6.5 1 1.2 1 2V18h6v-1.2c0-.8.4-1.5 1-2a6.8 6.8 0 0 0-4-12.3z"/><rect x="9" y="19.2" width="6" height="2.3" rx="1.1"/>',
  play: '<path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z"/>',
  replay: '<path d="M12 4a8 8 0 1 1-7.7 10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M3 4.5v6h6z"/>',
  trophy: '<path d="M7 3h10v6a5 5 0 0 1-10 0z"/><path d="M7 5H3.5a3.5 3.5 0 0 0 3.8 4.6M17 5h3.5a3.5 3.5 0 0 1-3.8 4.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10.5 13.5h3v3.5h-3z"/><rect x="7" y="17" width="10" height="3.6" rx="1"/>',
  chart: '<rect x="3.5" y="12" width="4.5" height="8.5" rx="1"/><rect x="9.8" y="7" width="4.5" height="13.5" rx="1"/><rect x="16" y="3.5" width="4.5" height="17" rx="1"/>',
  gear: '<path d="M10.3 2.5h3.4l.5 2.6 1.6.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.6 2.6.5v3.4l-2.6.5-.7 1.6 1.5 2.2-2.4 2.4-2.2-1.5-1.6.7-.5 2.6h-3.4l-.5-2.6-1.6-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.6-2.6-.5v-3.4l2.6-.5.7-1.6-1.5-2.2 2.4-2.4 2.2 1.5 1.6-.7zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z" fill-rule="evenodd"/>',
  help: '<circle cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2 1-1.2 1.8v.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.5"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="11" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.6"/>',
  check: '<path d="m4.5 12.5 5 5 10-11" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>',
  download: '<path d="M12 3.5v11m-4.5-4.5 4.5 4.5 4.5-4.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="4" y="17.5" width="16" height="3.4" rx="1.4"/>',
  user: '<circle cx="12" cy="8" r="4.5"/><path d="M3.5 21a8.5 8.5 0 0 1 17 0z"/>',
  hive: '<path d="M12 2.5 20 7v10l-8 4.5L4 17V7z"/>',
  x: '<path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
  book: '<path d="M3 5.5c3-1.2 6-1 9 1 3-2 6-2.2 9-1v13c-3-1.2-6-1-9 1-3-2-6-2.2-9-1z"/>'
};
const ikon = (n, kelas = "") => `<svg class="ikon ${kelas}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${IKON[n]}</svg>`;

/* ---------- Gradasi & efek bersama (dipasang sekali di halaman) ---------- */
const DEFS_SVG = `
<linearGradient id="gLangit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f9bff"/><stop offset=".55" stop-color="#8fd6ff"/><stop offset="1" stop-color="#dff6ff"/></linearGradient>
<radialGradient id="gMatahari" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe0" stop-opacity=".95"/><stop offset=".4" stop-color="#fff3b0" stop-opacity=".45"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>
<linearGradient id="gAwan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f2f9ff"/><stop offset="1" stop-color="#c9e4fa"/></linearGradient>
<linearGradient id="gRumput" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6f07a"/><stop offset=".5" stop-color="#5fcf47"/><stop offset="1" stop-color="#329a31"/></linearGradient>
<linearGradient id="gTanah" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d79a5e"/><stop offset=".45" stop-color="#a86b3c"/><stop offset="1" stop-color="#6e4122"/></linearGradient>
<linearGradient id="gTanahGelap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5530"/><stop offset="1" stop-color="#4f2c15"/></linearGradient>
<radialGradient id="gSemak" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#9fe86f"/><stop offset=".6" stop-color="#46b23c"/><stop offset="1" stop-color="#2a7f2b"/></radialGradient>
<linearGradient id="gBukit1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe06c"/><stop offset="1" stop-color="#3fa83a"/></linearGradient>
<linearGradient id="gBukit2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8ecc0"/><stop offset="1" stop-color="#78c98a"/></linearGradient>
<linearGradient id="gDinding" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#fbf4e3"/><stop offset="1" stop-color="#e5d6b4"/></linearGradient>
<radialGradient id="gKubah" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7ff0de"/><stop offset=".45" stop-color="#16b29b"/><stop offset="1" stop-color="#0a6e63"/></radialGradient>
<radialGradient id="gKubahBiru" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#9fd8ff"/><stop offset=".45" stop-color="#2e8de0"/><stop offset="1" stop-color="#17549a"/></radialGradient>
<linearGradient id="gJendela" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d8f86"/><stop offset="1" stop-color="#114c47"/></linearGradient>
<linearGradient id="gEmas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#ffc83d"/><stop offset="1" stop-color="#d98f12"/></linearGradient>
<linearGradient id="gAir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#bfeeff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
<radialGradient id="gCahayaLentera" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd25e" stop-opacity="0"/></radialGradient>
<radialGradient id="gBadanLebah" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="#fff7b8"/><stop offset=".35" stop-color="#ffd84a"/><stop offset=".8" stop-color="#f6ae14"/><stop offset="1" stop-color="#d98a06"/></radialGradient>
<linearGradient id="gGaris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a22"/><stop offset="1" stop-color="#3b2414"/></linearGradient>
<linearGradient id="gSayap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".98"/><stop offset=".6" stop-color="#d6f1ff" stop-opacity=".8"/><stop offset="1" stop-color="#9fd8f5" stop-opacity=".7"/></linearGradient>
<radialGradient id="gMata" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#5a3a24"/><stop offset=".55" stop-color="#2a170b"/><stop offset="1" stop-color="#120905"/></radialGradient>
<radialGradient id="gPipi" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff8fab" stop-opacity=".95"/><stop offset="1" stop-color="#ff8fab" stop-opacity="0"/></radialGradient>
<radialGradient id="gSel" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#fff3c2"/><stop offset=".7" stop-color="#ffd772"/><stop offset="1" stop-color="#f0ae2a"/></radialGradient>
<linearGradient id="gSelTepi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd25e"/><stop offset="1" stop-color="#c47d0e"/></linearGradient>
<radialGradient id="gTelur" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#fdf3dc"/><stop offset="1" stop-color="#e6cf9e"/></radialGradient>
<radialGradient id="gLarva" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#fff1d6"/><stop offset="1" stop-color="#ebcf9a"/></radialGradient>
<linearGradient id="gKepompong" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeac4"/><stop offset=".6" stop-color="#e8c98a"/><stop offset="1" stop-color="#c79a55"/></linearGradient>
<linearGradient id="gPeci" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3e8ee"/></linearGradient>
<linearGradient id="gBuku" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46c784"/><stop offset="1" stop-color="#17723f"/></linearGradient>
<radialGradient id="gBayang" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<clipPath id="kBadanLebah"><ellipse cx="100" cy="134" rx="38" ry="34"/></clipPath>
<filter id="fLembut" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>`;
(function pasangDefs() {
  if (typeof document === "undefined" || document.getElementById("defsBersama")) return;
  const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  el.id = "defsBersama"; el.setAttribute("width", "0"); el.setAttribute("height", "0");
  el.setAttribute("aria-hidden", "true"); el.style.position = "absolute";
  el.innerHTML = `<defs>${DEFS_SVG}</defs>`;
  (document.body || document.documentElement).appendChild(el);
})();

/* ---------- Maskot lebah ---------- */
function mataLebah(mood, cx1, cx2, cy, r) {
  if (mood === "senang")
    return `<path d="M${cx1 - r} ${cy + 2} q${r} ${-r * 1.4} ${r * 2} 0 M${cx2 - r} ${cy + 2} q${r} ${-r * 1.4} ${r * 2} 0" stroke="#3b2414" stroke-width="${r * 0.55}" fill="none" stroke-linecap="round"/>`;
  if (mood === "ngantuk")
    return `<path d="M${cx1 - r} ${cy} q${r} ${r * 0.6} ${r * 2} 0 M${cx2 - r} ${cy} q${r} ${r * 0.6} ${r * 2} 0" stroke="#3b2414" stroke-width="${r * 0.5}" fill="none" stroke-linecap="round"/>`;
  const m = (cx) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 1.2}" fill="url(#gMata)"/>
    <ellipse cx="${cx}" cy="${cy + r * 0.55}" rx="${r * 0.6}" ry="${r * 0.35}" fill="#7a4a22" opacity=".55"/>
    <circle cx="${cx + r * 0.32}" cy="${cy - r * 0.45}" r="${r * 0.42}" fill="#fff"/><circle cx="${cx - r * 0.4}" cy="${cy + r * 0.35}" r="${r * 0.18}" fill="#fff" opacity=".9"/>`;
  return m(cx1) + m(cx2);
}

function selMadu(isi) {
  return `<ellipse cx="100" cy="186" rx="58" ry="8" fill="url(#gBayang)"/>
    <path d="M100 18 170 58v82l-70 40-70-40V58z" fill="url(#gSelTepi)" stroke="#a8650a" stroke-width="3"/>
    <path d="M100 34 156 66v66l-56 32-56-32V66z" fill="url(#gSel)"/>
    <path d="M100 34 156 66 148 70 100 43 52 70 44 66z" fill="#fff" opacity=".45"/>
    <path d="M44 132 100 164 156 132v-6l-56 30-56-30z" fill="#c47d0e" opacity=".35"/>${isi}`;
}

/* tahap: 0 telur, 1 larva, 2 kepompong, 3 lebah kecil, 4 lebah penjaga ayat */
function lebahVektor(tahap = 3, mood = "biasa", kelas = "") {
  const zzz = mood === "ngantuk" ? `<g font-family="Lilita One,sans-serif" fill="#5b4bb7" stroke="#fff" stroke-width="3" paint-order="stroke"><text x="150" y="44" font-size="24">z</text><text x="168" y="26" font-size="16">z</text></g>` : "";
  const pipi = (x1, x2, y, r) => `<ellipse cx="${x1}" cy="${y}" rx="${r * 1.3}" ry="${r}" fill="url(#gPipi)"/><ellipse cx="${x2}" cy="${y}" rx="${r * 1.3}" ry="${r}" fill="url(#gPipi)"/>`;
  let isi;
  if (tahap === 0) {
    isi = selMadu(`<ellipse cx="100" cy="104" rx="30" ry="39" fill="url(#gTelur)" stroke="#b98a3a" stroke-width="3.5"/>
      <ellipse cx="88" cy="84" rx="8" ry="12" fill="#fff" opacity=".9" transform="rotate(-15 88 84)"/>
      <circle cx="113" cy="124" r="4" fill="#f4dcae"/><circle cx="86" cy="128" r="3" fill="#f4dcae"/>
      ${mataLebah(mood, 90, 110, 106, 4.2)}${pipi(81, 119, 117, 5)}
      <path d="M95 118q5 4 10 0" stroke="#3b2414" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
  } else if (tahap === 1) {
    isi = selMadu(`<path d="M62 128c-6-32 18-58 46-54 24 4 34 28 27 46-5 15-19 24-36 24-19 0-33-3-37-16z" fill="url(#gLarva)" stroke="#b98a3a" stroke-width="3.5"/>
      <path d="M78 94c7 7 9 24 5 42M98 88c7 11 7 32 2 52M118 92c5 11 5 30 0 44" stroke="#e8cfa0" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="92" cy="86" rx="12" ry="6" fill="#fff" opacity=".8" transform="rotate(-20 92 86)"/>
      ${mataLebah(mood, 106, 126, 106, 4.8)}${pipi(98, 133, 118, 5.5)}
      <path d="M110 121q6 6 12 0" stroke="#3b2414" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  } else if (tahap === 2) {
    isi = selMadu(`<path d="M100 46c27 0 40 35 36 68-3 29-19 48-36 48s-33-19-36-48c-4-33 9-68 36-68z" fill="url(#gKepompong)" stroke="#a87a35" stroke-width="3.5"/>
      <path d="M68 82q32 13 64 0M66 110q34 15 68 0M72 138q28 11 56 0" stroke="#c9a462" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="86" cy="70" rx="9" ry="16" fill="#fff" opacity=".55" transform="rotate(-20 86 70)"/>
      <ellipse cx="100" cy="94" rx="23" ry="18" fill="url(#gBadanLebah)" stroke="#a87a35" stroke-width="3"/>
      ${mataLebah(mood, 92, 108, 94, 3.8)}${pipi(84, 116, 101, 3.5)}
      <path d="M96 102q4 4 8 0" stroke="#3b2414" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
  } else {
    const penjaga = tahap >= 4;
    const antena = penjaga ? "" : `
      <path d="M86 50c-5-15-13-24-24-25M114 50c5-15 13-24 24-25" stroke="#3b2414" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <circle cx="61" cy="24" r="9" fill="url(#gBadanLebah)" stroke="#3b2414" stroke-width="4"/><circle cx="58" cy="21" r="3" fill="#fff"/>
      <circle cx="139" cy="24" r="9" fill="url(#gBadanLebah)" stroke="#3b2414" stroke-width="4"/><circle cx="136" cy="21" r="3" fill="#fff"/>`;
    const peci = penjaga ? `
      <path d="M68 56c3-22 61-22 64 0v9c-20-6-44-6-64 0z" fill="url(#gPeci)" stroke="#3b2414" stroke-width="4"/>
      <path d="M72 58c18-5 38-5 56 0" stroke="#2fa36b" stroke-width="3" fill="none" stroke-dasharray="5 4"/>
      <path d="M78 46c12-6 30-6 44 0" stroke="#fff" stroke-width="3" fill="none" opacity=".9"/>` : "";
    const tangan = penjaga ? `
      <g transform="translate(100 152)"><path d="M-32-6c11-7 22-7 32 2 10-9 21-9 32-2v28c-11-6-22-6-32 2-10-8-21-8-32-2z" fill="url(#gBuku)" stroke="#0f5a30" stroke-width="3"/>
        <path d="M0-4v28" stroke="url(#gEmas)" stroke-width="3.5"/><path d="M-24 2c6-3 12-3 18 0M6 2c6-3 12-3 18 0" stroke="#bff0d4" stroke-width="2" fill="none"/>
        <circle cx="-30" cy="8" r="8.5" fill="url(#gBadanLebah)" stroke="#3b2414" stroke-width="3"/><circle cx="30" cy="8" r="8.5" fill="url(#gBadanLebah)" stroke="#3b2414" stroke-width="3"/></g>`
      : `<circle cx="60" cy="130" r="9.5" fill="url(#gBadanLebah)" stroke="#3b2414" stroke-width="4"/><circle cx="140" cy="130" r="9.5" fill="url(#gBadanLebah)" stroke="#3b2414" stroke-width="4"/>`;
    isi = `
      <ellipse cx="100" cy="190" rx="44" ry="7" fill="url(#gBayang)"/>
      <g class="sayap">
        <ellipse cx="50" cy="80" rx="36" ry="23" fill="url(#gSayap)" stroke="#6cc0e6" stroke-width="3.5" transform="rotate(-28 50 80)"/>
        <path d="M30 92q16-6 38-26M38 98q14-2 32-18" stroke="#9fd8f5" stroke-width="2" fill="none" opacity=".8"/>
        <ellipse cx="40" cy="70" rx="12" ry="5" fill="#fff" opacity=".9" transform="rotate(-28 40 70)"/>
        <ellipse cx="150" cy="80" rx="36" ry="23" fill="url(#gSayap)" stroke="#6cc0e6" stroke-width="3.5" transform="rotate(28 150 80)"/>
        <path d="M170 92q-16-6-38-26M162 98q-14-2-32-18" stroke="#9fd8f5" stroke-width="2" fill="none" opacity=".8"/>
        <ellipse cx="160" cy="70" rx="12" ry="5" fill="#fff" opacity=".9" transform="rotate(28 160 70)"/>
      </g>
      <path d="M100 182l-7-13h14z" fill="#3b2414"/>
      <ellipse cx="82" cy="170" rx="8" ry="5" fill="#3b2414"/><ellipse cx="118" cy="170" rx="8" ry="5" fill="#3b2414"/>
      <ellipse cx="100" cy="134" rx="40" ry="36" fill="url(#gBadanLebah)" stroke="#3b2414" stroke-width="5"/>
      <g clip-path="url(#kBadanLebah)"><path d="M56 122q44 16 88 0v12q-44 16-88 0zM56 148q44 16 88 0v12q-44 16-88 0z" fill="url(#gGaris)"/></g>
      <ellipse cx="84" cy="118" rx="12" ry="6" fill="#fff" opacity=".45" transform="rotate(-20 84 118)"/>
      ${antena}
      <circle cx="100" cy="88" r="45" fill="url(#gBadanLebah)" stroke="#3b2414" stroke-width="5"/>
      <ellipse cx="82" cy="62" rx="16" ry="9" fill="#fff" opacity=".7" transform="rotate(-25 82 62)"/>
      <circle cx="118" cy="56" r="4" fill="#fff" opacity=".7"/>
      ${peci}
      ${mataLebah(mood, 83, 117, 91, 7.5)}
      ${pipi(68, 132, 106, 7)}
      <path d="M89 108q11 12 22 0" stroke="#3b2414" stroke-width="4.5" fill="${mood === "senang" ? "#e2566e" : "none"}" stroke-linecap="round" stroke-linejoin="round"/>
      ${mood === "senang" ? `<path d="M94 113q6 3 12 0" stroke="#ff9fb3" stroke-width="3" fill="none" stroke-linecap="round"/>` : ""}
      ${tangan}`;
  }
  return `<svg class="lebah ${kelas}" viewBox="0 0 200 200" aria-hidden="true">${isi}${zzz}</svg>`;
}

/* ---------- Pulau melayang (node peta) ---------- */
function pulauSVG() {
  return `<svg class="pulau" viewBox="0 0 120 84" aria-hidden="true">
    <ellipse cx="60" cy="80" rx="30" ry="4" fill="url(#gBayang)"/>
    <path d="M12 34 Q60 56 108 34 L92 56 L74 74 L62 80 L50 72 L32 60z" fill="url(#gTanah)"/>
    <path d="M30 52 L50 72 L62 80 L58 58z" fill="url(#gTanahGelap)" opacity=".8"/>
    <path d="M80 50 L74 74 L92 56z" fill="url(#gTanahGelap)" opacity=".6"/>
    <path d="M22 44q18 6 36 5M64 50q16-1 30-7M40 62q10 3 20 2" stroke="#7a4a22" stroke-width="2" fill="none" opacity=".55"/>
    <circle cx="44" cy="54" r="3" fill="#c48a56"/><circle cx="82" cy="46" r="2.4" fill="#c48a56"/>
    <ellipse cx="60" cy="33" rx="50" ry="16" fill="#2f8f2c"/>
    <ellipse cx="60" cy="31" rx="49" ry="14.5" fill="url(#gRumput)"/>
    <path d="M16 36q22 10 44 10t44-10" stroke="#2f8f2c" stroke-width="2" fill="none" opacity=".6"/>
    <ellipse cx="50" cy="25" rx="28" ry="5" fill="#fff" opacity=".28"/>
    <circle cx="18" cy="27" r="8" fill="url(#gSemak)"/><circle cx="26" cy="24" r="6" fill="url(#gSemak)"/>
    <circle cx="103" cy="27" r="7.5" fill="url(#gSemak)"/>
    <circle cx="92" cy="22" r="2" fill="#ff7aa8"/><circle cx="30" cy="34" r="1.8" fill="#fff36b"/><circle cx="84" cy="36" r="1.8" fill="#fff"/>
  </svg>`;
}

function masjidSVG(x, y, s = 1, kubah = "gKubah") {
  const menara = (mx) => `<rect x="${mx}" y="-34" width="8" height="48" fill="url(#gDinding)" stroke="#c9b48a" stroke-width=".8"/>
    <rect x="${mx - 1.5}" y="-20" width="11" height="3" fill="#e5d6b4"/>
    <path d="M${mx - 1} -34h10l-5 -13z" fill="url(#${kubah})"/><circle cx="${mx + 4}" cy="-48" r="1.6" fill="url(#gEmas)"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${menara(-36)}${menara(28)}
    <rect x="-25" y="-8" width="50" height="22" fill="url(#gDinding)" stroke="#c9b48a" stroke-width=".8"/>
    <path d="M-19-8a19 19 0 0 1 38 0z" fill="url(#${kubah})"/>
    <ellipse cx="-6" cy="-18" rx="5" ry="3" fill="#fff" opacity=".55"/>
    <rect x="-2" y="-30" width="4" height="4" fill="url(#gEmas)"/><path d="M0-36a3.5 3.5 0 1 0 2.5 5.5 2.6 2.6 0 1 1-2.5-5.5z" fill="url(#gEmas)"/>
    <path d="M-5 14v-9a5 5 0 0 1 10 0v9z" fill="url(#gJendela)"/>
    <path d="M-18 6v-4a3 3 0 0 1 6 0v4zM12 6v-4a3 3 0 0 1 6 0v4z" fill="url(#gJendela)"/>
    <rect x="-25" y="-9" width="50" height="2" fill="url(#gEmas)"/>
  </g>`;
}

/* ---------- Ilustrasi latar beranda ---------- */
function latarDunia() {
  const awan = (x, y, sk, op = 1) => `<g transform="translate(${x} ${y}) scale(${sk})" opacity="${op}">
      <ellipse cx="4" cy="10" rx="44" ry="8" fill="#a9d6f5" opacity=".45"/>
      <g fill="url(#gAwan)"><ellipse cx="0" cy="0" rx="40" ry="15"/><circle cx="-16" cy="-8" r="15"/><circle cx="10" cy="-14" r="20"/><circle cx="31" cy="-3" r="12"/></g>
      <ellipse cx="4" cy="-22" rx="10" ry="4" fill="#fff"/></g>`;
  const lentera = (x, tali) => `<g class="lentera" transform="translate(${x} 0)">
      <circle cx="0" cy="${tali + 17}" r="26" fill="url(#gCahayaLentera)"/>
      <line x1="0" y1="0" x2="0" y2="${tali}" stroke="#7a4b1e" stroke-width="2"/>
      <path d="M-7 ${tali}h14l3 5h-20z" fill="url(#gEmas)" stroke="#9a5b12" stroke-width="1.5"/>
      <path d="M-10 ${tali + 5}h20l-2 7v12l2 7h-20l2-7v-12z" fill="#ffcf5a" stroke="#9a5b12" stroke-width="2"/>
      <rect x="-5" y="${tali + 12}" width="10" height="12" rx="2" fill="#fff8c4"/>
      <path d="M-7 ${tali + 31}h14l-7 6z" fill="url(#gEmas)" stroke="#9a5b12" stroke-width="1.5"/></g>`;
  const pulauJauh = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".55">
      <path d="M-30 0 Q0 12 30 0 L14 22 L0 30 L-14 20z" fill="#b48a6a"/><ellipse cx="0" cy="0" rx="32" ry="8" fill="#9ed98a"/></g>`;
  return `<svg class="latar" viewBox="0 0 400 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <rect width="400" height="460" fill="url(#gLangit)"/>
    <circle cx="200" cy="40" r="150" fill="url(#gMatahari)"/>
    ${awan(70, 70, 1)}${awan(340, 52, .85)}${awan(205, 245, .65, .9)}${awan(28, 292, .75)}${awan(378, 258, .55, .9)}
    ${pulauJauh(150, 300, .8)}${pulauJauh(250, 210, .55)}
    <path d="M0 410 Q70 380 150 402 T300 392 T400 398 V460 H0z" fill="url(#gBukit2)"/>
    <g class="melayang2">
      <ellipse cx="48" cy="398" rx="26" ry="4" fill="url(#gBayang)"/>
      <path d="M6 348 Q48 366 90 348 L72 378 L52 392 L30 378z" fill="url(#gTanah)"/>
      <path d="M30 364 L52 392 L48 368z" fill="url(#gTanahGelap)" opacity=".8"/>
      <ellipse cx="48" cy="348" rx="44" ry="12" fill="url(#gRumput)"/>
      <ellipse cx="40" cy="344" rx="24" ry="4" fill="#fff" opacity=".25"/>
      ${masjidSVG(50, 334, .62, "gKubahBiru")}
      <circle cx="12" cy="344" r="7" fill="url(#gSemak)"/><circle cx="86" cy="345" r="6" fill="url(#gSemak)"/>
    </g>
    <g class="melayang1">
      <path d="M352 386 q6 34 2 78" stroke="url(#gAir)" stroke-width="12" fill="none"/>
      <path d="M352 386 q6 34 2 78" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-dasharray="6 8"/>
      <path d="M228 370 Q306 398 384 370 L356 424 L322 450 L288 428 L258 400z" fill="url(#gTanah)"/>
      <path d="M258 392 L288 428 L322 450 L306 404z" fill="url(#gTanahGelap)" opacity=".8"/>
      <path d="M244 386q30 10 60 9M310 396q26-2 50-12M282 418q16 4 30 2" stroke="#7a4a22" stroke-width="2.4" fill="none" opacity=".5"/>
      <ellipse cx="306" cy="370" rx="80" ry="21" fill="#2f8f2c"/>
      <ellipse cx="306" cy="368" rx="79" ry="19.5" fill="url(#gRumput)"/>
      <ellipse cx="290" cy="360" rx="44" ry="6" fill="#fff" opacity=".25"/>
      ${masjidSVG(306, 344, 1.5)}
      <circle cx="236" cy="362" r="11" fill="url(#gSemak)"/><circle cx="249" cy="356" r="8" fill="url(#gSemak)"/>
      <circle cx="376" cy="364" r="10" fill="url(#gSemak)"/>
      <circle cx="262" cy="372" r="2.2" fill="#ff7aa8"/><circle cx="350" cy="374" r="2.2" fill="#fff36b"/><circle cx="270" cy="378" r="2" fill="#fff"/>
    </g>
    <path d="M0 438 Q80 414 170 436 T400 428 V460 H0z" fill="url(#gBukit1)"/>
    <path d="M0 438 Q80 414 170 436 T400 428" stroke="#b9f59a" stroke-width="3" fill="none" opacity=".7"/>
    ${lentera(26, 22)}${lentera(374, 16)}
  </svg>`;
}

/* ---------- Aset gambar (img/aset, dipotong dari lembar aset) ---------- */
const gbr = (nama, kelas = "", alt = "") => `<img src="img/aset/${nama}.webp" class="gbr ${kelas}" alt="${alt}" draggable="false" decoding="async">`;

/* Tahap 0–2 digambar vektor (sel madu); tahap 3–4 memakai gambar lebah. */
function lebahSVG(tahap = 3, mood = "biasa", kelas = "", aksesori = null) {
  if (tahap < 3) return lebahVektor(tahap, mood, kelas);
  // aksesori hadiah target: 1 bulan sabit, 2 lentera, 3 mahkota bintang, 4 cahaya emas
  const aks = aksesori || (typeof aksesoriAktif === "function" ? aksesoriAktif() : []);
  return `<span class="lebah lebah-foto mood-${mood} ${aks.includes(4) ? "aura-emas" : ""} ${kelas}" aria-hidden="true">${gbr("lebah")}${tahap >= 4 ? gbr("lencana", "lencana-lebah") : ""}${aks.includes(1) ? gbr("bulan", "aks-bulan") : ""}${aks.includes(2) ? gbr("lentera", "aks-lentera") : ""}${aks.includes(3) ? gbr("bintang", "aks-mahkota") : ""}${mood === "ngantuk" ? '<span class="zzz">z<small>z</small></span>' : ""}</span>`;
}

function bintangDeret(n, maks = 3, kelas = "") {
  let h = "";
  for (let i = 0; i < maks; i++) h += gbr("bintang", `bintang-gbr ${i < n ? "" : "mati"} ${kelas}`);
  return `<span class="deret-bintang">${h}</span>`;
}
