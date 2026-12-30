/* Buku tahunan 3D. Koordinat buku: X dari jilid ke tepi kanan, Y ke atas halaman, Z keluar dari halaman. Terbuka rata, lipatannya di X=0. */
import * as T from "three";
import { Naskah, UKUR } from "./naskah.js";
import { sampul, bulanTerisi, jepit, campur, lentur, kejar } from "./alat.js";
export const PW = .1733, PH = .242; /* ukuran halaman */
const HX = .011, TB = .0032, TK = .0156, SEG = 22, PI = Math.PI; /* setengah jilid, tebal papan, tebal kertas */
/* DI_SAMPING: tempat buku tahun lalu tergeletak tertutup, di kanan jurnal */
export const TINGGI_BUKU = TB * 2 + TK;
/* DI_SAMPING: tempat buku tahun lalu tergeletak tertutup, di kanan jurnal */
export const DI_MEJA = new T.Vector3(-2.355, .7515, .515);
/* DI_SAMPING: tempat buku tahun lalu tergeletak tertutup, di kanan jurnal */
export const DI_SAMPING = new T.Vector3(-2.068, .7515, .510);
/* DI_SAMPING: tempat buku tahun lalu tergeletak tertutup, di kanan jurnal */
export const RAK = { x: -.0790, y: .7925, miring: -14 * PI / 180, z0: 2.02, jarak: .208 };
const SUDUT_MEJA = new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, 0));
const SUDUT_RAK = new T.Quaternion().setFromEuler(new T.Euler(0, -PI / 2, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(RAK.miring, 0, 0)));
const SUDUT_SAMPING = new T.Quaternion().setFromEuler(new T.Euler(0, -.045, 0)).multiply(SUDUT_MEJA);
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
let bacaTenang = null;
export function bikinRakBuku(kamar, adegan, ren) {
    const aniso = Math.min(8, ren.capabilities.getMaxAnisotropy());
    const tekstur = (c, warna = true) => {
        const t = new T.CanvasTexture(c);
        if (warna)
            t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = aniso;
        return t;
    };
    const kanvas = (w, h) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        return [c, c.getContext("2d")];
    };
    const baca = bacaTenang = { malam: { value: 0 }, uBaca: { value: 0 }, uKertas: { value: new T.Color(1, 1, 1) } };
    const KERTAS = {
        seragam: baca, tembus: .22, tajam: -.9, kepalaF: "uniform float uBaca; uniform vec3 uKertas;", terakhir: "outgoingLight = mix(outgoingLight, diffuseColor.rgb * uKertas * (.55 + .45 * clamp(dot(outgoingLight, vec3(.33)) / max(dot(diffuseColor.rgb * uKertas, vec3(.33)), .001), 0., 1.25)), uBaca);"
    };
    /* Papan sampul dan jilid dari Blender, diputar ke koordinat buku */
    const putarX = new T.Matrix4().makeRotationX(PI / 2);
    const gP = kamar.sampul.geometri.clone().applyMatrix4(putarX).scale(.955, 1, 1);
    const gD = gP.clone().applyMatrix4(new T.Matrix4().makeRotationX(PI));
    const gJ = kamar.punggung.geometri.clone().applyMatrix4(putarX).scale(HX * 2 / .030, 1, 1);
    const normalSampul = kamar.sampul.bahan.normalMap;
    /* Garis tipis tepi kertas */
    const [kT, gT] = kanvas(8, 128);
    for (let y = 0; y < 128; y++) {
        const v = 214 + Math.sin(y * 1.9) * 16 + (y * 7919 % 13) - 6;
        gT.fillStyle = `rgb(${v},${v - 4},${v - 13})`;
        gT.fillRect(0, y, 8, 1);
    }
    const tT = tekstur(kT);
    tT.wrapS = tT.wrapT = T.RepeatWrapping;
    const mTepi = kamar.gerak(new T.MeshStandardMaterial({ map: tT, roughness: .9 }), KERTAS, "kertas");
    const halamanBahan = sisi => kamar.gerak(new T.MeshStandardMaterial({ color: "#fff", roughness: .82, side: sisi }), KERTAS, "kertas");
    function gambarSampul(t) {
        const w = 1024;
        const warna = new T.Color(sampul(t));
        const [c, g] = kanvas(w, w);
        const [b, h] = kanvas(w, w);
        const isi = bulanTerisi(t);
        g.fillStyle = sampul(t);
        g.fillRect(0, 0, w, w);
        h.fillStyle = "rgb(255,205,0)";
        h.fillRect(0, 0, w, w);
        {
            const d = g.getImageData(0, 0, w, w);
            const p = d.data;
            for (let i = 0, y = 0; y < w; y++) {
                for (let x = 0; x < w; x++, i += 4) {
                    const k = 1 + ((x >> 1) + (y >> 1) & 1 ? .055 : -.045) + ((x * 73856093 ^ y * 19349663) >>> 0) % 100 / 100 * .09 - .045;
                    p[i] *= k;
                    p[i + 1] *= k;
                    p[i + 2] *= k;
                }
            }
            g.putImageData(d, 0, 0);
        }
        const emas = f => {
            for (const [k, s] of [[g, "#fff0c4"], [h, "rgb(255,96,96)"]]) {
                k.fillStyle = k.strokeStyle = s;
                f(k);
            }
        }; /* meter di sampul ke piksel; sampul depan dibaca terbalik tegak */
        const hx = x => (x - .004) / .1765 * .84 * w;
        const hy = y => (y + .126) / .252 * w;
        emas(k => {
            k.save();
            k.translate(0, w);
            k.scale(1, -1);
            k.textAlign = "center";
            const cx = hx(.0965); /* piksel melebar dibanding tinggi */
            const sx = .84 / .1765 * .252;
            k.save();
            k.translate(cx, hy(-.030));
            k.scale(sx, 1);
            k.font = "600 200px besley, Georgia, serif";
            k.fillText(t, 0, 0);
            k.font = "600 88px besley, Georgia, serif";
            k.fillText("Jurnal", 0, -196);
            k.restore();
            for (let i = 0; i < 12; i++) {
                k.beginPath();
                k.ellipse(cx + (i - 5.5) * 34 * sx, hy(.004), 8.5 * sx, 8.5, 0, 0, 7);
                k.lineWidth = 3;
                if (isi.has(i)) {
                    k.fill();
                }
                else {
                    k.stroke();
                }
            }
            k.restore();
            k.save();
            k.translate(.93 * w, .5 * w);
            k.scale(.14 / .030 * .252 * (.030 / (HX * 2)), 1);
            k.textAlign = "center";
            k.font = "600 40px besley, Georgia, serif";
            k.rotate(PI / 2);
            k.fillText(t, 0, 14);
            k.restore();
        });
        const map = tekstur(c);
        const orm = tekstur(b, false);
        for (const x of [map, orm]) {
            x.flipY = false;
        }
        void warna;
        return kamar.gerak(new T.MeshStandardMaterial({
            color: new T.Color(1.9, 1.9, 1.9), map, normalMap: normalSampul, normalScale: new T.Vector2(1, 1), roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1
        }), {}, "sampul");
    }
    /* Jala bidang melengkung: dua baris titik, letaknya dihitung dari kurva */
    const jalaHalaman = kiri => {
        const n = SEG + 1;
        const g = new T.BufferGeometry();
        const uv = new Float32Array(n * 4);
        const ix = [];
        for (let i = 0; i < n; i++) {
            const a = (i / SEG) ** 1.35;
            const x = kiri ? 1 - a : a;
            uv.set([x, 0], i * 2);
            uv.set([x, 1], (i + n) * 2);
            if (i < SEG) {
                ix.push(...kiri ? [i, i + n, i + 1, i + 1, i + n, i + n + 1] : [i, i + 1, i + n, i + 1, i + n + 1, i + n]);
            }
        }
        g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 6), 3));
        g.setAttribute("normal", new T.BufferAttribute(new Float32Array(n * 6), 3));
        g.setAttribute("uv", new T.BufferAttribute(uv, 2));
        g.setIndex(ix);
        return g;
    };
    const isiJala = (g, X, Z, arah) => {
        const n = SEG + 1;
        const p = g.attributes.position.array;
        const q = g.attributes.normal.array;
        for (let i = 0; i < n; i++) {
            const a = Math.max(0, i - 1);
            const b = Math.min(SEG, i + 1);
            const dx = (X[b] - X[a]) * arah;
            const dz = (Z[b] - Z[a]) * arah;
            const l = Math.hypot(dx, dz) || 1;
            for (const [o, y] of [[i, -PH / 2], [i + n, PH / 2]]) {
                p[o * 3] = X[i];
                p[o * 3 + 1] = y;
                p[o * 3 + 2] = Z[i];
                q[o * 3] = -dz / l;
                q[o * 3 + 1] = 0;
                q[o * 3 + 2] = dx / l;
            }
        }
        g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    };
    /* Tepi blok kertas: depan, atas, bawah */
    const jalaTepi = () => {
        const n = SEG + 1;
        const g = new T.BufferGeometry();
        const jml = n * 4 + 4;
        const ix = [];
        for (const o of [0, n * 2]) {
            for (let i = 0; i < SEG; i++) {
                ix.push(o + i, o + i + 1, o + i + n, o + i + 1, o + i + n + 1, o + i + n);
            }
        }
        const f = n * 4;
        ix.push(f, f + 1, f + 2, f + 1, f + 3, f + 2);
        g.setAttribute("position", new T.BufferAttribute(new Float32Array(jml * 3), 3));
        g.setAttribute("normal", new T.BufferAttribute(new Float32Array(jml * 3), 3));
        g.setAttribute("uv", new T.BufferAttribute(new Float32Array(jml * 2), 2));
        g.setIndex(ix);
        return g;
    };
    const isiTepi = (g, X, Z, X0, Z0, nx, nz) => {
        const n = SEG + 1;
        const p = g.attributes.position.array;
        const q = g.attributes.normal.array;
        const w = g.attributes.uv.array;
        const titik = (o, x, y, z, a, b, c, t) => {
            p.set([x, y, z], o * 3);
            q.set([a, b, c], o * 3);
            w.set([0, t], o * 2);
        };
        for (let i = 0; i < n; i++) {
            const t = Math.hypot(X[i] - X0[i], Z[i] - Z0[i]) / .0052;
            for (const [o, y, s] of [[0, PH / 2, 1], [n * 2, -PH / 2, -1]]) {
                titik(o + i, X0[i], y, Z0[i], 0, s, 0, 0);
                titik(o + i + n, X[i], y, Z[i], 0, s, 0, t);
            }
        }
        const f = n * 4;
        const e = SEG;
        const t = Math.hypot(X[e] - X0[e], Z[e] - Z0[e]) / .0052;
        titik(f, X0[e], -PH / 2, Z0[e], nx, 0, nz, 0);
        titik(f + 1, X0[e], PH / 2, Z0[e], nx, 0, nz, 0);
        titik(f + 2, X[e], -PH / 2, Z[e], nx, 0, nz, t);
        titik(f + 3, X[e], PH / 2, Z[e], nx, 0, nz, t);
        for (const a of ["position", "normal", "uv"]) {
            g.attributes[a].needsUpdate = true;
        }
    };
    const mTepiDua = mTepi;
    mTepiDua.side = T.DoubleSide;
    const X = new Float32Array(SEG + 1);
    const Z = new Float32Array(SEG + 1);
    const X0 = new Float32Array(SEG + 1);
    const Z0 = new Float32Array(SEG + 1);
    const v0 = new T.Vector3();
    const q0 = new T.Quaternion();
    const vM = new T.Vector3();
    const qM = new T.Quaternion();
    class Buku {
        constructor(tahun) {
            this.tahun = tahun;
            this.naskah = new Naskah(tahun);
            this.naskah.lapis = "#" + new T.Color(sampul(tahun)).lerp(new T.Color("#f0efe6"), .42).getHexString();
            const g = this.grup = new T.Group();
            this.t = this.tl = 0;
            this.p = this.pl = 0;
            this.f = 0;
            this.rata = 0;
            this.meja = this.samping = false;
            this.sm = this.sml = 0;
            this.angkat = 0;
            this.slot = 0;
            this.zSlot = null;
            this.s = 0;
            this.tuju = 0;
            this.lembar = [];
            this.kotor = true;
            const m = this.bahan = gambarSampul(tahun);
            this.belakang = new T.Mesh(gP, m);
            this.depan = new T.Mesh(gD, m);
            this.jilid = new T.Mesh(gJ, m);
            this.kanan = new T.Mesh(jalaHalaman(false), halamanBahan(T.FrontSide));
            this.kiri = new T.Mesh(jalaHalaman(true), halamanBahan(T.FrontSide));
            this.tepiKn = new T.Mesh(jalaTepi(), mTepiDua);
            this.tepiKr = new T.Mesh(jalaTepi(), mTepiDua);
            g.add(this.belakang, this.depan, this.jilid, this.kanan, this.kiri, this.tepiKn, this.tepiKr);
            /* Pembatas bulan */
            this.lidah = [];
            this.kLidah = kanvas(512, 256);
            this.tLidah = tekstur(this.kLidah[0]);
            const mL = kamar.gerak(new T.MeshStandardMaterial({ map: this.tLidah, roughness: .8, side: T.DoubleSide }), KERTAS, "kertas");
            this.gLidah = new T.Group();
            g.add(this.gLidah);
            for (let i = 0; i < 12; i++) {
                const w = .0228;
                const t = .0165;
                const ge = new T.PlaneGeometry(w, t);
                const uv = ge.attributes.uv;
                const a = i % 4;
                const b = i / 4 | 0;
                for (let j = 0; j < 4; j++) {
                    uv.setXY(j, (a + uv.getX(j)) / 4, 1 - (b + 1 - uv.getY(j)) / 3);
                }
                const ms = new T.Mesh(ge, mL);
                ms.userData = { i, w: 0, arah: 0, y: PH / 2 - .0165 - i * .0189 };
                this.gLidah.add(ms);
                this.lidah.push(ms);
            }
            g.traverse(o => {
                if (o.isMesh)
                    o.castShadow = o.receiveShadow = true;
            });
            this.noda = kamar.bercak(.18, .036, .0);
            this.noda2 = kamar.bercak(.36, .252, 0);
            adegan.add(g, this.noda, this.noda2);
        }
        /* ---------- Isi ---------- */
        muat(q = "") {
            this.naskah.susun(q);
            this.lidahKini = -1;
            this.kotor = true;
            this.pasang();
        }
        get maks() {
            return this.naskah.jumlah / 2 - 1;
        }
        tex(k, polos) {
            const s = this.naskah.halaman(k, polos);
            if (!s.tekstur) {
                s.tekstur = tekstur(s.c);
                s.v = s.versi;
            }
            if (s.v !== s.versi) {
                s.v = s.versi;
                s.tekstur.needsUpdate = true;
            }
            return s.tekstur;
        }
        taruh(mesh, k, polos) {
            const t = this.tex(jepit(k, 0, this.naskah.jumlah - 1), polos);
            if (mesh.material.map !== t) {
                const kosong = !mesh.material.map;
                mesh.material.map = t;
                if (kosong)
                    mesh.material.needsUpdate = true;
            }
        }
        pasang() {
            if (!this.naskah.kata)
                return;
            const a = this.lembar.length ? Math.min(...this.lembar.map(l => l.dari)) : this.s;
            const b = this.lembar.length ? Math.max(...this.lembar.map(l => l.ke)) : this.s;
            this.taruh(this.kiri, a * 2, this.polos && !this.lembar.length);
            this.taruh(this.kanan, b * 2 + 1, this.polos && !this.lembar.length);
            this.gambarLidah();
        }
        gambarLidah() {
            const kini = this.bulanKini();
            const sidik = kini.join();
            if (sidik === this.lidahKini)
                return;
            this.lidahKini = sidik;
            const [c, g] = this.kLidah;
            const dasar = new T.Color(sampul(this.tahun)).lerp(new T.Color("#e9e6d6"), .74);
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.font = '600 46px albertSans, sans-serif';
            for (const l of this.lidah) {
                const i = l.userData.i;
                const x = i % 4 * 128;
                const y = (i / 4 | 0) * 85.33;
                const b = this.naskah.bulan.find(b => b.b === i);
                l.visible = !!b;
                l.userData.k = b?.k;
                g.fillStyle = kini.includes(i) ? "#cf5a24" : "#" + dasar.getHexString();
                g.fillRect(x, y, 128, 86);
                g.fillStyle = kini.includes(i) ? "#fff" : "#1f3329";
                g.fillText(BULAN[i], x + 64, y + 45);
            }
            void c;
            this.tLidah.needsUpdate = true;
        }
        /* Bulan di halaman yang terbuka: kiri dan kanan bisa beda */
        bulanDi(k) {
            let r = null;
            for (const b of this.naskah.bulan || []) {
                if (b.k <= k)
                    r = b.b;
            }
            return r;
        }
        bulanKini() {
            return [...new Set([this.bulanDi(this.tuju * 2), this.bulanDi(this.tuju * 2 + 1)])].filter(b => b !== null);
        }
        /* ---------- Membalik halaman ---------- */
        keLembar(s, langsung) {
            s = jepit(Math.round(s), 0, this.maks);
            this.tuju = s;
            if (langsung) {
                this.buangLembar();
                this.s = s;
                this.pasang();
            }
            this.kotor = true;
        }
        ambilLembar(dari, ke, urut, muka, balik) {
            let l = Buku.gudang.pop();
            if (!l) {
                const g = jalaHalaman(false);
                const h = new T.BufferGeometry();
                h.setAttribute("position", g.attributes.position);
                h.setAttribute("normal", g.attributes.normal);
                h.setIndex(g.index);
                const uv = g.attributes.uv.clone();
                for (let i = 0; i < uv.count; i++) {
                    uv.setX(i, 1 - uv.getX(i));
                }
                h.setAttribute("uv", uv);
                l = { g, a: new T.Mesh(g, halamanBahan(T.FrontSide)), b: new T.Mesh(h, halamanBahan(T.BackSide)) };
                l.a.receiveShadow = l.b.receiveShadow = l.a.castShadow = true;
                l.a.frustumCulled = l.b.frustumCulled = false;
            }
            Object.assign(l, { dari, ke, urut, q: 0, v: 0, tunda: 0, tarik: false });
            this.grup.add(l.a, l.b);
            this.taruh(l.a, muka);
            this.taruh(l.b, balik);
            this.lembar.push(l);
            return l;
        }
        buangLembar() {
            for (const l of this.lembar) {
                l.a.removeFromParent();
                l.b.removeFromParent();
                Buku.gudang.push(l);
            }
            this.lembar = [];
        }
        mulaiBalik() {
            const a = this.s;
            const b = this.tuju;
            const maju = b > a;
            const lo = Math.min(a, b);
            const hi = Math.max(a, b);
            const n = Math.min(hi - lo, 4);
            const batas = Array.from({ length: n + 1 }, (_, i) => Math.round(campur(lo, hi, i / n)));
            for (let i = 0; i < n; i++) {
                const l = this.ambilLembar(batas[i], batas[i + 1], i, i ? batas[i] * 2 + 1 : lo * 2 + 1, i === n - 1 ? hi * 2 : batas[i + 1] * 2);
                l.maju = maju;
                l.q = maju ? 0 : 1;
                l.tj = maju ? 1 : 0;
                l.tunda = (maju ? i : n - 1 - i) * .085;
                l.t = 0;
                l.lama = n > 1 ? .62 : .72;
                l.q0 = l.q;
            }
            this.s = b;
            this.pasang();
        }
        /* Halaman ditarik dengan jari: arah 1 membuka ke depan, -1 ke belakang */
        pegang(arah) {
            if (this.lembar.length)
                return null;
            const k = this.s + (arah > 0 ? 0 : -1);
            if (k < 0 || k + 1 > this.maks)
                return null;
            const l = this.ambilLembar(k, k + 1, 0, k * 2 + 1, k * 2 + 2);
            l.tarik = true;
            l.q = l.tq = arah > 0 ? 0 : 1;
            l.asal = this.s;
            this.pasang();
            return l;
        }
        lepas(l, tuju) {
            l.tarik = false;
            l.tj = tuju;
            l.t = 0;
            l.tunda = 0;
            l.q0 = l.q;
            l.lama = .2 + .42 * Math.abs(tuju - l.q);
            this.s = this.tuju = tuju ? l.ke : l.dari;
        }
        /* ---------- Bentuk ---------- */
        kurva(kiri, tanpaTebal) {
            const p = this.pe;
            const f = this.f;
            const t = campur(kiri ? f * TK : (1 - f) * TK, campur(.0028 + .0092 * (kiri ? f : 1 - f), .0074, this.rata), p);
            const s0 = campur(.0012, -HX, p);
            const s1 = campur(.1650, PW - HX, p);
            const al = PI * this.aD;
            const cL = Math.cos(al);
            const sL = Math.sin(al);
            const Lx = this.Lx;
            const Lz = this.Lz;
            for (let i = 0; i <= SEG; i++) {
                const u = (i / SEG) ** 1.35;
                const s = campur(s0, s1, u);
                const g = campur(1, 1 - (1 - Math.min(u * PW / .026, 1)) ** 3, p);
                const n = TB + (tanpaTebal ? 0 : t * g + p * (1 - this.rata) * .0014 * Math.sin(PI * u));
                if (kiri) {
                    X[i] = Lx + s * cL + n * sL;
                    Z[i] = Lz + s * sL - n * cL;
                }
                else {
                    X[i] = HX + s;
                    Z[i] = n;
                }
            }
        }
        bentuk() {
            const p = this.pe = lentur(this.p);
            const fi = PI / 2 * (1 + p);
            this.aD = p;
            this.Lx = HX + HX * 2 * Math.cos(fi);
            this.Lz = HX * 2 * Math.sin(fi);
            this.belakang.position.set(HX, 0, 0);
            this.jilid.position.set((HX + this.Lx) / 2, 0, this.Lz / 2);
            this.jilid.rotation.y = PI - fi;
            this.depan.position.set(this.Lx, 0, this.Lz);
            this.depan.rotation.y = -PI * p;
            const al = PI * p;
            for (const kiri of [false, true]) {
                this.kurva(kiri, true);
                X0.set(X);
                Z0.set(Z);
                this.kurva(kiri);
                isiJala((kiri ? this.kiri : this.kanan).geometry, X, Z, kiri ? -1 : 1);
                isiTepi((kiri ? this.tepiKr : this.tepiKn).geometry, X, Z, X0, Z0, kiri ? Math.cos(al) : 1, kiri ? Math.sin(al) : 0);
                if (kiri) {
                    this.zKr = Z.slice();
                }
                else {
                    this.zKn = Z.slice();
                }
            }
            for (const l of this.lembar) {
                this.lengkung(l);
            }
            this.gLidah.visible = this.p > .9;
            for (const l of this.lidah) {
                const d = l.userData;
                const a = PI * d.w;
                const r = PW + .0088;
                const z = campur(this.zKn[SEG], this.zKr[SEG], d.w);
                l.position.set(r * Math.cos(a), d.y, z - .0004 + Math.sin(a) * .05);
                l.rotation.y = -a;
                if (d.w > .5)
                    l.rotation.y = PI - a;
            }
            for (const m of [this.kanan, this.kiri, this.tepiKn, this.tepiKr]) {
                m.geometry.computeBoundingSphere();
            }
        }
        lengkung(l) {
            const q = l.q;
            const k = Math.sin(2 * PI * q) * 1.05 + (l.vq || 0) * -.10 * Math.sin(PI * q);
            const n = this.lembar.length;
            const naik = .00022 * campur(n - l.urut, l.urut + 1, q);
            let x = 0, z = 0;
            for (let i = 0; i <= SEG; i++) {
                const u = (i / SEG) ** 1.35;
                const a = jepit(PI * q + k * (u - .42), 0, PI);
                if (i) {
                    const ds = PW * (u - ((i - 1) / SEG) ** 1.35);
                    x += Math.cos(a) * ds;
                    z += Math.sin(a) * ds;
                }
                X[i] = x;
                Z[i] = z + campur(this.zKn[i], this.zKr[i], q) + naik;
            }
            isiJala(l.g, X, Z, 1);
        }
        /* ---------- Gerak tiap bingkai ---------- */
        langkah(dt, diam, mejaKosong) {
            let gerak = this.kotor;
            this.kotor = false;
            const a = [this.t, this.p, this.f, this.rata, this.angkat, this.sm];
            const tp = this.meja && this.tl >= 1 && this.sml <= 0 ? 1 : 0;
            if (diam) {
                this.tl = +(this.meja || this.samping);
                this.pl = +this.meja;
                this.sml = +(this.samping && !this.meja);
            }
            else if (!this.meja) {
                this.pl = Math.max(0, this.pl - dt / .62);
                if (this.tl <= 0)
                    this.sml = +this.samping;
                if (this.pl < .12) {
                    this.tl = jepit(this.tl + (this.samping ? dt : -dt) / .95, 0, 1);
                    if (this.samping && this.tl >= 1)
                        this.sml = Math.min(1, this.sml + dt / .75);
                }
            }
            else {
                if (this.tl <= 0)
                    this.sml = 0;
                if (mejaKosong) {
                    this.tl = Math.min(1, this.tl + dt / .95);
                    this.sml = Math.max(0, this.sml - dt / .75);
                }
                if (tp && !this.tahan)
                    this.pl = Math.min(1, this.pl + dt / (this.pelan || .85));
            }
            this.t = lentur(this.tl);
            this.p = this.pl;
            this.sm = lentur(this.sml);
            this.bahan.color.setScalar(campur(campur(1.9, 4.6, bacaTenang.malam.value), .62, this.t)); /* di rak membelakangi jendela, di meja kena lampu */
            const siap = this.pl >= 1;
            if (siap && !this.lembar.length && this.tuju !== this.s) {
                if (diam) {
                    this.s = this.tuju;
                    this.pasang();
                }
                else {
                    this.mulaiBalik();
                }
                gerak = true;
            }
            for (const l of this.lembar) {
                gerak = true;
                const q = l.q;
                if (l.tarik) {
                    l.q = kejar(l.q, l.tq, 26, dt);
                }
                else {
                    l.tunda -= dt;
                    if (l.tunda <= 0) {
                        l.t = Math.min(1, l.t + dt / l.lama);
                        const e = l.t;
                        l.q = campur(l.q0, l.tj, l.q0 === 0 || l.q0 === 1 ? e * e * (3 - 2 * e) : 1 - (1 - e) ** 2.2);
                    }
                }
                l.vq = kejar(l.vq || 0, (l.q - q) / Math.max(dt, .004), 14, dt);
            }
            if (this.lembar.length && this.lembar.every(l => !l.tarik && l.t >= 1)) {
                this.buangLembar();
                this.pasang();
            }
            const sMaju = this.lembar.length ? this.lembar.reduce((m, l) => m + l.q * (l.ke - l.dari), Math.min(...this.lembar.map(l => l.dari))) : this.s;
            this.f = campur(.06, .94, this.naskah.kata ? sMaju / Math.max(1, this.maks) : 0);
            for (const l of this.lidah) {
                if (l.visible) {
                    const d = l.userData;
                    const tj = d.k <= this.tuju * 2 + 1 ? 1 : 0;
                    if (d.w !== tj) {
                        gerak = true;
                        d.w = diam || this.p < 1 ? tj : d.w + Math.sign(tj - d.w) * Math.min(Math.abs(tj - d.w), dt / .55);
                    }
                }
            }
            const tr = this.menulis ? 1 : bacaTenang.uBaca.value > .4 && this.meja ? .55 : 0;
            this.rata = diam ? tr : Math.abs(tr - this.rata) < .002 ? tr : kejar(this.rata, tr, 9, dt);
            this.angkat = kejar(this.angkat, this.disorot && !this.meja ? 1 : 0, diam ? 1e4 : 11, dt);
            if (this.angkat < .001)
                this.angkat = 0;
            if (this.zSlot == null)
                this.zSlot = this.slot;
            if (Math.abs(this.slot - this.zSlot) > .0005) {
                this.zSlot = diam ? this.slot : kejar(this.zSlot, this.slot, 6, dt);
                gerak = true;
            }
            gerak ||= [this.t, this.p, this.f, this.rata, this.angkat, this.sm].some((v, i) => v !== a[i]);
            if (!gerak)
                return false;
            const t = this.t, g = this.grup, pusat = .0968;
            qM.copy(SUDUT_MEJA).slerp(SUDUT_SAMPING, this.sm);
            vM.copy(DI_MEJA).lerp(DI_SAMPING, this.sm);
            vM.y += Math.sin(PI * this.sm) * .055 + this.angkat * .006 * this.sm;
            q0.copy(SUDUT_RAK).slerp(qM, lentur(jepit(t * 1.15 - .05, 0, 1)));
            g.quaternion.copy(q0);
            v0.set(RAK.x - this.angkat * .030, RAK.y + this.angkat * .012, this.zSlot).lerp(vM, t);
            const li = Math.sin(PI * t);
            v0.y += li * .42;
            v0.z += li * .10;
            g.position.copy(v0);
            if (t < 1 || this.p < 1) {
                X0[0] = pusat * campur(1, 1 - this.pe, 1);
                void X0;
                g.position.addScaledVector(v0.set(1, 0, 0).applyQuaternion(q0), -pusat * (1 - lentur(this.p)));
            }
            this.bentuk();
            const m = this.noda.material;
            m.opacity = .62 * (1 - jepit(t * 5, 0, 1)) * (1 - this.angkat * .4);
            this.noda.visible = m.opacity > .01;
            this.noda.rotation.z = PI / 2;
            this.noda.position.set(-.118 - this.angkat * .02, .6712, this.zSlot);
            const m2 = this.noda2.material;
            const e = lentur(this.p);
            m2.opacity = .55 * jepit((t - .8) * 5, 0, 1);
            this.noda2.visible = m2.opacity > .01;
            this.noda2.scale.x = campur(.52, 1, e);
            m2.opacity *= 1 - Math.sin(PI * this.sm);
            this.noda2.position.set(vM.x, .7507, vM.z);
            return true;
        }
        buang() {
            this.grup.removeFromParent();
            this.noda.removeFromParent();
            this.noda2.removeFromParent();
        }
        /* Titik tertinggi halaman kiri atau kanan, supaya benda di atasnya nggak tertembus lengkung kertas */
        zPuncak(sisi) {
            const z = sisi < 0 ? this.zKr : this.zKn;
            return z ? Math.max(...z) : .01;
        }
        /* Titik di bidang halaman, dalam koordinat buku */
        get zTulis() {
            return campur((this.zKn?.[14] ?? .01), .5 * ((this.zKn?.[14] ?? .01) + (this.zKr?.[14] ?? .01)), this.rata);
        }
    }
    Buku.gudang = [];
    return {
        Buku, baca, bahanKertas: (map, side) => kamar.gerak(new T.MeshStandardMaterial({ map, roughness: .85, side }), KERTAS, "kertas"), kePiksel: x => ({ k: x < 0 ? 0 : 1, px: (x < 0 ? x + PW : x) / PW * UKUR.hw })
    };
}
