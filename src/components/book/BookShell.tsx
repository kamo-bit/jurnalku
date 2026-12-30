"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { kerangka } from "./engine/kerangka";
import { bookFonts } from "./fonts";
import "./book.css";

type Engine = ReturnType<typeof import("./engine/antarmuka").pasang>;

const HOME = "/dashboard";

interface Book {
    close(): void;
    /** Send everything that is still on this device only. False when something could not be saved. */
    flush(): Promise<boolean>;
}

const BookContext = createContext<Book | null>(null);

export function useBook(): Book {
    const book = useContext(BookContext);
    if (!book) throw new Error("useBook only works inside BookShell");
    return book;
}

interface Props {
    userId: string;
    year: number;
    children: React.ReactNode;
}

/**
 * The room with the book. It stays mounted while the address changes, so opening Teman or Pengaturan
 * only lays a sheet over it. Everything inside `host` belongs to the engine; React never renders there.
 */
export function BookShell({ userId, year, children }: Props) {
    const pathname = usePathname();
    const router = useRouter();
    const { setTheme } = useTheme();
    const host = useRef<HTMLDivElement>(null);
    const sheet = useRef<HTMLDialogElement>(null);
    const openedHere = useRef(false);
    const [engine, setEngine] = useState<Engine | null>(null);
    const [failed, setFailed] = useState(false);
    const [opening, startOpening] = useTransition();
    const [skeleton] = useState(() => ({ __html: kerangka(year) }));

    const hasSheet = /^\/(friends|settings)(\/|$)/.test(pathname);
    const nested = pathname.split("/").length > 2;
    const entry = /^\/entry\/([^/]+)/.exec(pathname)?.[1];

    useEffect(() => {
        let left = false;
        let running: Engine | null = null;
        import("./engine/antarmuka").then(({ pasang }) => {
            if (left || !host.current) return;
            running = pasang(host.current, {
                userId,
                pergi(to) {
                    if (to === "home") return router.replace(HOME);
                    openedHere.current = true;
                    startOpening(() => router.push(`/${to}`));
                },
                masukLagi() {
                    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- the room has to start over with the new session
                    location.assign("/login?callbackUrl=" + encodeURIComponent(location.pathname));
                },
            });
            setEngine(running);
            void running.mulai();
        }).catch(error => {
            console.error(error);
            if (!left) setFailed(true);
        });
        return () => {
            left = true;
            running?.lepas();
        };
    }, [userId, router]);

    useEffect(() => { engine?.aturTema(setTheme); }, [engine, setTheme]);

    // An entry address only says where to open the book. After that the reader turns the pages.
    useEffect(() => {
        if (!engine || !entry) return;
        void engine.buka(entry === "new" ? { jenis: "tulis" } : { jenis: "tulisan", id: decodeURIComponent(entry) });
        router.replace(HOME);
    }, [engine, entry, router]);

    // Closing goes one step back only when the book is that step. After a visit to a friend's journal it is not.
    useEffect(() => { if (nested) openedHere.current = false; }, [nested]);

    const close = useCallback(() => {
        const back = openedHere.current;
        openedHere.current = false;
        if (back) router.back();
        else router.replace(HOME);
    }, [router]);

    useEffect(() => {
        const dialog = sheet.current;
        if (!dialog) return;
        if (!hasSheet) {
            if (dialog.open) dialog.close();
            return;
        }
        if (!dialog.open) dialog.showModal();
        dialog.scrollTop = 0;
        document.getElementById("judulLembar")?.focus({ preventScroll: true });
    }, [hasSheet, pathname]);

    const book = useMemo<Book>(() => ({ close, flush: async () => engine ? engine.bereskan() : true }), [close, engine]);

    return <div className={`book ${bookFonts}`} data-tempat="awal">
        <div ref={host} className="tuan" dangerouslySetInnerHTML={skeleton} />
        {opening && <p className="menunggu" role="status">Membuka…</p>}
        {failed && <div className="gagal" role="alert">
            <p>Jurnalmu belum bisa dibuka. Cek koneksimu, lalu coba lagi.</p>
            <button type="button" className="tombol utama" onClick={() => location.reload()}>Coba lagi</button>
        </div>}
        <dialog
            ref={sheet} className="sheet" aria-labelledby="judulLembar"
            onCancel={event => { if (event.target === event.currentTarget) { event.preventDefault(); close(); } }}
            // The close event can arrive late, when Forward has already opened the sheet again.
            onClose={event => { if (event.target === event.currentTarget && hasSheet && !event.currentTarget.open) close(); }}
            onPointerDown={event => { if (event.target === event.currentTarget && event.clientX < event.currentTarget.getBoundingClientRect().left) close(); }}
        >
            <BookContext value={book}>{children}</BookContext>
        </dialog>
    </div>;
}
