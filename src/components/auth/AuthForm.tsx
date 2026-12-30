"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn, signUp } from "@/lib/auth/client";
import { internalDestination } from "@/lib/navigation";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
    const registering = mode === "register";
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [visible, setVisible] = useState(false);
    const [error, setError] = useState("");
    const [pending, startTransition] = useTransition();
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = internalDestination(searchParams.get("callbackUrl"));
    const invited = callbackUrl.startsWith("/invite/");
    const other = (registering ? "/login" : "/register") + (callbackUrl === "/dashboard" ? "" : "?callbackUrl=" + encodeURIComponent(callbackUrl));

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        setError("");
        startTransition(async () => {
            try {
                const result = registering ? await signUp.email({ name: name.trim(), email, password }) : await signIn.email({ email, password });
                if (result.error) return setError(registering ? "Akunmu belum berhasil dibuat. Cek email dan kata sandinya, lalu coba lagi, ya." : "Email atau kata sandinya belum cocok. Cek lagi, ya.");
                router.push(callbackUrl);
                router.refresh();
            } catch { setError("Koneksinya terputus. Cek internetmu, lalu coba lagi, ya."); }
        });
    };

    return <>
        <h1>{registering ? "Bikin akun" : "Masuk ke jurnalmu"}</h1>
        {invited
            ? <p>{registering ? "Setelah akunmu jadi, undangan dari temanmu langsung terbuka." : "Ada undangan buat kamu. Masuk dulu buat membukanya, atau bikin akun kalau belum punya."}</p>
            : registering && <p>Setelah ini bukumu langsung terbuka di halaman hari ini.</p>}
        <form onSubmit={submit}>
            {registering && <label>Nama panggilan<input value={name} onChange={event => setName(event.target.value)} autoComplete="nickname" maxLength={60} required disabled={pending} /></label>}
            <label>Email<input type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" required disabled={pending} /></label>
            <div className="sandi">
                <label>{registering ? "Kata sandi, minimal 8 karakter" : "Kata sandi"}<input type={visible ? "text" : "password"} value={password} onChange={event => setPassword(event.target.value)} autoComplete={registering ? "new-password" : "current-password"} required minLength={registering ? 8 : undefined} disabled={pending} /></label>
                <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? "Sembunyikan kata sandi" : "Lihat kata sandi"}>{visible ? "Sembunyikan" : "Lihat"}</button>
            </div>
            {error && <p role="alert" className="salah">{error}</p>}
            <button type="submit" className="tombol utama" disabled={pending}>{pending ? "Sebentar, ya…" : registering ? "Bikin akun" : "Masuk"}</button>
        </form>
        <p className="mt-5">{registering ? "Sudah punya akun? " : "Belum punya akun? "}<Link href={other}>{registering ? "Masuk" : "Bikin akun"}</Link></p>
        {!registering && <p className="mt-2"><Link href="/forgot-password">Lupa kata sandi?</Link></p>}
    </>;
}
