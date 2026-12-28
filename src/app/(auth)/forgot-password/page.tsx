"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Loader2, MailCheck } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [pending, setPending] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");
    const submit = async (event: React.FormEvent) => {
        event.preventDefault(); setPending(true); setError("");
        try {
            const result = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
            if (result.error) setError("Link belum bisa dikirim. Coba lagi nanti, ya. Kalau masih gagal, hubungi pengelola Jurnalku.");
            else setSent(true);
        } catch { setError("Koneksinya terputus. Cek internetmu, lalu coba lagi, ya."); }
        finally { setPending(false); }
    };
    return <AuthLayout>
        {sent ? <><MailCheck className="mb-5 size-8 text-primary" /><h1 className="text-2xl font-semibold tracking-tight">Cek emailmu, ya</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Kalau email ini terdaftar, link buat ganti kata sandi akan masuk ke emailmu. Cek folder spam juga, ya.</p></> : <><h1 className="text-2xl font-semibold tracking-tight">Lupa kata sandi?</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Isi email akunmu. Kami bantu kirim link buat ganti kata sandi.</p><form onSubmit={submit} className="mt-7 space-y-5"><div><label className="field-label" htmlFor="reset-email">Email akun</label><Input id="reset-email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="nama@email.com" required disabled={pending} /></div>{error && <p role="alert" className="text-sm leading-6 text-destructive">{error}</p>}<Button type="submit" className="w-full" disabled={pending}>{pending ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}Kirim link reset</Button></form></>}
        <Link href="/login" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-muted-foreground"><ArrowLeft className="size-4" />Balik ke halaman masuk</Link>
    </AuthLayout>;
}
