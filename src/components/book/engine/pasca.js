/* Jalur gambar: adegan HDR, salinan setengah ukuran untuk SSR, lalu bloom, kedalaman lensa, dan tone mapping. */
import * as T from "three";
const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const HALF = {
    type: T.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter
};
/* Potongan GLSL untuk bahan yang memantul: menelusuri gambar bingkai sebelumnya (screen-space reflections) */
export const SSR_GLSL = `
uniform sampler2D uLalu; uniform mat4 uVlalu, uPlalu; uniform vec2 uUkLalu; uniform float uSSR;
vec4 ssr(vec3 P, vec3 R, float kasar) {
  if (uSSR < .5) return vec4(0.);
  float acak = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), dt = .014, t = .022 + dt * acak * .6, tl = .012;
  for (int i = 0; i < 34; i++) {
    vec4 v = uVlalu * vec4(P + R * t, 1.), c = uPlalu * v; vec2 s = c.xy / c.w * .5 + .5;
    if (c.w <= 0. || s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) break;
    float beda = -v.z - texelFetch(uLalu, ivec2(s * uUkLalu), 0).a;
    if (beda > .0025 + .0022 * -v.z && beda < max(.05, dt * 2.2)) {
      float a = tl, b = t; for (int k = 0; k < 5; k++) { float m = (a + b) * .5; vec4 w = uVlalu * vec4(P + R * m, 1.), d = uPlalu * w; vec2 q = d.xy / d.w * .5 + .5; if (-w.z > texelFetch(uLalu, ivec2(q * uUkLalu), 0).a + .001) { b = m; s = q; } else a = m; }
      vec2 e = smoothstep(vec2(0.), vec2(.1), s) * (1. - smoothstep(vec2(.9), vec2(1.), s));
      return vec4(min(textureLod(uLalu, s, 1. + kasar * 6. * min(1., t * 3.)).rgb, vec3(6.)), e.x * e.y * (1. - smoothstep(.7, 1.6, t)) * (1. - smoothstep(.45, .75, kasar)));
    }
    tl = t; dt *= 1.13; t += dt;
  }
  return vec4(0.);
}`;
export function bikinPasca(ren) {
    const lebar = new T.Mesh(new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)).setAttribute("uv", new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2)));
    lebar.frustumCulled = false;
    const kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const panggung = new T.Scene();
    panggung.add(lebar);
    const layar = (mat, target) => {
        lebar.material = mat;
        ren.setRenderTarget(target);
        ren.render(panggung, kam);
    };
    const bahan = (frag, uniforms) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
    const u = v => ({ value: v });
    const mSalin = bahan(`varying vec2 vUv; uniform sampler2D tW, tD; uniform float dekat, jauh; void main(){ float d = texture2D(tD, vUv).r; vec3 w = texture2D(tW, vUv).rgb; gl_FragColor = vec4(min(w, vec3(24.)), dekat * jauh / (jauh - d * (jauh - dekat))); }`, { tW: u(null), tD: u(null), dekat: u(.05), jauh: u(60) });
    const mTurun = bahan(`varying vec2 vUv; uniform sampler2D tW; uniform vec2 px; uniform float awal;
    vec3 a(vec2 o){ vec3 c = texture2D(tW, vUv + o * px).rgb; if (awal > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(1.05, 3.2, l); c = min(c, vec3(8.)); } return c; }
    void main(){ gl_FragColor = vec4(a(vec2(0.)) * .25 + (a(vec2(-1., -1.)) + a(vec2(1., -1.)) + a(vec2(-1., 1.)) + a(vec2(1., 1.))) * .125 + (a(vec2(-2., 0.)) + a(vec2(2., 0.)) + a(vec2(0., -2.)) + a(vec2(0., 2.))) * .0625, 1.); }`, { tW: u(null), px: u(new T.Vector2()), awal: u(0) });
    const mNaik = bahan(`varying vec2 vUv; uniform sampler2D tW, tB; uniform vec2 px; void main(){ vec3 c = vec3(0.); for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) c += texture2D(tW, vUv + vec2(x, y) * px).rgb * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.); gl_FragColor = vec4(texture2D(tB, vUv).rgb + c / 16. * .9, 1.); }`, { tW: u(null), tB: u(null), px: u(new T.Vector2()) });
    /* Kedalaman lensa: yang di luar jarak fokus menyebar jadi cakram */
    const mFokus = bahan(`varying vec2 vUv; uniform sampler2D tL; uniform vec2 px; uniform float fokus, bukaan, maks;
    float coc(float z){ return clamp(abs(1. / fokus - 1. / z) * bukaan, 0., maks); }
    void main(){ vec4 c = texture2D(tL, vUv); float r = coc(c.a), jm = 1.; vec3 w = c.rgb; float acak = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283;
      for (int i = 1; i < 26; i++) { float k = sqrt(float(i) / 26.), s = float(i) * 2.39996 + acak; vec2 o = vec2(cos(s), sin(s)) * k * maks; vec4 q = textureLod(tL, vUv + o * px, .6); float rq = coc(q.a); if (q.a > c.a + .02) rq = min(rq, r * 1.4); float b = smoothstep(k * maks - 1., k * maks + 1., rq); w += min(q.rgb, vec3(9.)) * b; jm += b; r = max(r, rq * b * (q.a < c.a - .02 ? 1. : 0.)); }
      gl_FragColor = vec4(w / jm, r); }`, { tL: u(null), px: u(new T.Vector2()), fokus: u(1.5), bukaan: u(2), maks: u(3) });
    const mAkhir = new T.RawShaderMaterial({
        depthTest: false, depthWrite: false, toneMapped: false, vertexShader: "attribute vec3 position; attribute vec2 uv; " + VERT, fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D tW, tF, tB; uniform float kFokus, kBloom, waktu, vinyet, hangat; uniform vec2 px;
    #include <tonemapping_pars_fragment>
    #include <colorspace_pars_fragment>
    void main(){ vec3 c = min(texture2D(tW, vUv).rgb, vec3(40.)); if (kFokus > .5) { vec4 f = texture2D(tF, vUv); c = mix(c, f.rgb, smoothstep(.55, 1.7, f.a)); }
      c += texture2D(tB, vUv).rgb * kBloom; vec2 q = vUv - .5; c *= 1. - dot(q, q) * vinyet; c = AgXToneMapping(c);
      float l = dot(c, vec3(.2126, .7152, .0722)); c = max(mix(vec3(l), c, 1.26), 0.); c = pow(c, vec3(1.13)) * 1.10; c = mix(c, c * vec3(1.02, 1., .965), hangat);
      vec4 o = sRGBTransferOETF(vec4(clamp(c, 0., 1.), 1.)); float n = fract(sin(dot(gl_FragCoord.xy + waktu, vec2(12.9898, 78.233))) * 43758.5453); o.rgb += (n - .5) * .014; gl_FragColor = o; }`,
        uniforms: {
            tW: u(null), tF: u(null), tB: u(null), kFokus: u(1), kBloom: u(.10), waktu: u(0), vinyet: u(.5), hangat: u(1), px: u(new T.Vector2()), toneMappingExposure: u(1)
        }
    });
    let utama, lalu, fokusRT, tangga = [], naik = [], w = 1, h = 1;
    const seragam = {
        uLalu: u(null), uVlalu: u(new T.Matrix4()), uPlalu: u(new T.Matrix4()), uUkLalu: u(new T.Vector2(1, 1)), uSSR: u(0)
    };
    const P = {
        seragam, eksposur: 1, bloom: .1, fokus: 1.5, bukaan: 2, maksFokus: 3, lensa: true, ssr: true, sampel: 4, panggilan: 0,
        ukuran(L, H, sampel) {
            w = Math.max(2, Math.round(L));
            h = Math.max(2, Math.round(H));
            for (const t of [utama, lalu, fokusRT, ...tangga, ...naik]) {
                t?.dispose();
            }
            tangga = [];
            naik = [];
            utama = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: sampel, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) });
            const a = w >> 1 || 1;
            const b = h >> 1 || 1;
            lalu = new T.WebGLRenderTarget(a, b, { ...HALF, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
            fokusRT = new T.WebGLRenderTarget(a, b, HALF);
            for (let i = 0, x = a >> 1, y = b >> 1; i < 5 && x > 3 && y > 3; i++, x >>= 1, y >>= 1) {
                tangga.push(new T.WebGLRenderTarget(x, y, HALF));
                naik.push(new T.WebGLRenderTarget(x, y, HALF));
            }
            ren.setRenderTarget(lalu);
            ren.setClearColor(0, 1);
            const c = ren.getClearColor(new T.Color());
            ren.setClearColor(c, 1);
            ren.clear();
            ren.setRenderTarget(null);
            seragam.uLalu.value = lalu.texture;
            seragam.uUkLalu.value.set(a, b);
            seragam.uSSR.value = 0;
        },
        gambar(adegan, mata, waktu) {
            ren.setRenderTarget(utama);
            ren.clear();
            ren.render(adegan, mata);
            P.panggilan = ren.info.render.calls;
            P.segitiga = ren.info.render.triangles;
            mSalin.uniforms.tW.value = utama.texture;
            mSalin.uniforms.tD.value = utama.depthTexture;
            mSalin.uniforms.dekat.value = mata.near;
            mSalin.uniforms.jauh.value = mata.far;
            layar(mSalin, lalu);
            seragam.uVlalu.value.copy(mata.matrixWorldInverse);
            seragam.uPlalu.value.copy(mata.projectionMatrix);
            seragam.uSSR.value = P.ssr ? 1 : 0;
            let s = lalu;
            tangga.forEach((t, i) => {
                mTurun.uniforms.tW.value = s.texture;
                mTurun.uniforms.px.value.set(1 / s.width, 1 / s.height);
                mTurun.uniforms.awal.value = i ? 0 : 1;
                layar(mTurun, t);
                s = t;
            });
            for (let i = tangga.length - 2; i >= 0; i--) {
                const x = i === tangga.length - 2 ? tangga[i + 1] : naik[i + 1];
                mNaik.uniforms.tW.value = x.texture;
                mNaik.uniforms.tB.value = tangga[i].texture;
                mNaik.uniforms.px.value.set(1 / x.width, 1 / x.height);
                layar(mNaik, naik[i]);
            }
            if (P.lensa) {
                const f = mFokus.uniforms;
                f.tL.value = lalu.texture;
                f.px.value.set(1 / lalu.width, 1 / lalu.height);
                f.fokus.value = P.fokus;
                f.bukaan.value = P.bukaan * h / 800;
                f.maks.value = P.maksFokus * h / 800;
                layar(mFokus, fokusRT);
            }
            const a = mAkhir.uniforms;
            a.tW.value = utama.texture;
            a.tF.value = fokusRT.texture;
            a.tB.value = naik[0].texture;
            a.kFokus.value = P.lensa ? 1 : 0;
            a.kBloom.value = P.bloom;
            a.waktu.value = waktu % 100;
            a.toneMappingExposure.value = P.eksposur;
            layar(mAkhir, null);
        },
    };
    return P;
}
