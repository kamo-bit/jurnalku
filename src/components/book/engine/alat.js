/* Alat bersama mesin buku: hari, teks, dan jalan ke simpanan. Isi jurnalnya sendiri ada di ../store.ts. */

export { sampul } from "./warna.js";
/* ---------- Simpanan dan elemen pembungkus, dipasang sekali oleh antarmuka.js ---------- */
let simpanan = null;
let wadah = null;
export function pakai(s, el) {
    simpanan = s;
    wadah = el;
}
export const akar = () => wadah;
export const $ = id => document.getElementById(id);
export const cari1 = id => simpanan.get(id);
export const isiTahun = t => simpanan.entriesOf(t);
export const daftarTahun = () => simpanan.years();
/* Jumlah, bulan, dan hari dibaca dari daftar isi, jadi sudah benar walau tulisannya belum selesai diunduh */
export const jumlahTahun = t => simpanan.countOf(t);
export const bulanTerisi = t => new Set([...simpanan.daysOf(t).keys()].map(k => Math.floor(k / 40)));
export const hariTerisi = (t, b) => new Set([...simpanan.daysOf(t).keys()].filter(k => Math.floor(k / 40) === b).map(k => k % 40));
export const akunKosong = () => simpanan.isEmpty();
export const kenanganKini = () => simpanan.memory();

/* Tombol uji coba di alamat cuma berlaku saat pengembangan */
export const params = new URLSearchParams(process.env.NODE_ENV === "production" ? "" : location.search);
export const tenang = params.has("tenang") ? { matches: true } : matchMedia("(prefers-reduced-motion: reduce)");
export const gelap = () => document.documentElement.classList.contains("dark");

/* ---------- Hari ini ----------
   Dipegang tetap sampai antarmuka siap menggantinya, supaya semua bagian buku sepakat soal hari yang sama. */
const awalHari = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
let hari = awalHari(new Date());
export const hariIni = () => hari;
export const tahunIni = () => hari.getFullYear();
export function perbaruiHari() {
    const kini = awalHari(new Date());
    if (+kini === +hari)
        return false;
    hari = kini;
    return true;
}
export const samaHari = (a, b) => a.toDateString() === b.toDateString();
export const keHari = d => [
    String(d.getFullYear()).padStart(4, "0"), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")
].join("-");
export const dariHari = s => {
    const [y, m, h] = s.split("-").map(Number);
    return new Date(y, m - 1, h);
};
/* Waktu untuk tulisan di sebuah hari. Jam aslinya dipertahankan kalau tulisannya cuma pindah tanggal. */
export function waktuDi(d, jam = new Date()) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), jam.getHours(), jam.getMinutes(), jam.getSeconds());
}

