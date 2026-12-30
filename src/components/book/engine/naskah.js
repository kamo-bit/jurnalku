/* Naskah satu buku: HTML berkolom, satu kolom satu halaman. Salinan tersembunyi diukur untuk menggambar halaman 3D,
   salinan yang sama dipakai saat menulis, jadi letak hurufnya selalu cocok. */
import { akar, hariIni, tahunIni, isiTahun, jumlahTahun, esc, f, samaHari, tandai, tulisanKosong } from "./alat.js";
const BESAR = { hw: 540, hh: 754, m: 48, atas: 62, bar: 31, baris: 21, skala: 2, huruf: 22, tanya: 33 };
const KECIL = { hw: 372, hh: 519, m: 30, atas: 38, bar: 27, baris: 16, skala: 2.7, huruf: 19, tanya: 28 };
export const UKUR = { ...BESAR }; /* satuan piksel halaman; m dipakai kiri dan kanan */
/* kecil: halaman dengan huruf yang relatif besar; satu: cuma satu halaman yang tampak */
export function aturUkuran(kecil, satu) {
    Object.assign(UKUR, kecil ? KECIL : BESAR);
    const s = akar().style;
    const k = akar().classList;
    k.toggle("kecil", kecil);
    k.toggle("satu", satu);
    s.setProperty("--tanya", UKUR.tanya + "px");
    for (const [k, v] of Object.entries({ hw: UKUR.hw, hh: UKUR.hh, hm: UKUR.m, ha: UKUR.atas, bar: UKUR.bar, tinggi: UKUR.bar * UKUR.baris })) {
        s.setProperty("--" + k, v + "px");
    }
}
const artikel = (e, q) => `<article data-id="${e.id}" class="${tulisanKosong(e) ? "baru " : ""}${samaHari(e.date, hariIni()) ? "kini" : ""}"><p class="tgl">${f(e.date, { weekday: "long", day: "numeric", month: "long" })}${e.shared ? `<span class="bagi">Dibagikan</span>` : ""}</p>${e.title ? `<h3 class="judul">${tandai(esc(e.title), q)}</h3>` : ""}${tulisanKosong(e) ? `<div class="isi is-empty" data-ph="${samaHari(e.date, hariIni()) ? "Ada lagi?" : "Hari itu gimana?"}"><p><br></p></div>` : `<div class="isi">${tandai(e.html, q)}</div>`}</article>`;
const kalender = (t, b, isi) => {
    const n = new Date(t, b + 1, 0).getDate();
    const ada = new Set(isi.map(e => e.date.getDate()));
    return `<ol class="hari" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<li${ada.has(i + 1) ? ' class="ada"' : ""}>${i + 1}</li>`).join("")}</ol>`;
};
/* Kolom 0 bagian dalam sampul, kolom 1 halaman judul, setelah itu tulisan per bulan */
export function htmlBuku(t, q = "") {
    const isi = isiTahun(t);
    const bulan = new Map();
    for (const e of isi) {
        const b = e.date.getMonth();
        if (!bulan.has(b))
            bulan.set(b, []);
        bulan.get(b).push(e);
    }
    const baru = t === tahunIni() && !isi.some(e => samaHari(e.date, hariIni()));
    if (baru && !bulan.has(hariIni().getMonth()))
        bulan.set(hariIni().getMonth(), []);
    let h = `<div class="sela"></div><section class="muka"><p class="tahun">${t}</p><p>${jumlahTahun(t) ? `${jumlahTahun(t)} tulisan` : "Belum ada tulisan"}</p></section>`;
    for (const [b, L] of [...bulan].sort((a, c) => a[0] - c[0])) {
        h += `<section class="bulan" data-bulan="${b}"><h2>${f(new Date(t, b, 1), { month: "long" })}</h2>${kalender(t, b, L)}${L.map(e => artikel(e, q)).join("")}`;
        if (baru && b === hariIni().getMonth()) {
            h += `<article data-id="" class="baru kini"><p class="tgl">${f(hariIni(), { weekday: "long", day: "numeric", month: "long" })}</p><div class="isi is-empty" data-ph="Hari ini gimana?"><p><br></p></div></article>`;
        }
        h += `</section>`;
    }
    return h;
}
const kanvasUkur = document.createElement("canvas").getContext("2d");
export class Naskah {
    constructor(tahun) {
        this.tahun = tahun;
        this.versi = 0;
        this.simpanan = new Map();
        this.q = "";
        this.pena = this.samar = 1; /* sejauh mana pena menulis tanggal hari ini, dan pertanyaannya muncul */
    }
    susun(q = this.q) {
        this.q = q;
        const c = document.getElementById("cetakan");
        c.innerHTML = htmlBuku(this.tahun, q);
        this.ukur(c);
        this.versi++;
        for (const k of this.simpanan.values()) {
            k.basi = true;
        }
        return this;
    }
    /* Letak tiap kata, dibaca dari peramban lewat Range */
    ukur(c) {
        const { hw } = UKUR;
        const asal = c.getBoundingClientRect();
        const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
        const r = document.createRange();
        const gaya = new Map();
        this.kata = [];
        this.bentuk = [];
        const ambil = (d, el) => {
            let g = gaya.get(el);
            if (!g) {
                const s = getComputedStyle(el);
                g = {
                    font: `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, warna: s.color, tanda: !!el.closest("mark"), tebal: !!el.closest(".isi strong"), pena: !!el.closest(".baru .tgl")
                };
                kanvasUkur.font = g.font;
                const m = kanvasUkur.measureText("Hg");
                g.naik = m.fontBoundingBoxAscent;
                g.tinggi = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
                gaya.set(el, g);
            }
            const x = d.left - asal.left;
            const y = d.top - asal.top;
            const k = Math.floor((x + 1) / hw);
            return { k, x: x - k * hw, y, w: d.width, h: d.height, g };
        };
        while (w.nextNode()) {
            const n = w.currentNode;
            const el = n.parentElement;
            for (const m of n.data.matchAll(/\S+/g)) {
                r.setStart(n, m.index);
                r.setEnd(n, m.index + m[0].length);
                const R = r.getClientRects();
                if (!R.length)
                    continue;
                if (R.length === 1) {
                    this.kata.push({ ...ambil(R[0], el), t: m[0] });
                }
                else {
                    for (let i = 0; i < m[0].length; i++) {
                        r.setStart(n, m.index + i);
                        r.setEnd(n, m.index + i + 1);
                        const d = r.getClientRects()[0];
                        if (d)
                            this.kata.push({ ...ambil(d, el), t: m[0][i] });
                    }
                }
            }
        }
        for (const el of c.querySelectorAll(".ada, blockquote, .isi hr, .isi u, .isi a, .isi s")) {
            for (const d of el.getClientRects()) {
                this.bentuk.push({
                    ...ambil(d, el), j: el.matches(".ada") ? "ada" : { BLOCKQUOTE: "kutip", HR: "batas", S: "coret" }[el.tagName] || "garis"
                });
            }
        }
        /* Tempat link di halaman, supaya bisa diklik di buku */
        this.tautan = [];
        for (const el of c.querySelectorAll(".isi a[href]")) {
            for (const d of el.getClientRects()) {
                const { k, x, y, w, h } = ambil(d, el);
                this.tautan.push({ k, x, y, w, h, alamat: el.getAttribute("href") });
            }
        }
        /* Titik atau nomor cuma di baris pertama butirnya */
        for (const el of c.querySelectorAll(".isi li")) {
            const d = el.getClientRects()[0];
            const ol = el.parentElement;
            if (d) {
                this.bentuk.push({
                    ...ambil(d, el), j: ol.matches("ol") ? "nomor" : "titik", t: ol.matches("ol") ? `${ol.start + [...ol.children].filter(x => x.matches("li")).indexOf(el)}.` : ""
                });
            }
        }
        for (const el of c.querySelectorAll(".is-empty")) {
            const d = el.getClientRects()[0];
            if (!d)
                continue;
            const a = ambil(d, el);
            const font = a.g.font.replace(/[\d.]+px/, UKUR.tanya + "px");
            kanvasUkur.font = font;
            const m = kanvasUkur.measureText("Hg");
            this.kata.push({
                ...a, g: { ...a.g, font, naik: m.fontBoundingBoxAscent, tinggi: m.fontBoundingBoxAscent + m.fontBoundingBoxDescent }, w: kanvasUkur.measureText(el.dataset.ph).width, t: el.dataset.ph, samar: true
            });
        }
        const kol = el => {
            const d = el.getClientRects()[0];
            return d ? Math.floor((d.left - asal.left + 1) / hw) : 0;
        };
        this.letak = new Map();
        this.bulan = [];
        for (const a of c.querySelectorAll("article")) {
            this.letak.set(a.dataset.id, kol(a));
        }
        for (const b of c.querySelectorAll(".bulan")) {
            this.bulan.push({ b: +b.dataset.bulan, k: kol(b) });
        }
        this.wilayah = [];
        for (const a of c.querySelectorAll("article")) {
            for (const d of a.getClientRects()) {
                const x = d.left - asal.left;
                this.wilayah.push({ id: a.dataset.id, k: Math.floor((x + 1) / hw), y0: d.top - asal.top, y1: d.bottom - asal.top });
            }
        }
        this.jumlah = Math.max(3, ...this.kata.map(k => k.k)) + 1;
        if (this.jumlah % 2)
            this.jumlah++;
        this.ukuran = c.scrollWidth;
    }
    /* Garis tulisan tanggal hari ini, buat jalan pena */
    goresan() {
        const w = this.kata.filter(k => k.g.pena);
        return w.length ? {
            k: w[0].k, x0: Math.min(...w.map(k => k.x)), x1: Math.max(...w.map(k => k.x + k.w)), y: w[0].y + w[0].h * .72
        } : null;
    }
    /* Bagian terakhir sebuah tulisan: halamannya, dan dari mana sampai mana */
    bagian(id) {
        return this.wilayah.filter(w => w.id === id).at(-1) || null;
    }
    segar(k) {
        const s = this.simpanan.get(k);
        if (s)
            s.basi = true;
    }
    artikelDi(k, y) {
        let r = null;
        for (const w of this.wilayah) {
            if (w.k === k && y > w.y0 - 14 && y < w.y1 + 20)
                r = w.id;
        }
        return r;
    }
    linkDi(k, x, y) {
        return this.tautan?.find(t => t.k === k && x > t.x - 3 && x < t.x + t.w + 3 && y > t.y - 3 && y < t.y + t.h + 3)?.alamat || null;
    }
    cariHal(id) {
        return this.letak.get(id) ?? 1;
    }
    /* Banyaknya huruf sebelum halaman k, dan halaman tempat huruf ke-n. Nomor halaman berubah kalau bentuk layarnya berganti, urutan hurufnya nggak. */
    hurufSebelum(k) {
        return this.kata.reduce((n, w) => n + (w.k < k && !w.samar ? w.t.length : 0), 0);
    }
    halHuruf(n) {
        let k = 1;
        for (const w of this.kata) {
            if (w.samar)
                continue;
            k = w.k;
            n -= w.t.length;
            if (n < 0)
                break;
        }
        return k;
    }
    /* Kanvas satu halaman; polos = garisnya saja, dipakai saat tulisannya sedang tampil sebagai HTML */
    halaman(k, polos = false) {
        const kunci = polos ? "polos" + (k < 1 ? k : k === 1 ? 1 : 2) : k;
        let s = this.simpanan.get(kunci);
        if (s && !s.basi) {
            this.simpanan.delete(kunci);
            this.simpanan.set(kunci, s);
            return s;
        }
        const { hw, hh, m, atas, bar, baris, skala } = UKUR;
        if (!s) {
            const c = document.createElement("canvas");
            c.width = Math.round(hw * skala);
            c.height = Math.round(hh * skala);
            s = { c, versi: 0 };
            this.simpanan.set(kunci, s);
            if (this.simpanan.size > 18) {
                const [a, b] = this.simpanan.entries().next().value;
                b.tekstur?.dispose();
                this.simpanan.delete(a);
            }
        }
        const g = s.c.getContext("2d");
        g.setTransform(skala, 0, 0, skala, 0, 0);
        s.basi = false;
        s.versi++;
        if (k === 0) {
            g.fillStyle = this.lapis || "#d9ddcf";
            g.fillRect(0, 0, hw, hh);
            g.strokeStyle = "rgba(255,255,255,.16)";
            g.lineWidth = 1.2;
            for (let y = 14; y < hh; y += 26) {
                for (let x = (y / 26 | 0) % 2 ? 26 : 13; x < hw; x += 26) {
                    g.beginPath();
                    g.arc(x, y, 5, 0, 7);
                    g.stroke();
                }
            }
            return s;
        }
        g.fillStyle = "#f7f6f1";
        g.fillRect(0, 0, hw, hh);
        if (k > 1) {
            g.fillStyle = "#b9c6cf";
            for (let i = 1; i <= baris + 1; i++) {
                g.fillRect(m * .55, atas + i * bar - 4, hw - m * 1.1, 1);
            }
        }
        if (polos)
            return s;
        g.textBaseline = "alphabetic";
        g.fontKerning = "normal";
        g.lineJoin = "round";
        for (const b of this.bentuk) {
            if (b.k === k) {
                if (b.j === "ada") {
                    g.fillStyle = "#e3b54a";
                    g.beginPath();
                    g.arc(b.x + b.w / 2, b.y + b.h / 2, Math.min(b.w, b.h) * .47, 0, 7);
                    g.fill();
                }
                else {
                    g.fillStyle = "#14235c";
                    const dasar = b.y + b.g.naik + (b.h - b.g.tinggi) / 2;
                    if (b.j === "titik") {
                        g.beginPath();
                        g.arc(b.x - 13, b.y + bar * .54, 2.7, 0, 7);
                        g.fill();
                    }
                    else if (b.j === "nomor") {
                        g.font = b.g.font;
                        g.strokeStyle = g.fillStyle;
                        g.lineWidth = 1.1;
                        const x = b.x - g.measureText(b.t + " ").width;
                        const y = b.y + (bar - b.g.tinggi) / 2 + b.g.naik;
                        g.fillText(b.t, x, y);
                        g.strokeText(b.t, x, y);
                    }
                    else if (b.j === "garis") {
                        g.fillRect(b.x, dasar + 3, b.w, 1.6);
                    }
                    else if (b.j === "coret") {
                        g.fillRect(b.x, dasar - bar * .24, b.w, 1.6);
                    }
                    else if (b.j === "batas") {
                        g.fillRect(b.x + b.w * .3, b.y + bar * .5, b.w * .4, 1.6);
                    }
                    else {
                        g.fillRect(b.x, b.y + 5, 2.5, b.h - 8);
                    }
                }
            }
        }
        const gs = this.pena < 1 ? this.goresan() : null;
        for (const w of this.kata) {
            if (w.k === k) {
                const potong = gs && w.g.pena;
                if (w.samar)
                    g.globalAlpha = this.samar;
                if (potong) {
                    g.save();
                    g.beginPath();
                    g.rect(0, 0, gs.x0 + (gs.x1 - gs.x0) * this.pena, hh);
                    g.clip();
                }
                const y = w.y + (w.samar ? (bar - w.g.tinggi) / 2 + w.g.naik : w.g.naik + (w.h - w.g.tinggi) / 2);
                if (w.g.tanda) {
                    g.fillStyle = "#ffd968";
                    g.fillRect(w.x - 2, w.y + 1, w.w + 4, w.h - 2);
                }
                g.font = w.g.font;
                g.fillStyle = w.samar ? "rgba(20,35,92,.9)" : w.g.warna;
                g.fillText(w.t, w.x, y);
                if (/klee/i.test(w.g.font)) {
                    g.strokeStyle = g.fillStyle;
                    g.lineWidth = w.samar ? .8 : w.g.tebal ? 2.3 : 1.1;
                    g.strokeText(w.t, w.x, y);
                }
                if (potong)
                    g.restore();
                g.globalAlpha = 1;
            }
        }
        return s;
    }
}
