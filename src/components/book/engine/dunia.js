/* Dunia Buku Tahunan: kamera, putaran kamar, sentuhan, pena, dan penempelan HTML ke halaman dan layar. */
import * as T from "three";
import { $, akar, gelap, tenang, params, hariIni, tahunIni, isiTahun, jumlahTahun, hariTerisi, daftarTahun, samaHari, f, jepit, campur, kejar, halus } from "./alat.js";
import { bikinPasca } from "./pasca.js";
import { muatKamar } from "./kamar.js";
import { UKUR, aturUkuran } from "./naskah.js";
import { bikinRakBuku, DI_MEJA, DI_SAMPING, TINGGI_BUKU, RAK, PW, PH } from "./buku.js";
import { bikinPerabot, SH } from "./meja.js";
const RD = Math.PI / 180;
/* Yang bisa disentuh, dalam kotak dunia: x0 x1 y0 y1 z0 z1 */
const BENDA = [
    ["meja", -2.57, -2.14, .73, .80, .37, .66], ["layar", -1.95, -1.05, .79, 1.27, .12, .34], ["layar", -1.86, -1.18, .73, .80, .44, .66], ["lampu", -2.57, -2.43, .74, 1.01, .13, .27], ["lampu", -.33, -.14, .66, .92, 2.92, 3.12], ["jendela", -.08, .08, .90, 2.2, 1.32, 2.84], ["rak", -.42, .0, .60, .99, 1.40, 2.66]
];
export async function bikinDunia(kabar, ui) {
    const kanvas = $("kanvas");
    const ren = new T.WebGLRenderer({ canvas: kanvas, antialias: false, powerPreference: "high-performance" });
    ren.shadowMap.enabled = true;
    ren.shadowMap.type = T.PCFShadowMap;
    ren.toneMapping = T.NoToneMapping;
    ren.info.autoReset = false;
    ren.setClearColor("#8f9b86", 1);
    const sembunyi = () => akar().classList.contains("mode-daftar");
    const kasar = matchMedia("(pointer: coarse)").matches;
    const mutu = +(params.get("mutu") || (innerWidth < 760 || kasar ? 1 : 2));
    let L = innerWidth;
    let H = innerHeight;
    let satu;
    let kecil;
    const bentukLayar = () => {
        satu = L / H < .85 || L < 600;
        kecil = satu || L < 860 || H < 560;
        return `${satu}${kecil}`;
    };
    let bentukKini = bentukLayar();
    aturUkuran(kecil, satu);
    const pemutus = new AbortController();
    const { signal } = pemutus;
    const adegan = new T.Scene();
    const mata = new T.PerspectiveCamera(16, 1, .05, 80);
    const pasca = bikinPasca(ren);
    const kamar = await muatKamar(ren, adegan, pasca, mutu, kabar);
    const { Buku, baca, bahanKertas } = bikinRakBuku(kamar, adegan, ren);
    const { selip } = bikinPerabot(kamar, adegan, ren, bahanKertas);
    pasca.lensa = pasca.ssr = mutu > 1;
    /* Di komputer sisanya diunduh diam-diam setelah pembuka tampil. Di ponsel atau mode hemat data, baru saat dibutuhkan. */
    const irit = kasar || !!navigator.connection?.saveData;
    async function susul(daftar) {
        for (const n of daftar) {
            for (let i = 0; i < 6 && !signal.aborted; i++) {
                try {
                    await kamar.susulan[n]();
                    bangun();
                    break;
                }
                catch (e) {
                    if (signal.aborted)
                        return;
                    if (i === 5)
                        console.warn(e);
                    await new Promise(r => setTimeout(r, 2000 * (i + 1)));
                }
            }
        }
    }
    /* ---------- Rak buku tahunan ---------- */
    const rak = new Map();
    let meja = null;
    /* Paling banyak delapan buku di rak, ditambah tahun yang sedang diminta atau terbuka di meja */
    function susunRak(perlu) {
        const ada = daftarTahun();
        const t = [...new Set([...ada.slice(-8), ...[perlu, meja?.tahun].filter(x => x)])].sort((a, b) => a - b);
        for (const [k, b] of rak) {
            if (!t.includes(k)) {
                b.buang();
                rak.delete(k);
            }
        }
        t.forEach((k, i) => {
            if (!rak.has(k))
                rak.set(k, new Buku(k));
            rak.get(k).slot = RAK.z0 + (i - (t.length - 1) / 2) * RAK.jarak;
            rak.get(k).kotor = true;
        });
    }
    susunRak();
    meja = rak.get(tahunIni());
    meja.meja = true;
    meja.tl = meja.pl = 1;
    meja.muat();
    const idHariIni = () => isiTahun(tahunIni()).filter(e => samaHari(e.date, hariIni())).at(-1)?.id || "";
    const halHariIni = () => rak.get(tahunIni()).naskah.cariHal(idHariIni());
    meja.keLembar(halHariIni() >> 1, true);
    const pena = new T.Mesh(kamar.pena.geometri, kamar.gerak(kamar.pena.bahan.clone(), {}, "pena"));
    pena.castShadow = true;
    pena.receiveShadow = true;
    adegan.add(pena);
    const penaP = { pos: new T.Vector3(), q: new T.Quaternion(), tulis: 0, ujung: new T.Vector3(), ada: false };
    const PENA_REBAH = new T.Vector3(DI_MEJA.x + .222, .7562, DI_MEJA.z + .075); /* dilihat dari depan meja, pena rebah ke kanan supaya tulisannya nggak tertutup */
    const Q_REBAH = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, -.10));
    const Q_TULIS = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(.50, .74, .46).normalize());
    const SUDUT_PENA = 31 * RD;
    const Q_HALAMAN = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.cos(SUDUT_PENA), .02, Math.sin(SUDUT_PENA)).normalize());
    const Q_DEPAN = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-1, .02, .03).normalize());
    const Q_ANTAR = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(.70, .66, .16).normalize());
    const qPegang = Q_TULIS.clone();
    /* ---------- Keadaan dan kamera ---------- */
    const kam = { x: -1.72, y: 1.02, z: 1.72, az: 36, el: 27, h: 5.4, fov: 16 };
    const putar = { az: 0, el: 0, vaz: 0, vel: 0, zum: 1, tz: 1 };
    const tetikus = { x: 0, y: 0, sentuh: kasar, dalam: false };
    const hemat = { skala: 1, sampel: mutu > 1 ? 4 : 2, tahap: 0, hitung: 0, rata: 16 };
    let tempat = params.get("awal") === "kamar" ? "rumah" : "awal";
    let pulang = tempat;
    let antar = null;
    let sisi = halHariIni() & 1;
    let menulis = false;
    let papan = 0;
    let bacaan = 0;
    let silau = 0;
    let W = 0;
    let D = 18.9;
    let skalaHal = 1;
    const gulir = { y: null, bisa: false };
    let patokan = null; /* huruf yang sedang dibaca, supaya layar yang diputar bolak-balik kembali ke halaman yang sama */
    function ukuran() {
        /* Kalau cuma tingginya yang berubah saat menulis, itu papan ketik di layar, bukan layar yang diputar */
        const papanKetik = menulis && L === innerWidth;
        const hal = halKini();
        L = innerWidth;
        H = innerHeight;
        const s = papanKetik ? bentukKini : bentukLayar();
        if (s !== bentukKini) {
            const n = ui.hurufKursor() ?? (patokan?.tahun === meja.tahun && patokan.hal === hal ? patokan.n : meja.naskah.hurufSebelum(hal));
            bentukKini = s;
            aturUkuran(kecil, satu);
            for (const b of rak.values()) {
                if (b !== meja)
                    b.naskah.kata = null;
            }
            meja.muat(meja.q || "");
            const k = tempat !== "buku" && meja.tahun === tahunIni() ? halHariIni() : meja.naskah.halHuruf(n);
            sisi = k & 1;
            meja.keLembar(Math.min(k >> 1, meja.maks), true);
            patokan = { n, hal: halKini(), tahun: meja.tahun };
            gulir.y = null;
            ui.ganti();
        }
        const maks = mutu > 1 ? 2.5e6 : 1.25e6;
        const d = Math.min(Math.max(devicePixelRatio, mutu > 1 ? 1.4 : 1), mutu > 1 ? 1.75 : 1.6, Math.sqrt(maks / (L * H))) * hemat.skala;
        ren.setPixelRatio(1);
        ren.setSize(Math.round(L * d), Math.round(H * d), false);
        pasca.ukuran(L * d, H * d, hemat.sampel);
        mata.aspect = L / H;
        mata.userData.fov = 0;
        bangun();
    }
    function lebihHemat() {
        hemat.tahap++;
        if (hemat.tahap === 1) {
            hemat.skala = .8;
        }
        else if (hemat.tahap === 2) {
            kamar.cermin.aktif = false;
            pasca.lensa = false;
        }
        else if (hemat.tahap === 3) {
            hemat.skala = .62;
            hemat.sampel = 2;
            pasca.ssr = false;
        }
        else {
            return;
        }
        ukuran();
    }
    function pindah(t) {
        if (tempat === t)
            return;
        tempat = t;
        gulir.y = null;
        if (t === "awal" || t === "rumah")
            pulang = t;
        if (t !== "awal")
            selesaiAntar();
        if (t !== "buku" && menulis)
            ui.selesai();
        if (t === "rumah") {
            putar.tz = 1;
        }
        putar.vaz = putar.vel = 0;
        for (const b of rak.values()) {
            b.disorot = false;
        }
        if (t === "awal")
            keHariIni();
        if (t !== "awal" && (t !== "buku" || !irit))
            susul(["sekeliling", "cahayaTajam", "tajam"]);
        label(null);
        gambarLayar();
        ui.pindah(t);
        bangun();
    }
    /* Di meja selalu terbuka buku tahun ini, di halaman hari ini */
    function keHariIni() {
        const b = rak.get(tahunIni());
        const baru = b !== meja;
        if (baru) {
            meja.meja = false;
            meja.tuju = meja.s;
            meja = b;
            b.meja = true;
            b.polos = false;
        }
        if (baru || b.q || !b.naskah.kata) {
            b.q = "";
            b.muat("");
        }
        const k = halHariIni();
        sisi = k & 1;
        b.keLembar(k >> 1, baru || b.pl < 1);
    }
    /* Buka buku sebuah tahun; yang sedang di meja pulang dulu ke rak */
    function keBuku(tahun, hal, q = "") {
        if (!ui.siapTahun(tahun, () => keBuku(tahun, hal, q)))
            return;
        if (!rak.has(tahun))
            susunRak(tahun);
        const b = rak.get(tahun);
        const baru = b !== meja;
        if (baru) {
            meja.meja = false;
            meja.tuju = meja.s;
            meja.menulis = false;
            meja = b;
            b.meja = true;
            b.polos = false;
        }
        if (baru || b.q !== q || !b.naskah.kata) {
            b.q = q;
            b.muat(q);
        }
        if (typeof hal === "function")
            hal = hal(b.naskah);
        const k = jepit(hal ?? b.naskah.jumlah - 1, 0, b.naskah.jumlah - 1);
        sisi = hal == null ? 1 : k & 1;
        b.keLembar(k >> 1, baru || b.pl < 1);
        pindah("buku");
        ui.halaman();
        bangun();
    }
    const halKini = () => meja.tuju * 2 + (satu ? sisi : 0);
    function balik(a) {
        if (satu) {
            const k = jepit(meja.tuju * 2 + sisi + a, 1, meja.naskah.jumlah - 1);
            sisi = k & 1;
            meja.keLembar(k >> 1);
        }
        else {
            meja.keLembar(meja.tuju + a);
        }
        ui.halaman();
        bangun();
    }
    function keHalaman(k) {
        k = jepit(k, 0, meja.naskah.jumlah - 1);
        sisi = k & 1;
        meja.keLembar(k >> 1);
        ui.halaman();
        bangun();
    }
    /* ---------- Meja di pembuka: buku tahun lalu di kanan, tulisan hari ini jadi pusatnya ---------- */
    const naskahKini = () => rak.get(tahunIni()).naskah;
    const bagianKini = () => naskahKini().bagian(idHariIni());
    const muatSamping = () => !satu && !kecil && L >= 1190;
    const tahunSamping = () => {
        const t = selip.data && !selip.data.salam ? selip.data.tahun : daftarTahun().filter(t => t < tahunIni()).at(-1);
        return rak.has(t) ? t : null;
    };
    const samping = () => pulang === "awal" && tempat !== "rumah" && tempat !== "rak" && meja.tahun === tahunIni() && muatSamping() ? rak.get(tahunSamping()) || null : null;
    const ruangBawah = () => {
        const b = bagianKini();
        return b ? UKUR.atas + UKUR.bar * UKUR.baris - b.y1 : 0;
    };
    const PJ_PENA = .137;
    const muatPena = () => {
        const b = bagianKini();
        return !!b && b.y1 + PJ_PENA * Math.sin(SUDUT_PENA) / PH * UKUR.hh < UKUR.hh;
    };
    /* Layar yang nggak cukup tinggi memilih bagian halaman di sekitar tulisan hari ini */
    function poseAwal(t, a) {
        const el = satu ? 60 : 57;
        const sn = Math.sin(el * RD);
        const at = 58;
        const bw = kasar || H < 560 ? 80 : 104;
        const sisiKini = halHariIni() & 1;
        const b = bagianKini();
        const z0 = DI_MEJA.z - PH / 2 - .006;
        let zb = DI_MEJA.z + PH / 2 + .010;
        let h;
        let x;
        if (satu) {
            h = Math.max(.204 / a, H / 2770);
            const hs = (.7465 - z0) * sn * H / (H - at - bw);
            if (selip.data && hs > h && hs < h * 1.07)
                h = hs * 1.002;
            x = DI_MEJA.x + PW * (sisiKini ? .5 : -.5) - (sisiKini ? 0 : .006);
        }
        else {
            const kiri = !!tahunSamping() && muatSamping();
            const hurufMin = (kecil ? 14.5 : 15) / UKUR.huruf * UKUR.hw / PW;
            h = Math.max((kiri ? .606 : jepit(L / (hurufMin * 1.07), .405, .5)) / a, H * .000300, Math.min(PH * sn * H / (H - at - bw), H / hurufMin));
            x = kiri ? -2.274 : DI_MEJA.x - .008;
        }
        const m = h / H;
        const muat = (H - at - bw) * m / sn;
        const geser = (at + (H - bw)) / 2 - H / 2;
        if (satu && selip.data && .7465 - z0 <= muat) {
            zb = .7465;
            t.depan = true;
        }
        else {
            t.depan = false;
        }
        const fokus = b ? DI_MEJA.z + ((b.y0 + UKUR.bar * 3) / UKUR.hh - .5) * PH : DI_MEJA.z;
        const zc = zb - z0 <= muat ? (z0 + zb) / 2 : jepit(fokus, z0 + muat / 2, zb - muat / 2);
        return Object.assign(t, { x, y: .765, z: zc - geser * m / sn, el, h, fov: 30 });
    }
    const tuju = {};
    let paksa = null; /* paksa: letak kamera untuk uji coba */
    function pose() {
        const px = tetikus.sentuh ? 0 : tetikus.x;
        const py = tetikus.sentuh ? 0 : tetikus.y;
        const a = L / H;
        const t = tuju;
        const atas = 64;
        const bawah = 72;
        let cepat = 3.2;
        if (tempat === "rumah") {
            const h = Math.max(5.15 * H / (H - (satu ? 150 : 128)), 5.25 / a) / putar.zum;
            Object.assign(t, {
                x: -1.72, y: 1.06 - (satu ? .10 : .20), z: 1.72, az: 36 + putar.az + px * 1.6, el: 27 + putar.el - py * 1.0, h, fov: 16
            });
            if (putar.zum > 1) {
                const k = halus(jepit((putar.zum - 1) / 1.4, 0, 1));
                t.x -= .12 * k;
                t.y -= .12 * k;
                t.z -= .34 * k;
            }
            cepat = jari ? 14 : 4.2;
        }
        if (tempat === "awal") {
            poseAwal(t, a);
            t.az = (satu ? -3 : -2.6) + putar.az * .55 + px * 2.4;
            t.el += putar.el * .35 - py * 1.6;
            cepat = jari ? 12 : 3.4;
            if (antar) {
                if (antar.t < .55) {
                    Object.assign(t, antar.pose);
                    cepat = 1e4;
                }
                else {
                    cepat = campur(.4, 3.1, halus(jepit((antar.t - .55) / 1.1, 0, 1)));
                }
            }
        }
        if (tempat === "rak") {
            Object.assign(t, {
                x: -.10, y: satu ? .78 : .795, z: RAK.z0, az: 68 + putar.az * .5 + px * 3, el: 33 + putar.el * .4 - py * 2, h: Math.max(.60, (rak.size * RAK.jarak + .16) / a), fov: 20
            });
        }
        if (tempat === "layar") {
            const B = kamar.bidang;
            const hp = Math.min(H - atas - bawah - 8, satu ? 9999 : 620);
            const S = hp / (B.tinggi - .012);
            papanUkur(S, hp);
            Object.assign(t, {
                x: B.pusat.x, y: B.pusat.y + B.bawah.y * 0 - ((H - bawah + atas) / 2 - H / 2) * -1 / S * 1 - (satu ? 0 : .012), z: B.pusat.z, az: px * 1.2, el: Math.asin(B.arah.y) / RD - py * .8, h: H / S, fov: 30
            });
        }
        if (tempat === "buku") {
            const ats = menulis ? 14 : atas;
            const bw = menulis ? 66 : bawah;
            const tg = H - ats - bw;
            const lb = satu ? UKUR.hw : UKUR.hw * 2;
            const el = satu ? 79 : menulis ? 75 : 69;
            const sn = Math.sin(el * RD);
            let s = Math.min((L - (satu ? 14 : 96)) / lb, (tg - (satu ? 4 : 18)) / (UKUR.hh * sn));
            if (satu && menulis)
                s = (L - 10) / lb;
            if (H < 560)
                s = Math.min((L - 96) / lb, Math.max(s, 15.5 / UKUR.huruf));
            s = Math.min(s, satu ? 1.25 : 1.12);
            skalaHal = s;
            const m = PH / (UKUR.hh * s);
            const hTampil = UKUR.hh * s * sn;
            let geserY = (ats + tg / 2 - H / 2) * m;
            if (hTampil > tg) {
                const v = penaP.kursor ? (penaP.py ?? 0) * s * sn : (gulir.y ?? (bagianKini()?.y0 ?? 0) + UKUR.bar * 2) * s * sn;
                const c = jepit(v, tg * .5 - 4, hTampil - tg * .5 + 4) - hTampil / 2;
                gulir.y ??= jepit(v, tg * .5, hTampil - tg * .5) / s / sn;
                gulir.bisa = true;
                gulir.min = tg * .5 / s / sn;
                gulir.maks = (hTampil - tg * .5) / s / sn;
                gulir.per = 1 / s / sn;
                geserY -= c * m;
            }
            else {
                gulir.bisa = false;
            } /* Layar pendek atau papan ketik ponsel terbuka: ikuti kursor, atau geser naik turun */
            const tY = -geserY / sn;
            Object.assign(t, {
                x: DI_MEJA.x + (satu ? (sisi ? PW / 2 : -PW / 2) : 0), y: DI_MEJA.y + .009, z: DI_MEJA.z + tY, az: menulis || tetikus.dalam || satu ? 0 : px * 1.5, el: el - (menulis || tetikus.dalam || satu ? 0 : py * 1.2), h: H * m, fov: 24
            });
            cepat = 3.8;
            if (meja.tl < .74 || meja.sml > .5) {
                Object.assign(t, { x: -1.42, y: .92, z: 1.02, az: 34, el: 31, h: Math.max(2.35, 2.7 / a), fov: 20 });
                cepat = 4.6;
            } /* tukar buku: mundur dulu supaya kelihatan terbangnya */
        }
        if (paksa) {
            Object.assign(t, paksa);
            return 1e4;
        }
        return cepat;
    }
    function langkahKamera(dt) {
        const diam = tenang.matches;
        const l = diam ? 1e4 : pose();
        if (diam)
            pose();
        const lama = Object.values(kam).join();
        if (!jari) {
            putar.az += putar.vaz * dt;
            putar.el += putar.vel * dt;
            putar.vaz *= Math.exp(-3.6 * dt);
            putar.vel *= Math.exp(-5 * dt);
            if (Math.abs(putar.vaz) < .05)
                putar.vaz = 0;
            if (Math.abs(putar.vel) < .05)
                putar.vel = 0;
            const a = jepit(putar.az, -29, 29);
            const e = jepit(putar.el, -11, 26);
            if (a !== putar.az) {
                putar.az = kejar(putar.az, a, 9, dt);
                putar.vaz *= .8;
            }
            if (e !== putar.el) {
                putar.el = kejar(putar.el, e, 9, dt);
                putar.vel *= .8;
            }
            if (tempat !== "rumah" && tempat !== "rak" && tempat !== "awal") {
                putar.az = kejar(putar.az, 0, 2, dt);
                putar.el = kejar(putar.el, 0, 2, dt);
            }
        }
        putar.zum = diam ? putar.tz : kejar(putar.zum, putar.tz, 9, dt);
        /* Jarak jauh berubah lambat di awal: pindah tempat terasa seperti mendekatkan kepala */
        for (const n of ["x", "y", "z", "az", "el", "fov"]) {
            kam[n] = kejar(kam[n], tuju[n], l, dt);
            if (Math.abs(kam[n] - tuju[n]) < (n === "az" || n === "el" || n === "fov" ? .004 : 2e-5))
                kam[n] = tuju[n];
        }
        kam.h = Math.exp(kejar(Math.log(kam.h), Math.log(tuju.h), l, dt));
        if (Math.abs(kam.h / tuju.h - 1) < 2e-4)
            kam.h = tuju.h;
        D = kam.h / 2 / Math.tan(kam.fov * RD / 2);
        const az = kam.az * RD;
        const el = kam.el * RD;
        const dekat = tempat === "layar" || papan > .02 ? campur(.05, .55, papan) : 0;
        mata.fov = kam.fov;
        mata.near = Math.max(.04, D - Math.max(4.6, kam.h / 2 / Math.tan(el) * 1.08 + .4), dekat * D);
        mata.far = D + 60;
        mata.updateProjectionMatrix();
        mata.position.set(kam.x - Math.sin(az) * Math.cos(el) * D, kam.y + Math.sin(el) * D, kam.z + Math.cos(az) * Math.cos(el) * D);
        mata.lookAt(kam.x, kam.y, kam.z);
        mata.updateMatrixWorld();
        return Object.values(kam).join() !== lama;
    }
    /* ---------- Layar komputer: kertas dinding, jam, kalender ---------- */
    let menitLayar = -1;
    function gambarLayar() {
        const c = kamar.kLayar;
        const g = c.getContext("2d");
        const w = c.width;
        const h = c.height;
        const buka = tempat === "layar";
        const malam = gelap();
        menitLayar = new Date().getMinutes();
        const lg = g.createLinearGradient(0, 0, w * .4, h);
        lg.addColorStop(0, "#3b2f63");
        lg.addColorStop(.55, "#8a6fae");
        lg.addColorStop(1, "#dcb3c4");
        g.fillStyle = lg;
        g.fillRect(0, 0, w, h);
        for (const [y, a, fz, wr] of [
            [.58, 46, .0042, "rgba(94,72,138,.75)"], [.70, 34, .0061, "rgba(66,50,108,.85)"], [.84, 40, .0047, "rgba(38,30,72,.95)"]
        ]) {
            g.fillStyle = wr;
            g.beginPath();
            g.moveTo(0, h);
            for (let x = 0; x <= w; x += 12) {
                g.lineTo(x, h * y + Math.sin(x * fz + y * 20) * a + Math.sin(x * fz * 2.3 + y * 7) * a * .4);
            }
            g.lineTo(w, h);
            g.fill();
        }
        if (!buka) {
            g.fillStyle = "#fff";
            g.textBaseline = "alphabetic";
            g.textAlign = "left";
            g.font = '600 250px besley, Georgia, serif';
            g.fillText(hariIni().getDate(), 104, 350);
            g.font = '600 60px albertSans, sans-serif';
            g.fillText(f(hariIni(), { weekday: "long" }), 118, 436);
            g.font = '500 46px albertSans, sans-serif';
            g.fillText(`${jumlahTahun(tahunIni())} tulisan tahun ini`, 118, 502);
            const x0 = 960;
            const y0 = 92;
            const s = 66;
            const th = tahunIni();
            const b = hariIni().getMonth();
            const awal = (new Date(th, b, 1).getDay() + 6) % 7;
            const n = new Date(th, b + 1, 0).getDate();
            const ada = hariTerisi(th, b);
            g.fillStyle = malam ? "rgba(24,20,44,.86)" : "rgba(255,255,255,.92)";
            g.beginPath();
            g.roundRect(x0 - 34, y0 - 30, s * 7 + 58, 530, 14);
            g.fill();
            const t1 = malam ? "#f2eefb" : "#1f3329";
            g.fillStyle = t1;
            g.font = '600 40px albertSans, sans-serif';
            g.fillText(f(hariIni(), { month: "long", year: "numeric" }), x0, y0 + 28);
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.font = '500 28px albertSans, sans-serif';
            "SSRKJSM".split("").forEach((q, i) => {
                g.globalAlpha = .7;
                g.fillText(q, x0 + i * s + 26, y0 + 82);
            });
            g.globalAlpha = 1;
            for (let i = 1; i <= n; i++) {
                const k = i + awal - 1;
                const x = x0 + k % 7 * s + 26;
                const y = y0 + 142 + (k / 7 | 0) * 62;
                if (ada.has(i)) {
                    g.fillStyle = malam ? "#8b6fd0" : "#cdb9f1";
                    g.beginPath();
                    g.arc(x, y, 25, 0, 7);
                    g.fill();
                }
                if (i === hariIni().getDate()) {
                    g.strokeStyle = t1;
                    g.lineWidth = 4;
                    g.beginPath();
                    g.arc(x, y, 26, 0, 7);
                    g.stroke();
                }
                g.fillStyle = t1;
                g.fillText(i, x, y + 2);
            }
        }
        kamar.tLayar.needsUpdate = true;
    }
    const papanEl = $("papan");
    const ukPapan = { w: 0, h: 0, S: 1 };
    function papanUkur(S, hp) {
        const w = Math.min(L - 20, satu ? 520 : 1000, S * .80);
        const h = hp - (satu ? 12 : 36);
        if (Math.abs(w - ukPapan.w) + Math.abs(h - ukPapan.h) > .5) {
            papanEl.style.width = w + "px";
            papanEl.style.height = h + "px";
        }
        Object.assign(ukPapan, { w, h, S });
    }
    /* ---------- Menempelkan HTML: matriks yang sama dengan yang dipakai kartu grafis ---------- */
    const mm = new T.Matrix4();
    const ml = new T.Matrix4();
    const sb = [new T.Vector3(), new T.Vector3(), new T.Vector3(), new T.Vector3()];
    const lembar = $("lembar");
    function tempelKe(el, asal, kanan, bawah, perPx, arah) {
        mm.multiplyMatrices(mata.projectionMatrix, mata.matrixWorldInverse).multiply(ml.makeBasis(sb[0].copy(kanan).multiplyScalar(perPx), sb[1].copy(bawah).multiplyScalar(perPx), arah).setPosition(asal));
        ml.set(L / 2, 0, 0, L / 2, 0, -H / 2, 0, H / 2, 0, 0, 1, 0, 0, 0, 0, 1).multiply(mm);
        const e = ml.elements;
        e[2] = e[6] = e[14] = e[8] = e[9] = e[11] = 0;
        const w = e[15];
        for (let i = 0; i < 16; i++) {
            e[i] /= w;
        }
        e[10] = 1;
        const s = `matrix3d(${Array.from(e, v => +v.toFixed(9)).join()})`;
        if (el.dataset.m !== s) {
            el.dataset.m = s;
            el.style.transform = s;
        }
    }
    const KN = new T.Vector3(1, 0, 0);
    const BW = new T.Vector3(0, 0, 1);
    const AT = new T.Vector3(0, 1, 0);
    const asal = new T.Vector3();
    function tempel(dt) {
        const siapTulis = tempat === "buku" && meja.pl >= 1;
        if (siapTulis) {
            asal.set(DI_MEJA.x + (satu ? sisi - 1 : -1) * PW, DI_MEJA.y + meja.zTulis, DI_MEJA.z - PH / 2);
            tempelKe(lembar, asal, KN, BW, PW / UKUR.hw, AT);
        }
        lembar.style.opacity = menulis && siapTulis && meja.polos && !meja.lembar.length ? 1 : 0;
        lembar.hidden = tempat !== "buku";
        const tk = tempat === "layar" ? 1 : 0;
        const d0 = papan;
        papan = tenang.matches ? tk : Math.abs(papan - tk) < .004 ? tk : kejar(papan, tk, tk ? 3.4 : 7, dt);
        papanEl.hidden = !tk && papan < .04;
        if (!papanEl.hidden) {
            const B = kamar.bidang;
            asal.copy(B.pusat).addScaledVector(B.kanan, -ukPapan.w / 2 / ukPapan.S).addScaledVector(B.bawah, -ukPapan.h / 2 / ukPapan.S);
            tempelKe(papanEl, asal, B.kanan, B.bawah, 1 / ukPapan.S, B.arah);
            papanEl.style.opacity = jepit((papan - .55) / .35, 0, 1);
        }
        return papan !== d0;
    }
    /* ---------- Titik sentuh ---------- */
    const v2 = new T.Vector2();
    const sinar = new T.Raycaster();
    const kotak = new T.Box3();
    const titik = new T.Vector3();
    const bid = new T.Plane(new T.Vector3(0, 1, 0), 0);
    const arahkan = (x, y) => {
        v2.set(x / L * 2 - 1, 1 - y / H * 2);
        sinar.setFromCamera(v2, mata);
    };
    function benda(x, y) {
        arahkan(x, y);
        let r = null, dk = 1e9;
        for (const [n, a, b, c, d, e, g] of BENDA) {
            kotak.min.set(a, c, e);
            kotak.max.set(b, d, g);
            const p = sinar.ray.intersectBox(kotak, titik);
            if (p) {
                const j = p.distanceTo(mata.position);
                if (j < dk) {
                    dk = j;
                    r = n;
                }
            }
        }
        return r;
    }
    function bukuDiRak(x, y) {
        arahkan(x, y);
        let r = null, dk = 1e9;
        for (const b of rak.values()) {
            if (b.meja || b.tl > .05)
                continue;
            kotak.min.set(-.145, .665, b.zSlot - .092);
            kotak.max.set(-.035, .925, b.zSlot + .092);
            const p = sinar.ray.intersectBox(kotak, titik);
            if (p) {
                const j = p.distanceTo(mata.position);
                if (j < dk) {
                    dk = j;
                    r = b;
                }
            }
        }
        return r;
    }
    /* Titik di bidang halaman: kolom naskah dan letaknya dalam piksel halaman */
    function diHalaman(x, y) {
        arahkan(x, y);
        bid.constant = -(DI_MEJA.y + meja.zTulis);
        const p = sinar.ray.intersectPlane(bid, titik);
        if (!p)
            return null;
        const X = (p.x - DI_MEJA.x) / PW;
        const Y = (p.z - DI_MEJA.z) / PH + .5;
        const k = Math.floor(X);
        return { X, Y, k: meja.s * 2 + 1 + k, px: (X - k) * UKUR.hw, py: Y * UKUR.hh, w: p };
    }
    const selipDi = (x, y) => {
        if (!selip.mesh.visible)
            return false;
        arahkan(x, y);
        return sinar.intersectObject(selip.mesh).length > 0;
    };
    const sampingDi = (x, y) => {
        const b = [...rak.values()].find(b => b.samping && b.sml > .95 && b.tl >= 1);
        if (!b)
            return null;
        arahkan(x, y);
        kotak.min.set(DI_SAMPING.x - .09, .75, DI_SAMPING.z - .128);
        kotak.max.set(DI_SAMPING.x + .09, DI_SAMPING.y + TINGGI_BUKU, DI_SAMPING.z + .128);
        return sinar.ray.intersectBox(kotak, titik) ? b : null;
    };
    function lidahDi(h) {
        if (!h || Math.abs(h.X) < 1 || Math.abs(h.X) > 1.13)
            return null;
        const y = PH / 2 - h.Y * PH;
        return meja.lidah.find(l => l.visible && Math.abs(l.userData.y - y) < .0092 && (l.userData.w > .5) === (h.X < 0)) || null;
    }
    const linkDi = h => h && Math.abs(h.X) < 1 && !meja.lembar.length ? meja.naskah.linkDi(h.k, h.px, h.py) : null;
    /* ---------- Label kecil di dekat kursor ---------- */
    const lb = $("label");
    function label(t, x, y) {
        lb.hidden = !t;
        if (!t)
            return;
        if (lb.textContent !== t)
            lb.textContent = t;
        lb.style.transform = `translate(${Math.round(jepit(x + 16, 8, L - lb.offsetWidth - 8))}px, ${Math.round(jepit(y + 18, 8, H - 44))}px)`;
    }
    const namaBenda = n => ({
        meja: `Buku ${meja.tahun}`, layar: "Kalender dan pencarian", rak: "Rak buku tahunan", lampu: gelap() ? "Matikan lampu, jadi sore" : "Nyalakan malam", jendela: gelap() ? "Jadi sore" : "Jadi malam"
    }[n]);
    function sorot(x, y) {
        let t = null;
        for (const b of rak.values()) {
            b.disorot = false;
        }
        selip.disorot = (tempat === "awal" || tempat === "buku" && !menulis) && selipDi(x, y);
        if (selip.disorot) {
            kanvas.classList.remove("tulis");
            kanvas.classList.add("ambil");
            return label(selip.data.salam ? null : `Buka di buku ${selip.data.tahun}`, x, y);
        }
        if (tempat === "awal") {
            const b = sampingDi(x, y);
            if (b) {
                b.disorot = true;
                kanvas.classList.remove("tulis");
                kanvas.classList.add("ambil");
                return label(`Buku ${b.tahun}`, x, y);
            }
        }
        if (tempat === "awal") {
            const h = diHalaman(x, y);
            const l = lidahDi(h);
            const diBuku = !!h && Math.abs(h.X) < 1.03 && h.Y > -.02 && h.Y < 1.02;
            const n = diBuku || l ? null : benda(x, y);
            if (l) {
                t = f(new Date(2026, l.userData.i, 1), { month: "long" });
            }
            else if (n === "lampu" || n === "layar")
                t = namaBenda(n);
            const tl = diBuku && !l && ui.untukHariIni(h);
            kanvas.classList.toggle("tulis", !!tl);
            kanvas.classList.toggle("ambil", !tl && (diBuku || !!t));
            return label(t, x, y);
        }
        if (tempat === "rumah" || tempat === "rak") {
            const b = bukuDiRak(x, y);
            const n = b ? null : benda(x, y);
            if (b) {
                b.disorot = true;
                t = `Buku ${b.tahun}`;
            }
            else if (n && !(tempat === "rak" && n === "rak"))
                t = namaBenda(n);
        }
        if (tempat === "buku" && !menulis) {
            const h = diHalaman(x, y);
            const l = lidahDi(h);
            if (l)
                t = f(new Date(2026, l.userData.i, 1), { month: "long" });
            const link = !l && linkDi(h);
            if (link) {
                kanvas.classList.remove("tulis");
                kanvas.classList.add("ambil");
                return label(link.length > 60 ? link.slice(0, 57) + "..." : link, x, y);
            }
            kanvas.classList.toggle("tulis", !l && !!h && Math.abs(h.X) < .97 && h.Y > 0 && h.Y < 1 && !!ui.adaTulisan(h));
            kanvas.classList.toggle("ambil", !!l || !!h && Math.abs(h.X) < 1 && h.Y > 0 && h.Y < 1 && !ui.adaTulisan(h));
        }
        else {
            kanvas.classList.remove("tulis");
            kanvas.classList.toggle("ambil", !!t);
        }
        label(t, x, y);
    }
    /* ---------- Sentuhan ---------- */
    let jari = null, cubit = null, roda = 0, jedaRoda = 0;
    const semuaJari = new Map();
    kanvas.addEventListener("pointerdown", ev => {
        if (ev.button)
            return;
        bangun();
        ui.sentuh();
        kanvas.setPointerCapture(ev.pointerId);
        semuaJari.set(ev.pointerId, [ev.clientX, ev.clientY]);
        label(null);
        if (semuaJari.size === 2) {
            const [a, b] = [...semuaJari.values()];
            cubit = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: putar.tz };
            jari = null;
            return;
        }
        if (jari)
            return;
        jari = {
            id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY, t: ev.timeStamp, jenis: null, az: putar.az, el: putar.el, vx: 0, vy: 0
        };
        putar.vaz = putar.vel = 0;
    });
    kanvas.addEventListener("pointermove", ev => {
        tetikus.x = ev.clientX / L * 2 - 1;
        tetikus.y = ev.clientY / H * 2 - 1;
        tetikus.sentuh = ev.pointerType === "touch";
        tetikus.dalam = false;
        bangun();
        if (semuaJari.has(ev.pointerId))
            semuaJari.set(ev.pointerId, [ev.clientX, ev.clientY]);
        if (cubit && semuaJari.size === 2) {
            const [a, b] = [...semuaJari.values()];
            if (tempat === "awal" && Math.hypot(a[0] - b[0], a[1] - b[1]) < cubit.d * .8) {
                pindah("rumah");
                cubit.z = 1;
            }
            if (tempat === "rumah") {
                putar.tz = jepit(cubit.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / cubit.d, 1, 2.6);
            }
            return;
        }
        if (!jari) {
            if (!tetikus.sentuh)
                sorot(ev.clientX, ev.clientY);
            return;
        }
        if (ev.pointerId !== jari.id)
            return;
        const X = ev.clientX - jari.x0;
        const Y = ev.clientY - jari.y0;
        const dt = Math.max(1, ev.timeStamp - jari.t);
        jari.vx = campur(jari.vx, (ev.clientX - jari.x) / dt, .5);
        jari.vy = campur(jari.vy, (ev.clientY - jari.y) / dt, .5);
        jari.x = ev.clientX;
        jari.y = ev.clientY;
        jari.t = ev.timeStamp;
        if (!jari.jenis) {
            if (Math.hypot(X, Y) < 7)
                return;
            jari.jenis = tempat === "buku" ? (menulis || Math.abs(X) < Math.abs(Y) * .8 ? (gulir.bisa && !menulis ? "gulir" : "diam") : "balik") : tempat === "layar" ? "diam" : "putar";
            kanvas.classList.toggle("geser", jari.jenis === "putar");
        }
        if (jari.jenis === "putar") {
            const k = 46 / Math.min(L, 900);
            const karet = (v, a, b) => v < a ? a + (v - a) * .3 : v > b ? b + (v - b) * .3 : v;
            putar.az = karet(jari.az + X * k * -1, -29, 29);
            putar.el = karet(jari.el + Y * k * .8, -11, 26);
        }
        if (jari.jenis === "gulir") {
            jari.y1 ??= gulir.y;
            gulir.y = jepit(jari.y1 - Y * gulir.per, gulir.min, gulir.maks);
        }
        if (jari.jenis === "balik") {
            const arah = X < 0 ? 1 : -1;
            const lintas = !satu || (arah > 0 ? sisi === 1 : sisi === 0);
            if (!jari.lembar && lintas) {
                jari.arah = arah;
                jari.lembar = meja.pegang(arah);
                if (!jari.lembar)
                    jari.jenis = "mentok";
            }
            if (jari.lembar) {
                const j = PW * 2 * UKUR.hw / PW * skalaHal * (satu ? .9 : .8);
                const q = jepit(Math.abs(X) / j * (Math.sign(-X) === jari.arah ? 1 : 0), 0, 1);
                jari.lembar.tq = jari.arah > 0 ? q : 1 - q;
            }
        }
    });
    function lepas(ev) {
        semuaJari.delete(ev.pointerId);
        if (cubit) {
            if (!semuaJari.size)
                cubit = null;
            return;
        }
        if (!jari || ev.pointerId !== jari.id)
            return;
        const g = jari;
        jari = null;
        kanvas.classList.remove("geser");
        bangun();
        const cepat = ev.timeStamp - g.t < 70;
        if (g.jenis === "putar") {
            if (cepat && !tenang.matches) {
                putar.vaz = jepit(-g.vx * 1000 * 46 / Math.min(L, 900), -90, 90);
                putar.vel = jepit(g.vy * 800 * 46 / Math.min(L, 900), -50, 50);
            }
            return;
        }
        if (g.lembar) {
            const l = g.lembar;
            const maju = g.arah > 0;
            const jalan = maju ? l.tq : 1 - l.tq;
            const jadi = ev.type !== "pointercancel" && (jalan > .42 || cepat && -g.vx * g.arah > .35 && jalan > .03);
            meja.lepas(l, maju ? +jadi : +!jadi);
            if (jadi && satu)
                sisi = maju ? 0 : 1;
            ui.halaman();
            return;
        }
        if (g.jenis === "balik") {
            const X = g.x - g.x0;
            if (satu && Math.abs(X) > 40)
                balik(X < 0 ? 1 : -1);
            return;
        }
        if (g.jenis || ev.type === "pointercancel")
            return;
        klik(ev.clientX, ev.clientY, ev.pointerType === "touch");
    }
    function klik(x, y) {
        if ((tempat === "awal" || tempat === "buku" && !menulis) && selipDi(x, y))
            return selip.data.salam ? ui.tulis() : ui.bukaKenangan();
        if (tempat === "awal") {
            const sb = sampingDi(x, y);
            if (sb)
                return keBuku(sb.tahun, null);
            const h = diHalaman(x, y);
            const l = lidahDi(h);
            if (l) {
                pindah("buku");
                return keHalaman(l.userData.k);
            }
            if (h && Math.abs(h.X) < 1.03 && h.Y > -.02 && h.Y < 1.02) {
                if (ui.untukHariIni(h))
                    return ui.tulis();
                if (satu)
                    sisi = h.X > 0 ? 1 : 0;
                return pindah("buku");
            }
            const n = benda(x, y);
            if (n === "lampu") {
                ui.gantiTema();
            }
            else if (n === "layar")
                ui.keLayar();
            return;
        }
        if (tempat === "rumah" || tempat === "rak") {
            const b = bukuDiRak(x, y);
            if (b) {
                if (tempat === "rumah" && 180 * H / kam.h / 1000 < 44)
                    return pindah("rak");
                return keBuku(b.tahun, null);
            }
            const n = benda(x, y);
            if (n === "meja") {
                pindah("buku");
            }
            else if (n === "layar") {
                ui.keLayar();
            }
            else if (n === "rak") {
                pindah("rak");
            }
            else if (n === "lampu" || n === "jendela") {
                ui.gantiTema();
            }
            else if (tempat === "rak")
                pindah("rumah");
            return;
        }
        if (tempat === "layar") {
            arahkan(x, y);
            if (benda(x, y) !== "layar")
                pindah(pulang);
            return;
        }
        if (tempat === "buku") {
            const h = diHalaman(x, y);
            if (menulis) {
                ui.selesai();
                return;
            }
            const l = lidahDi(h);
            if (l)
                return keHalaman(l.userData.k);
            if (!h || Math.abs(h.X) > 1.06 || h.Y < -.04 || h.Y > 1.04) {
                pindah(pulang);
                return;
            }
            if (meja.lembar.length || meja.pl < 1)
                return;
            const link = linkDi(h);
            if (link)
                return ui.bukaLink(link);
            const tepi = satu ? .10 : .11;
            const dl = satu ? h.px / UKUR.hw : 0;
            if (satu ? dl > 1 - tepi : h.X > 1 - tepi)
                return balik(1);
            if (satu ? dl < tepi : h.X < -1 + tepi)
                return balik(-1);
            if (Math.abs(h.X) < 1 && !ui.klikHalaman(h, x, y) && !satu)
                balik(h.X > 0 ? 1 : -1);
        }
    }
    kanvas.addEventListener("pointerup", lepas);
    kanvas.addEventListener("pointercancel", lepas);
    kanvas.addEventListener("pointerleave", () => {
        for (const b of rak.values()) {
            b.disorot = false;
        }
        selip.disorot = false;
        label(null);
        bangun();
    });
    for (const el of [lembar, papanEl]) {
        el.addEventListener("pointerenter", () => {
            tetikus.dalam = true;
            label(null);
            bangun();
        }, { signal });
    }
    kanvas.addEventListener("wheel", ev => {
        ev.preventDefault();
        bangun();
        const d = ev.deltaY * (ev.deltaMode ? 32 : 1);
        if (tempat === "awal") {
            if (d > 0) {
                roda += d;
                if (roda > 90) {
                    roda = 0;
                    pindah("rumah");
                }
            }
            else {
                roda = 0;
            }
            return;
        }
        if (tempat === "rumah") {
            if (d < 0 && putar.tz > 2.55) {
                roda += d;
                if (roda < -260) {
                    roda = 0;
                    return pindah("awal");
                }
            }
            else {
                roda = 0;
            }
            putar.tz = jepit(putar.tz * Math.exp(-d * .0011), 1, 2.6);
            return;
        }
        if (tempat !== "buku" || menulis)
            return;
        const kini = performance.now();
        if (kini - jedaRoda > 260)
            roda = 0;
        jedaRoda = kini;
        roda += d + (Math.abs(ev.deltaX) > Math.abs(d) ? ev.deltaX : 0);
        if (Math.abs(roda) > 70) {
            balik(Math.sign(roda));
            roda = -Math.sign(roda) * 160;
        }
    }, { passive: false });
    addEventListener("keydown", ev => {
        if (ev.defaultPrevented || menulis || sembunyi() || !$("menu").hidden || !$("datar").hidden || document.querySelector("dialog[open]") || ev.target.matches?.("input, [contenteditable]") || ev.altKey || ev.ctrlKey || ev.metaKey)
            return;
        const a = { ArrowRight: 1, ArrowLeft: -1, PageDown: 1, PageUp: -1 }[ev.key];
        const b = { ArrowUp: 1, ArrowDown: -1 }[ev.key];
        if (ev.key === "Escape" && tempat !== "awal") {
            ui.kembali();
        }
        else if (tempat === "buku" && a) {
            balik(a);
        }
        else if (tempat === "buku" && ev.key === "Home") {
            keHalaman(1);
        }
        else if (tempat === "buku" && ev.key === "End") {
            keHalaman(meja.naskah.jumlah - 1);
        }
        else if (tempat === "rumah" && ev.key.startsWith("Arrow")) {
            putar.vaz = (a || 0) * -70;
            putar.vel = (b || 0) * 40;
            if (tenang.matches) {
                putar.az = jepit(putar.az - (a || 0) * 12, -29, 29);
                putar.el = jepit(putar.el + (b || 0) * 8, -11, 26);
                putar.vaz = putar.vel = 0;
            }
        }
        else {
            return;
        }
        ev.preventDefault();
        bangun();
    }, { signal });
    /* ---------- Pena mengikuti kursor tulisan ---------- */
    const qp = new T.Quaternion();
    const rebah = { p: PENA_REBAH.clone(), q: Q_REBAH.clone(), t: new T.Vector3(), jalan: false };
    /* Kalau nggak dipakai: di pembuka menunggu di bawah tulisan hari ini, selain itu di meja dekat buku */
    function rebahkan(dt, diam) {
        const b = tempat === "awal" && meja.tahun === tahunIni() && meja.pl >= 1 && !meja.lembar.length ? bagianKini() : null;
        const t = rebah.t;
        let q = Q_REBAH;
        if (b && b.k >> 1 === meja.s && muatPena()) {
            const u = .20;
            const y = b.y1 - UKUR.bar * (idHariIni() ? .5 : .35);
            t.set(DI_MEJA.x + ((b.k & 1) - 1 + u) * PW, DI_MEJA.y + meja.zTulis + .0052, DI_MEJA.z + (y / UKUR.hh - .5) * PH);
            q = Q_HALAMAN;
        }
        else if (tempat === "awal" && !satu) {
            t.set(DI_MEJA.x - .025, .7562, DI_MEJA.z + PH / 2 + .017);
            q = Q_DEPAN;
        }
        else {
            t.copy(PENA_REBAH);
        }
        const j = rebah.p.distanceTo(t);
        rebah.jalan = j > 2e-5;
        if (!rebah.jalan || diam) {
            rebah.p.copy(t);
            rebah.q.copy(q);
            return 0;
        }
        const k = 1 - Math.exp(-(penaP.tulis > .5 ? 60 : 5.5) * dt);
        rebah.p.lerp(t, k);
        rebah.q.slerp(q, k);
        return Math.min(.035, j * .4);
    }
    function kursor(r, lega = true) {
        if (!r) {
            penaP.ada = false;
            bangun();
            return null;
        }
        const h = diHalaman(r.x, r.y);
        if (!h)
            return null;
        penaP.ada = lega;
        penaP.py = h.py;
        penaP.kursor = true;
        penaP.ujung.copy(h.w);
        penaP.ujung.y += .0004;
        penaP.goyang = 1;
        bangun();
        return h;
    }
    function langkahPena(dt, diam) {
        const pakai = penaP.antar || menulis && penaP.ada && tempat === "buku" && meja.pl >= 1 && !satu;
        const s0 = penaP.tulis;
        penaP.tulis = diam ? +pakai : Math.abs(penaP.tulis - +pakai) < .002 ? +pakai : kejar(penaP.tulis, +pakai, pakai ? 6 : 4.5, dt);
        const k = penaP.tulis;
        const kini = penaP.kini ||= rebah.p.clone();
        const l = kini.distanceToSquared(penaP.ujung);
        if (pakai) {
            kini.lerp(penaP.ujung, diam ? 1 : 1 - Math.exp(-(penaP.antar && k > .9 ? 70 : k > .95 ? 20 : 9) * dt));
        }
        penaP.goyang = (penaP.goyang || 0) * Math.exp(-7 * dt);
        const r = rebahkan(dt, diam);
        const p = pena.position.copy(rebah.p).lerp(kini, halus(k));
        p.y += r;
        p.y += Math.sin(Math.PI * k) * .05 + (meja.lembar.length ? .02 : 0) * k;
        qPegang.slerp(tempat === "awal" ? Q_ANTAR : Q_TULIS, diam ? 1 : 1 - Math.exp(-8 * dt));
        pena.quaternion.copy(rebah.q).slerp(qPegang, halus(k));
        if (penaP.goyang > .02 && !diam) {
            pena.quaternion.multiply(qp.setFromEuler(new T.Euler(Math.sin(W * 34) * .035 * penaP.goyang, 0, Math.cos(W * 27) * .035 * penaP.goyang)));
        }
        return s0 !== k || rebah.jalan || pakai && l > 1e-9 || penaP.goyang > .02;
    }
    /* ---------- Pembuka: sampul terbuka ke hari ini, lalu pena menulis tanggalnya ---------- */
    function segarHariIni() {
        rak.get(tahunIni()).naskah.segar(halHariIni());
        if (meja.pl > 0 || meja.tahan)
            meja.pasang();
    }
    function mulaiAntar(sampul) {
        if (tempat !== "awal" || tenang.matches || !meja.naskah.goresan())
            return;
        const r = sampul.getBoundingClientRect();
        const n = meja.naskah;
        const h = .252 * Math.sin(80 * RD) * H / r.height;
        const m = h / H;
        n.pena = n.samar = 0;
        meja.pl = 0;
        meja.tahan = true;
        meja.pelan = 1.15;
        meja.kotor = true;
        antar = {
            t: 0, siap: 0, pena: 0, samar: 0, pose: {
                x: DI_MEJA.x - (r.left + r.width / 2 - L / 2) * m, y: DI_MEJA.y + .02, z: DI_MEJA.z - (r.top + r.height / 2 - H / 2) * m, az: 0, el: 80, h, fov: 24
            }
        };
        segarHariIni();
        Object.assign(kam, antar.pose);
    }
    function selesaiAntar() {
        if (!antar)
            return;
        antar = null;
        penaP.antar = false;
        meja.tahan = false;
        meja.pelan = 0;
        const n = rak.get(tahunIni()).naskah;
        n.pena = n.samar = 1;
        segarHariIni();
    }
    function langkahAntar(dt) {
        if (!antar)
            return false;
        const a = antar;
        const n = meja.naskah;
        a.t += dt;
        if (a.t > .5)
            meja.tahan = false;
        if (meja.pl < 1)
            return true;
        const g = n.goresan();
        if (!g) {
            selesaiAntar();
            return true;
        }
        a.siap += dt;
        penaP.antar = a.pena < 1;
        if (a.siap > .55 && a.pena < 1) {
            a.pena = Math.min(1, a.pena + dt / 1.55);
            n.pena = a.pena;
            segarHariIni();
        }
        const p = campur(g.x0, g.x1, a.pena);
        const gy = a.siap > .55 && a.pena < 1 ? Math.sin(a.pena * 118) * 6 + Math.sin(a.pena * 47) * 3 : 0;
        penaP.ujung.set(DI_MEJA.x + (g.k - meja.s * 2 - 1 + p / UKUR.hw) * PW, DI_MEJA.y + meja.zTulis + .0004, DI_MEJA.z + ((g.y + gy) / UKUR.hh - .5) * PH);
        if (a.pena >= 1) {
            a.samar = Math.min(1, a.samar + dt / .6);
            n.samar = halus(a.samar);
            segarHariIni();
            if (a.samar >= 1)
                selesaiAntar();
        }
        return true;
    }
    /* Kertas kenangan menumpang di buku asalnya. Kalau buku itu nggak muat di layar, cari tempat kosong di jurnal, atau sembunyi: isinya tetap ada di Menu */
    function letakSelip() {
        if (tempat === "rumah" || tempat === "rak" || pulang === "rumah")
            return "samping";
        if (samping() && !selip.data?.salam)
            return "buku";
        if (tempat !== "awal" && tempat !== "buku" || menulis || meja.tahun !== tahunIni())
            return "samping";
        const k = halHariIni();
        const s = k >> 1;
        if (meja.tuju !== s || meja.lembar.length)
            return "samping";
        if (satu && tempat !== "awal")
            return "samping";
        if (satu && tuju.depan)
            return "depan";
        if (!satu && !(k & 1) && !meja.naskah.kata.some(w => w.k === k + 1))
            return "halaman";
        const b = bagianKini();
        if (b && ruangBawah() > SH / PH * UKUR.hh + UKUR.bar) {
            selip.yBawah = UKUR.atas + UKUR.bar * UKUR.baris - SH / PH * UKUR.hh;
            return ruangBawah() > SH / PH * UKUR.hh + UKUR.bar * 3 || !muatPena() ? "bawah" : null;
        }
        return null;
    }
    /* ---------- Putaran gambar: berhenti sendiri kalau nggak ada yang bergerak ---------- */
    let hidup = false, terakhir = 0, sadar = 0, beku = false;
    function bangun() {
        sadar = performance.now();
        if (!hidup && !beku && dunia && !sembunyi()) {
            hidup = true;
            terakhir = sadar;
            requestAnimationFrame(putarKan);
        }
    }
    function putarKan(kini) {
        const lama = kini - sadar;
        const dt = (kini - terakhir) / 1000;
        if (beku || sembunyi() || lama > 24000 || tenang.matches && lama > 1200) {
            hidup = false;
            return;
        }
        bingkai(Math.min(.08, Math.max(0, dt)), performance.now());
        terakhir = kini;
        requestAnimationFrame(putarKan);
        if (!document.hidden && dt < .25 && !params.has("mutu")) {
            hemat.rata = campur(hemat.rata, dt * 1000, .06);
            if (++hemat.hitung > 80 && hemat.rata > 27) {
                hemat.hitung = 0;
                hemat.rata = 16;
                lebihHemat();
            }
        }
    }
    function bingkai(dt, kini) {
        const diam = tenang.matches;
        W += diam ? 0 : dt;
        langkahKamera(dt);
        let gerak = false;
        const lain = [...rak.values()].filter(b => b !== meja && !b.meja);
        const kosong = lain.every(b => b.pl <= 0 && (b.tl < .72 || b.sml > .6));
        meja.menulis = menulis;
        if (meja.lembar.length && meja.polos) {
            meja.polos = false;
            meja.pasang();
        }
        {
            const sb = samping();
            const x = -2.068 + (tempat === "awal" ? 0 : .058);
            for (const b of rak.values()) {
                b.samping = b === sb;
            }
            selip.dudukan = sb;
            if (Math.abs(DI_SAMPING.x - x) > 1e-5) {
                DI_SAMPING.x = diam ? x : kejar(DI_SAMPING.x, x, 4, dt);
                if (sb)
                    sb.kotor = true;
            }
        }
        for (const b of rak.values()) {
            gerak = b.langkah(dt, diam, kosong) || gerak;
        }
        if (menulis && meja.pl >= 1 && !meja.lembar.length && !meja.polos && meja.tuju === meja.s) {
            meja.polos = true;
            meja.pasang();
            gerak = true;
        }
        if (!menulis && meja.polos) {
            meja.polos = false;
            meja.pasang();
        }
        gerak = langkahAntar(dt) || gerak;
        gerak = langkahPena(dt, diam) || gerak;
        selip.sisi = halHariIni() & 1 ? 1 : -1;
        gerak = selip.langkah(dt, diam, meja, letakSelip()) || gerak;
        const ganti = kamar.langkah(dt, W, diam);
        const m = kamar.suasana.halus ?? 0;
        const tb = tempat === "buku" ? 1 : tempat === "awal" ? .94 : 0;
        void ganti;
        bacaan = diam ? tb : kejar(bacaan, tb, 3, dt);
        silau = diam ? +(tempat === "rak") : kejar(silau, +(tempat === "rak"), 3, dt);
        kamar.seragam.uSejuk.value = bacaan;
        baca.malam.value = m;
        baca.uBaca.value = .74 * bacaan;
        baca.uKertas.value.setRGB(campur(1.60, .42, m), campur(1.53, .39, m), campur(1.38, .335, m));
        if (gerak)
            kamar.lampu.shadow.needsUpdate = true;
        if (new Date().getMinutes() !== menitLayar)
            gambarLayar();
        kamar.uLayar.uTerang.value = campur(campur(.86, .95, papan), campur(.40, .30, papan), m);
        ren.info.reset();
        pasca.fokus = diam ? D : kejar(pasca.fokus, D, 8, dt);
        pasca.bukaan = (tempat === "awal" ? 3.6 : 10) * D;
        pasca.maksFokus = campur(campur(2.6, 5, jepit((4 - D) / 3, 0, 1)), 2.6, bacaan);
        pasca.eksposur = campur(1.32, 2.15, m) * campur(1, campur(.86, 1.45, m), silau);
        pasca.bloom = campur(.075, .12, m) * campur(1, .5, silau);
        if (kamar.bunga) {
            kamar.bunga.material.uniforms.uk.value.set(kanvas.width, kanvas.height);
            kamar.bunga.userData.urutkan(mata);
        }
        if (kamar.cermin.aktif && kam.h > 1.6)
            kamar.gambarCermin(mata, L, H);
        pasca.gambar(adegan, mata, diam ? 0 : W);
        if (tempel(dt) || gerak || meja.lembar.length)
            sadar = Math.max(sadar, kini - 20000);
    }
    addEventListener("resize", ukuran, { signal });
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden)
            bangun();
    }, { signal });
    /* Semua memori kartu grafis dilepas sekaligus bersama konteksnya */
    function tutup() {
        beku = true;
        pemutus.abort();
        kamar.ktx.dispose();
        ren.dispose();
        ren.forceContextLoss();
    }
    kanvas.addEventListener("webglcontextlost", ev => {
        ev.preventDefault();
        beku = true;
        pemutus.abort();
        label(null);
        ui.putus();
    }, { signal });
    const dunia = {
        tutup, bangun, pindah, keBuku, keHariIni, balik, keHalaman, kursor, susunRak, gambarLayar, halKini, tekan: c => {
            kamar.tekan(c);
            bangun();
        }, tema() {
            label(null);
            kamar.suasana.tuju = gelap() ? 1 : 0;
            if (kamar.suasana.tuju !== kamar.suasana.malam)
                susul(["suasana", "cahayaTajamLain"]);
            gambarLayar();
            bangun();
        },
        mulaiAntar, mendekat() {
            if (tempat === "awal" && !tenang.matches) {
                kam.h *= 1.14;
                kam.el -= 5;
            }
        }, siapkan() {
            bingkai(.016, performance.now());
            bingkai(.016, performance.now());
        }, segarSelip() {
            selip.gambar();
            bangun();
        }, get kenangan() {
            return selip.data?.salam ? null : selip.data;
        }, get pulang() {
            return pulang;
        }, get mengantar() {
            return !!antar;
        },
        get tempat() {
            return tempat;
        }, get meja() {
            return meja;
        }, get satu() {
            return satu;
        }, get sisi() {
            return sisi;
        }, get menulis() {
            return menulis;
        }, set menulis(v) {
            menulis = v;
            if (!v)
                penaP.ada = penaP.kursor = false;
            bangun();
        }, buka: () => meja.pl >= 1 && !meja.lembar.length, dekat: () => kam.h < .9,
        muatUlang(q) {
            if (q !== undefined)
                meja.q = q;
            meja.muat(meja.q || "");
            meja.keLembar(Math.min(meja.tuju, meja.maks), !meja.lembar.length);
            bangun();
        },
        uji: {
            T, ren, adegan, mata, kamar, pasca, kam, putar, hemat, rak, penaP, diHalaman, benda, get D() {
                return D;
            }, set paksa(v) {
                paksa = v;
                bangun();
            }, set beku(v) {
                beku = v;
                if (!v)
                    bangun();
            }, layarKe: (x, y, z) => {
                const p = new T.Vector3(x, y, z).project(mata);
                return [(p.x + 1) / 2 * L, (1 - p.y) / 2 * H];
            }, maju(ms) {
                for (let i = 0; i < ms / 16; i++) {
                    bingkai(.016, performance.now());
                }
                return { ...ren.info.render, ...ren.info.memory };
            }
        },
    };
    {
        const b = samping();
        if (b) {
            b.samping = true;
            b.tl = b.sml = 1;
            b.kotor = true;
        }
    }
    ukuran();
    gambarLayar();
    pose();
    Object.assign(kam, tuju);
    if (!tenang.matches && tempat === "rumah") {
        kam.h *= 1.45;
        kam.az += 24;
        kam.el += 8;
    }
    if (tempat !== "awal") {
        susul(["sekeliling", "cahayaTajam", "suasana", "tajam"]);
    }
    else if (!irit) {
        setTimeout(() => susul(["cahayaTajam", "suasana", "sekeliling", "tajam"]), 1500);
    }
    return dunia;
}
