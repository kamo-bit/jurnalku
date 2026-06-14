"use client";

import { useState, useTransition } from "react";
import { Clock, Mail, XCircle } from "lucide-react";
import { toast } from "sonner";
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

// Module-level constant — evaluated once, never during render
const MODULE_LOADED_AT = Date.now();

function formatRelative(date: Date | string) {
    const diffH = Math.round((new Date(date).getTime() - MODULE_LOADED_AT) / 3_600_000);
    if (diffH <= 0) return "Kedaluwarsa";
    if (diffH < 24) return `${diffH} jam lagi`;
    return `${Math.round(diffH / 24)} hari lagi`;
}

function formatDate(date: Date | string) {
    return new Date(date).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function PendingInviteCard({
    invite,
    onCancelled,
}: {
    invite: PendingInvite;
    onCancelled: (id: string) => void;
}) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const isExpiring = (new Date(invite.expiresAt).getTime() - MODULE_LOADED_AT) / 3_600_000 <= 12;

    const handleCancel = () => {
        startTransition(async () => {
            const res = await cancelInviteAction({ tokenId: invite.id });
            if (res.ok) {
                toast.success("Undangan dibatalkan.");
                onCancelled(invite.id);
            } else {
                toast.error(res.error || "Gagal membatalkan undangan.");
            }
            setConfirmOpen(false);
        });
    };

    return (
        <>
            <Card className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4 flex items-start gap-3">
                    <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                        <p className="font-medium text-sm leading-tight">
                            {invite.inviteeEmail ?? <span className="text-muted-foreground italic">Tanpa email</span>}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Dibuat: {formatDate(invite.createdAt)}
                            </span>
                            <Badge
                                variant="outline"
                                className={
                                    isExpiring
                                        ? "text-destructive border-destructive/30 bg-destructive/5"
                                        : "text-muted-foreground"
                                }
                            >
                                Kedaluwarsa: {formatRelative(invite.expiresAt)}
                            </Badge>
                        </div>
                    </div>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive shrink-0"
                        onClick={() => setConfirmOpen(true)}
                    >
                        <XCircle className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Batalkan</span>
                    </Button>
                </CardContent>
            </Card>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Batalkan Undangan?"
                description="Link undangan ini akan dinonaktifkan dan tidak bisa digunakan lagi."
                confirmText="Batalkan Undangan"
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
                title="Tidak ada undangan tertunda"
                description="Undangan yang belum diterima akan muncul di sini."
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
