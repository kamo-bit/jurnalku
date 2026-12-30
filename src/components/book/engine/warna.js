/* Satu tahun satu buku. Warna sampul diulang kalau tahunnya melewati daftar. */
const SAMPUL = ["#a97a22", "#8a2a1e", "#1c5560", "#22503a", "#5b3a63", "#2f4a78"];
const pilih = n => SAMPUL[((n % SAMPUL.length) + SAMPUL.length) % SAMPUL.length];
export const sampul = tahun => pilih(tahun - 2023);
/* Warna buku teman, tetap sama untuk orang yang sama */
export const sampulTeman = id => pilih([...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7));
