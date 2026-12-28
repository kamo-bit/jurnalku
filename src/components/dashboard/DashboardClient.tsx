"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { Search, Plus, CalendarDays, List, Lock, Users, ArrowUpRight, X, PenLine, Trash2 } from "lucide-react";
import { format, isSameMonth, startOfDay, addDays, startOfMonth, addMonths } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { getMyEntries, deleteEntryAction, getCalendarEntryDaysAction } from "@/app/actions/journal";
import { useDebounce } from "@/hooks/useDebounce";
import { htmlToText } from "@/lib/plain-text";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Entry {
    id: string;
    title: string | null;
    content: string;
    privacyStatus: "LOCKED" | "UNLOCKED";
    createdAt: Date | string;
    tags?: { id: string; name: string }[];
}

export function DashboardClient() {
    const [tab, setTab] = useState("timeline");
    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 300);
    const [date, setDate] = useState<Date>();
    const [month, setMonth] = useState(new Date());
    const [days, setDays] = useState<number[]>([]);
    const [entries, setEntries] = useState<Entry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);
    const requestId = useRef(0);
    const loadingRef = useRef(false);
    const dateFilter = date ? startOfDay(date).toISOString() : undefined;
    const dateEndFilter = date ? addDays(startOfDay(date), 1).toISOString() : undefined;

    const load = useCallback(async (nextPage = 1) => {
        const request = ++requestId.current;
        loadingRef.current = true;
        setLoading(true);
        if (nextPage === 1) setPage(1);
        setError(false);
        try {
            const response = await getMyEntries({ page: nextPage, search: debouncedSearch, date: dateFilter, dateEnd: dateEndFilter });
            if (request !== requestId.current) return;
            if (!response.ok) throw new Error(response.error);
            const result = response.data;
            setEntries(previous => nextPage === 1 ? result : [...previous, ...result]);
            setPage(nextPage);
            setHasMore(result.length === 20);
        } catch {
            if (request === requestId.current) setError(true);
        } finally {
            if (request === requestId.current) { setLoading(false); loadingRef.current = false; }
        }
    }, [debouncedSearch, dateFilter, dateEndFilter]);

    useEffect(() => {
        // Reset the loading state when the server query changes.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
        // This ref is a request sequence, not a DOM element; invalidate its latest value on cleanup.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        return () => { requestId.current++; };
    }, [load]);

    useEffect(() => {
        let active = true;
        getCalendarEntryDaysAction({ month: month.getMonth() + 1, year: month.getFullYear(), rangeStart: startOfMonth(month).toISOString(), rangeEnd: addMonths(startOfMonth(month), 1).toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }).then(result => {
            if (active && result.ok) setDays(result.data);
        }).catch(() => { if (active) setDays([]); });
        return () => { active = false; };
    }, [month, entries]);

    const remove = async () => {
        if (!deleteId) return;
        setDeleting(true);
        try {
            const response = await deleteEntryAction({ entryId: deleteId });
            if (!response.ok) throw new Error(response.error);
            setEntries(previous => previous.filter(entry => entry.id !== deleteId));
            setDeleteId(null);
            toast.success("Tulisan sudah dihapus.");
        } catch { toast.error("Tulisan belum terhapus. Coba lagi, ya."); }
        finally { setDeleting(false); }
    };

    const calendar = <Calendar
        mode="single" locale={idLocale} selected={date} month={month} onMonthChange={setMonth}
        onSelect={setDate}
        modifiers={{ hasEntry: day => isSameMonth(day, month) && days.includes(day.getDate()) }}
        modifiersClassNames={{ hasEntry: "[&_button]:font-bold [&_button]:underline [&_button]:decoration-primary [&_button]:underline-offset-[5px]" }}
        className="w-full bg-transparent p-0 [--cell-size:2.5rem]"
    />;

    return <>
        <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
            <div><h1 className="text-[1.75rem] font-semibold tracking-[-0.035em] sm:text-[2rem]">Jurnalmu</h1><p className="mt-2 text-sm text-muted-foreground">Cerita, isi pikiran, dan momen yang pengin kamu simpan.</p></div>
            <Link href="/entry/new" className={buttonVariants()}><Plus className="size-4" />Tulis cerita</Link>
        </div>

        <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_320px]">
            <section aria-label="Daftar jurnal" className="min-w-0">
                <div className="mb-5 flex flex-wrap items-center gap-3">
                    <div className="relative min-w-[180px] flex-1">
                        <Search className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted-foreground" />
                        <Input aria-label="Cari judul atau isi jurnal" placeholder="Lagi cari cerita apa?" value={search} onChange={event => setSearch(event.target.value)} className="pl-10 pr-10" />
                        {search && <button className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-lg text-muted-foreground" aria-label="Hapus pencarian" onClick={() => setSearch("")}><X className="size-4" /></button>}
                    </div>
                    <Tabs value={tab} onValueChange={value => setTab(String(value))}>
                        <TabsList aria-label="Tampilan jurnal">
                            <TabsTrigger value="timeline" className="gap-2 px-3"><List className="size-4" />Daftar tulisan</TabsTrigger>
                            <TabsTrigger value="calendar" className="gap-2 px-3"><CalendarDays className="size-4" />Kalender</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
                {tab === "calendar" && <div className="surface mb-5 max-w-[380px] p-5">{calendar}</div>}
                <div className="mb-3 flex min-h-8 items-center justify-between gap-3 text-xs text-muted-foreground">
                    <span>{date ? format(date, "EEEE, d MMMM yyyy", { locale: idLocale }) : "Semua ceritamu, yang terbaru di atas"}</span>
                    {date && <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => setDate(undefined)}><X className="size-3" />Hapus filter</Button>}
                </div>
                <div className="surface overflow-hidden">
                    {loading && page === 1 ? <LoadingState message="Lagi buka jurnalmu..." /> : error ? <ErrorState title="Jurnalmu belum kebuka" message="Cek internetmu, lalu coba buka lagi, ya." onRetry={() => void load()} /> : entries.length === 0 ? <EmptyState title={search || date ? "Belum ketemu ceritanya" : "Mau cerita apa hari ini?"} description={search || date ? "Coba tanggal atau kata lain. Mungkin ceritanya ada di sana." : "Nggak perlu mikirin kata-kata yang sempurna. Mulai aja dari yang kamu rasain hari ini."} action={search || date ? <Button variant="outline" onClick={() => { setSearch(""); setDate(undefined); }}>Lihat semua tulisan</Button> : <Link href="/entry/new" className={buttonVariants()}><PenLine className="size-4" />Mulai nulis</Link>} /> : <div className="divide-y">
                        {entries.map(entry => <article key={entry.id} className="group relative flex gap-4 p-5 transition-colors hover:bg-muted/35 sm:gap-6 sm:p-6">
                            <time dateTime={new Date(entry.createdAt).toISOString()} className="hidden w-10 shrink-0 pt-0.5 text-center sm:block">
                                <span className="block text-[1.65rem] leading-none font-medium tracking-tight tabular-nums">{format(new Date(entry.createdAt), "dd")}</span>
                                <span className="mt-1.5 block text-xs text-muted-foreground">{format(new Date(entry.createdAt), "MMM", { locale: idLocale })}</span>
                            </time>
                            <div className="min-w-0 flex-1">
                                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs text-muted-foreground">{format(new Date(entry.createdAt), "EEEE, d MMM yyyy", { locale: idLocale })}</span>
                                    <span className={cn("privacy-badge", entry.privacyStatus === "UNLOCKED" && "privacy-badge-shared")}>{entry.privacyStatus === "LOCKED" ? <Lock className="size-3" /> : <Users className="size-3" />}{entry.privacyStatus === "LOCKED" ? "Privat" : "Dibagikan"}</span>
                                </div>
                                <Link href={"/entry/" + entry.id} className="block rounded-sm"><h2 className="break-words text-[17px] leading-6 font-semibold tracking-[-0.015em] group-hover:text-primary">{entry.title || "Belum ada judul"}</h2><p className="mt-2 line-clamp-2 break-words text-sm leading-6 text-muted-foreground">{htmlToText(entry.content) || "Ceritanya belum ditulis."}</p></Link>
                                <div className="mt-3 flex items-end justify-between gap-2">
                                    <div className="flex min-w-0 flex-wrap gap-1.5">{entry.tags?.map(tag => <span key={tag.id} className="rounded-md bg-muted px-2 py-1 text-[11px] text-muted-foreground">#{tag.name}</span>)}</div>
                                    <div className="flex shrink-0 gap-0.5">
                                        <Link href={"/entry/" + entry.id + "/edit"} aria-label={"Edit " + (entry.title || "jurnal")} className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-11 text-muted-foreground")}><PenLine className="size-3.5" /></Link>
                                        <Button variant="ghost" size="icon" className="size-11 text-muted-foreground hover:text-destructive" onClick={() => setDeleteId(entry.id)} aria-label={"Hapus " + (entry.title || "jurnal")}><Trash2 className="size-3.5" /></Button>
                                    </div>
                                </div>
                            </div>
                        </article>)}
                    </div>}
                </div>
                {hasMore && !error && <div className="mt-5 flex justify-center"><Button variant="outline" disabled={loading} onClick={() => { if (!loadingRef.current) void load(page + 1); }}>{loading ? "Sebentar, ya..." : "Lihat cerita sebelumnya"}</Button></div>}
                {!loading && entries.length > 0 && <p className="mt-5 text-center text-xs text-muted-foreground">{entries.length} tulisan ditampilkan{!hasMore && " · Semua cerita sudah tampil"}</p>}
            </section>
            <aside aria-label="Kalender dan inspirasi menulis" className="hidden space-y-6 xl:block">
                {tab === "timeline" && <section className="surface p-4"><h2 className="mb-5 text-sm font-semibold">Mau baca hari yang mana?</h2>{calendar}<p className="mt-4 border-t pt-3 text-xs leading-5 text-muted-foreground">Ada garis di tanggalnya? Kamu nulis di hari itu. Pilih buat baca lagi.</p></section>}
                <section className="px-1 py-2"><h2 className="text-lg leading-7 font-medium tracking-tight">Hal kecil apa yang bikin kamu senyum hari ini?</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Beberapa kalimat aja cukup buat menyimpan momen.</p><Link href="/entry/new" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary">Tulis di sini<ArrowUpRight className="size-4" /></Link></section>
            </aside>
        </div>
        <ConfirmDialog open={Boolean(deleteId)} onOpenChange={open => { if (!open && !deleting) setDeleteId(null); }} title="Hapus tulisan ini?" description="Tulisan ini akan dihapus permanen dan nggak bisa dikembalikan." confirmText="Hapus tulisan" destructive onConfirm={remove} loading={deleting} />
    </>;
}
