"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { acceptInviteAction, rejectInviteAction } from "@/app/actions/friendship";

export function InviteDecision({ token, inviterName, inviterId }: { token: string; inviterName: string; inviterId: string }) {
    const router = useRouter();
    const [pending, start] = useTransition();
    const [rejected, setRejected] = useState(false);
    const [error, setError] = useState("");

    const answer = (accept: boolean) => start(async () => {
        setError("");
        try {
            const result = accept ? await acceptInviteAction({ token }) : await rejectInviteAction({ token });
            if (!result.ok) return setError(result.error || "Jawabanmu belum tersimpan. Coba lagi, ya.");
            if (accept) router.push(`/friends/${inviterId}`);
            else setRejected(true);
        } catch { setError("Koneksinya terputus. Cek internetmu, lalu coba lagi, ya."); }
    });

    if (rejected) return <div role="status" className="ringkas">
        <h1>Undangan ditolak</h1>
        <p>Kamu nggak akan melihat jurnal {inviterName}. Kalau berubah pikiran, minta undangan baru, ya.</p>
        <div className="tombolan"><Link href="/dashboard" className="tombol utama">Buka jurnalmu</Link></div>
    </div>;

    return <div className="ringkas">
        <h1>{inviterName} mengajak kamu baca jurnalnya</h1>
        <p>Kalau kamu terima, kamu bisa membaca tulisan yang dibagikan {inviterName}. Tulisan privatnya tetap nggak terlihat, dan jurnalmu sendiri nggak ikut terbuka.</p>
        {error && <p role="alert" className="salah">{error}</p>}
        <div className="tombolan">
            <button type="button" className="tombol utama" disabled={pending} onClick={() => answer(true)}>Terima undangan</button>
            <button type="button" className="tombol" disabled={pending} onClick={() => answer(false)}>Tolak</button>
        </div>
    </div>;
}
