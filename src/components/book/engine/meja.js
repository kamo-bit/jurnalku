/* Perabot di sekitar buku: alas kain, dan secarik kertas dari jurnal tahun-tahun lalu. */
import * as T from "three";
import { tahunIni, kenanganKini, akunKosong, sampul, plain, f, jepit, kejar } from "./alat.js";
import { DI_MEJA, DI_SAMPING, TINGGI_BUKU, PW, PH } from "./buku.js";
import { UKUR } from "./naskah.js";
export const SW = .150, SH = .096;
export function bikinPerabot(kamar, adegan, ren, bahanKertas) {
    const aniso = Math.min(8, ren.capabilities.getMaxAnisotropy());
    const kanvas = (w, h) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        return [c, c.getContext("2d")];
    };
    const tekstur = c => {
        const t = new T.CanvasTexture(c);
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = aniso;
        return t;
    };
    /* ---------- Alas kain di bawah buku ---------- */
    {
        const lw = .556;
        const lh = .372;
        const r = .012;
        const s = new T.Shape();
        const a = lw / 2;
        const b = lh / 2;
        s.moveTo(-a + r, -b);
        s.lineTo(a - r, -b);
        s.quadraticCurveTo(a, -b, a, -b + r);
        s.lineTo(a, b - r);
        s.quadraticCurveTo(a, b, a - r, b);
        s.lineTo(-a + r, b);
        s.quadraticCurveTo(-a, b, -a, b - r);
        s.lineTo(-a, -b + r);
        s.quadraticCurveTo(-a, -b, -a + r, -b);
        const g = new T.ShapeGeometry(s, 6);
        const p = g.attributes.position;
        const w = g.attributes.uv;
        for (let i = 0; i < p.count; i++) {
            w.setXY(i, p.getX(i) / lw + .5, p.getY(i) / lh + .5);
        }
        const [c, k] = kanvas(1112, 744);
        const d = k.createImageData(1112, 744);
        let n = 7;
        const acak = () => (n = n * 16807 % 2147483647) / 2147483647;
        for (let i = 0; i < d.data.length; i += 4) {
            const v = 1 + (acak() - .5) * .16;
            d.data[i] = 118 * v;
            d.data[i + 1] = 142 * v;
            d.data[i + 2] = 134 * v;
            d.data[i + 3] = 255;
        }
        k.putImageData(d, 0, 0);
        k.lineWidth = 1;
        for (let i = 0; i < 5200; i++) {
            const x = acak() * 1112;
            const y = acak() * 744;
            const q = acak() * 6.3;
            const l = 5 + acak() * 13;
            k.strokeStyle = acak() > .5 ? "rgba(214,224,203,.17)" : "rgba(58,72,54,.17)";
            k.beginPath();
            k.moveTo(x, y);
            k.quadraticCurveTo(x + Math.cos(q) * l, y + Math.sin(q) * l, x + Math.cos(q + 1) * l, y + Math.sin(q + 1) * l);
            k.stroke();
        }
        k.strokeStyle = "rgba(236,240,226,.62)";
        k.lineWidth = 2.4;
        k.setLineDash([11, 7]);
        k.beginPath();
        k.roundRect(15, 15, 1082, 714, 15);
        k.stroke();
        const m = kamar.gerak(new T.MeshStandardMaterial({ map: tekstur(c), roughness: .96, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), { terakhir: "outgoingLight *= mix(vec3(1.), mix(vec3(.80, .86, .98), vec3(.40, .42, .48), uMalam), uSejuk);" }, "alas");
        const o = new T.Mesh(g, m);
        o.rotation.x = -Math.PI / 2;
        o.position.set(-2.352, .7504, .538);
        o.receiveShadow = true;
        adegan.add(o);
    }
    /* ---------- Secarik kertas ---------- */
    const [kS, g] = kanvas(1200, 768);
    const tS = tekstur(kS);
    const ge = new T.PlaneGeometry(SW, SH, 14, 1);
    const P = ge.attributes.position;
    for (let i = 0; i < P.count; i++) {
        const u = P.getX(i) / SW;
        P.setZ(i, .0034 * u * u * 4 * (u > 0 ? 1 : .45));
    }
    ge.computeVertexNormals();
    const m = bahanKertas(tS, T.DoubleSide);
    const mesh = new T.Mesh(ge, m);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.visible = false;
    adegan.add(mesh);
    const S = {
        mesh, data: null, angkat: 0, disorot: false, pos: null, putar: 0, sisi: -1, yBawah: 0, dudukan: null /* buku di bawah kertas; kalau terangkat, kertasnya ikut */
    };
    S.gambar = () => {
        const d = S.data = kenanganKini() || (akunKosong() ? { salam: true, tahun: tahunIni() } : null);
        if (!d) {
            mesh.visible = false;
            return;
        }
        const w = kS.width, h = kS.height;
        g.fillStyle = "#f4e6ae";
        g.fillRect(0, 0, w, h);
        g.fillStyle = sampul(d.tahun);
        g.fillRect(0, 0, 34, h);
        g.textBaseline = "alphabetic";
        g.fillStyle = "#1f3329";
        g.font = '600 60px albertSans, sans-serif';
        g.fillText(d.salam ? "Selamat datang" : d.sebut, 96, 112);
        g.fillStyle = "#1b2a22";
        g.font = '600 50px albertSans, sans-serif';
        if (!d.salam) {
            g.fillText(f(d.e.date, { day: "numeric", month: "long", year: "numeric" }), 96, 172);
        }
        const tulis = (t, x, y) => {
            g.fillText(t, x, y);
            g.strokeText(t, x, y);
        };
        const baris = (t, x, y, l, maks, tinggi) => {
            let b = "", n = 0;
            for (const k of t.split(" ")) {
                const c = b ? b + " " + k : k;
                if (g.measureText(c).width > l && b) {
                    if (++n === maks) {
                        /* Dipotong di antara kata; kalau cuma ada satu kata panjang, di tengahnya */
                        while (g.measureText(b + "...").width > l) {
                            b = b.includes(" ") ? b.slice(0, b.lastIndexOf(" ")) : b.slice(0, -1);
                        }
                        tulis(b.replace(/[,.;:\s]+$/, "") + "...", x, y);
                        return y + tinggi;
                    }
                    tulis(b, x, y);
                    y += tinggi;
                    b = k;
                }
                else {
                    b = c;
                }
            }
            tulis(b, x, y);
            return y + tinggi;
        };
        g.fillStyle = "#14235c";
        g.strokeStyle = "#14235c";
        g.lineWidth = 3.2;
        let y = 290;
        if (d.salam) {
            g.font = '600 62px kleeOne, cursive';
            baris("Satu tahun jadi satu buku, dan ini bukumu buat " + tahunIni() + ".", 96, 226, w - 160, 3, 82);
            baris("Cuma kamu yang bisa baca, kecuali kamu bagikan.", 96, 510, w - 160, 3, 82);
            tS.needsUpdate = true;
            return;
        }
        if (d.e.title) {
            for (const u of [74, 68, 62]) {
                g.font = `600 ${u}px kleeOne, cursive`;
                if (g.measureText(d.e.title).width <= w - 150)
                    break;
            }
            y = baris(d.e.title, 96, y, w - 150, 2, 80) + 14;
        }
        g.font = '600 60px kleeOne, cursive';
        baris(plain(d.e.html), 96, y, w - 160, Math.max(1, Math.floor((h - 40 - y) / 78) + 1), 78);
        tS.needsUpdate = true;
    };
    S.gambar();
    const v = new T.Vector3();
    const e = new T.Euler();
    const qa = new T.Quaternion();
    const RATA = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
    /* letak: "buku" di atas buku tahun lalu, "halaman" di halaman kanan yang kosong, "bawah" di bagian bawah halaman hari ini, "depan" di depan buku, "samping" di meja dekat papan ketik, null disembunyikan */
    S.langkah = (dt, diam, buku, letak) => {
        if (!S.data || !letak && !S.pos)
            return false;
        if (!letak) {
            const g = mesh.visible;
            mesh.visible = false;
            S.pos = null;
            return g;
        }
        const lahir = !S.pos;
        let r;
        if (letak === "halaman") {
            v.set(PW * .545, .026, buku.zTulis + .0016);
            buku.grup.localToWorld(v);
            r = -.045;
        }
        else if (letak === "buku") {
            v.set(DI_SAMPING.x - .008, DI_SAMPING.y + TINGGI_BUKU + .0024, DI_SAMPING.z + .078);
            r = .03;
        }
        else if (letak === "bawah") {
            v.set(PW * .5 * S.sisi, PH * (.5 - S.yBawah / UKUR.hh) - SH * .5 - .006, buku.zPuncak(S.sisi) + .0012);
            buku.grup.localToWorld(v);
            r = .03;
        }
        else if (letak === "depan") {
            v.set(DI_MEJA.x + S.sisi * PW * .5, .7522, .6965);
            r = .035;
        }
        else {
            v.set(-2.036, .7575, .560);
            r = -.16;
        }
        const lama = S.pos ||= v.clone();
        const x0 = lama.x;
        const z0 = lama.z;
        const y0 = lama.y;
        const a0 = S.angkat;
        const l = diam || lahir ? 1e4 : 6.5;
        const jauh = Math.hypot(v.x - lama.x, v.z - lama.z);
        lama.x = kejar(lama.x, v.x, l, dt);
        lama.z = kejar(lama.z, v.z, l, dt);
        lama.y = kejar(lama.y, v.y + jepit(jauh * .28, 0, .03), diam || lahir ? 1e4 : 11, dt);
        S.putar = kejar(S.putar, r, l, dt);
        S.angkat = kejar(S.angkat, S.disorot ? 1 : 0, diam ? 1e4 : 11, dt);
        if (S.angkat < .002)
            S.angkat = 0;
        const ada = letak !== null && (buku.p > .05 || letak !== "halaman" && letak !== "bawah");
        const ganti = ada !== mesh.visible;
        mesh.visible = ada;
        mesh.position.copy(lama);
        const du = letak === "buku" && S.dudukan ? S.dudukan.angkat * .006 : 0;
        const naik = du !== S.du;
        S.du = du;
        mesh.position.y += S.angkat * .007 + du;
        mesh.quaternion.setFromEuler(e.set(0, S.putar, 0)).multiply(RATA).multiply(qa.setFromEuler(e.set(S.angkat * .05, 0, 0)));
        return ganti || naik || Math.abs(lama.x - x0) + Math.abs(lama.z - z0) + Math.abs(lama.y - y0) > 1e-6 || a0 !== S.angkat;
    };
    return { selip: S };
}
