/* Kamar miniatur: model dari Blender, cahaya bake sore dan malam, pantulan, lantai luar yang mengilap, bunga splat, layar komputer.
   Satuan meter, y ke atas. Tembok meja di z=0, tembok jendela di x=0, ruangnya melebar ke -x dan +z. */
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { SSR_GLSL } from "./pasca.js";
import { muatSplat } from "./splat.js";
import { gelap } from "./alat.js";
const JANGKAU = 14; /* jangkauan HDR peta cahaya */
const u = v => ({ value: v });
export const TOMBOL = ["Esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "PrtSc", "ScrLk", "Pause", "`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "Backspace", "Ins", "Home", "PgUp", "Num", "N/", "N*", "N-", "Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\", "Del", "End", "PgDn", "N7", "N8", "N9", "N+", "Caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "Enter", "N4", "N5", "N6", "Shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "ShiftR", "Up", "N1", "N2", "N3", "NEnter", "Ctrl", "Win", "Alt", "Space", "AltR", "WinR", "Menu", "CtrlR", "Left", "Down", "Right", "N0", "N."];
/* Pantulan bersama: foto keliling dari tengah ruang dan dari atas meja, dicampur menurut suasana dan letak benda */
const PANTUL = `
uniform samplerCube uRuangMalam, uMejaSore, uMejaMalam; uniform float uMalam; varying vec3 vDunia;
vec3 ruang(vec3 d, float lod) { return mix(textureLod(envMap, d, lod).rgb, textureLod(uRuangMalam, d, lod).rgb, uMalam); }
vec3 meja(vec3 d, float lod) { return mix(textureLod(uMejaSore, d, lod).rgb, textureLod(uMejaMalam, d, lod).rgb, uMalam); }
vec3 kotakin(vec3 P, vec3 R, vec3 C) { vec3 a = (vec3(0., 2.55, 3.6) - P) / R, b = (vec3(-3.6, 0., 0.) - P) / R, m = max(a, b); return normalize(P + R * max(min(min(m.x, m.y), m.z), 0.) - C); }
const vec3 CR = vec3(-1.85, 1.15, 1.95), CM = vec3(-2.34, .93, .50);`;
const ASET = "/book/v1/"; /* isinya disimpan setahun di browser, jadi kalau ada berkas yang berubah foldernya harus baru */
export async function muatKamar(ren, adegan, pasca, mutu, kabar = () => {
}) {
    const nC = mutu > 1 ? 16 : 8;
    T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replace(/shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample\( 0, 5, phi \)[\s\S]*?\) \* 0\.2;/, `shadow = 0.; for (int i = 0; i < ${nC}; i++) shadow += texture(shadowMap, vec3(shadowCoord.xy + vogelDiskSample(i, ${nC}, phi) * radius, shadowCoord.z)); shadow /= ${nC}.;`);
    const dasar = ASET;
    const manajer = new T.LoadingManager();
    /* Kemajuan dihitung dari byte berkas pembuka, bukan dari jumlah berkas */
    const terima = {};
    let bobot = 1.8e6;
    const catat = n => ev => {
        terima[n] = ev.loaded;
        kabar(Math.min(1, Object.values(terima).reduce((a, b) => a + b, 0) / bobot));
    };
    const ktx = new KTX2Loader(manajer).setTranscoderPath(dasar + "basis/").detectSupport(ren);
    const gltf = new GLTFLoader(manajer).setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder);
    const hdr = new HDRLoader(manajer);
    const gbr = new T.TextureLoader(manajer);
    const lapis = async (n) => {
        const g = await gltf.loadAsync(`${dasar}${n}.glb`, catat(n));
        let m;
        g.scene.traverse(o => {
            m ||= o.material;
        });
        const p = m.map;
        p.repeat.set(1, 1);
        p.offset.set(0, 0);
        p.rotation = 0;
        return p;
    };
    const pant = async (n) => {
        const j = await fetch(`${dasar}pantul-${n}.hdrz`);
        if (!j.ok)
            throw new Error(`Pantulan ${n} gagal dimuat`);
        const d = hdr.parse(await new Response(j.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
        const t = new T.DataTexture(d.data, d.width, d.height, T.RGBAFormat, d.type);
        t.colorSpace = T.LinearSRGBColorSpace;
        t.minFilter = t.magFilter = T.LinearFilter;
        t.flipY = true;
        t.needsUpdate = true;
        t.mapping = T.EquirectangularReflectionMapping;
        const p = new T.PMREMGenerator(ren);
        const r = p.fromEquirectangular(t).texture;
        t.dispose();
        return r;
    };
    const palet = async (n, warna) => {
        const t = await gbr.loadAsync(`${dasar}palet-${n}.png`);
        t.flipY = false;
        t.magFilter = t.minFilter = T.NearestFilter;
        t.generateMipmaps = false;
        if (warna)
            t.colorSpace = T.SRGBColorSpace;
        return t;
    };
    /* Yang diunduh dulu cuma yang kelihatan di pembuka: kamar versi ringan, cahaya dan pantulan suasana yang sedang dipakai.
       Suasana satunya, bunga, bayangan di lantai luar, dan tekstur tajam menyusul lewat susulan di bawah. */
    const gelapDulu = gelap();
    const kosong = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    kosong.needsUpdate = true;
    const kini = gelapDulu ? "malam" : "sore";
    const lain = gelapDulu ? "sore" : "malam";
    const petaCahaya = async (n) => {
        const t = await lapis(n);
        t.channel = 1;
        t.anisotropy = 4;
        return t;
    };
    const [model, cahaya, ruangKini, mejaKini, paletW, paletB] = await Promise.all([
        gltf.loadAsync(dasar + "kamar.glb", catat("kamar")), petaCahaya("cahaya-" + kini), pant("ruang-" + kini), pant("buku-" + kini), palet("warna", true), palet("bahan")
    ]);
    kabar(1);
    kabar = () => {
    };
    const G = {
        uMalam: u(0), uRuangMalam: u(ruangKini), uMejaSore: u(mejaKini), uMejaMalam: u(mejaKini), uPetaMalam: u(gelapDulu ? cahaya : kosong), uWaktu: u(0), uSejuk: u(0), uBayang: u(.6), ...pasca.seragam
    };
    adegan.environment = ruangKini;
    let petaLengkap = false;
    let petaSore = gelapDulu ? kosong : cahaya;
    const pasangPeta = (n, t) => {
        ren.initTexture(t);
        if (n === "malam") {
            G.uPetaMalam.value = t;
        }
        else {
            adegan.traverse(o => {
                for (const m of [o.material].flat()) {
                    if (m?.lightMap === petaSore)
                        m.lightMap = t;
                }
            });
            petaSore = t;
        }
    };
    /* Satu lampu saat jalan, hanya untuk buku dan pena; bayangannya juga jatuh ke meja dan rak yang cahayanya sudah di-bake */
    const lampu = new T.SpotLight("#ffd9a8", 0, 0, .34, .7, 0);
    lampu.position.set(-1.55, 2.5, 1.15);
    lampu.target.position.set(-2.36, .75, .52);
    lampu.castShadow = true;
    Object.assign(lampu.shadow, { bias: -.0008, normalBias: .002, radius: 5, autoUpdate: false, needsUpdate: true });
    lampu.shadow.mapSize.setScalar(mutu > 1 ? 1536 : 1024);
    lampu.shadow.camera.near = .6;
    lampu.shadow.camera.far = 3;
    adegan.add(lampu, lampu.target);
    /* ---------- Tambalan shader ---------- */
    const tanpaLampu = ["NUM_POINT_LIGHTS", "NUM_SPOT_LIGHTS", "NUM_DIR_LIGHTS", "NUM_SUN_LIGHTS"].reduce((s, n) => s.replaceAll(n, "0"), T.ShaderChunk.lights_fragment_begin);
    const ARAH = "vec3 Nd = transformNormalByInverseViewMatrix(geometryNormal, viewMatrix), Rd = transformDirectionByInverseViewMatrix(reflect(-geometryViewDir, geometryNormal), viewMatrix); float lm = float(ENVMAP_MAX_LOD);";
    const SR = "\n#ifdef PAKAI_SSR\n vec4 sr = ssr(vDunia, Rd, material.roughness); pr = mix(pr, sr.rgb, sr.a);\n#endif\n radiance += pr;";
    const sambung = (m, opsi, kunci) => {
        m.onBeforeCompile = s => {
            Object.assign(s.uniforms, G, opsi.seragam || {});
            s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vDunia; uniform float uWaktu;\n" + (opsi.kepala || "")).replace("#include <begin_vertex>", "#include <begin_vertex>\n" + (opsi.geser || "")).replace("#include <project_vertex>", "#include <project_vertex>\nvDunia = (modelMatrix * vec4(transformed, 1.)).xyz;");
            let f = s.fragmentShader.replace("#include <envmap_physical_pars_fragment>", "#include <envmap_physical_pars_fragment>\n" + PANTUL + (opsi.ssr ? "\n#define PAKAI_SSR\n" + SSR_GLSL : "") + `
        uniform sampler2D uPetaMalam; uniform float uWaktu, uBayang, uSejuk; vec3 buka(sampler2D t, vec2 p) { vec3 a = texture2D(t, p).rgb; return a * a * ${JANGKAU.toFixed(1)}; }\n` + (opsi.kepalaF || ""));
            /* Rak tinggi lebih dalam dari tebal tembok: bagian belakangnya cuma boleh kelihatan lewat lubangnya */
            if (opsi.diam) {
                f = f.replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n if (vDunia.z < -.1125) { vec3 kk = cameraPosition - vDunia; float xx = vDunia.x - kk.x * vDunia.z / kk.z; if (xx < -3.474 || xx > -2.786) discard; }");
            }
            if (opsi.diam) {
                f = f.replace("#include <lights_fragment_begin>", tanpaLampu).replace("#include <lights_fragment_maps>", `
        vec3 lc = mix(buka(lightMap, vLightMapUv), buka(uPetaMalam, vLightMapUv), uMalam); lc *= mix(vec3(.98, 1.02, 1.20), vec3(1.), uMalam) * mix(vec3(1.), mix(vec3(.80, 1.04, 1.62), vec3(.17, .21, .27), uMalam), uSejuk); /* uSejuk: mata menyesuaikan diri dengan cahaya lampu meja */ lc += mix(vec3(.060, .044, .028), vec3(.0105, .0095, .0120), uMalam); /* sudut rak yang terlalu gelap diangkat sedikit */
        ${opsi.bayang ? `#if defined(USE_SHADOWMAP) && NUM_SPOT_LIGHT_SHADOWS > 0
          { SpotLightShadow b = spotLightShadows[0]; lc *= mix(1., receiveShadow ? getShadow(spotShadowMap[0], b.shadowMapSize, b.shadowIntensity, b.shadowBias, b.shadowRadius, vSpotLightCoord[0]) : 1., uBayang); }
        #endif` : ""}
        irradiance += lc * PI; ${ARAH}
        vec3 acuan = ruang(Nd, lm); float okl = clamp(dot(lc, vec3(.33)) / max(dot(acuan, vec3(.33)), .004), 0., 1.25); vec3 pr = ruang(kotakin(vDunia, Rd, CR), roughnessToMip(material.roughness)) * okl; ${SR}`);
            }
            else {
                f = f.replace("#include <lights_fragment_maps>", `
        ${ARAH} float dr = smoothstep(-1.7, -.8, vDunia.x); vec3 iR = ruang(Nd, lm), iM = meja(Nd, lm); irradiance += PI * mix(iM, iR, dr);
        ${opsi.tembus ? `irradiance += PI * mix(meja(-Nd, lm), ruang(-Nd, lm), dr) * ${opsi.tembus.toFixed(2)};` : ""}
        vec3 pr = mix(meja(kotakin(vDunia, Rd, CM), roughnessToMip(material.roughness)), ruang(kotakin(vDunia, Rd, CR), roughnessToMip(material.roughness)), dr); ${SR}`);
            }
            if (opsi.tajam) {
                f = f.replace("#include <map_fragment>", `#ifdef USE_MAP\n vec4 sampledDiffuseColor = texture2D(map, vMapUv, ${opsi.tajam.toFixed(2)}); diffuseColor *= sampledDiffuseColor;\n#endif`);
            } /* tulisan di halaman tetap tajam walau dilihat dari jauh */
            if (opsi.akhir) {
                f = f.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n" + opsi.akhir);
            }
            if (opsi.terakhir) {
                f = f.replace("#include <opaque_fragment>", opsi.terakhir + "\n#include <opaque_fragment>");
            }
            s.fragmentShader = f;
        };
        m.customProgramCacheKey = () => kunci;
        m.needsUpdate = true;
        return m;
    };
    const gerak = (m, opsi = {}, kunci = "") => sambung(m, opsi, "gerak" + kunci);
    /* ---------- Papan ketik: tiap tombol punya kedalaman sendiri ---------- */
    const tekan = new Float32Array(128);
    const sasaran = new Float32Array(128);
    const tkTek = new T.DataTexture(tekan, 128, 1, T.RedFormat, T.FloatType);
    tkTek.needsUpdate = true;
    let adaTekan = false;
    const peta = {};
    TOMBOL.forEach((n, i) => {
        peta[n.toLowerCase()] ??= i;
    });
    const geserKe = {
        "!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0", "_": "-", "+": "=", ":": ";", '"': "'", "<": ",", ">": ".", "?": "/"
    };
    const noTombol = c => {
        if (c === " ")
            return peta.space;
        const k = c.toLowerCase();
        return peta[k] ?? peta[geserKe[k]] ?? null;
    };
    /* ---------- Layar komputer: gambarnya kanvas ---------- */
    const kLayar = document.createElement("canvas");
    kLayar.width = 1536;
    kLayar.height = 648;
    const tLayar = new T.CanvasTexture(kLayar);
    tLayar.colorSpace = T.SRGBColorSpace;
    tLayar.flipY = false;
    tLayar.anisotropy = 8;
    /* ---------- Pasang bahan ---------- */
    const K = { layar: null, sampul: null, punggung: null, pena: null };
    const uLayar = { uTerang: u(1) };
    const NYALA = {};
    const WARNA = {
        led: [[1, .60, .22, 13], [1, .56, .22, 11]], tabung: [[1, .55, .19, 7], [1, .52, .18, 7]], lilin: [[1, .24, .06, 4], [1, .30, .07, 5]], jamur: [[1, .27, .07, 1.7], [1, .40, .13, 5.5]]
    };
    const SSR = { polos: 1, walnut: 1, lantai_b: 1, layar: 1 };
    const BAYANG = { polos: 1, walnut: 1 };
    model.scene.updateMatrixWorld(true);
    const mentah = o => {
        const g = new T.BufferGeometry();
        const v = new T.Vector3();
        const nm = new T.Matrix3().getNormalMatrix(o.matrixWorld);
        const A = o.geometry.attributes;
        const n = A.position.count;
        const p = new Float32Array(n * 3);
        const q = new Float32Array(n * 3);
        const w = new Float32Array(n * 2);
        for (let i = 0; i < n; i++) {
            v.fromBufferAttribute(A.position, i).applyMatrix4(o.matrixWorld).toArray(p, i * 3);
            v.fromBufferAttribute(A.normal, i).applyMatrix3(nm).normalize().toArray(q, i * 3);
            w[i * 2] = A.uv.getX(i);
            w[i * 2 + 1] = A.uv.getY(i);
        }
        g.setAttribute("position", new T.BufferAttribute(p, 3));
        g.setAttribute("normal", new T.BufferAttribute(q, 3));
        g.setAttribute("uv", new T.BufferAttribute(w, 2));
        g.setIndex(o.geometry.index);
        return g;
    };
    const lepas = [];
    const induk = o => {
        for (let p = o; p; p = p.parent) {
            if (/^(sampul|punggung|pena|layar|jendela_kaca)/.test(p.name))
                return p.name.replace(/_\d+$/, "");
        }
        return "";
    };
    model.scene.traverse(o => {
        if (!o.isMesh)
            return;
        const nama = induk(o);
        const m = o.material;
        const n = m.name;
        o.matrixAutoUpdate = false;
        for (const t of [m.map, m.normalMap, m.roughnessMap]) {
            if (t)
                t.anisotropy = mutu > 1 ? 8 : 4;
        }
        if (n === "polos") {
            m.map = paletW;
            m.metalnessMap = m.roughnessMap = paletB;
            m.roughness = 1;
            m.metalness = 1;
            m.color.set("#fff");
        }
        if (nama && nama !== "layar" && nama !== "jendela_kaca") {
            K[nama] = { geometri: mentah(o), bahan: m };
            lepas.push(o);
            return;
        }
        o.receiveShadow = true;
        if (nama) {
            K[nama] = o;
            return;
        }
        m.envMapIntensity = 1;
        m.lightMap = petaSore;
        m.lightMapIntensity = 1;
        const op = { diam: true, ssr: !!SSR[n], bayang: !!BAYANG[n] };
        if (n === "daun")
            m.side = T.DoubleSide;
        if (n === "jaring") {
            m.side = T.DoubleSide;
            m.transparent = false;
            m.alphaTest = .42;
        }
        if (WARNA[n]) {
            NYALA[n] = m;
            m.color.set("#1a120c");
            m.emissiveMap = null;
        }
        if (n === "polos")
            op.akhir = "roughnessFactor = max(roughnessFactor, .16);";
        if (n === "lantai_b") {
            m.normalScale.setScalar(.8);
            op.akhir = "roughnessFactor = clamp(roughnessFactor * 1.05 + .05, .2, 1.);";
        }
        if (n === "walnut")
            op.akhir = "roughnessFactor = max(roughnessFactor, .55);";
        if (n === "tombol") {
            op.seragam = { uTekan: u(tkTek) };
            op.kepala = "uniform sampler2D uTekan;";
            op.geser = "{ int k = int(floor(uv.x * 13.)) + 13 * int(floor(uv.y * 8.)); transformed -= vec3(0., .9976, .0698) * texelFetch(uTekan, ivec2(k, 0), 0).r * .0034; }";
        }
        sambung(m, op, "diam" + (op.ssr ? "s" : "") + (op.bayang ? "b" : "") + (["polos", "lantai_b", "tombol", "walnut"].includes(n) ? n : ""));
    });
    for (const o of lepas) {
        o.removeFromParent();
    }
    adegan.add(model.scene);
    /* Layar menyala, kacanya memantulkan kamar */
    K.layar.material = sambung(new T.MeshStandardMaterial({
        color: "#040405", roughness: .12, metalness: 0, emissive: "#fff", emissiveMap: tLayar, emissiveIntensity: 1
    }), { ssr: true, seragam: uLayar, kepalaF: "uniform float uTerang;", akhir: "totalEmissiveRadiance *= uTerang;" }, "layar");
    {
        const g = mentah(K.layar);
        const p = g.attributes.position;
        const w = g.attributes.uv;
        const di = (a, b) => {
            let j = 0, d = 9;
            for (let i = 0; i < p.count; i++) {
                const e = Math.hypot(w.getX(i) - a, w.getY(i) - b);
                if (e < d) {
                    d = e;
                    j = i;
                }
            }
            return new T.Vector3().fromBufferAttribute(p, j);
        };
        const a = di(.5, 0);
        const b = di(.5, 1);
        const kn = di(1, 0).sub(di(0, 0)).normalize();
        K.bidang = {
            pusat: a.clone().add(b).multiplyScalar(.5), kanan: kn, bawah: b.clone().sub(a).normalize(), tinggi: a.distanceTo(b), lebar: .846
        };
        K.bidang.arah = K.bidang.bawah.clone().cross(kn).normalize();
        K.bidang.pusat.addScaledVector(K.bidang.arah, .004);
    }
    /* ---------- Jendela: sore yang silau, malam yang biru dengan lampu kota jauh ---------- */
    K.jendela_kaca.material = new T.ShaderMaterial({
        toneMapped: false, side: T.DoubleSide, uniforms: { uMalam: G.uMalam, uWaktu: G.uWaktu }, vertexShader: "varying vec3 vD; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vD = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: `varying vec3 vD; uniform float uMalam, uWaktu; float ac(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){ vec2 q = vec2((vD.z - 1.33) / 1.50, (vD.y - .91) / 1.26); vec3 V = normalize(vD - cameraPosition); vec2 s = q * vec2(1.19, 1.) + V.zy * .9;
        vec3 sr = mix(vec3(9., 5.6, 2.3), vec3(8.6, 6.8, 4.1), smoothstep(0., 1., q.y)) * (.86 + .3 * smoothstep(.9, .0, distance(q, vec2(.35, .62))));
        vec3 ml = mix(vec3(.034, .040, .066), vec3(.0065, .0125, .034), smoothstep(-.1, 1.1, q.y)); 
        for (int i = 0; i < 2; i++) { vec2 g = s * (i == 0 ? vec2(9., 11.) : vec2(17., 19.)), id = floor(g), f = fract(g) - .5; float a = ac(id + float(i) * 9.), t = step(.80, a) * smoothstep(.55, .12, q.y + a * .1); f += (vec2(ac(id + 3.), ac(id + 7.)) - .5) * .5; float b = smoothstep(.15, .07, length(f)); ml += mix(vec3(1., .50, .17), vec3(1., .74, .42), ac(id + 5.)) * b * t * (.26 + .07 * sin(uWaktu * .5 + a * 40.)); }
        vec2 bl = vec2(.70, .78); float d = distance(q * vec2(1.19, 1.), bl * vec2(1.19, 1.)); ml += vec3(.9, .93, 1.) * (smoothstep(.062, .056, d) * 1.5 + exp(-d * 9.) * .07);
        gl_FragColor = vec4(mix(sr, ml, uMalam), 1.); }`
    });
    /* ---------- Lantai luar yang mengilap: bayangan bake dan pantulan planar ---------- */
    const cermin = { rt: null, mata: new T.PerspectiveCamera(), M: u(new T.Matrix4()), t: u(null), hidup: u(0), aktif: mutu > 1 };
    const YT = -.126;
    const bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
    const tanah = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShaderMaterial({
        toneMapped: false, uniforms: {
            uMalam: G.uMalam, tS: u(null), tM: u(null), uDatar: u(0), uCermin: cermin.t, uM: cermin.M, uAda: cermin.hidup
        }, vertexShader: "varying vec3 vD; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vD = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: `varying vec3 vD; uniform sampler2D tS, tM, uCermin; uniform mat4 uM; uniform float uMalam, uAda, uDatar; vec3 buka(sampler2D t, vec2 p){ vec3 a = texture2D(t, p).rgb; return a * a * 2.; }
      void main(){ vec2 q = vec2((vD.x + 1.8) / 14. + .5, (vD.z - 1.8) / 14. + .5), e = smoothstep(vec2(.0), vec2(.16), q) * (1. - smoothstep(vec2(.84), vec2(1.), q)); float dl = e.x * e.y * uDatar; vec3 bS = buka(tS, q) / vec3(1.402, .934, .471), bM = buka(tM, q) / vec3(.685, 1.016, 1.77); bS = mix(vec3(dot(bS, vec3(.25, .65, .1))), bS, .35); bM = mix(vec3(dot(bM, vec3(.3, .6, .1))), bM, .5);
        float r = length(vD.xz - vec2(-1.8, 1.8)); vec3 sore = mix(vec3(.430, .470, .370), vec3(.312, .358, .280), smoothstep(1.5, 11., r)) * mix(vec3(1.), pow(max(bS, .02), vec3(.62)), dl), ml = mix(vec3(.0255, .0345, .0370), vec3(.0125, .0180, .0205), smoothstep(1.5, 10., r)) * mix(vec3(1.), .25 + .75 * bM, dl);
        vec3 c = mix(sore, ml, uMalam); if (uAda > .5) { vec4 h = uM * vec4(vD, 1.); vec2 p = h.xy / h.w; float F = .05 + .75 * pow(1. - max(normalize(cameraPosition - vD).y, 0.), 4.); vec4 m = vec4(0.); float jm = 0.; for (int i = -1; i <= 1; i++) { float w = i == 0 ? 2. : 1.; m += textureLod(uCermin, p + vec2(float(i) * .0035, 0.), 1.7) * w; jm += w; } m /= jm; c = mix(c, c * (1. - m.a * .25) + m.rgb * F * mix(1.5, 3.2, uMalam), m.a); }
        gl_FragColor = vec4(c, 1.); }`
    }));
    tanah.rotation.x = -Math.PI / 2;
    tanah.position.set(-1.8, YT, 1.8);
    tanah.renderOrder = -2;
    adegan.add(tanah);
    /* ---------- Bunga: gaussian splat, letaknya sama dengan di Blender ---------- */
    let bunga = null;
    const tanam = b => {
        b.matrixAutoUpdate = false;
        b.matrix.set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1).multiply(new T.Matrix4().makeTranslation(-.23968, -.98630, 1.02181));
        b.updateMatrixWorld(true);
        adegan.add(b);
        bunga = hasil.bunga = b;
    };
    /* ---------- Uap teh ---------- */
    const uap = new T.Mesh(new T.PlaneGeometry(.075, .17, 1, 12), new T.ShaderMaterial({
        transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uWaktu: G.uWaktu, uMalam: G.uMalam }, vertexShader: "varying vec2 vU; void main(){ vU = uv; vec4 w = modelMatrix * vec4(0., position.y, 0., 1.); vec3 k = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0])); gl_Position = projectionMatrix * viewMatrix * (w + vec4(k * position.x, 0.)); }",
        fragmentShader: `varying vec2 vU; uniform float uWaktu, uMalam; float a(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(a(i), a(i + vec2(1., 0.)), f.x), mix(a(i + vec2(0., 1.)), a(i + 1.), f.x), f.y); }
      void main(){ float t = uWaktu * .32; vec2 q = vU; q.x += (n(vec2(q.y * 2.4 - t, 3.)) - .5) * .7 * q.y; float s = n(vec2(q.x * 5., q.y * 3. - t * 2.2)) * n(vec2(q.x * 9. + 4., q.y * 5. - t * 3.)); float k = smoothstep(.5, .1, abs(q.x - .5)) * smoothstep(0., .14, vU.y) * smoothstep(1., .35, vU.y); gl_FragColor = vec4(mix(vec3(1., .84, .62), vec3(1., .72, .5) * .35, uMalam) * smoothstep(.12, .62, s) * k * .30, 1.); }`
    }));
    uap.position.set(-.80, .92, .33);
    uap.renderOrder = 7;
    adegan.add(uap);
    /* Bayangan tempel: bercak lembut di bawah buku */
    const kB = document.createElement("canvas");
    kB.width = kB.height = 128;
    {
        const g = kB.getContext("2d");
        g.filter = "blur(11px)";
        g.fillStyle = "#000";
        g.fillRect(24, 24, 80, 80);
    }
    const tB = new T.CanvasTexture(kB);
    const bercak = (w, h, pekat = .6) => {
        const m = new T.Mesh(new T.PlaneGeometry(w * 1.6, h * 1.6), new T.MeshBasicMaterial({
            map: tB, transparent: true, opacity: pekat, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4
        }));
        m.rotation.x = -Math.PI / 2;
        m.renderOrder = 1;
        return m;
    };
    /* ---------- Susulan: masing-masing sekali jalan, dan boleh dicoba lagi kalau internetnya putus ---------- */
    const sekali = f => {
        let p = null;
        return () => p ||= f().catch(e => {
            p = null;
            throw e;
        });
    };
    const sabar = () => new Promise(r => requestAnimationFrame(() => setTimeout(r)));
    const tajamkan = async (n) => {
        const t = await petaCahaya(`cahaya-${n}-tajam`);
        const l = n === "malam" ? G.uPetaMalam.value : petaSore;
        pasangPeta(n, t);
        await sabar();
        l.dispose();
    };
    const susulan = {
        /* Cahaya yang lebih tajam, lalu cahaya dan pantulan untuk suasana satunya */
        cahayaTajam: sekali(() => tajamkan(kini)), cahayaTajamLain: sekali(async () => {
            await susulan.suasana();
            await tajamkan(lain);
        }),
        suasana: sekali(async () => {
            const [c, r, m] = await Promise.all([petaCahaya("cahaya-" + lain), pant("ruang-" + lain), pant("buku-" + lain)]);
            pasangPeta(lain, c);
            if (gelapDulu) {
                adegan.environment = r;
                G.uMejaSore.value = m;
            }
            else {
                G.uRuangMalam.value = r;
                G.uMejaMalam.value = m;
            }
            petaLengkap = true;
        }),
        /* Yang baru kelihatan dari jauh: bunga dan bayangan di lantai luar */
        sekeliling: sekali(async () => {
            const [s, m, b] = await Promise.all([lapis("tanah-sore"), lapis("tanah-malam"), muatSplat(dasar + "bunga.splat")]);
            const k = tanah.material.uniforms;
            k.tS.value = s;
            k.tM.value = m;
            k.uDatar.value = 1;
            await sabar();
            tanam(b);
        }),
        /* Tekstur tajam, dipasang satu per satu supaya gerakannya nggak tersendat */
        tajam: sekali(async () => {
            const g = await gltf.loadAsync(dasar + "kamar-tajam.glb");
            const baru = new Map((await g.parser.getDependencies("material")).map(m => [m.name, m]));
            const sudah = new Set();
            const semua = new Set();
            adegan.traverse(o => {
                for (const m of [o.material].flat()) {
                    if (m && baru.has(m.name))
                        semua.add(m);
                }
            });
            for (const m of semua) {
                for (const s of ["map", "normalMap", "roughnessMap", "metalnessMap"]) {
                    const t = baru.get(m.name)[s];
                    if (!t || !m[s])
                        continue;
                    if (!sudah.has(t)) {
                        sudah.add(t);
                        t.anisotropy = m[s].anisotropy;
                        ren.initTexture(t);
                        await sabar();
                    }
                    m[s] = t;
                }
            }
        }),
    };
    const suasana = { malam: +gelapDulu, tuju: +gelapDulu };
    const A = new T.Color();
    const B = new T.Color();
    const hasil = Object.assign(K, {
        ktx,
        susulan, gerak, bercak, lampu, seragam: G, cermin, suasana, kLayar, tLayar, uLayar, bunga: null, noTombol, tanah,
        tekan(c, lama = 95) {
            const i = typeof c === "number" ? c : noTombol(c);
            if (i == null)
                return;
            sasaran[i] = 1;
            adaTekan = true;
            setTimeout(() => {
                sasaran[i] = 0;
            }, lama);
        },
        langkah(dt, waktu, diam) {
            const s = suasana;
            const m0 = s.malam;
            const ke = petaLengkap ? s.tuju : +gelapDulu;
            s.malam = diam ? ke : s.malam + Math.sign(ke - s.malam) * Math.min(Math.abs(ke - s.malam), dt / 1.4);
            const m = s.malam * s.malam * (3 - 2 * s.malam);
            G.uMalam.value = m;
            G.uWaktu.value = waktu;
            s.halus = m;
            for (const n in NYALA) {
                const [a, b] = WARNA[n];
                const x = NYALA[n];
                A.setRGB(a[0], a[1], a[2]).multiplyScalar(a[3]);
                B.setRGB(b[0], b[1], b[2]).multiplyScalar(b[3]);
                x.emissive.copy(A.lerp(B, m));
                x.emissiveIntensity = 1;
            }
            lampu.intensity = 1.5 * (1 - m) + .62 * m;
            lampu.color.setRGB(1, .82 - .08 * m, .58 - .02 * m);
            bunga?.material.uniforms.warna.value.setRGB(1.12 - .82 * m, .84 - .66 * m, .52 - .40 * m);
            if (adaTekan) {
                let ada = false;
                for (let i = 0; i < 128; i++) {
                    const d = sasaran[i] - tekan[i];
                    if (Math.abs(d) > .004) {
                        tekan[i] += d * (1 - Math.exp(-(d > 0 ? 60 : 26) * dt));
                        ada = true;
                    }
                    else {
                        tekan[i] = sasaran[i];
                    }
                }
                tkTek.needsUpdate = true;
                adaTekan = ada || sasaran.some(v => v);
            }
            return s.malam !== m0 || adaTekan;
        },
        /* Kamar dibalik terhadap lantai luar, digambar kecil, lalu dibaca lantainya dengan buram */
        gambarCermin(mata, L, H) {
            cermin.hidup.value = 0;
            if (!cermin.aktif)
                return;
            const a = Math.max(2, L >> 1);
            const b = Math.max(2, H >> 1);
            if (!cermin.rt || cermin.rt.width !== a || cermin.rt.height !== b) {
                cermin.rt?.dispose();
                cermin.rt = new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
            }
            const c = cermin.mata;
            const e = mata.matrixWorld.elements;
            const y = v => 2 * YT - v;
            c.position.set(e[12], y(e[13]), e[14]);
            c.up.set(0, 1, 0);
            c.lookAt(e[12] - e[8], y(e[13] - e[9]), e[14] - e[10]);
            c.projectionMatrix.copy(mata.projectionMatrix);
            c.projectionMatrixInverse.copy(mata.projectionMatrixInverse);
            c.near = mata.near;
            c.far = mata.far;
            c.updateMatrixWorld();
            cermin.M.value.copy(bias).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
            const al = ren.getClearAlpha();
            const tampil = v => {
                tanah.visible = uap.visible = v;
                if (bunga)
                    bunga.visible = v;
            };
            tampil(false);
            cermin.t.value = null;
            ren.setClearAlpha(0);
            ren.setRenderTarget(cermin.rt);
            ren.clear();
            ren.render(adegan, c);
            ren.setClearAlpha(al);
            cermin.t.value = cermin.rt.texture;
            cermin.hidup.value = 1;
            tampil(true);
        },
    });
    return hasil;
}
