/* 3D Gaussian Splatting: tiap splat adalah elips kabur kecil yang diurutkan dari belakang ke depan. */
import * as T from "three";
export async function muatSplat(url) {
    const b = await (await fetch(url)).arrayBuffer();
    const d = new DataView(b);
    if (new TextDecoder().decode(new Uint8Array(b, 0, 4)) !== "SPL1")
        throw new Error("Berkas splat rusak");
    const n = d.getUint32(4, true);
    const lo = [0, 1, 2].map(i => d.getFloat32(8 + i * 4, true));
    const hi = [0, 1, 2].map(i => d.getFloat32(20 + i * 4, true));
    let o = 32;
    const pos = new Uint16Array(b, o, n * 3);
    o += n * 6;
    const sk = new Uint8Array(b, o, n * 3);
    o += n * 3;
    const wr = new Uint8Array(b, o, n * 4);
    o += n * 4;
    const pt = new Uint8Array(b, o, n * 3);
    const L = 512;
    const tg = Math.ceil(n * 3 / L);
    const data = new Float32Array(L * tg * 4);
    const titik = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
        const p = [0, 1, 2].map(k => lo[k] + pos[k * n + i] / 65535 * (hi[k] - lo[k]));
        const s = [0, 1, 2].map(k => Math.exp(sk[k * n + i] / 255 * 10 - 11) ** 2);
        const [x, y, z] = [0, 1, 2].map(k => pt[k * n + i] / 127.5 - 1);
        const w = Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z));
        const R = [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
        const c = (a, b) => R[a * 3] * R[b * 3] * s[0] + R[a * 3 + 1] * R[b * 3 + 1] * s[1] + R[a * 3 + 2] * R[b * 3 + 2] * s[2];
        titik.set(p, i * 3);
        data.set([
            ...p, wr[3 * n + i] / 255, wr[i] + wr[n + i] * 256 + wr[2 * n + i] * 65536, c(0, 0), c(0, 1), c(0, 2), c(1, 1), c(1, 2), c(2, 2), 0
        ], i * 12);
    }
    const tek = new T.DataTexture(data, L, tg, T.RGBAFormat, T.FloatType);
    tek.needsUpdate = true;
    const g = new T.InstancedBufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(new Float32Array([-2, -2, 0, 2, -2, 0, 2, 2, 0, -2, 2, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const urut = new T.InstancedBufferAttribute(new Float32Array(n).map((_, i) => i), 1);
    urut.setUsage(T.DynamicDrawUsage);
    g.setAttribute("urut", urut);
    g.instanceCount = n;
    const m = new T.ShaderMaterial({
        transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: {
            tek: { value: tek }, uk: { value: new T.Vector2(1, 1) }, warna: { value: new T.Color(1, 1, 1) }, napas: { value: 0 }
        },
        vertexShader: `uniform sampler2D tek; uniform vec2 uk; uniform float napas; attribute float urut; varying vec2 vP; varying vec4 vW;
      vec4 am(int i){ return texelFetch(tek, ivec2(i % ${L}, i / ${L}), 0); }
      void main(){ int i = int(urut) * 3; vec4 a = am(i), b = am(i + 1), c = am(i + 2); float al = a.w; vec3 w8 = vec3(mod(b.x, 256.), mod(floor(b.x / 256.), 256.), floor(b.x / 65536.)) / 255., p = a.xyz;
        float perut = smoothstep(.03, .11, p.z) * smoothstep(-.12, .02, p.y); p.z += napas * .0055 * perut; p.xy *= 1. + napas * .014 * perut; /* Napas pelan di punggung */
        vec4 cv = modelViewMatrix * vec4(p, 1.), q = projectionMatrix * cv; gl_Position = vec4(0., 0., 2., 1.); if (q.w < .05) return;
        mat3 S = mat3(b.y, b.z, b.w, b.z, c.x, c.y, b.w, c.y, c.z), W = mat3(modelViewMatrix); S = W * S * transpose(W);
        vec2 f = vec2(projectionMatrix[0][0], projectionMatrix[1][1]) * uk * .5; float iz = -1. / cv.z; mat3 J = mat3(f.x * iz, 0., 0., 0., f.y * iz, 0., f.x * cv.x * iz * iz, f.y * cv.y * iz * iz, 0.);
        mat3 C = J * S * transpose(J); float A = C[0][0] + .22, B = C[0][1], D = C[1][1] + .22, t = (A + D) * .5, r = length(vec2((A - D) * .5, B)), l1 = t + r, l2 = max(t - r, .08); vec2 e = normalize(vec2(B, l1 - A) + vec2(1e-6, 0.)); if (abs(B) < 1e-6) e = A > D ? vec2(1., 0.) : vec2(0., 1.);
        vec2 s1 = min(sqrt(2. * l1), 512.) * e, s2 = min(sqrt(2. * l2), 512.) * vec2(e.y, -e.x); gl_Position = vec4(q.xy / q.w + (position.x * s1 + position.y * s2) / uk * 2., q.z / q.w, 1.); vP = position.xy; vW = vec4(mix(w8 / 12.92, pow((w8 + .055) / 1.055, vec3(2.4)), step(.04045, w8)), al); }`,
        fragmentShader: `uniform vec3 warna; varying vec2 vP; varying vec4 vW; void main(){ float A = dot(vP, vP); if (A > 4.) discard; float a = exp(-A) * vW.a; gl_FragColor = vec4(vW.rgb * warna * a, a); }`
    });
    const mesh = new T.Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = 6;
    const jumlah = new Uint32Array(65537);
    const ukur = new Uint16Array(n);
    const lama = new T.Vector3(9, 9, 9);
    const ar = new T.Vector3();
    const M = new T.Matrix4();
    mesh.userData = {
        n, urutkan(mata) {
            M.multiplyMatrices(mata.matrixWorldInverse, mesh.matrixWorld);
            const e = M.elements;
            ar.set(e[2], e[6], e[10]);
            if (ar.distanceToSquared(lama) < .0004)
                return false;
            lama.copy(ar);
            let a = 1e9, z = -1e9;
            const J = mesh.userData.j ||= new Float32Array(n);
            for (let i = 0; i < n; i++) {
                const v = titik[i * 3] * ar.x + titik[i * 3 + 1] * ar.y + titik[i * 3 + 2] * ar.z;
                J[i] = v;
                if (v < a)
                    a = v;
                if (v > z)
                    z = v;
            }
            const s = 65535 / (z - a || 1);
            jumlah.fill(0);
            for (let i = 0; i < n; i++) {
                const v = ((J[i] - a) * s) | 0;
                ukur[i] = v;
                jumlah[v + 1]++;
            }
            for (let i = 0; i < 65536; i++) {
                jumlah[i + 1] += jumlah[i];
            }
            const u = urut.array;
            for (let i = 0; i < n; i++) {
                u[jumlah[ukur[i]]++] = i;
            }
            urut.needsUpdate = true;
            return true;
        }
    };
    return mesh;
}