/* ---------- Teks ---------- */
export const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* HTML jadi teks biasa tanpa lewat DOM, karena dipanggil untuk semua tulisan saat mencari */
const HURUF = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const sandi = (s, n) => {
    if (HURUF[n])
        return HURUF[n];
    if (n[0] === "#") {
        const k = /^#x/i.test(n) ? parseInt(n.slice(2), 16) : +n.slice(1);
        return k > 0 && k < 0x110000 ? String.fromCodePoint(k) : s;
    }
    const t = document.createElement("template");
    t.innerHTML = s;
    return t.content.textContent;
};
export const plain = html => html.replace(/<\/p>\s*(?=<\/li>|<[uo]l)/g, "").replace(/<\/li>\s*<li>/g, ", ").replace(/<\/(?:p|li|h[1-3]|blockquote|div|pre)>|<(?:br|hr|ul|ol[^>]*)>/g, " ").replace(/<[^>]*>/g, "").replace(/&(#?\w+);/g, sandi).replace(/\s+/g, " ").replace(/ , /g, ", ").trim();
/* Teks tiap tulisan disimpan sekali, dan dihitung lagi cuma kalau isinya berubah */
export const tulisanKosong = e => !e || (!e.title && !teks(e).p);
const indeks = new WeakMap();
export function teks(e) {
    let s = indeks.get(e);
    if (!s || s.html !== e.html || s.judul !== e.title || s.tag !== e.tags) {
        const p = plain(e.html);
        s = { html: e.html, judul: e.title, tag: e.tags, p, k: `${e.title} ${p} ${e.tags.join(" ")}`.toLowerCase() };
        indeks.set(e, s);
    }
    return s;
}
const penanggal = new Map();
export const f = (d, o) => {
    const k = JSON.stringify(o);
    let p = penanggal.get(k);
    if (!p)
        penanggal.set(k, p = new Intl.DateTimeFormat("id-ID", o));
    return p.format(d);
};
/* Isi dari tempat menulis dirapikan ke format yang sama dengan yang diterima server (src/lib/journal-html.ts) */
const BOLEH = new Set("P BR STRONG EM U S H1 H2 H3 UL OL LI BLOCKQUOTE PRE CODE HR A".split(" "));
const GANTI = { B: "strong", I: "em", STRIKE: "s", DEL: "s", INS: "u", DIV: "p" };
const BLOK = "p, div, ul, ol, blockquote, h1, h2, h3, pre, hr";
export function rapikan(html) {
    const t = document.createElement("template");
    t.innerHTML = html;
    const w = t.content;
    for (const x of w.querySelectorAll("script, style, template, iframe, object")) {
        x.remove();
    }
    for (const el of [...w.querySelectorAll("*")]) {
        const g = GANTI[el.tagName];
        if (g && !(g === "p" && el.querySelector(BLOK))) {
            const n = document.createElement(g);
            n.append(...el.childNodes);
            el.replaceWith(n);
        }
        else if (!BOLEH.has(el.tagName)) {
            el.replaceWith(...el.childNodes);
        }
        else {
            for (const a of [...el.attributes]) {
                if (!(el.tagName === "A" && a.name === "href" && /^(https?:|mailto:)/i.test(a.value)) && !(el.tagName === "OL" && a.name === "start" && /^\d{1,4}$/.test(a.value)))
                    el.removeAttribute(a.name);
            }
        }
    }
    let p = null;
    for (const n of [...w.childNodes]) {
        if (n.nodeType === 1 && n.matches(BLOK)) {
            p = null;
            continue;
        }
        if (!p) {
            if (n.nodeType !== 1 && !n.data?.trim()) {
                n.remove();
                continue;
            }
            p = document.createElement("p");
            n.before(p);
        }
        p.append(n);
    }
    for (const x of w.querySelectorAll("p, strong, em, u, s")) {
        if (!x.childNodes.length)
            x.remove();
    }
    return t.innerHTML;
}
export const potong = (s, n) => {
    const w = s.split(" ");
    /* Titiknya ditulis terpisah, karena huruf tangannya menaruh "…" di tengah baris */
    return w.length > n ? w.slice(0, n).join(" ").replace(/[.,;:]+$/, "") + "..." : s;
};
export const sebutan = e => e.title || potong(teks(e).p, 6) || "Tulisan kosong";
export const cocok = (e, q) => teks(e).k.includes(q.trim().toLowerCase());
export const terbaru = (a, b) => b.date - a.date || (a.id < b.id ? 1 : -1);
export const jepit = (v, a, b) => Math.max(a, Math.min(b, v));
export const campur = (a, b, t) => a + (b - a) * t;
export const halus = t => t * t * (3 - 2 * t);
export const lentur = t => t * t * t * (t * (t * 6 - 15) + 10);
export const kejar = (a, b, l, dt) => campur(a, b, 1 - Math.exp(-l * dt));
export function tandai(html, q) {
    q = q.trim();
    if (!q)
        return html;
    const t = document.createElement("template");
    t.innerHTML = html;
    const w = document.createTreeWalker(t.content, NodeFilter.SHOW_TEXT);
    const n = [];
    while (w.nextNode()) {
        n.push(w.currentNode);
    }
    for (const x of n) {
        const i = x.data.toLowerCase().indexOf(q.toLowerCase());
        if (i < 0)
            continue;
        const m = x.splitText(i);
        m.splitText(q.length);
        const el = document.createElement("mark");
        m.replaceWith(el);
        el.append(m);
    }
    return t.innerHTML;
}

/* Bentuk dari server dan dari peramban sedikit berbeda. Disamakan di sini, supaya membuka tulisan nggak dianggap mengubahnya. */
export const dariServer = html => html.replace(/<(br|hr) \/>/g, "<$1>").replace(/ rel="[^"]*"/g, "").replace(/<p><\/p>/g, "<p><br></p>");

/* Alamat web yang diketik jadi link. Link yang tulisannya memang alamat ikut diperbarui kalau tulisannya diubah. */
const ALAMAT = /https?:\/\/[^\s<>"]*[^\s<>".,;:!?')\]]/gi;
export function tautkan(html) {
    if (!/https?:\/\//i.test(html))
        return html;
    const t = document.createElement("template");
    t.innerHTML = html;
    for (const a of t.content.querySelectorAll("a")) {
        if (/^https?:\/\//i.test(a.textContent) && a.textContent !== a.getAttribute("href"))
            a.replaceWith(...a.childNodes);
    }
    t.content.normalize();
    const w = document.createTreeWalker(t.content, NodeFilter.SHOW_TEXT);
    const n = [];
    while (w.nextNode()) {
        if (!w.currentNode.parentElement?.closest("a, code, pre"))
            n.push(w.currentNode);
    }
    for (const x of n) {
        for (const m of [...x.data.matchAll(ALAMAT)].reverse()) {
            const y = x.splitText(m.index);
            y.splitText(m[0].length);
            const a = document.createElement("a");
            a.setAttribute("href", m[0]);
            y.replaceWith(a);
            a.append(y);
        }
    }
    return t.innerHTML;
}
