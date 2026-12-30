"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cancelInviteAction, createInviteLinkAction, removeFriendAction, sendInviteEmailAction } from "@/app/actions/friendship";
import { LocalDate } from "@/components/shared/LocalDate";
import { sampulTeman } from "../engine/warna";
import { SheetHeader, escapeCancels, useNotice } from "./Sheet";

interface Props {
    authors: { id: string; name: string; email: string }[];
    friends: { friendshipId: string; inviteeName: string; inviteeEmail: string }[];
    invites: { id: string; token: string; inviteeEmail: string | null; expiresAt: Date }[];
}

const OFFLINE = "Belum berhasil. Cek koneksimu, lalu coba lagi.";

export function FriendsSheet({ authors, friends, invites }: Props) {
    const router = useRouter();
    const [busy, start] = useTransition();
    const [asking, setAsking] = useState("");
    const [email, setEmail] = useState("");
    const [notice, say] = useNotice();

    // The sheet always shows what the server has, so every change ends with a refresh.
    const run = (action: () => Promise<{ ok: true; data: unknown } | { ok: false; error: string }>, done: () => void) => start(async () => {
        try {
            const result = await action();
            if (!result.ok) return say(result.error);
            done();
            router.refresh();
        } catch {
            say(OFFLINE);
        }
    });
    const copy = async (url: string) => {
        try {
            await navigator.clipboard.writeText(url);
            say("Link undangan sudah disalin. Kirim ke temanmu, ya.");
        } catch {
            say(`Linknya nggak bisa disalin otomatis. Salin sendiri dari sini: ${url}`, true);
        }
    };
    const invite = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const to = email.trim().toLowerCase();
        const byEmail = ((event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value === "email";
        if (byEmail && !to) {
            (event.currentTarget.elements.namedItem("email") as HTMLInputElement).focus();
            return say("Isi email temanmu dulu, ya.");
        }
        if (byEmail) return run(() => sendInviteEmailAction({ email: to }), () => { setEmail(""); say(`Undangan sudah dikirim ke ${to}.`); });
        let url = "";
        run(async () => {
            const result = await createInviteLinkAction({ email: to || undefined });
            if (result.ok) url = result.data.url;
            return result;
        }, () => { setEmail(""); void copy(url); });
    };

    return <>
        <SheetHeader title="Teman" />

        <h3>Jurnal teman</h3>
        {!authors.length && <p className="redup">Belum ada. Kalau ada teman yang membagikan jurnalnya ke kamu, bukunya muncul di sini.</p>}
        <ul>{authors.map(author => <li key={author.id}>
            <Link className="jurnal" href={`/friends/${author.id}`}>
                <i style={{ "--s": sampulTeman(author.id) } as React.CSSProperties} />
                <span>{author.name}<small>{author.email}</small></span>
            </Link>
        </li>)}</ul>

        <h3>Yang bisa baca tulisanmu</h3>
        <p className="redup">{friends.length ? "Mereka cuma bisa baca tulisan yang kamu bagikan." : "Belum ada. Undang orang yang kamu percaya, mereka cuma bisa baca tulisan yang kamu bagikan."}</p>
        <ul>{friends.map(friend => <li key={friend.friendshipId} className="orang">
            <span>{friend.inviteeName}<small>{friend.inviteeEmail}</small></span>
            {asking === friend.friendshipId
                ? <div className="yakin" onKeyDown={escapeCancels(() => setAsking(""))}>
                    <p>{friend.inviteeName} nggak akan bisa baca jurnalmu lagi. Semua link undangan yang masih berlaku juga dibatalkan.</p>
                    <button type="button" className="tombol hapus" disabled={busy} onClick={() => run(() => removeFriendAction({ friendshipId: friend.friendshipId }), () => { setAsking(""); say(`${friend.inviteeName} sudah nggak bisa baca jurnalmu.`); })}>{busy ? "Mencabut…" : "Cabut akses"}</button>{" "}
                    <button type="button" className="tombol" autoFocus disabled={busy} onClick={() => setAsking("")}>Batal</button>
                </div>
                : <button type="button" className="tombol" aria-label={`Cabut akses ${friend.inviteeName}`} onClick={() => setAsking(friend.friendshipId)}>Cabut akses</button>}
        </li>)}</ul>

        <h3>Undang teman</h3>
        <form onSubmit={invite}>
            <label>Email temanmu, boleh dikosongkan
                <input type="email" name="email" autoComplete="off" aria-describedby="undangKet" value={email} onChange={event => setEmail(event.target.value)} />
            </label>
            <p className="redup keterangan" id="undangKet">Kalau diisi, cuma pemilik email itu yang bisa menerima undangannya. Kalau dikosongkan, siapa pun yang punya linknya bisa. Tiap link berlaku tiga hari dan cuma sekali pakai.</p>
            <div className="tombolan">
                <button type="submit" className="tombol utama" value="link" disabled={busy}>Bikin link undangan</button>
                <button type="submit" className="tombol" value="email" disabled={busy}>Kirim lewat email</button>
            </div>
        </form>

        {!!invites.length && <>
            <h3>Undangan yang menunggu</h3>
            <ul>{invites.map(item => <li key={item.id} className="orang">
                <span>{item.inviteeEmail || "Siapa pun yang punya linknya"}<small>Berlaku sampai <LocalDate value={item.expiresAt} short /></small></span>
                <button type="button" className="tombol" onClick={() => copy(`${location.origin}/invite/${item.token}`)}>Salin link</button>
                <button type="button" className="tombol" disabled={busy} onClick={() => run(() => cancelInviteAction({ tokenId: item.id }), () => say("Undangannya sudah dibatalkan."))}>Batalkan</button>
            </li>)}</ul>
        </>}
        {notice}
    </>;
}
