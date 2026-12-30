"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export function ResetPasswordForm({ token, invalid }: { token?: string; invalid: boolean }) {
    const [password, setPassword] = useState("");
    const [confirmation, setConfirmation] = useState("");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const [done, setDone] = useState(false);
    const [expired, setExpired] = useState(invalid || !token);

    async function submit(event: React.FormEvent) {
        event.preventDefault();
        if (password !== confirmation) { setError("Kedua kata sandinya belum sama. Cek lagi, ya."); return; }
        setPending(true);
        setError("");
        try {
            const result = await authClient.resetPassword({ newPassword: password, token: token! });
            if (result.error) {
                if (result.error.code === "INVALID_TOKEN") setExpired(true);
                else setError("Kata sandinya belum terganti. Coba lagi atau minta link baru, ya.");
            } else { setPassword(""); setConfirmation(""); setDone(true); }
        } catch { setError("Koneksinya terputus. Cek internetmu, lalu coba lagi, ya."); }
        finally { setPending(false); }
    }

    if (done) return <div role="status" className="ringkas">
        <h1>Kata sandi sudah diganti</h1>
        <p>Masuk lagi pakai kata sandi barumu, ya. Perangkat lain juga perlu masuk lagi.</p>
        <div className="tombolan"><Link href="/login" className="tombol utama">Masuk</Link></div>
    </div>;
    if (expired) return <div className="ringkas">
        <h1>Link sudah nggak berlaku</h1>
        <p>Link ini nggak lengkap, sudah dipakai, atau waktunya habis. Minta link baru, ya.</p>
        <div className="tombolan"><Link href="/forgot-password" className="tombol utama">Minta link baru</Link></div>
    </div>;
    return <>
        <h1>Bikin kata sandi baru</h1>
        <form onSubmit={submit}>
            <label>Kata sandi baru, minimal 8 karakter<input type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={event => setPassword(event.target.value)} disabled={pending} /></label>
            <label>Ulangi kata sandi baru<input type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={confirmation} onChange={event => setConfirmation(event.target.value)} disabled={pending} /></label>
            {error && <p role="alert" className="salah">{error}</p>}
            <button type="submit" className="tombol utama" disabled={pending}>{pending ? "Menyimpan…" : "Simpan kata sandi"}</button>
        </form>
    </>;
}
