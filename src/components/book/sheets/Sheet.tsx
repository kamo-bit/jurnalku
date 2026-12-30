"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useBook } from "../BookShell";

/** `marker` changes when the same sheet shows other content, such as the next page of a journal. */
export function SheetHeader({ title, back, marker }: { title: string; back?: string; marker?: string | number }) {
    const { close } = useBook();
    const heading = useRef<HTMLHeadingElement>(null);
    useEffect(() => {
        const element = heading.current;
        const dialog = element?.closest("dialog");
        if (!element || !dialog?.open) return;
        dialog.scrollTop = 0;
        element.focus({ preventScroll: true });
    }, [title, marker]);
    return <header>
        {back && <Link className="tombol" href={back}>Kembali</Link>}
        <h2 id="judulLembar" ref={heading} tabIndex={-1}>{title}</h2>
        {!back && <button type="button" className="tombol" onClick={close}>Tutup</button>}
    </header>;
}

/** One line at the bottom of the sheet that says what just happened. */
export function useNotice() {
    const [notice, setNotice] = useState("");
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const say = useCallback((text: string, stay = false) => {
        clearTimeout(timer.current);
        setNotice(text);
        if (!stay) timer.current = setTimeout(() => setNotice(""), 6000);
    }, []);
    useEffect(() => () => clearTimeout(timer.current), []);
    return [<p key="kabar" id="kabar" role="status">{notice}</p>, say] as const;
}

/** Escape inside a question answers "Batal" instead of closing the whole sheet. */
export const escapeCancels = (cancel: () => void) => (event: React.KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    cancel();
};
