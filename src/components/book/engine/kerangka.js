/* Kerangka halaman yang dikelola mesin buku. Teksnya tetap, jadi server bisa mengirim layar muatnya langsung. */
const KIRI = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6"/></svg>`;
const KANAN = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7.5 4 6 6-6 6"/></svg>`;
export const panah = { kiri: KIRI, kanan: KANAN };

export const kerangka = tahun => `
<canvas id="kanvas" aria-hidden="true"></canvas>
<button type="button" class="lompat" id="keDaftar">Lihat sebagai daftar</button>
<header class="atas" id="atas">
  <h1 class="merek">Jurnalku</h1>
  <button type="button" class="tombol tunda" id="tunda" hidden></button>
  <button type="button" id="tulis" class="tombol utama">Tulis hari ini</button>
  <button type="button" class="tombol" id="bukaCari">Cari</button>
  <button type="button" class="tombol" id="bukaMenu" aria-expanded="false" aria-controls="menu">Menu</button>
</header>
<div id="menu" hidden></div>
<div id="label" hidden></div>
<section id="lembar" aria-label="Halaman buku" hidden><div id="tulisan" class="cetak"></div></section>
<section id="papan" aria-label="Kalender dan pencarian" hidden inert>
  <div class="papan-atas">
    <input id="cari" type="search" aria-label="Cari di semua buku" placeholder="Cari di semua buku" autocomplete="off">
    <span id="jumlah" aria-live="polite"></span>
    <div id="pilihTahun">
      <button type="button" id="tahunLalu" aria-label="Tahun sebelumnya">${KIRI}</button>
      <h2 id="tahunPapan"></h2>
      <button type="button" id="tahunDepan" aria-label="Tahun berikutnya">${KANAN}</button>
    </div>
  </div>
  <div id="isiPapan"></div>
</section>
<main class="daftar" id="daftar" aria-label="Semua tulisan">
  <input id="cariDaftar" type="search" aria-label="Cari tulisan" placeholder="Cari tulisan" autocomplete="off" hidden>
  <div id="isiDaftar"></div>
  <p class="redup" id="sisaDaftar" role="status"></p>
</main>
<section id="datar" role="dialog" aria-modal="true" aria-label="Tulisan" tabindex="-1" hidden></section>
<div class="laci" id="laci" hidden></div>
<dialog id="pilihan" aria-labelledby="pilihanJudul"></dialog>
<div class="bawah" id="bawah"></div>
<p id="petunjuk" hidden>Geser untuk memutar kamar. Ketuk buku di meja, rak, atau layar.</p>
<div id="toast" role="status" hidden></div>
<div id="muat">
  <div id="muatSampul" aria-hidden="true">Jurnal<b id="muatTahun">${tahun}</b><span id="muatTitik">${"<i></i>".repeat(12)}</span></div>
  <p id="muatKata" role="status">Membuka jurnalmu…</p>
  <div class="muat-tombol"><button type="button" class="tombol" id="cobaMuat" hidden>Coba lagi</button><button type="button" class="tombol utama" id="tulisDulu">Tulis hari ini</button></div>
</div>
<div id="cetakan" class="cetak" aria-hidden="true" inert></div>`;
