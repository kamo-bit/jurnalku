"use client";

import { useEffect } from "react";
import { SheetHeader } from "@/components/book/sheets/Sheet";

export default function BookError({ error, retry }: { error: unknown; retry: () => void }) {
    useEffect(() => { console.error(error); }, [error]);
    return <>
        <SheetHeader title="Belum bisa dibuka" />
        <p>Cek koneksimu, lalu coba lagi.</p>
        <button type="button" className="tombol" onClick={() => retry()}>Coba lagi</button>
    </>;
}
