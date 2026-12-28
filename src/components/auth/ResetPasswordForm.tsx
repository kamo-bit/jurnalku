"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
    setPending(true); setError("");
    try {
      const result = await authClient.resetPassword({ newPassword: password, token: token! });
      if (result.error) {
        if (result.error.code === "INVALID_TOKEN") setExpired(true);
        else setError("Kata sandinya belum terganti. Coba lagi atau minta link baru, ya.");
      } else { setPassword(""); setConfirmation(""); setDone(true); }
    } catch { setError("Koneksinya terputus. Cek internetmu, lalu coba lagi, ya."); }
    finally { setPending(false); }
  }
  if (done) return <div role="status"><h1 className="text-2xl font-semibold tracking-tight">Kata sandi sudah diganti</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Kata sandi barumu siap dipakai. Masuk lagi, ya. Semua sesi sebelumnya sudah diakhiri.</p><Link href="/login" className={buttonVariants({ className: "mt-6 w-full" })}>Masuk ke Jurnalku</Link></div>;
  if (expired) return <><h1 className="text-2xl font-semibold tracking-tight">Link sudah nggak berlaku</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Link reset ini nggak lengkap, sudah dipakai, atau waktunya habis. Minta link baru, ya.</p><Link href="/forgot-password" className={buttonVariants({ className: "mt-6 w-full" })}>Minta link baru</Link></>;
  return <><h1 className="text-2xl font-semibold tracking-tight">Bikin kata sandi baru</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Pakai minimal 8 karakter yang cuma kamu tahu.</p><form onSubmit={submit} className="mt-7 space-y-5">
    <div><label htmlFor="reset-password" className="field-label">Kata sandi baru</label><Input id="reset-password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={event => setPassword(event.target.value)} disabled={pending} /></div>
    <div><label htmlFor="confirm-password" className="field-label">Ulangi kata sandi baru</label><Input id="confirm-password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={confirmation} onChange={event => setConfirmation(event.target.value)} disabled={pending} /></div>
    {error && <p role="alert" className="text-sm leading-6 text-destructive">{error}</p>}
    <Button type="submit" className="w-full" disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />}Simpan kata sandi</Button>
  </form></>;
}
