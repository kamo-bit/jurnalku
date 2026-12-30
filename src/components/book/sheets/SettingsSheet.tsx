"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { changePassword, deleteUser, signOut, updateUser } from "@/lib/auth/client";
import { clearDraft, listDrafts } from "@/lib/draft";
import { useBook } from "../BookShell";
import { getStartView, setStartView, subscribeStartView, type StartView } from "../view";
import { SheetHeader, escapeCancels, useNotice } from "./Sheet";

const MOODS = [["system", "Ikut perangkat"], ["light", "Sore"], ["dark", "Malam"]] as const;
const VIEWS = [["buku", "Buku di meja"], ["daftar", "Daftar biasa"]] as const;
const none = () => () => {};

function Choice<T extends string>({ name, legend, options, value, onChange }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: string | undefined; onChange(value: T): void }) {
    return <fieldset>
        <legend>{legend}</legend>
        <div className="pilih">{options.map(([key, text]) => <label key={key}>
            <input type="radio" name={name} value={key} checked={value === key} onChange={() => onChange(key)} /><span>{text}</span>
        </label>)}</div>
    </fieldset>;
}

export function SettingsSheet({ userId, name: savedName, email, emailVerified }: { userId: string; name: string; email: string; emailVerified: boolean }) {
    const { flush } = useBook();
    const router = useRouter();
    const { theme, setTheme } = useTheme();
    const inBrowser = useSyncExternalStore(none, () => true, () => false);
    const view = useSyncExternalStore<StartView>(subscribeStartView, getStartView, () => "buku");
    const [name, setName] = useState(savedName);
    const [busy, start] = useTransition();
    const [asking, setAsking] = useState<"" | "out" | "delete">("");
    const [notice, say] = useNotice();

    const chooseView = (next: StartView) => {
        if (!setStartView(next)) return say("Pilihannya nggak bisa disimpan di browser ini.");
        say(next === "daftar" ? "Mulai kunjungan berikutnya Jurnalku dibuka sebagai daftar." : "Mulai kunjungan berikutnya Jurnalku dibuka di meja.");
    };
    const saveName = (event: React.FormEvent) => {
        event.preventDefault();
        start(async () => {
            const result = await updateUser({ name: name.trim() }).catch(() => null);
            if (!result || result.error) return say("Namanya belum tersimpan. Coba lagi, ya.");
            say("Nama panggilanmu sudah diganti.");
            router.refresh();
        });
    };
    const savePassword = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        start(async () => {
            const result = await changePassword({ currentPassword: String(data.get("current")), newPassword: String(data.get("next")), revokeOtherSessions: true }).catch(() => null);
            if (!result) return say("Kata sandinya belum terganti. Cek koneksimu, lalu coba lagi.");
            if (result.error) return say("Kata sandinya belum terganti. Cek lagi kata sandi yang sekarang, ya.");
            form.reset();
            say("Kata sandi sudah diganti. Perangkat lain perlu masuk lagi.");
        });
    };
    const leave = (sure: boolean) => start(async () => {
        if (!sure && !await flush()) return setAsking("out");
        const result = await signOut().catch(() => null);
        if (!result || result.error) return say("Belum bisa keluar. Cek koneksimu, lalu coba lagi.");
        // A full load, so nothing of this account stays in memory.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        location.assign("/login");
    });
    const remove = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const password = String(new FormData(event.currentTarget).get("password"));
        start(async () => {
            const result = await deleteUser({ password }).catch(() => null);
            if (!result) return say("Akunmu belum terhapus. Cek koneksimu, lalu coba lagi.");
            if (result.error) return say("Akunmu belum terhapus. Cek kata sandinya, lalu coba lagi.");
            for (const id of listDrafts(userId)) clearDraft(`${userId}_${id}`);
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            location.assign("/");
        });
    };

    return <>
        <SheetHeader title="Pengaturan" />

        <h3>Tampilan</h3>
        <Choice name="suasana" legend="Suasana" options={MOODS} value={inBrowser ? theme : undefined} onChange={setTheme} />
        <Choice name="tampilan" legend="Saat Jurnalku dibuka" options={VIEWS} value={inBrowser ? view : undefined} onChange={chooseView} />
        <p className="redup keterangan">Daftar biasa lebih ringan, cocok buat internet pelan atau perangkat lama. Pilihan ini berlaku di perangkat ini aja.</p>

        <h3>Profil</h3>
        <form onSubmit={saveName}>
            <label>Nama panggilan<input name="name" value={name} onChange={event => setName(event.target.value)} maxLength={60} required autoComplete="nickname" /></label>
            <p className="redup keterangan">Nama ini yang dilihat temanmu.</p>
            <label>Email<input type="email" value={email} disabled /></label>
            <p className="redup keterangan">{emailVerified ? "Sudah terverifikasi. " : <>Belum terverifikasi, jadi kamu belum bisa menerima undangan yang dikirim ke email ini. <Link href="/verify-email">Verifikasi email</Link>. </>}Email akun belum bisa diganti.</p>
            <div className="tombolan"><button type="submit" className="tombol" disabled={busy || !name.trim() || name.trim() === savedName}>Simpan nama</button></div>
        </form>

        <h3>Kata sandi</h3>
        <form onSubmit={savePassword}>
            <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
            <label>Kata sandi sekarang<input type="password" name="current" required autoComplete="current-password" /></label>
            <label>Kata sandi baru, minimal 8 karakter<input type="password" name="next" minLength={8} required autoComplete="new-password" /></label>
            <div className="tombolan"><button type="submit" className="tombol" disabled={busy}>Ganti kata sandi</button></div>
        </form>

        <h3>Akun</h3>
        {asking === "out" && <div onKeyDown={escapeCancels(() => setAsking(""))}>
            <p>Masih ada tulisan yang belum tersimpan ke akunmu. Tulisannya tetap ada di browser ini, dan disimpan setelah kamu masuk lagi di sini.</p>
            <button type="button" className="tombol" disabled={busy} onClick={() => leave(true)}>Tetap keluar</button>{" "}
            <button type="button" className="tombol" autoFocus onClick={() => setAsking("")}>Batal</button>
        </div>}
        {asking === "delete" && <div onKeyDown={escapeCancels(() => setAsking(""))}>
            <p>Akun, semua tulisan, tag, undangan, dan akses berbagi akan dihapus permanen, dan nggak bisa dikembalikan.</p>
            <form onSubmit={remove}>
                <label>Ketik kata sandimu untuk melanjutkan<input type="password" name="password" required autoFocus autoComplete="current-password" /></label>
                <div className="tombolan">
                    <button type="submit" className="tombol hapus" disabled={busy}>{busy ? "Menghapus…" : "Hapus akun"}</button>
                    <button type="button" className="tombol" onClick={() => setAsking("")}>Batal</button>
                </div>
            </form>
        </div>}
        {!asking && <>
            <button type="button" className="tombol" disabled={busy} onClick={() => leave(false)}>Keluar</button>{" "}
            <button type="button" className="tombol hapus" disabled={busy} onClick={() => setAsking("delete")}>Hapus akun</button>
        </>}
        {notice}
    </>;
}
