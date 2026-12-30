/* Tampilan: menulis di halaman, kalender dan pencarian di layar, menu, dan daftar. Dunia 3D dipasang lewat dunia.js, isinya dari ../store.ts. */
import { $, pakai, gelap, hariIni, tahunIni, perbaruiHari, waktuDi, cari1, daftarTahun, isiTahun, sampul, esc, plain, teks, rapikan, tautkan, tulisanKosong, keHari, dariHari, f, samaHari, potong, sebutan, cocok, tandai, tenang, params } from "./alat.js";
import { kerangka, panah } from "./kerangka.js";
import { htmlBuku, UKUR } from "./naskah.js";
import { JournalStore, isSignedOut } from "../store";
import { getStartView } from "../view";

const GAYA = [
    [["bold", "Tebal"], ["italic", "Miring"], ["underline", "Garis bawah"], ["strikeThrough", "Coret"]],
    [["h2", "Subjudul"], ["insertUnorderedList", "Daftar"], ["insertOrderedList", "Bernomor"], ["blockquote", "Kutipan"]],
];
const TOMBOL = {
    Enter: "Enter", Control: "Ctrl", ArrowUp: "Up", ArrowDown: "Down", ArrowLeft: "Left", ArrowRight: "Right", Escape: "Esc", CapsLock: "Caps", Meta: "Win", Delete: "Del",
};
const SEKALI = 50; /* hasil yang panjang ditampilkan sebagian dulu, sisanya menyusul saat digulir */
const PANJANG_JUDUL = 300;
const TANGGAL = { weekday: "long", day: "numeric", month: "long", year: "numeric" };
const bulanNama = b => f(new Date(2026, b, 1), { month: "long" });
const dekatUjung = w => w.scrollTop + w.clientHeight > w.scrollHeight - 700;

/* Pembuka yang lengkap cukup sekali sehari; setelah itu bukunya langsung terbuka. */
function pertamaHariIni() {
    const k = "jurnalku_opened";
    const hari = new Date().toDateString();
    try {
        const baru = localStorage.getItem(k) !== hari;
        localStorage.setItem(k, hari);
        return baru || params.has("antar");
    }
    catch {
        return true;
    }
}

/**
 * Memasang buku di dalam elemen `tuan`, dan mengembalikan cara mengendalikan dan melepasnya.
 * @param {HTMLElement} tuan
 * @param {{ userId: string, pergi: (alamat: "friends" | "settings" | "home") => void, masukLagi: () => void }} opsi
 */
