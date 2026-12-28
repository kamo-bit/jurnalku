"use client";

import { useState, useTransition } from "react";
import { Clock, Mail, XCircle, Copy } from "lucide-react";
import { LocalDate } from "@/components/shared/LocalDate";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { cancelInviteAction } from "@/app/actions/friendship";
import { EmptyState } from "@/components/shared/EmptyState";

interface PendingInvite {
    id: string;
    token: string;
    inviteeEmail: string | null;
    expiresAt: Date | string;
    createdAt: Date | string;
}

function formatDate(date: Date | string) {
    return <LocalDate value={date} short />;
}

function PendingInviteCard({
    invite,
    onCancelled,
}: {
    invite: PendingInvite;
    onCancelled: (id: string) => void;
}) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const handleCopy = async () => {
        try { await navigator.clipboard.writeText(window.location.origin + "/invite/" + invite.token); toast.success("Link sudah disalin."); }
        catch { toast.error("Linknya belum tersalin. Coba lagi atau pilih Buka link, ya."); }
    };

    const handleCancel = () => {
        startTransition(async () => {
            try {
            const res = await cancelInviteAction({ tokenId: invite.id });
            if (res.ok) {
                toast.success("Undangan sudah dibatalkan.");
                onCancelled(invite.id);
                router.refresh();
            } else {
                toast.error(res.error || "Undangan belum dibatalkan. Coba lagi, ya.");
            }
            setConfirmOpen(false);
            } catch { toast.error("Undangannya belum dibatalkan. Cek internetmu, lalu coba lagi, ya."); }
        });
    };

    return (
        <>
            <Card className="rounded-none bg-transparent py-0 ring-0">
                <CardContent className="p-4 flex items-start gap-3">
                    <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                        <p className="break-words font-medium text-sm leading-tight">
                            {invite.inviteeEmail ?? <span className="text-muted-foreground italic">Tanpa email</span>}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Dibuat: {formatDate(invite.createdAt)}
                            </span>
                            <Badge
                                variant="outline"
                                className="text-muted-foreground"
                            >
                                Berlaku sampai: {formatDate(invite.expiresAt)}
                            </Badge>
                        </div>
                        <Link href={"/invite/" + invite.token} className="inline-flex min-h-11 items-center rounded-md text-xs font-medium text-primary underline">Buka link</Link>
                    </div>

                    <Button variant="ghost" size="icon" onClick={handleCopy} aria-label="Salin link undangan"><Copy className="size-4" /></Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive shrink-0"
                        onClick={() => setConfirmOpen(true)}
                        aria-label="Batalkan undangan"
                    >
                        <XCircle className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Batalkan</span>
                    </Button>
                </CardContent>
            </Card>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Batalkan undangan ini?"
                description="Link undangan ini akan dinonaktifkan dan nggak bisa dipakai lagi."
                confirmText="Batalkan undangan"
                destructive
                onConfirm={handleCancel}
                loading={isPending}
            />
        </>
    );
}

export function PendingInvitesList({ initialInvites }: { initialInvites: PendingInvite[] }) {
    const [invites, setInvites] = useState(initialInvites);

    const handleCancelled = (id: string) => {
        setInvites((prev) => prev.filter((i) => i.id !== id));
    };

    if (invites.length === 0) {
        return (
            <EmptyState
                title="Belum ada undangan yang menunggu"
                description="Undangan yang masih menunggu jawaban akan muncul di sini."
            />
        );
    }

    return (
        <div className="space-y-3">
            {invites.map((inv) => (
                <PendingInviteCard key={inv.id} invite={inv} onCancelled={handleCancelled} />
            ))}
        </div>
    );
}
