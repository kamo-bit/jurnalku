"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export function VerifyEmailForm({ email, verified, destination, invalid }: { email: string; verified: boolean; destination: string; invalid: boolean }) {
    const [pending, setPending] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");

    async function send() {
        setPending(true);
        setError("");
        try {
            const result = await authClient.sendVerificationEmail({ email, callbackURL: "/verify-email?callbackUrl=" + encodeURIComponent(destination) });
            if (result.error) setError("Emailnya belum terkirim. Coba lagi nanti, ya. Kalau masih gagal, hubungi pengelola Jurnalku.");
            else setSent(true);
        } catch { setError("Koneksinya terputus. Cek internetmu, lalu coba lagi, ya."); }
        finally { setPending(false); }
    }

    if (verified) return <div className="ringkas">
        <h1>Emailmu sudah terverifikasi</h1>
        <p>Sekarang kamu bisa menerima undangan yang dikirim ke email ini.</p>
        <div className="tombolan"><Link href={destination} className="tombol utama">Lanjutkan</Link></div>
    </div>;
    return <div className="ringkas">
        <h1>Verifikasi email</h1>
        <p>Kami kirim link ke <strong>{email}</strong>. Setelah link itu dibuka, kamu bisa menerima undangan teman yang dikirim ke email ini.</p>
        {invalid && !sent && !error && <p role="alert" className="salah">Link yang tadi sudah nggak berlaku. Kirim ulang, ya.</p>}
        {sent && <p role="status" className="mt-4">Emailnya sudah dikirim. Cek kotak masuk atau folder spam, lalu buka linknya.</p>}
        {error && <p role="alert" className="salah">{error}</p>}
        <div className="tombolan">
            <button type="button" className="tombol utama" onClick={send} disabled={pending}>{pending ? "Mengirim…" : sent ? "Kirim ulang" : "Kirim email verifikasi"}</button>
            <Link href="/settings" className="tombol">Ke Pengaturan</Link>
        </div>
    </div>;
}
