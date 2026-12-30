import Link from "next/link";

export default function FrontPage() {
    return <div className="pembuka">
        <h1>Satu tahun,<br />satu buku harian.</h1>
        <p>Tulis harimu, sedikit atau banyak. Semua tulisanmu tahun ini berkumpul di satu buku, dan tahun depan kamu mulai buku baru.</p>
        <div className="tombolan">
            <Link href="/register" className="tombol utama">Bikin akun</Link>
            <Link href="/login" className="tombol">Masuk</Link>
        </div>
        <h2>Buka, lalu nulis</h2>
        <p>Bukumu langsung terbuka di halaman hari ini. Satu kalimat juga cukup.</p>
        <h2>Setahun lalu lagi apa?</h2>
        <p>Tulisan dari sekitar tanggal yang sama tahun lalu muncul di sebelah bukumu. Yang lainnya bisa kamu cari kapan aja.</p>
        <h2>Privat, kecuali kamu bagikan</h2>
        <p>Tulisan baru selalu privat. Tulisan yang kamu bagikan bisa dibaca teman yang kamu undang.</p>
    </div>;
}
