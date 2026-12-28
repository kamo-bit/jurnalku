"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, ArrowRight, Palette, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ThemeCustomizer } from "@/components/layout/ThemeCustomizer";
import { updateUser, changePassword, deleteUser } from "@/lib/auth/client";

export function SettingsClient({ initialName, email, emailVerified, userId }: { initialName: string; email: string; emailVerified: boolean; userId: string }) {
    const router = useRouter();
    const [name, setName] = useState(initialName);
    const [updating, startUpdate] = useTransition();
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [changing, startChange] = useTransition();
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleting, startDelete] = useTransition();
    const [deletePassword, setDeletePassword] = useState("");

    const saveName = (event: React.FormEvent) => {
        event.preventDefault();
        startUpdate(async () => {
            try { const result = await updateUser({ name: name.trim() }); if (result.error) throw new Error(); toast.success("Nama panggilanmu sudah diganti."); router.refresh(); }
            catch { toast.error("Namanya belum tersimpan. Coba lagi, ya."); }
        });
    };
    const savePassword = (event: React.FormEvent) => {
        event.preventDefault();
        startChange(async () => {
            try { const result = await changePassword({ newPassword, currentPassword, revokeOtherSessions: true }); if (result.error) throw new Error(); toast.success("Kata sandi sudah diganti."); setCurrentPassword(""); setNewPassword(""); }
            catch { toast.error("Kata sandinya belum terganti. Cek lagi kata sandi yang sekarang, ya."); }
        });
    };
    const remove = () => {
        startDelete(async () => {
            try {
                const result = await deleteUser({ password: deletePassword });
                if (result?.error) throw new Error();
                try {
                    Object.keys(localStorage).filter(key => key.startsWith("jurnalku_draft_" + userId + "_")).forEach(key => localStorage.removeItem(key));
                } catch { /* The server account has already been deleted. */ }
                router.replace("/login"); router.refresh();
            }
            catch { toast.error("Akunmu belum terhapus. Cek kata sandinya, lalu coba lagi, ya."); setConfirmOpen(false); }
        });
    };

    return <div className="surface max-w-5xl divide-y">
        <section className="grid gap-6 p-5 sm:p-7 md:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
            <div><h2 className="text-base font-semibold">Profil pribadi</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Nama yang dilihat temanmu di jurnal dan undangan.</p></div>
            <form onSubmit={saveName} className="max-w-lg space-y-5"><div><label htmlFor="profile-email" className="field-label">Email</label><Input id="profile-email" type="email" value={email} disabled /><p className="mt-2 text-xs text-muted-foreground">Email akun belum bisa diganti.</p></div><div><label htmlFor="profile-name" className="field-label">Nama panggilan</label><Input id="profile-name" value={name} onChange={event => setName(event.target.value)} required autoComplete="nickname" /></div><Button type="submit" disabled={updating || name === initialName || !name.trim()}>{updating && <Loader2 className="size-4 animate-spin" />}Simpan perubahan</Button></form>
        </section>
        <section className="grid gap-6 p-5 sm:p-7 md:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
            <div><h2 className="text-base font-semibold">Keamanan akun</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Pakai kata sandi yang beda dari akun lain biar jurnalmu tetap aman.</p></div>
            <form onSubmit={savePassword} className="max-w-lg space-y-5"><div><label htmlFor="current-password" className="field-label">Kata sandi saat ini</label><Input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} required /></div><div><label htmlFor="new-password" className="field-label">Kata sandi baru</label><Input id="new-password" type="password" autoComplete="new-password" value={newPassword} onChange={event => setNewPassword(event.target.value)} placeholder="Minimal 8 karakter" minLength={8} required /></div><Button type="submit" variant="outline" disabled={changing || !currentPassword || newPassword.length < 8}>{changing && <Loader2 className="size-4 animate-spin" />}Ganti kata sandi</Button></form>
        </section>
        <section className="grid gap-6 p-5 sm:p-7 md:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
            <div><h2 className="text-base font-semibold">Ruang yang nyaman</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Pilih tampilan yang bikin kamu betah nulis.</p></div>
            <div className="self-center"><ThemeCustomizer trigger={<Button variant="outline"><Palette className="size-4" />Atur tampilan<ArrowRight className="size-4" /></Button>} /></div>
        </section>
        <section className="grid gap-6 p-5 sm:p-7 md:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
            <div><h2 className="text-base font-semibold">Hapus akun</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Kalau dihapus, akunmu nggak bisa dikembalikan.</p></div>
            <form className="max-w-lg space-y-4" onSubmit={event => { event.preventDefault(); setConfirmOpen(true); }}><div><label htmlFor="delete-password" className="field-label">Ketik kata sandi saat ini</label><Input id="delete-password" type="password" autoComplete="current-password" value={deletePassword} onChange={event => setDeletePassword(event.target.value)} required disabled={deleting} /></div><Button type="submit" variant="destructive" disabled={!deletePassword || deleting}><Trash2 className="size-4" />Hapus akun saya</Button></form>
        </section>
        <section className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7"><div><h2 className="text-base font-semibold">Status email</h2><p className="mt-2 text-sm text-muted-foreground">{emailVerified ? "Emailmu sudah terverifikasi. Siap terima undangan teman!" : "Verifikasi email dulu, yuk, biar bisa terima undangan teman."}</p></div>{!emailVerified && <Link href="/verify-email" className="inline-flex min-h-11 items-center rounded-md text-sm font-medium text-primary underline">Verifikasi email</Link>}</section>
        <ConfirmDialog open={confirmOpen} onOpenChange={open => { if (!deleting) setConfirmOpen(open); }} title="Hapus akun secara permanen?" description="Akun, semua tulisan, tag, undangan, dan akses berbagi akan dihapus permanen. Semuanya nggak bisa dikembalikan." confirmText="Ya, hapus akun" destructive onConfirm={remove} loading={deleting} />
    </div>;
}
