"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { signIn, signUp } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
    const other = (registering ? "/login" : "/register") + (callbackUrl === "/dashboard" ? "" : "?callbackUrl=" + encodeURIComponent(callbackUrl));

    const submit = (event: React.FormEvent) => {
        event.preventDefault(); setError("");
        startTransition(async () => {
            try {
                const result = registering ? await signUp.email({ name: name.trim(), email, password }) : await signIn.email({ email, password });
                if (result.error) { setError(registering ? "Akunmu belum berhasil dibuat. Cek email dan kata sandinya, lalu coba lagi, ya." : "Email atau kata sandinya belum cocok. Cek lagi, ya."); return; }
                router.push(callbackUrl); router.refresh();
            } catch { setError("Koneksinya terputus. Cek internetmu, lalu coba lagi, ya."); }
        });
    };

    return <>
        <h1 className="text-[1.75rem] font-semibold tracking-[-0.035em]">{registering ? "Yuk, mulai cerita!" : "Hai, ketemu lagi!"}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{registering ? "Bikin akun, lalu ceritain apa aja yang lagi kamu pikirin." : "Masuk dulu, yuk. Ada cerita apa hari ini?"}</p>
        <form onSubmit={submit} className="mt-8 space-y-5">
            {registering && <div><label htmlFor="auth-name" className="field-label">Nama panggilan</label><Input id="auth-name" value={name} onChange={event => setName(event.target.value)} autoComplete="nickname" placeholder="Mau dipanggil apa?" required disabled={pending} /></div>}
            <div><label htmlFor="auth-email" className="field-label">Email</label><Input id="auth-email" type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" placeholder="nama@email.com" required disabled={pending} /></div>
            <div><div className="mb-2 flex items-center justify-between gap-2"><label htmlFor="auth-password" className="text-sm font-medium">Kata sandi</label>{!registering && <Link href="/forgot-password" className="rounded-sm text-xs font-medium text-primary hover:underline">Lupa kata sandi?</Link>}</div><div className="relative"><Input id="auth-password" type={visible ? "text" : "password"} value={password} onChange={event => setPassword(event.target.value)} autoComplete={registering ? "new-password" : "current-password"} placeholder={registering ? "Minimal 8 karakter" : "Ketik kata sandimu"} required minLength={registering ? 8 : undefined} disabled={pending} className="pr-12" /><button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} aria-pressed={visible} className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-lg text-muted-foreground">{visible ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}</button></div></div>
            {error && <p role="alert" className="rounded-lg bg-destructive/5 p-3 text-sm leading-6 text-destructive">{error}</p>}
            <Button className="w-full" size="lg" type="submit" disabled={pending}>{pending ? <Loader2 className="size-4 animate-spin" /> : null}{pending ? "Sebentar, ya..." : registering ? "Bikin akun" : "Masuk"}{!pending && <ArrowRight className="ml-auto size-4" />}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">{registering ? "Sudah punya akun? " : "Belum punya akun? "}<Link href={other} className="rounded-sm font-medium text-foreground underline">{registering ? "Masuk" : "Bikin akun"}</Link></p>
        <div className="mt-8 flex items-center justify-center gap-2 border-t pt-5 text-xs text-muted-foreground"><Lock className="size-3.5" />Ceritamu privat. Berbagi kalau kamu mau.</div>
    </>;
}
