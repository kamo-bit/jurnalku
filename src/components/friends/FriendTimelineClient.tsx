"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/EmptyState";
import { format } from "date-fns";
import { id } from "date-fns/locale";

export interface FriendEntry {
    id: string;
    title: string | null;
    content: string;
    createdAt: Date | string;
    tags?: { id: string, name: string }[];
}

function stripHtml(html: string) {
    if (typeof window === "undefined") {
        return html.replace(/<[^>]*>?/gm, "").substring(0, 150) + "...";
    }
    const doc = new DOMParser().parseFromString(html, "text/html");
    return (doc.body.textContent || "").substring(0, 150) + "...";
}

export function FriendTimelineClient({ entries }: { entries: FriendEntry[] }) {
    if (entries.length === 0) {
        return (
            <div className="py-12">
                <EmptyState
                    title="Belum ada entri yang dibagikan."
                    description="Teman Anda belum membagikan entri apapun kepada Anda."
                />
            </div>
        );
    }

    return (
        <div className="space-y-4 max-w-2xl mt-8">
            {entries.map((entry) => (
                <Card key={entry.id} className="hover:shadow-md transition-shadow duration-200">
                    <CardHeader className="pb-2">
                        <div className="flex justify-between items-start gap-4">
                            <CardTitle className="text-xl leading-tight">
                                {entry.title || <span className="italic text-muted-foreground">Tanpa Judul</span>}
                            </CardTitle>
                            {entry.tags && entry.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1 justify-end">
                                    {entry.tags.map((tag: any) => (
                                        <span key={tag.id} className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80">#{tag.name}</span>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                            {format(new Date(entry.createdAt), "EEEE, d MMMM yyyy HH:mm", { locale: id })}
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                            {stripHtml(entry.content)}
                        </p>
                        {/* We don't link to a detailed read-only page unless it's requested, but the prompt says 
                            "entry card hanya read-only" which implies the card itself is the display or we can just show snippet. 
                            Wait, the prompt says "entry card hanya read-only", it doesn't mention clicking into it. 
                            We will just show the stripped content snippet or we can render it safely. Let's just render the stripped text. */}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
