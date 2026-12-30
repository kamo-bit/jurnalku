"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export function ForgotPasswordForm() {
    const [email, setEmail] = useState("");
    const [pending, setPending] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        setError("");
        try {
            const result = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
            if (result.error) setError("Link belum bisa dikirim. Coba lagi nanti, ya. Kalau masih gagal, hubungi pengelola Jurnalku.");
            else setSent(true);
        } catch { setError("Koneksinya terputus. Cek internetmu, lalu coba lagi, ya."); }
        finally { setPending(false); }
    };

    return <>
        {sent ? <div role="status" className="ringkas">
            <h1>Cek emailmu, ya</h1>
            <p>Kalau email ini terdaftar, link buat ganti kata sandi akan masuk ke emailmu. Cek folder spam juga, ya.</p>
        </div> : <>
            <h1>Lupa kata sandi?</h1>
            <p>Isi email akunmu. Nanti kami kirim link buat menggantinya.</p>
            <form onSubmit={submit}>
                <label>Email akun<input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required disabled={pending} /></label>
                {error && <p role="alert" className="salah">{error}</p>}
                <button type="submit" className="tombol utama" disabled={pending}>{pending ? "Mengirim…" : "Kirim link"}</button>
            </form>
        </>}
        <p className="mt-5"><Link href="/login">Kembali ke halaman masuk</Link></p>
    </>;
}
