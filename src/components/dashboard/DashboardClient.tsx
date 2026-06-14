"use client";

import * as React from "react";
import { useState, useEffect, useTransition, useCallback } from "react";
import { Search, Plus, Calendar as CalendarIcon, Clock, Lock, Globe, Trash2, Edit2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingState } from "@/components/shared/LoadingState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import Link from "next/link";
import { getMyEntries, deleteEntryAction, getCalendarEntryDaysAction } from "@/app/actions/journal";
import { useDebounce } from "@/hooks/useDebounce";

// Type definition based on db schema
interface Entry {
    id: string;
    title: string | null;
    content: string;
    privacyStatus: "LOCKED" | "UNLOCKED";
    createdAt: Date | string;
    tags?: { id: string, name: string }[];
}

export function DashboardClient() {
    const [tab, setTab] = useState<"timeline" | "calendar">("timeline");
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery, 300);
    
    const [entries, setEntries] = useState<Entry[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [isPending, startTransition] = useTransition();

    // Calendar state
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());
    const [calendarDays, setCalendarDays] = useState<number[]>([]);
    
    // Delete state
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const loadEntries = useCallback(async (pageNum: number, search: string, reset: boolean = false) => {
        setLoading(true);
        try {
            const res = await getMyEntries({ page: pageNum, search });
            if (res.ok && Array.isArray(res.data)) {
                const fetched = res.data as Entry[];
                if (reset) {
                    setEntries(fetched);
                } else {
                    setEntries(prev => [...prev, ...fetched]);
                }
                setHasMore(fetched.length === 20); // max 20 per page
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    const loadCalendarDays = useCallback(async (monthDate: Date) => {
        try {
            const month = monthDate.getMonth() + 1;
            const year = monthDate.getFullYear();
            const res = await getCalendarEntryDaysAction({ month, year });
            if (res.ok && Array.isArray(res.data)) {
                setCalendarDays(res.data);
            }
        } catch (error) {
            console.error(error);
        }
    }, []);

    const fetchTimeline = useCallback(() => {
        setPage(1);
        startTransition(() => {
            loadEntries(1, debouncedSearch, true);
        });
    }, [debouncedSearch, loadEntries]);

    const fetchCalendarDate = useCallback((d: Date) => {
        const dateStr = d.toISOString().split('T')[0];
        setPage(1);
        setLoading(true);
        getMyEntries({ page: 1, date: dateStr }).then((res) => {
            if (res.ok && Array.isArray(res.data)) {
                setEntries(res.data as Entry[]);
                setHasMore((res.data as Entry[]).length === 20);
            }
            setLoading(false);
        });
    }, []);

    // Effect for timeline & search
    useEffect(() => {
        if (tab === "timeline") {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            fetchTimeline();
        }
    }, [tab, fetchTimeline]);

    // Effect for calendar days loading
    useEffect(() => {
        if (tab === "calendar") {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            loadCalendarDays(calendarMonth);
        }
    }, [tab, calendarMonth, loadCalendarDays]);

    // Handle calendar date selection
    useEffect(() => {
        if (tab === "calendar" && date) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            fetchCalendarDate(date);
        }
    }, [tab, date, fetchCalendarDate]);

    const handleLoadMore = () => {
        if (loading || !hasMore) return;
        const nextPage = page + 1;
        setPage(nextPage);
        startTransition(() => {
            if (tab === "timeline") {
                loadEntries(nextPage, debouncedSearch, false);
            } else if (date) {
                const dateStr = date.toISOString().split('T')[0];
                getMyEntries({ page: nextPage, date: dateStr }).then((res) => {
                    if (res.ok && Array.isArray(res.data)) {
                        setEntries(prev => [...prev, ...res.data as Entry[]]);
                        setHasMore((res.data as Entry[]).length === 20);
                    }
                });
            }
        });
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        const res = await deleteEntryAction({ entryId: deleteId });
        if (res.ok) {
            setEntries(entries.filter(e => e.id !== deleteId));
            setDeleteId(null);
            // If calendar is open, we might need to refresh calendar days
            if (tab === "calendar") loadCalendarDays(calendarMonth);
        }
    };

    const renderEntryCard = (entry: Entry) => {
        const d = new Date(entry.createdAt);
        return (
            <Card key={entry.id} className="mb-4 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-2 flex flex-row items-start justify-between">
                    <div>
                        <h3 className="text-xl font-bold tracking-tight">{entry.title || "Tanpa Judul"}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                            <Clock className="w-4 h-4" />
                            {d.toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' })} • {d.toLocaleTimeString("id-ID", { hour: '2-digit', minute:'2-digit' })}
                        </div>
                    </div>
                    <div className="flex flex-col gap-2 items-end">
                        {entry.privacyStatus === "LOCKED" ? (
                            <Badge variant="outline" className="flex items-center gap-1 text-amber-600 border-amber-200 bg-amber-50">
                                <Lock className="w-3 h-3" /> Privat
                            </Badge>
                        ) : (
                            <Badge variant="outline" className="flex items-center gap-1 text-emerald-600 border-emerald-200 bg-emerald-50">
                                <Globe className="w-3 h-3" /> Dibagikan
                            </Badge>
                        )}
                        {entry.tags && entry.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 justify-end mt-1">
                                {entry.tags.map((tag: any) => (
                                    <Badge key={tag.id} variant="secondary" className="text-xs px-1.5 py-0">#{tag.name}</Badge>
                                ))}
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="pb-2">
                    <p className="text-muted-foreground line-clamp-2">
                        {entry.content ? entry.content.replace(/<[^>]*>?/gm, '') : "Tidak ada konten."}
                    </p>
                </CardContent>
                <CardFooter className="pt-2 flex items-center justify-end gap-2 border-t mt-4">
                    <Link href={`/entry/${entry.id}`}>
                        <Button variant="ghost" size="sm" className="text-muted-foreground">Lihat</Button>
                    </Link>
                    <Link href={`/entry/${entry.id}/edit`}>
                        <Button variant="ghost" size="sm" className="text-muted-foreground"><Edit2 className="w-4 h-4" /></Button>
                    </Link>
                    <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => setDeleteId(entry.id)}>
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </CardFooter>
            </Card>
        );
    };

    return (
        <div className="w-full max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                        placeholder="Cari jurnal..." 
                        className="pl-9 bg-background"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Link href="/entry/new" className="w-full md:w-auto">
                    <Button className="w-full flex items-center gap-2">
                        <Plus className="w-4 h-4" /> Tulis Entri Baru
                    </Button>
                </Link>
            </div>

            <Tabs value={tab} onValueChange={(v) => setTab(v as "timeline" | "calendar")} className="w-full">
                <TabsList className="mb-6">
                    <TabsTrigger value="timeline" className="flex gap-2">
                        <Clock className="w-4 h-4" /> Timeline
                    </TabsTrigger>
                    <TabsTrigger value="calendar" className="flex gap-2">
                        <CalendarIcon className="w-4 h-4" /> Kalender
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="timeline">
                    {loading && page === 1 ? (
                        <LoadingState />
                    ) : entries.length === 0 ? (
                        <EmptyState 
                            title={searchQuery ? "Tidak ditemukan" : "Belum ada entri"}
                            description={searchQuery ? "Coba gunakan kata kunci lain." : "Tulis apa yang kamu rasakan hari ini."}
                        />
                    ) : (
                        <div className="space-y-4">
                            {entries.map(renderEntryCard)}
                            {hasMore && (
                                <div className="flex justify-center pt-4">
                                    <Button variant="outline" onClick={handleLoadMore} disabled={loading || isPending}>
                                        {loading || isPending ? "Memuat..." : "Muat Lebih Banyak"}
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="calendar">
                    <div className="grid md:grid-cols-[auto_1fr] gap-8 items-start">
                        <div className="w-full md:w-[350px] lg:w-[400px]">
                            <h3 className="text-xl font-semibold mb-4 text-transparent select-none hidden md:block" aria-hidden="true">
                                Spacer
                            </h3>
                            <Card className="p-2 sm:p-4 overflow-x-auto border-border/50 bg-card/50 backdrop-blur-sm shadow-sm w-full">
                                <Calendar
                                    mode="single"
                                    selected={date}
                                    onSelect={(d) => { if (d) setDate(d) }}
                                    onMonthChange={setCalendarMonth}
                                    modifiers={{
                                        hasEntry: (d) => calendarDays.includes(d.getDate())
                                    }}
                                    modifiersStyles={{
                                        hasEntry: { fontWeight: 'bold', textDecoration: 'underline', color: 'var(--primary)' }
                                    }}
                                    className="rounded-md"
                                />
                            </Card>
                        </div>
                        
                        <div className="flex-1">
                            <h3 className="text-xl font-semibold mb-4">
                                {date ? date.toLocaleDateString("id-ID", { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : "Pilih Tanggal"}
                            </h3>
                            {loading && page === 1 ? (
                                <LoadingState />
                            ) : entries.length === 0 ? (
                                <div className="text-muted-foreground p-8 border border-dashed rounded-lg text-center">
                                    Tidak ada jurnal di hari ini.
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {entries.map(renderEntryCard)}
                                    {hasMore && (
                                        <div className="flex justify-center pt-4">
                                            <Button variant="outline" onClick={handleLoadMore} disabled={loading || isPending}>
                                                Muat Lebih Banyak
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </TabsContent>
            </Tabs>

            <ConfirmDialog 
                open={!!deleteId} 
                onOpenChange={(o) => !o && setDeleteId(null)}
                title="Hapus Entri?"
                description="Entri jurnal ini akan dihapus secara permanen dan tidak bisa dikembalikan."
                confirmText="Hapus"
                destructive
                onConfirm={handleDelete}
            />
        </div>
    );
}