export function pasang(tuan, { userId, pergi, masukLagi }) {
    const pemutus = new AbortController();
    const { signal } = pemutus;
    const badan = tuan.parentElement;
    const mati = () => signal.aborted;
    const dengar = (el, jenis, fn, o = {}) => el.addEventListener(jenis, fn, { signal, ...o });
    const nanti = (fn, ms) => setTimeout(() => {
        if (!mati())
            fn();
    }, ms);
    let dunia = null;
    let siapIsi = false; /* tulisan tahun ini sudah datang */
    let memuat = false;
    let gagal3D = false;
    let q = "";
    let tahunPapan = tahunIni();
    let aktif = null;
    let laciBuka = null;
    let simpanNanti = 0;
    let dariHasil = false;

    const simpanan = new JournalStore(userId, {
        changed: () => {
            if (!mati())
                berubah();
        },
        saveState: kabarSimpan,
        conflict: b => {
            bentrok.push(b);
            tanyaBentrok();
        },
        signedOut: sesiHabis,
    });
    pakai(simpanan, badan);
    const tulisan = $("tulisan");
    const lembar = $("lembar");
    const laci = $("laci");
    const datar = $("datar");
    const pilihan = $("pilihan");
    $("muatTahun").textContent = tahunIni();

    const modeDaftar = () => badan.classList.contains("mode-daftar");
    const adaDialog = () => !!document.querySelector("dialog[open]");

    let waktuToast;
    function toast(p, lama = 3400) {
        $("toast").textContent = p;
        $("toast").hidden = false;
        clearTimeout(waktuToast);
        waktuToast = nanti(() => {
            $("toast").hidden = true;
        }, lama);
    }

    /* ---------- Pertanyaan yang harus dijawab: bentrok versi dan sesi habis ---------- */
    function tanya(judul, isi, tombol) {
        return new Promise(jadi => {
            pilihan.innerHTML = `<h2 id="pilihanJudul" tabindex="-1">${judul}</h2>${isi}<div class="tombolan">${tombol.map(([nilai, t], i) => `<button type="button" class="tombol${i ? "" : " utama"}" value="${nilai}">${t}</button>`).join("")}</div>`;
            pilihan.returnValue = "";
            pilihan.onclick = ev => {
                const b = ev.target.closest("button");
                if (b)
                    pilihan.close(b.value);
            };
            pilihan.onclose = () => jadi(pilihan.returnValue);
            pilihan.showModal();
            $("pilihanJudul").focus();
        });
    }
    const bentrok = [];
    let sedangTanya = false;
    async function tanyaBentrok() {
        /* Yang belum selesai ditulis ditanyakan setelah halamannya ditutup, supaya kursornya nggak tiba-tiba hilang */
        if (sedangTanya || mati() || !bentrok.length || dunia?.menulis || !datar.hidden || adaDialog())
            return;
        sedangTanya = true;
        const b = bentrok.shift();
        const { entry: sini, theirs: sana } = b;
        const kutip = (j, e) => `<section class="versi"><h3>${j}</h3><div class="teks">${e.title ? `<b>${esc(e.title)}</b>` : ""}${esc(potong(teks(e).p, 60)) || "Kosong"}</div></section>`;
        const hari = f(sini.date, { day: "numeric", month: "long", year: "numeric" });
        const jawab = sana
            ? await tanya("Tulisan ini punya dua versi", `<p>Tulisan ${hari} juga diubah di perangkat lain. Pilih yang mau dipakai.</p>${kutip("Di perangkat ini", sini)}${kutip("Di akunmu", sana)}`, [["both", "Simpan dua-duanya"], ["mine", "Pakai yang di perangkat ini"], ["theirs", "Pakai yang di akunmu"]])
            : await tanya("Tulisan ini sudah dihapus di perangkat lain", `<p>Perubahanmu di tulisan ${hari} masih ada di sini.</p>${kutip("Di perangkat ini", sini)}`, [["both", "Simpan lagi"], ["theirs", "Ikut hapus"]]);
        sedangTanya = false;
        if (mati())
            return;
        if (jawab) {
            await simpanan.resolve(b, jawab);
        }
        else {
            ditunda.push(b);
        }
        perbaruiTunda();
        tanyaBentrok();
    }
    const ditunda = []; /* bentrok yang jendelanya ditutup tanpa dijawab */
    let sudahDitanya = false;
    async function sesiHabis() {
        if (sudahDitanya || mati())
            return;
        sudahDitanya = true;
        if (adaDialog())
            await new Promise(r => document.querySelector("dialog[open]").addEventListener("close", r, { once: true }));
        const j = await tanya("Kamu perlu masuk lagi", `<p>Sesimu sudah berakhir. ${simpanan.unsaved ? "Tulisanmu aman di perangkat ini, dan disimpan ke akunmu setelah kamu masuk." : "Masuk lagi buat membuka jurnalmu."}</p>`, [["masuk", "Masuk lagi"], ["", "Nanti"]]);
        if (j === "masuk" && !mati()) {
            simpan();
            masukLagi();
        }
        nanti(() => {
            sudahDitanya = false;
        }, 60000);
    }

    /* ---------- Tombol di bawah, mengikuti tempat ---------- */
    const kePulang = () => dunia?.pulang === "awal" ? "Kembali ke meja" : "Kembali ke kamar";
    function susunBawah() {
        const t = dunia?.tempat;
        const tulis = dunia?.menulis;
        const b = $("bawah");
        const punyaFokus = b.contains(document.activeElement);
        badan.dataset.tempat = modeDaftar() ? "daftar" : tulis ? "tulis" : t || "daftar";
        let h = "";
        if (badan.dataset.tempat === "daftar") {
            h = "";
        }
        else if (tulis) {
            h = `<button type="button" class="tombol" data-laci="gaya" aria-expanded="false">Gaya</button><button type="button" class="tombol" data-laci="lain" aria-expanded="false">Lainnya</button><span class="status" id="status" aria-live="polite"></span><button type="button" class="tombol utama" data-act="selesai">Selesai</button>`;
        }
        else if (t === "buku") {
            h = `<button type="button" class="tombol" data-act="kembali">${dariHasil ? "Kembali ke hasil" : kePulang()}</button><span class="halaman"><button type="button" class="tombol" data-act="mundur" aria-label="Halaman sebelumnya">${panah.kiri}</button><span id="letak" aria-live="polite"></span><button type="button" class="tombol" data-act="maju" aria-label="Halaman berikutnya">${panah.kanan}</button></span>`;
        }
        else if (t === "rak" || t === "layar") {
            h = `<button type="button" class="tombol" data-act="kembali">${kePulang()}</button>`;
        }
        else if (t === "awal" || t === "rumah") {
            h = `<button type="button" class="tombol utama" data-act="tulis">Tulis hari ini</button><button type="button" class="tombol" data-act="${t === "awal" ? "kamar" : "kembali"}">${t === "awal" ? "Lihat kamar" : "Kembali ke meja"}</button>`;
        }
        b.innerHTML = h;
        if (t === "buku" && !tulis)
            halaman();
        /* Tombolnya baru semua; tanpa ini pengguna papan ketik terlempar ke awal halaman */
        if (punyaFokus && !tulis)
            b.querySelector("button")?.focus({ preventScroll: true });
        $("petunjuk").textContent = t === "awal" ? (matchMedia("(pointer: coarse)").matches ? "" : "Atau langsung ketik aja.") : "Geser untuk memutar kamar. Ketuk buku di meja, rak, atau layar.";
    }
    function halaman() {
        const l = $("letak");
        if (!l || !dunia)
            return;
        const m = dunia.meja;
        const k = dunia.halKini();
        const b = dunia.satu ? [m.bulanDi(k)].filter(x => x !== null) : m.bulanKini();
        l.textContent = k <= 1 && (dunia.satu || m.tuju === 0) ? `Buku ${m.tahun}` : `${b.map(bulanNama).join(" dan ")} ${m.tahun}`.trim();
        $("bawah").querySelector("[data-act=mundur]").disabled = dunia.satu ? k <= 1 : m.tuju <= 0;
        $("bawah").querySelector("[data-act=maju]").disabled = dunia.satu ? k >= m.naskah.jumlah - 1 : m.tuju >= m.maks;
    }
    dengar($("bawah"), "mousedown", ev => {
        if (ev.target.closest("[data-laci]"))
            ev.preventDefault();
    });
    dengar($("bawah"), "click", ev => {
        const l = ev.target.closest("[data-laci]");
        if (l)
            return setLaci(laciBuka === l.dataset.laci || laciBuka === "tanya" && l.dataset.laci === "lain" ? null : l.dataset.laci);
        const a = ev.target.closest("[data-act]")?.dataset.act;
        if (a === "selesai")
            selesai();
        if (a === "tulis")
            tulisHariIni();
        if (a === "kamar")
            dunia.pindah("rumah");
        if (a === "kembali")
            ui.kembali();
        if (a === "mundur")
            dunia.balik(-1);
        if (a === "maju")
            dunia.balik(1);
    });

    /* ---------- Menulis langsung di halaman ---------- */
    function bisaDitulis(akarEl) {
        for (const a of akarEl.querySelectorAll("article")) {
            const j = a.querySelector(".judul");
            const i = a.querySelector(".isi");
            if (j) {
                j.contentEditable = "plaintext-only";
                j.setAttribute("role", "textbox");
                j.setAttribute("aria-label", "Judul");
            }
            i.contentEditable = "true";
            i.setAttribute("role", "textbox");
            i.setAttribute("aria-multiline", "true");
            i.setAttribute("aria-label", "Isi tulisan");
            i.spellcheck = false;
            if (!i.firstChild)
                i.innerHTML = "<p><br></p>";
            for (const l of i.querySelectorAll("a[href]")) {
                l.title = l.getAttribute("href");
            }
        }
    }
    const geserTulisan = () => {
        tulisan.style.transform = `translateX(${-dunia.halKini() * UKUR.hw}px)`;
    };
    function keUjung(el) {
        el.focus({ preventScroll: true });
        const s = getSelection();
        s.selectAllChildren(el);
        s.collapseToEnd();
    }
    function mulaiTulis(id, titik) {
        if (!dunia.menulis) {
            if (dunia.meja.q)
                dunia.muatUlang("");
            tulisan.innerHTML = htmlBuku(dunia.meja.tahun);
            bisaDitulis(tulisan);
            simpanan.hold = true;
        }
        geserTulisan();
        lembar.hidden = false;
        badan.classList.add("menulis");
        dunia.menulis = true;
        susunBawah();
        const a = tulisan.querySelector(`article[data-id="${id}"]`);
        if (!a)
            return;
        aktif = a;
        let r = null;
        if (titik) {
            const c = document.caretPositionFromPoint?.(titik.x, titik.y);
            const g = c ? null : document.caretRangeFromPoint?.(titik.x, titik.y);
            const n = c?.offsetNode || g?.startContainer;
            const o = c?.offset ?? g?.startOffset;
            const el = n && (n.nodeType === 1 ? n : n.parentElement);
            if (el?.closest("[contenteditable]") && a.contains(el)) {
                r = document.createRange();
                r.setStart(n, o);
            }
        }
        if (r) {
            const el = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
            el.closest("[contenteditable]").focus({ preventScroll: true });
            const s = getSelection();
            s.removeAllRanges();
            s.addRange(r);
        }
        else {
            keUjung(a.querySelector(".isi"));
        }
        ikutiKursor();
    }
    /* Baru dianggap berubah kalau memang ada yang diketik, jadi membuka tulisan lama nggak pernah menyimpannya ulang */
    function simpan(kirim) {
        clearTimeout(simpanNanti);
        simpanNanti = 0;
        const a = aktif;
        if (!a?.isConnected)
            return null;
        let e = cari1(a.dataset.id);
        if (a.diubah) {
            a.diubah = false;
            const title = a.querySelector(".judul")?.textContent.replace(/\s+/g, " ").trim() || "";
            const html = tautkan(rapikan(a.querySelector(".isi").innerHTML));
            if (!e) {
                if (!title && !plain(html))
                    return null;
                e = simpanan.add({ tags: a.tagNanti || [], date: waktuBaru(a.hari || hariIni()) });
                a.dataset.id = e.id;
            }
            if (e.title !== title || e.html !== html) {
                Object.assign(e, { title, html });
                if (!tulisanKosong(e))
                    a.classList.remove("baru");
                catat(e);
            }
        }
        if (kirim)
            simpanan.flush();
        return e || null;
    }
    /* Tulisan baru memakai jam sekarang. Kalau harinya sudah lewat, taruh di ujung hari itu. */
    function waktuBaru(d, sesudah) {
        const kini = new Date();
        if (samaHari(d, kini))
            return kini;
        const ujung = +new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - 1000;
        return new Date(sesudah ? Math.min(+sesudah + 60000, ujung) : samaHari(d, hariIni()) ? ujung : +waktuDi(d));
    }
    let perangkatPenuh = false;
    function catat(e) {
        const ok = simpanan.record(e);
        if (!ok && !perangkatPenuh)
            toast("Penyimpanan di browser ini penuh atau dimatikan. Jangan tutup halaman ini sebelum statusnya Tersimpan.", 8000);
        perangkatPenuh = !ok;
    }
    let pesanAkhir = "";
    function kabarSimpan(status, id, pesan) {
        if (mati())
            return;
        const st = $("status");
        if (st && (!aktif || aktif.dataset.id === id || status === "unsaved")) {
            st.textContent = { saving: "Menyimpan…", saved: "Tersimpan", unsaved: "Belum tersimpan" }[status];
        }
        if (status === "unsaved" && pesan && pesan !== pesanAkhir) {
            pesanAkhir = pesan;
            toast(`Belum tersimpan ke akunmu. ${pesan}`, 6000);
        }
        if (status === "saved")
            pesanAkhir = "";
        belumSampai = status === "unsaved" || belumSampai && simpanan.unsaved > 0;
        perbaruiTunda();
    }
    /* Di luar mode menulis, yang belum sampai ke akun tetap kelihatan di atas */
    let belumSampai = false;
    function perbaruiTunda() {
        const b = $("tunda");
        const n = simpanan.unsaved;
        b.hidden = !(n && (belumSampai || ditunda.length));
        b.textContent = `${n === 1 ? "Satu tulisan" : `${n} tulisan`} belum tersimpan`;
        b.title = "Coba simpan lagi";
    }
    dengar($("tunda"), "click", async () => {
        bentrok.push(...ditunda.splice(0));
        if (bentrok.length)
            return tanyaBentrok();
        if (await simpanan.flush()) {
            toast("Semua tulisanmu sudah tersimpan.");
        }
        else if (!adaDialog()) {
            toast("Belum bisa tersimpan ke akunmu. Tulisannya aman di perangkat ini, dan dicoba lagi otomatis.");
        }
    });
    dengar(window, "pagehide", () => simpan(true));
    dengar(document, "visibilitychange", () => {
        if (document.hidden) {
            simpan(true);
        }
        else {
            gantiHari();
        }
    });
    dengar(window, "beforeunload", ev => {
        simpan(true);
        if (perangkatPenuh && simpanan.unsaved)
            ev.preventDefault();
    });

    /* Isi berubah dari luar: buku lain selesai diunduh, atau ada perubahan dari perangkat lain */
    function berubah() {
        if (dunia?.menulis || !datar.hidden)
            return;
        gambarDaftar(tampil);
        segarkan(true);
    }
    /* Buku, layar, dan catatan di meja mengikuti isi yang terbaru */
    function segarkan(dariLuar) {
        if (!dunia || modeDaftar())
            return;
        dunia.susunRak();
        if (!dariLuar || !dunia.meja.lembar.length)
            dunia.muatUlang();
        if (dunia.tempat === "awal")
            dunia.keHariIni();
        if (dunia.tempat === "layar")
            gambarPapan();
        if (dunia.tempat === "buku" && !dunia.menulis)
            halaman();
        dunia.gambarLayar();
        dunia.segarSelip();
    }
    /* Lewat tengah malam: "hari ini" berganti, kecuali kalau masih ada yang ditulis */
    function gantiHari() {
        if (!siapIsi || dunia?.menulis || !datar.hidden)
            return;
        const lama = tahunIni();
        if (!perbaruiHari())
            return;
        simpanan.newDay();
        if (tahunPapan === lama)
            tahunPapan = tahunIni();
        gambarDaftar(tampil);
        segarkan();
    }
    const jamHari = setInterval(gantiHari, 20000);

    function selesai() {
        if (!datar.hidden)
            return tutupDatar();
        if (!dunia?.menulis)
            return;
        simpan(true);
        setLaci(null);
        berhenti();
        usai();
        segarkan();
        susunBawah();
    }
    function usai() {
        simpanan.hold = false;
        simpanan.dropBlank();
        gantiHari();
        gambarDaftar(tampil);
        nanti(() => simpanan.sync(), 1500);
        tanyaBentrok();
        if (!navigator.onLine && simpanan.unsaved)
            toast("Kamu lagi offline. Tulisanmu aman di perangkat ini, dan disimpan ke akunmu begitu internetnya kembali.", 5000);
    }
    function berhenti() {
        clearTimeout(simpanNanti);
        simpanNanti = 0;
        aktif = null;
        badan.classList.remove("menulis");
        document.activeElement?.blur();
        /* Lapisan tulisnya dikosongkan, supaya nggak ada teks yang masih bisa masuk ke tulisan yang sudah selesai */
        getSelection().removeAllRanges();
        tulisan.innerHTML = "";
        dunia.menulis = false;
        dunia.muatUlang();
    }
    /* Tulisan yang sama di tempat barunya, atau tulisan baru: buka halamannya, lalu lanjut menulis di situ */
    function lanjutDi(e) {
        setLaci(null);
        berhenti();
        dunia.susunRak(e.date.getFullYear());
        bukaDanTulis(e.date.getFullYear(), e.id);
    }
    let nantiKursor = 0;
    function ikutiKursor() {
        cancelAnimationFrame(nantiKursor);
        nantiKursor = requestAnimationFrame(cekKursor);
    }
    function cekKursor() {
        if (mati() || !dunia?.menulis)
            return;
        if (!dunia.buka() || dunia.meja.s !== dunia.meja.tuju) {
            nantiKursor = requestAnimationFrame(cekKursor);
            return;
        }
        const s = getSelection();
        if (!s.rangeCount || !tulisan.contains(s.focusNode))
            return;
        const a = (s.focusNode.nodeType === 1 ? s.focusNode : s.focusNode.parentElement).closest("article");
        if (a && a !== aktif) {
            simpan(true);
            aktif = a;
            const st = $("status");
            if (st && !simpanan.isPending(a.dataset.id))
                st.textContent = "";
            if (laciBuka && laciBuka !== "gaya")
                setLaci(null);
        }
        const g = document.createRange();
        g.setStart(s.focusNode, s.focusOffset);
        let d = g.getClientRects();
        d = d[d.length - 1];
        if (!d || !d.height) {
            const n = s.focusNode.nodeType === 1 ? s.focusNode.childNodes[s.focusOffset] || s.focusNode : s.focusNode.parentElement;
            d = (n.nodeType === 1 ? n : n.parentElement).getBoundingClientRect();
            d = { left: d.left, right: d.left, top: d.top, height: Math.min(d.height, 40) };
        }
        const x = d.right ?? d.left;
        const y = d.top + d.height * .8;
        const s1 = d.height / 23;
        const sisa = document.createRange();
        sisa.setStart(s.focusNode, s.focusOffset);
        sisa.setEndAfter(tulisan.lastChild);
        let lega = !a?.querySelector(".isi.is-empty");
        let n = 0;
        const jalan = document.createTreeWalker(sisa.commonAncestorContainer, NodeFilter.SHOW_TEXT);
        /* Pena cuma turun ke kertas kalau batangnya nggak menutupi tulisan di kanan bawah kursor */
        for (let t = jalan.currentNode = s.focusNode; t && n < 60 && lega; t = jalan.nextNode()) {
            if (t.nodeType !== 3 || !t.data.trim())
                continue;
            n++;
            const w = document.createRange();
            w.selectNodeContents(t);
            if (t === s.focusNode)
                w.setStart(t, s.focusOffset);
            if (!w.toString().trim())
                continue;
            for (const k of w.getClientRects()) {
                if (k.right > x + 6 * s1 && k.left < x + 200 * s1 && k.bottom > y - 14 * s1 && k.top < y + 190 * s1)
                    lega = false;
            }
        }
        const h = dunia.kursor({ x, y }, lega);
        if (!h)
            return;
        const pindah = dunia.satu ? h.k !== dunia.halKini() : h.k >> 1 !== dunia.meja.tuju;
        if (pindah && h.k > 0 && h.k < dunia.meja.naskah.jumlah + 8) {
            simpan();
            lembar.style.opacity = 0;
            dunia.muatUlang();
            dunia.keHalaman(h.k);
            geserTulisan();
            ikutiKursor();
        }
    }
    dengar(document, "selectionchange", () => {
        if (dunia?.menulis)
            ikutiKursor();
        tandaGaya();
    });
    function saatKetik(ev) {
        const t = ev.target;
        if (t.matches(".judul") && t.textContent.length > PANJANG_JUDUL) {
            t.textContent = t.textContent.slice(0, PANJANG_JUDUL);
            getSelection().selectAllChildren(t);
            getSelection().collapseToEnd();
            toast(`Judul paling panjang ${PANJANG_JUDUL} huruf.`);
        }
        if (t.matches(".judul, .isi")) {
            t.classList.toggle("is-empty", !!t.dataset.ph && !t.textContent.trim() && !t.querySelector("li"));
            aktif = t.closest("article");
            aktif.diubah = true;
        }
        const st = $("status");
        if (st)
            st.textContent = "Menyimpan…";
        clearTimeout(simpanNanti);
        simpanNanti = nanti(simpan, 300);
        ikutiKursor();
    }
    function saatTombol(ev) {
        if (ev.key === "Enter" && ev.target.matches(".judul")) {
            ev.preventDefault();
            const i = ev.target.closest("article").querySelector(".isi");
            i.focus({ preventScroll: true });
            getSelection().collapse(i.firstChild || i, 0);
        }
        if (ev.key === "Escape") {
            ev.preventDefault();
            ev.stopPropagation();
            if (laciBuka) {
                setLaci(null);
            }
            else {
                selesai();
                if (document.activeElement === document.body)
                    $("bawah").querySelector("button")?.focus({ preventScroll: true });
            }
        }
    }
    for (const el of [tulisan, datar]) {
        dengar(el, "input", ev => {
            if (ev.target.matches("[contenteditable]"))
                saatKetik(ev);
        });
        dengar(el, "keydown", saatTombol);
        dengar(el, "pointerdown", () => {
            if (laciBuka && laciBuka !== "gaya")
                setLaci(null);
        });
        dengar(el, "paste", ev => {
            if (!ev.target.closest(".isi, .judul"))
                return;
            ev.preventDefault();
            const t = ev.clipboardData.getData("text/plain");
            document.execCommand("insertText", false, ev.target.closest(".judul") ? t.replace(/\s+/g, " ") : t);
        });
        /* Isi dari luar jendela cuma boleh masuk sebagai teks lewat tempel */
        dengar(el, "drop", ev => ev.preventDefault());
    }
    /* Klik di bagian halaman yang kosong selagi menulis: lanjut di tulisan terdekat di atasnya */
    dengar(lembar, "click", ev => {
        if (ev.target.closest("[contenteditable]"))
            return;
        const n = [...tulisan.querySelectorAll(".isi")].filter(x => {
            const d = [...x.getClientRects()].at(-1);
            return d && d.left < ev.clientX && d.right > ev.clientX - 10 && d.top < ev.clientY;
        }).at(-1);
        if (n)
            keUjung(n);
    });

    const diDalam = t => {
        const n = getSelection().anchorNode;
        const el = n?.nodeType === 1 ? n : n?.parentElement;
        const x = el?.closest(t);
        return x && x.closest(".isi") ? x : null;
    };
    const gayaAktif = c => c === "h2" || c === "blockquote" ? !!diDalam(c) : document.queryCommandState(c);
    /* Letak kursor dihitung dari hurufnya, karena elemen barisnya diganti */
    function letakKursor() {
        const s = getSelection();
        const n = s.focusNode;
        const isi = aktif?.querySelector(".isi");
        if (!s.isCollapsed || n?.nodeType !== 3 || !isi?.contains(n))
            return null;
        const jalan = () => document.createTreeWalker(isi, NodeFilter.SHOW_TEXT);
        const awal = s.focusOffset === 0;
        let ke = s.focusOffset;
        for (const w = jalan(); w.nextNode() && w.currentNode !== n;) {
            ke += w.currentNode.length;
        }
        return () => {
            let k = ke;
            for (const w = jalan(); w.nextNode();) {
                const t = w.currentNode;
                if (k < t.length || k === t.length && !awal)
                    return s.collapse(t, k);
                k -= t.length;
            }
        };
    }
    function format(c) {
        const s = getSelection(); /* browser melempar kursor ke awal baris saat jenis barisnya berubah */
        const balik = GAYA[1].some(x => x[0] === c) && letakKursor();
        if (c !== "h2" && c !== "blockquote") {
            document.execCommand(c);
        }
        else {
            document.execCommand("formatBlock", false, diDalam(c) ? "p" : c);
        }
        /* Browser menaruh daftar di dalam paragraf; dikeluarkan supaya sama dengan yang disimpan */
        const n = s.focusNode;
        const o = s.focusOffset;
        let pindah = false;
        for (const l of aktif?.querySelectorAll(".isi p > ul, .isi p > ol") || []) {
            const p = l.parentElement;
            p.after(l);
            if (!p.textContent.trim())
                p.remove();
            pindah = true;
        }
        if (balik) {
            balik();
        }
        else if (pindah && n?.isConnected)
            s.collapse(n, o);
        tandaGaya();
    }
    function tandaGaya() {
        if (laciBuka === "gaya") {
            for (const b of laci.querySelectorAll("[data-cmd]")) {
                b.setAttribute("aria-pressed", gayaAktif(b.dataset.cmd));
            }
        }
    }
    const LACI = {
        gaya: () => GAYA.map(b => `<div class="baris">${b.map(([c, n]) => `<button type="button" data-cmd="${c}" aria-pressed="${gayaAktif(c)}">${n}</button>`).join("")}</div>`).join(""),
        tanya: () => `<h2>Bagikan tulisan ini?</h2><p>Semua teman yang kamu undang akan bisa baca. Kamu bisa berhenti membagikannya kapan aja.</p><button type="button" class="utama" data-act="bagiYa">Bagikan</button><button type="button" data-act="bagiBatal">Batal</button>`,
        lain: () => {
            const e = cari1(aktif?.dataset.id);
            const isi = !tulisanKosong(e);
            return `${aktif && !aktif.querySelector(".judul") ? `<button type="button" data-act="judul">Tambah judul</button>` : ""}${isi ? `<button type="button" data-act="lagi">Tulisan baru di hari yang sama</button>` : ""}<label>Tanggal<input type="date" data-tanggal min="1970-01-01" max="${keHari(hariIni())}" value="${keHari(e?.date || hariIni())}"></label><button type="button" class="utama" data-act="pindahTgl" hidden></button><button type="button" data-act="bagi">${e?.shared ? "Berhenti bagikan" : "Bagikan"}</button><p>${e?.shared ? "Teman yang kamu undang bisa baca." : "Sekarang cuma kamu yang bisa baca."}</p><label>Tag, pisahkan dengan koma<input data-tag value="${esc((e?.tags || aktif?.tagNanti || []).join(", "))}"></label>${isi || e?.version ? `<button type="button" class="hapus" data-act="hapus">Hapus tulisan</button>` : ""}`;
        },
    };
    function setLaci(n) {
        if (n === "lain")
            simpan();
        laciBuka = n;
        laci.hidden = !n;
        laci.classList.toggle("lain", n === "lain" || n === "tanya");
        if (n)
            laci.innerHTML = LACI[n]();
        for (const b of tuan.querySelectorAll("[data-laci]")) {
            b.setAttribute("aria-expanded", b.dataset.laci === n || n === "tanya" && b.dataset.laci === "lain");
        }
    }
    dengar(laci, "mousedown", ev => {
        if (!ev.target.closest("input, label"))
            ev.preventDefault();
    });
    dengar(laci, "keydown", ev => {
        if (ev.key === "Escape") {
            ev.stopPropagation();
            setLaci(null);
            aktif?.querySelector(".isi").focus({ preventScroll: true });
        }
    });
    dengar(laci, "input", ev => {
        const e = cari1(aktif?.dataset.id);
        if (ev.target.matches("[data-tanggal]")) {
            const b = laci.querySelector("[data-act=pindahTgl]");
            const d = tanggalLaci();
            b.hidden = !d || samaHari(d, e?.date || hariIni());
            if (!b.hidden)
                b.textContent = `Pindahkan ke ${f(d, { day: "numeric", month: "long", year: "numeric" })}`;
            return;
        }
        if (!ev.target.matches("[data-tag]"))
            return;
        const t = [...new Set(ev.target.value.split(",").map(x => x.trim().toLowerCase().slice(0, 30).trim()).filter(Boolean))].slice(0, 10);
        if (e) {
            e.tags = t;
            catat(e);
        }
        else if (aktif)
            aktif.tagNanti = t;
    });
    const tanggalLaci = () => {
        const v = laci.querySelector("[data-tanggal]")?.value;
        const d = v && dariHari(v);
        return d && d.getFullYear() >= 1970 && d <= hariIni() ? d : null;
    };
    /* Ganti tanggal: tulisannya pindah halaman, bisa juga ke buku tahun lain */
    function pindahTanggal(d) {
        const e = simpan() || cari1(aktif.dataset.id) || simpanan.add({ tags: aktif.tagNanti || [] });
        e.date = waktuDi(d, e.date);
        if (!tulisanKosong(e))
            catat(e);
        simpanan.flush();
        aktif.dataset.id = e.id;
        toast(`Dipindahkan ke ${f(d, TANGGAL)}.`);
        if (!datar.hidden) {
            aktif.querySelector(".tgl").firstChild.data = f(d, TANGGAL);
            setLaci(null);
            aktif.querySelector(".isi").focus();
        }
        else {
            lanjutDi(e);
        }
    }
    function tulisLagi() {
        const e = simpan(true);
        if (!e)
            return;
        const b = simpanan.add({ date: waktuBaru(e.date, e.date) });
        if (!datar.hidden) {
            setLaci(null);
            isiDatar(b);
            aktif.querySelector(".isi").focus();
        }
        else {
            lanjutDi(b);
        }
    }
    async function bagikan(e, ya, tombol, lewatPapanKetik) {
        const a = aktif;
        tombol.disabled = true;
        tombol.textContent = ya ? "Membagikan…" : "Menghentikan…";
        const salah = await simpanan.share(e, ya);
        if (mati())
            return;
        if (salah)
            toast(salah, 5000);
        const t = a.querySelector(".tgl");
        t.querySelector(".bagi")?.remove();
        if (e.shared)
            t.insertAdjacentHTML("beforeend", `<span class="bagi">Dibagikan</span>`);
        if (a !== aktif || !laciBuka)
            return;
        setLaci("lain");
        if (lewatPapanKetik)
            laci.querySelector("[data-act=bagi]").focus();
    }
    async function hapus(tombol) {
        const a = aktif;
        const e = cari1(a.dataset.id);
        clearTimeout(simpanNanti);
        a.diubah = false;
        tombol.disabled = true;
        tombol.textContent = "Menghapus…";
        const salah = await simpanan.remove(e);
        if (mati())
            return;
        if (salah) {
            toast(salah, 5000);
            if (a === aktif && laciBuka)
                setLaci("lain");
            return;
        }
        toast("Tulisan sudah dihapus.");
        a.remove();
        if (a === aktif) {
            aktif = null;
            selesai();
        }
    }
    dengar(laci, "click", ev => {
        const c = ev.target.closest("[data-cmd]");
        if (c)
            return format(c.dataset.cmd);
        const b = ev.target.closest("[data-act]");
        if (!b || !aktif)
            return;
        const a = b.dataset.act;
        const papanKetik = !ev.detail;
        if (a === "judul") {
            const j = document.createElement("h3");
            j.className = "judul is-empty";
            j.dataset.ph = "Judul";
            aktif.querySelector(".isi").before(j);
            bisaDitulis(aktif.parentElement);
            setLaci(null);
            j.focus({ preventScroll: true });
        }
        if (a === "lagi")
            return tulisLagi();
        if (a === "pindahTgl") {
            const d = tanggalLaci();
            if (d)
                pindahTanggal(d);
            return;
        }
        if (a === "bagi") {
            const e = simpan();
            if (!e || tulisanKosong(e))
                return toast("Tulis sesuatu dulu, baru bisa dibagikan.");
            if (e.shared)
                return void bagikan(e, false, b, papanKetik);
            setLaci("tanya");
            if (papanKetik)
                laci.querySelector("button").focus();
        }
        if (a === "bagiBatal") {
            setLaci("lain");
            if (papanKetik)
                laci.querySelector("[data-act=bagi]").focus();
        }
        if (a === "bagiYa") {
            const e = cari1(aktif.dataset.id);
            if (e)
                bagikan(e, true, b, papanKetik);
        }
        if (a === "hapus") {
            if (b.dataset.yakin)
                return void hapus(b);
            b.dataset.yakin = 1;
            b.textContent = "Yakin hapus?";
            nanti(() => {
                if (b.disabled)
                    return;
                delete b.dataset.yakin;
                b.textContent = "Hapus tulisan";
            }, 4000);
        }
    });

    /* ---------- Tulis hari ini ---------- */
    let ketikan = ""; /* huruf yang diketik sebelum halamannya siap tetap masuk */
    let menunggu = false;
    const bebasKetik = ev => (dunia ? !dunia.menulis && !modeDaftar() : memuat) && $("menu").hidden && datar.hidden && !adaDialog() && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !ev.isComposing && !ev.target.matches?.("input, textarea, [contenteditable]");
    dengar(window, "keydown", ev => {
        if (!bebasKetik(ev) || ev.key.length !== 1 || !(menunggu || ev.key !== " " && (!dunia || dunia.tempat === "awal" || dunia.tempat === "rumah")))
            return;
        ev.preventDefault();
        ketikan += ev.key;
        if (!menunggu) {
            document.activeElement?.blur();
            tulisHariIni();
            if (!dunia) {
                document.execCommand("insertText", false, ketikan);
                ketikan = "";
            }
        }
    }, { capture: true });
    function bukaKenangan() {
        const k = dunia?.kenangan;
        if (!k)
            return;
        dariHasil = false;
        dunia.keBuku(k.tahun, n => n.cariHal(k.e.id));
    }
    function tulisHariIni() {
        setMenu(false);
        const id = isiTahun(tahunIni()).filter(e => samaHari(e.date, hariIni())).at(-1)?.id || "";
        if (!dunia || modeDaftar())
            return bukaDatar(cari1(id));
        if (dunia.menulis) {
            if (dunia.meja.tahun === tahunIni())
                return;
            selesai();
        }
        bukaDanTulis(tahunIni(), id);
    }
    async function bukaDanTulis(tahun, id) {
        dariHasil = false;
        menunggu = true;
        if (!await tungguTahun(tahun)) {
            menunggu = false;
            return;
        }
        dunia.keBuku(tahun, n => n.cariHal(id));
        const tunggu = () => {
            if (mati())
                return;
            if (!dunia || dunia.tempat !== "buku" || dunia.meja.tahun !== tahun || dunia.menulis) {
                menunggu = false;
                ketikan = "";
                return;
            }
            if (dunia.buka() && dunia.meja.s === dunia.meja.tuju && !lembar.hidden && dunia.dekat()) {
                menunggu = false;
                mulaiTulis(id);
                if (ketikan)
                    document.execCommand("insertText", false, ketikan);
                ketikan = "";
            }
            else {
                requestAnimationFrame(tunggu);
            }
        };
        requestAnimationFrame(tunggu);
    }
    dengar($("tulis"), "click", tulisHariIni);

    /* Buku yang isinya belum selesai diunduh ditunggu sebentar */
    let giliran = 0;
    async function tungguTahun(tahun) {
        if (simpanan.isLoaded(tahun))
            return true;
        const g = ++giliran;
        const lama = nanti(() => toast(`Mengambil buku ${tahun}…`, 20000), 350);
        try {
            await simpanan.ensureYear(tahun);
            clearTimeout(lama);
            $("toast").hidden = true;
            return !mati() && g === giliran;
        }
        catch (err) {
            clearTimeout(lama);
            if (mati())
                return false;
            if (isSignedOut(err)) {
                sesiHabis();
            }
            else {
                toast(`Buku ${tahun} belum bisa diambil. Cek koneksimu, lalu coba lagi.`, 5000);
            }
            return false;
        }
    }

    /* ---------- Layar: kalender setahun dan pencarian ---------- */
    let hasilPapan = [];
    let tampilPapan = 0;
    const belumLengkap = () => simpanan.complete ? "" : `<p class="redup sisa">Buku yang lebih lama masih diambil, jadi hasilnya bisa bertambah.</p>`;
    function tambahPapan() {
        const w = $("isiPapan").querySelector("ol");
        if (!w)
            return;
        const cari = q.trim().toLowerCase();
        w.insertAdjacentHTML("beforeend", hasilPapan.slice(tampilPapan, tampilPapan += SEKALI).map(e => {
            const t = teks(e).p;
            const k = Math.max(0, t.toLowerCase().indexOf(cari) - 40);
            const m = k ? t.indexOf(" ", k) + 1 : 0;
            return `<li><button type="button" data-buka="${e.id}"><span class="tgl">${f(e.date, { day: "numeric", month: "long", year: "numeric" })}</span><span class="teks">${e.title ? `<b>${tandai(esc(e.title), q)}</b>` : ""}${tandai(esc((m ? "..." : "") + potong(t.slice(m, m + 400), 18)), q)}</span></button></li>`;
        }).join(""));
    }
    dengar($("isiPapan"), "scroll", ev => {
        if (tampilPapan < hasilPapan.length && dekatUjung(ev.target))
            tambahPapan();
    });
    function gambarPapan() {
        const T = daftarTahun();
        const i = T.indexOf(tahunPapan);
        $("tahunPapan").textContent = tahunPapan;
        $("tahunLalu").disabled = i <= 0;
        $("tahunDepan").disabled = i >= T.length - 1;
        const cari = !!q.trim();
        hasilPapan = [];
        $("pilihTahun").hidden = cari;
        const w = $("isiPapan");
        w.classList.toggle("hasil", cari);
        if (cari) {
            const n = hasilPapan = simpanan.all().filter(e => cocok(e, q));
            $("jumlah").textContent = n.length ? `${n.length.toLocaleString("id-ID")} tulisan` : "";
            w.innerHTML = n.length ? `<ol></ol>${belumLengkap()}` : simpanan.complete ? `<p class="kosong">Nggak ada tulisan yang memuat “${esc(q.trim())}”.</p>` : `<p class="kosong">Belum ketemu. Buku yang lebih lama masih diambil.</p>`;
            tampilPapan = 0;
            tambahPapan();
            return;
        }
        $("jumlah").textContent = "";
        const hari = new Map();
        for (const e of isiTahun(tahunPapan)) {
            const k = e.date.getMonth() * 40 + e.date.getDate();
            hari.set(k, [...hari.get(k) || [], e]);
        }
        const jumlah = simpanan.daysOf(tahunPapan); /* dari daftar isi, jadi tandanya sudah ada walau tulisannya belum diunduh */
        const sebut = k => jumlah.get(k) > 1 ? `${jumlah.get(k)} tulisan` : hari.get(k) ? sebutan(hari.get(k)[0]) : "Satu tulisan";
        w.innerHTML = `<div class="kalender">${Array.from({ length: 12 }, (_, b) => {
            const awal = (new Date(tahunPapan, b, 1).getDay() + 6) % 7;
            const n = new Date(tahunPapan, b + 1, 0).getDate();
            return `<section><h3>${bulanNama(b)}</h3><div class="kotak">${Array.from({ length: n }, (_, d) => {
                const k = b * 40 + d + 1;
                const ada = jumlah.has(k);
                const ini = tahunPapan === tahunIni() && b === hariIni().getMonth() && d + 1 === hariIni().getDate();
                const gs = d ? "" : ` style="grid-column-start:${awal + 1}"`;
                return ada || ini ? `<button type="button"${gs} class="${ada ? "ada" : ""}${ini ? " ini" : ""}" data-hari="${k}" aria-label="${d + 1} ${bulanNama(b)}, ${ada ? esc(sebut(k)) : "tulis hari ini"}" title="${ada ? esc(sebut(k)) : "Tulis hari ini"}">${d + 1}</button>` : `<span${gs}>${d + 1}</span>`;
            }).join("")}</div></section>`;
        }).join("")}</div>`;
    }
    const geserTahun = a => {
        const T = daftarTahun();
        tahunPapan = T[Math.max(0, Math.min(T.length - 1, T.indexOf(tahunPapan) + a))];
        gambarPapan();
    };
    dengar($("tahunLalu"), "click", () => geserTahun(-1));
    dengar($("tahunDepan"), "click", () => geserTahun(1));
    function bukaTulisan(id, cari) {
        const e = cari1(id);
        if (!e)
            return tulisHariIni();
        if (!dunia || modeDaftar())
            return bukaDatar(e);
        dariHasil = !!cari;
        dunia.keBuku(e.date.getFullYear(), n => n.cariHal(id), cari ? q.trim() : "");
    }
    dengar($("isiPapan"), "click", async (ev) => {
        const b = ev.target.closest("[data-buka], [data-hari]");
        if (!b)
            return;
        if (b.dataset.buka)
            return bukaTulisan(b.dataset.buka, !!q.trim());
        const tahun = tahunPapan;
        const k = +b.dataset.hari;
        if (!b.classList.contains("ada"))
            return tulisHariIni();
        if (await tungguTahun(tahun)) {
            const e = isiTahun(tahun).find(e => e.date.getMonth() * 40 + e.date.getDate() === k);
            if (e)
                bukaTulisan(e.id);
        }
    });
    dengar($("cari"), "input", ev => {
        q = ev.target.value;
        $("isiPapan").scrollTop = 0;
        gambarPapan();
    });
    dengar($("cari"), "keydown", ev => {
        if (ev.key !== "Unidentified" && !ev.isComposing)
            dunia?.tekan(TOMBOL[ev.key] || ev.key);
        if (ev.key === "Escape") {
            ev.preventDefault();
            ev.stopPropagation();
            if (q) {
                ev.target.value = q = "";
                gambarPapan();
            }
            else {
                ui.kembali();
            }
        }
        if (ev.key === "Enter")
            $("isiPapan").querySelector("ol [data-buka]")?.click();
    });
    dengar($("papan"), "keydown", ev => {
        if (ev.key === "Escape" && ev.target.id !== "cari") {
            ev.preventDefault();
            ev.stopPropagation();
            ui.kembali();
        }
    });
    dengar($("bukaCari"), "click", () => {
        setMenu(false);
        if (!dunia || modeDaftar()) {
            $("cariDaftar").focus();
            return;
        }
        ui.keLayar(true);
    });

    /* ---------- Daftar biasa ---------- */
    let qd = "";
    let hasilDaftar = [];
    let tampil = 0;
    let bulanAkhir = "";
    function tambahDaftar(n = SEKALI) {
        let out = "";
        const w = $("isiDaftar");
        const L = hasilDaftar.slice(tampil, tampil += n);
        const baris = e => `<li><button type="button" data-buka="${e.id}"><span class="tgl">${f(e.date, { weekday: "short", day: "numeric" })}</span><span class="teks">${e.title ? `<b>${tandai(esc(e.title), qd)}</b>` : ""}${tandai(esc(potong(teks(e).p.slice(0, 500), 24)), qd) || (e.title ? "" : "Tulisan kosong")}</span></button></li>`;
        const bulan = e => f(e.date, { month: "long", year: "numeric" });
        let i = 0;
        for (; i < L.length && bulan(L[i]) === bulanAkhir; i++) {
            out += baris(L[i]);
        }
        if (out)
            w.lastElementChild.insertAdjacentHTML("beforeend", out);
        out = "";
        for (; i < L.length; i++) {
            const k = bulan(L[i]);
            if (k !== bulanAkhir) {
                out += `${out ? "</ol>" : ""}<h2 data-tahun="${L[i].date.getFullYear()}">${k}</h2><ol>`;
                bulanAkhir = k;
            }
            out += baris(L[i]);
        }
        if (out)
            w.insertAdjacentHTML("beforeend", out + "</ol>");
    }
    dengar($("daftar"), "scroll", ev => {
        if (tampil < hasilDaftar.length && dekatUjung(ev.target))
            tambahDaftar();
    });
    function gambarDaftar(n) {
        const w = $("isiDaftar");
        const y = $("daftar").scrollTop;
        const semua = simpanan.all();
        hasilDaftar = qd.trim() ? semua.filter(e => cocok(e, qd)) : semua;
        tampil = 0;
        bulanAkhir = "";
        $("cariDaftar").hidden = !semua.length;
        $("sisaDaftar").textContent = siapIsi && !simpanan.complete ? "Buku yang lebih lama masih diambil…" : "";
        if (hasilDaftar.length) {
            const fokus = document.activeElement?.closest?.("#isiDaftar") && document.activeElement.dataset.buka;
            w.innerHTML = "";
            tambahDaftar(Math.max(SEKALI, n || 0));
            if (n)
                $("daftar").scrollTop = y;
            if (fokus)
                w.querySelector(`[data-buka="${fokus}"]`)?.focus({ preventScroll: true });
            return;
        }
        w.innerHTML = !siapIsi || !simpanan.complete ? "" : semua.length ? `<p class="kosong">Nggak ada tulisan yang memuat “${esc(qd.trim())}”.</p>` : `<p class="kosong">Belum ada tulisan. Mulai dari hari ini aja, satu kalimat juga cukup.</p>`;
    }
    dengar($("cariDaftar"), "input", ev => {
        qd = ev.target.value;
        $("daftar").scrollTop = 0;
        gambarDaftar();
    });
    dengar($("isiDaftar"), "click", ev => {
        const b = ev.target.closest("[data-buka]");
        if (b)
            bukaDatar(cari1(b.dataset.buka));
    });
    function setMode(d) {
        if (d && dunia?.menulis)
            selesai();
        if (d) {
            dariHasil = false;
            if (dunia?.tempat === "layar")
                dunia.pindah(dunia.pulang);
            $("papan").hidden = lembar.hidden = true;
        }
        badan.classList.toggle("mode-daftar", d);
        $("daftar").inert = !d || !datar.hidden;
        if (d) {
            gambarDaftar();
            $("daftar").scrollTop = 0;
        }
        else if (dunia)
            segarkan();
        susunBawah();
        dunia?.bangun();
    }
    let dariDatar = null;
    function bukaDatar(e) {
        dariDatar = document.activeElement;
        simpanan.hold = true;
        isiDatar(e);
        datar.hidden = false;
        $("daftar").inert = $("atas").inert = true;
        if (!e)
            return aktif.querySelector(".isi").focus();
        if (!memuat || dunia)
            return datar.focus();
        keUjung(aktif.querySelector(".isi"));
    }
    function isiDatar(e) {
        const d = e?.date || hariIni();
        datar.innerHTML = `<article data-id="${e?.id || ""}"><p class="tgl">${f(d, TANGGAL)}${e?.shared ? `<span class="bagi">Dibagikan</span>` : ""}</p><h3 class="judul${e?.title ? "" : " is-empty"}" data-ph="Judul, kalau perlu">${esc(e?.title || "")}</h3><div class="isi${e && plain(e.html) ? "" : " is-empty"}" data-ph="Tulis di sini">${e?.html || "<p><br></p>"}</div></article><div class="alat"><button type="button" class="tombol" data-laci="gaya" aria-expanded="false">Gaya</button><button type="button" class="tombol" data-laci="lain" aria-expanded="false">Lainnya</button><span class="status" id="status" aria-live="polite"></span><button type="button" class="tombol utama" data-act="tutup">Selesai</button></div>`;
        bisaDitulis(datar);
        datar.scrollTop = 0;
        aktif = datar.querySelector("article");
    }
    function tutupDatar() {
        const e = simpan(true);
        setLaci(null);
        aktif = null;
        datar.hidden = true;
        datar.innerHTML = "";
        const d = modeDaftar();
        $("daftar").inert = !d;
        $("atas").inert = false;
        usai();
        if (!d)
            return dunia ? segarkan() : $("tulisDulu").focus();
        const id = dariDatar?.dataset?.buka || e?.id;
        (id && $("isiDaftar").querySelector(`[data-buka="${id}"]`) || $("tulis")).focus();
    }
    /* Selama tulisannya baru dibaca, link langsung terbuka. Begitu kursornya sudah di dalam, klik memindahkan kursor. */
    let mauLink = null;
    const bukaLink = alamat => {
        if (/^mailto:/i.test(alamat)) {
            location.href = alamat;
        }
        else {
            window.open(alamat, "_blank", "noopener,noreferrer");
        }
    };
    dengar(datar, "mousedown", ev => {
        if (ev.target.closest("[data-laci]"))
            ev.preventDefault();
        const l = ev.target.closest("a[href]");
        mauLink = l && !ev.button && !document.activeElement?.closest("#datar [contenteditable]") ? l : null;
        if (mauLink)
            ev.preventDefault();
    });
    dengar(datar, "click", ev => {
        const link = ev.target.closest("a[href]");
        if (link) {
            ev.preventDefault();
            if (link === mauLink || ev.ctrlKey || ev.metaKey)
                bukaLink(link.href);
            return;
        }
        if (ev.target.closest("[data-act=tutup]"))
            tutupDatar();
        const l = ev.target.closest("[data-laci]");
        if (l)
            setLaci(laciBuka === l.dataset.laci || laciBuka === "tanya" ? null : l.dataset.laci);
    });
    dengar(tulisan, "click", ev => {
        const l = ev.target.closest("a[href]");
        if (!l)
            return;
        ev.preventDefault();
        if (ev.ctrlKey || ev.metaKey)
            bukaLink(l.href);
    });
    dengar(datar, "keydown", ev => {
        if (ev.key === "Tab") {
            const n = [...datar.querySelectorAll("button, [contenteditable]")];
            const i = n.indexOf(document.activeElement);
            if (ev.shiftKey ? i <= 0 : i === n.length - 1) {
                ev.preventDefault();
                n.at(ev.shiftKey ? -1 : 0).focus();
            }
        }
    });
    dengar($("keDaftar"), "click", () => {
        setMode(true);
        ($("cariDaftar").hidden ? $("isiDaftar").querySelector("button") || $("tulis") : $("cariDaftar")).focus();
    });

    /* ---------- Menu dan suasana ---------- */
    function setMenu(b) {
        $("bukaMenu").setAttribute("aria-expanded", b);
        $("menu").hidden = !b;
        if (!b)
            return;
        const daftar = modeDaftar();
        const buku = dunia && !daftar && dunia.tempat === "buku" ? dunia.meja : null;
        $("menu").innerHTML = `<p>Buka buku</p><div class="tahun">${[...daftarTahun()].reverse().map(t => `<button type="button" data-tahun="${t}" style="--s:${sampul(t)}"${buku?.tahun === t ? ' aria-current="true"' : ""}><i></i>${t}</button>`).join("")}</div>${buku ? `<p>Bulan di buku ${buku.tahun}</p><div class="bln">${buku.naskah.bulan.map(x => `<button type="button" data-hal="${x.k}">${f(new Date(2026, x.b, 1), { month: "short" })}</button>`).join("")}</div>` : ""}<hr>${dunia ? `<button type="button" data-act="mode">${daftar ? "Lihat buku" : "Lihat sebagai daftar"}</button>` : memuat ? "" : `<button type="button" data-act="coba3D">${gagal3D ? "Coba tampilan 3D lagi" : "Lihat buku"}</button>`}${dunia?.kenangan && !daftar ? `<button type="button" data-act="kenangan">${esc(dunia.kenangan.sebut)}</button>` : ""}<button type="button" data-act="tema">${gelap() ? "Jadi sore" : "Jadi malam"}</button><hr><button type="button" data-act="friends">Teman</button><button type="button" data-act="settings">Pengaturan</button>`;
    }
    dengar($("bukaMenu"), "click", () => {
        setMenu($("menu").hidden);
        if (!$("menu").hidden && $("bukaMenu").matches(":focus-visible"))
            $("menu").querySelector("button").focus();
    });
    dengar(window, "pointerdown", ev => {
        if (!$("menu").hidden && !ev.target.closest("#menu, #bukaMenu"))
            setMenu(false);
    }, { capture: true });
    dengar($("menu"), "keydown", ev => {
        if (ev.key === "Escape") {
            ev.stopPropagation();
            setMenu(false);
            $("bukaMenu").focus();
        }
    });
    function keTahun(t) {
        if (!modeDaftar()) {
            dariHasil = false;
            return dunia.keBuku(t, null);
        }
        const cariH = () => $("isiDaftar").querySelector(`h2[data-tahun="${t}"]`);
        let h = cariH();
        while (!h && tampil < hasilDaftar.length) {
            tambahDaftar(200);
            h = cariH();
        }
        h?.scrollIntoView({ behavior: tenang.matches || Math.abs(h.getBoundingClientRect().top) > 4 * innerHeight ? "auto" : "smooth" });
    }
    dengar($("menu"), "click", async (ev) => {
        const b = ev.target.closest("button");
        if (!b)
            return;
        const a = b.dataset.act;
        setMenu(false);
        $("bukaMenu").focus({ focusVisible: false });
        if (b.dataset.tahun && await tungguTahun(+b.dataset.tahun))
            keTahun(+b.dataset.tahun);
        if (b.dataset.hal)
            dunia.keHalaman(+b.dataset.hal);
        if (a === "coba3D")
            coba3D();
        if (a === "kenangan")
            bukaKenangan();
        if (a === "tema")
            opsiTema(gelap() ? "light" : "dark");
        if (a === "mode")
            setMode(!modeDaftar());
        if (a === "friends" || a === "settings")
            pergi(a);
    });
    /** @type {(tema: "light" | "dark") => void} */
    let opsiTema = () => {};
    let gelapKini = gelap();
    const pengamat = new MutationObserver(() => {
        if (gelapKini === gelap())
            return;
        gelapKini = gelap();
        dunia?.tema();
    });
    pengamat.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    /* ---------- Yang dipanggil dunia 3D ---------- */
    const ui = {
        pindah(t) {
            susunBawah();
            if (t === "layar")
                gambarPapan();
            if (t !== "layar" && document.activeElement?.closest?.("#papan"))
                document.activeElement.blur();
            $("papan").inert = t !== "layar";
        },
        halaman,
        selesai,
        /* true kalau isi buku sudah lengkap; kalau belum, diambil dulu lalu dilanjutkan */
        siapTahun(tahun, lanjut) {
            if (simpanan.isLoaded(tahun))
                return true;
            const dari = dunia?.tempat;
            tungguTahun(tahun).then(ok => {
                if (ok && dunia && dunia.tempat === dari && !dunia.menulis && !modeDaftar())
                    lanjut();
            });
            return false;
        },
        /* Layar diputar: bukunya sudah disusun ulang, dan yang sedang ditulis tetap terbuka */
        ganti() {
            if (!dunia?.menulis)
                return halaman();
            geserTulisan();
            nanti(ikutiKursor, 80);
        },
        /* Banyaknya huruf sebelum kursor, dihitung sama seperti hurufSebelum di naskah */
        hurufKursor() {
            const s = getSelection();
            if (!dunia?.menulis || !s.rangeCount || !tulisan.contains(s.focusNode))
                return null;
            simpan();
            const r = document.createRange();
            r.setStart(tulisan, 0);
            r.setEnd(s.focusNode, s.focusOffset);
            return Math.max(0, r.toString().replace(/\s/g, "").length - 1);
        },
        sentuh() {
            setMenu(false);
            $("petunjuk").classList.add("pergi");
        },
        untukHariIni(h) {
            if (dunia.meja.tahun !== tahunIni())
                return false;
            const id = ui.adaTulisan(h);
            const hari = isiTahun(tahunIni()).filter(e => samaHari(e.date, hariIni())).at(-1)?.id || "";
            const k = dunia.meja.naskah.cariHal(hari);
            return id === hari || id === null && h.k >= k;
        },
        tulis: tulisHariIni,
        bukaKenangan,
        bukaLink,
        adaTulisan: h => dunia.meja.naskah.artikelDi(h.k, h.py),
        klikHalaman(h, x, y) {
            const id = ui.adaTulisan(h);
            if (id === null)
                return false;
            mulaiTulis(id, { x, y });
            return true;
        },
        keLayar(fokus) {
            tahunPapan = dunia.meja.tahun;
            dunia.pindah("layar");
            $("papan").hidden = false;
            gambarPapan();
            if (fokus || matchMedia("(pointer: fine)").matches)
                $("cari").focus({ preventScroll: true });
        },
        kembali() {
            if (dunia.menulis)
                return selesai();
            if (dunia.tempat === "buku" && dariHasil) {
                dariHasil = false;
                dunia.muatUlang("");
                return ui.keLayar();
            }
            dunia.pindah(dunia.tempat === "rumah" ? "awal" : dunia.pulang);
            $("bukaMenu").blur();
        },
        /* Kartu grafis berhenti di tengah jalan: simpan dulu, lalu lanjut di daftar */
        putus() {
            if (mati())
                return;
            const lanjut = dunia?.menulis;
            const e = lanjut ? simpan(true) : null;
            setMode(true);
            dunia = null;
            gagal3D = true;
            susunBawah();
            toast("Tampilan 3D berhenti, jadi tulisanmu ditampilkan sebagai daftar. Tulisannya aman.");
            if (lanjut) {
                bukaDatar(e);
                keUjung(datar.querySelector(".isi"));
            }
        },
        gantiTema: () => opsiTema(gelap() ? "light" : "dark"),
    };
    dengar(window, "keydown", ev => {
        if (ev.key === "Escape" && !datar.hidden && !adaDialog()) {
            ev.preventDefault();
            if (laciBuka) {
                setLaci(null);
            }
            else {
                tutupDatar();
            }
        }
    });

    /* ---------- Membuka ---------- */
    $("daftar").inert = true;
    dengar($("tulisDulu"), "click", tulisHariIni);
    /* Isi jurnal: diminta sekali di awal, dan bisa dicoba lagi kalau koneksinya putus */
    let isi = null;
    const ambilIsi = () => isi ||= simpanan.start().then(() => {
        if (mati())
            return;
        siapIsi = true;
        gambarDaftar();
        if (simpanan.restored) {
            nanti(() => toast(simpanan.restored === 1 ? "Ada tulisan yang belum sempat tersimpan. Sudah dikembalikan." : `Ada ${simpanan.restored} tulisan yang belum sempat tersimpan. Semuanya sudah dikembalikan.`, 6000), 1200);
        }
    }).catch(err => {
        isi = null;
        throw err;
    });
    function gagalIsi(err) {
        if (mati())
            return;
        if (isSignedOut(err))
            return sesiHabis();
        console.error(err);
        $("muat").hidden = false;
        $("muat").classList.remove("pergi");
        $("muat").classList.add("siap");
        $("muatKata").textContent = "Jurnalmu belum bisa diambil. Cek koneksimu, lalu coba lagi. Menulis tetap bisa, nanti disimpan begitu tersambung.";
        $("cobaMuat").hidden = false;
    }
    dengar($("cobaMuat"), "click", () => {
        $("cobaMuat").hidden = true;
        $("muatKata").textContent = "Membuka jurnalmu…";
        mulai();
    });
    /* Kalau 3D gagal dimuat, tulisan tetap bisa dibuka lewat daftar */
    function coba3D() {
        const k = $("kanvas");
        k.replaceWith(k.cloneNode());
        setMode(false);
        $("muatTitik").querySelectorAll("i").forEach(x => x.classList.remove("isi"));
        $("muat").classList.remove("pergi");
        $("muat").hidden = false;
        mulai(true);
    }
    async function mulai(paksa) {
        if (getStartView() === "daftar" && !paksa) {
            try {
                await ambilIsi();
            }
            catch (err) {
                return gagalIsi(err);
            }
            if (mati())
                return;
            setMode(true);
            $("muat").hidden = true;
            simpanan.loadRest();
            siap();
            return;
        }
        /* Menulis nggak perlu menunggu 3D: kalau belum selesai dalam sedetik, tombolnya muncul di layar muat. Mengetik langsung juga bisa. */
        memuat = true;
        const lama = nanti(() => {
            if (!$("cobaMuat").hidden)
                return;
            $("muat").classList.add("siap");
            $("muatKata").textContent = "Bukunya masih dibuka, tapi kamu sudah bisa menulis.";
        }, 1000);
        const mesin = import("./dunia.js");
        mesin.catch(() => {});
        try {
            await ambilIsi();
        }
        catch (err) {
            clearTimeout(lama);
            return gagalIsi(err);
        }
        try {
            if (params.has("gagal"))
                throw new Error("Dimatikan lewat alamat untuk uji coba");
            const huruf = Promise.race([
                Promise.all(["400 20px kleeBook", "400 20px kleeOne", "600 24px kleeOne", "600 40px besley", "500 16px albertSans", "600 16px albertSans"].map(x => document.fonts.load(x))), new Promise(r => setTimeout(r, 5000))
            ]);
            const [m] = await Promise.all([mesin, huruf]);
            if (mati())
                return;
            const jadi = await m.bikinDunia(p => {
                if (mati())
                    return;
                const n = Math.round(p * 12);
                $("muatTitik").querySelectorAll("i").forEach((x, i) => x.classList.toggle("isi", i < n));
            }, ui);
            if (mati())
                return jadi.tutup();
            dunia = jadi;
            if (process.env.NODE_ENV !== "production")
                window.buku = dunia;
            dunia.siapkan();
            if (pertamaHariIni() && datar.hidden && !tujuanAwal && !adaDialog()) {
                dunia.mulaiAntar($("muatSampul"));
            }
            else {
                dunia.mendekat();
            }
            dunia.siapkan();
            $("petunjuk").hidden = false;
            nanti(() => $("petunjuk").classList.add("pergi"), 16000);
        }
        catch (err) {
            if (mati())
                return;
            console.error(err);
            dunia = null;
            gagal3D = true;
            setMode(true);
            toast("3D nggak bisa dimuat di sini, jadi tulisanmu ditampilkan sebagai daftar.");
        }
        memuat = false;
        clearTimeout(lama);
        susunBawah();
        if (!dunia || tenang.matches) {
            $("muat").hidden = true;
        }
        else {
            requestAnimationFrame(() => {
                $("muat").classList.add("pergi");
                dunia?.bangun();
            });
            nanti(() => {
                $("muat").hidden = true;
            }, 700);
        }
        dunia?.bangun();
        simpanan.loadRest();
        siap();
    }

    /* ---------- Alamat halaman ---------- */
    let tujuanAwal = null;
    let sudahSiap = false;
    function siap() {
        sudahSiap = true;
        tanyaBentrok();
        const t = tujuanAwal;
        tujuanAwal = null;
        if (t)
            buka(t);
    }
    /* { jenis: "tulis" } atau { jenis: "tulisan", id } */
    async function buka(t) {
        if (!sudahSiap) {
            tujuanAwal = t;
            return;
        }
        if (t.jenis === "tulis")
            return tulisHariIni();
        const tahun = simpanan.yearOf(t.id);
        if (tahun === undefined) {
            toast("Tulisannya nggak ketemu. Mungkin sudah dihapus.", 5000);
            return pergi("home");
        }
        if (await tungguTahun(tahun))
            bukaTulisan(t.id);
    }
    susunBawah();
    return {
        mulai,
        buka,
        simpanan,
        /** @param {(tema: "light" | "dark") => void} fn */
        aturTema(fn) {
            opsiTema = fn;
        },
        /* Semua yang belum terkirim ke akun dikirim dulu; false kalau masih ada yang tertinggal */
        async bereskan() {
            simpan();
            return simpanan.flush();
        },
        lepas() {
            simpan(true);
            pemutus.abort();
            clearInterval(jamHari);
            cancelAnimationFrame(nantiKursor);
            pengamat.disconnect();
            simpanan.close();
            dunia?.tutup();
            dunia = null;
            badan.classList.remove("mode-daftar", "menulis", "kecil", "satu");
            badan.dataset.tempat = "awal";
            tuan.innerHTML = kerangka(tahunIni());
        },
    };
}
