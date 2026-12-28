"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, MailCheck } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { Button, buttonVariants } from "@/components/ui/button";

export function VerifyEmailForm({ email, verified, destination, invalid }: { email: string; verified: boolean; destination: string; invalid: boolean }) {
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  async function send() {
    setPending(true); setError("");
    try {
      const result = await authClient.sendVerificationEmail({ email, callbackURL: "/verify-email?callbackUrl=" + encodeURIComponent(destination) });
      if (result.error) setError("Emailnya belum terkirim. Coba lagi nanti, ya. Kalau masih gagal, hubungi pengelola Jurnalku.");
      else setSent(true);
    } catch { setError("Koneksinya terputus. Cek internetmu, lalu coba lagi, ya."); }
    finally { setPending(false); }
  }
  return <>
    <MailCheck className="mb-5 size-8 text-primary" />
    <h1 className="text-2xl font-semibold tracking-tight">{verified ? "Emailmu sudah terverifikasi" : "Verifikasi email dulu, yuk"}</h1>
    <p className="mt-3 break-words text-sm leading-6 text-muted-foreground">{verified ? "Sekarang kamu bisa terima undangan yang dikirim ke email ini." : <>Pastikan dulu <strong className="text-foreground">{email}</strong> memang emailmu, biar kamu bisa terima undangan teman.</>}</p>
    {invalid && !verified && <p role="alert" className="mt-4 text-sm text-destructive">Linknya sudah nggak berlaku. Kirim ulang email verifikasinya, ya.</p>}
    {sent && !verified && <p role="status" className="mt-4 text-sm leading-6 text-primary">Email verifikasi sudah dikirim. Cek kotak masuk atau folder spam, lalu buka linknya buat lanjut.</p>}
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    {verified ? <Link href={destination} className={buttonVariants({ className: "mt-6 w-full" })}>Lanjutkan</Link> : <Button className="mt-6 w-full" onClick={send} disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />}{sent ? "Kirim ulang email" : "Kirim email verifikasi"}</Button>}
    <Link href="/settings" className="mt-4 inline-flex min-h-11 items-center rounded-md text-sm text-muted-foreground">Kembali ke pengaturan</Link>
  </>;
}
