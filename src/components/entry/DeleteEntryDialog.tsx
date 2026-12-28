"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { deleteEntryAction } from "@/app/actions/journal";

interface DeleteEntryDialogProps {
    entryId: string;
}

export function DeleteEntryDialog({ entryId }: DeleteEntryDialogProps) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    const handleDelete = () => {
        startTransition(async () => {
            const res = await deleteEntryAction({ entryId });
            if (res.ok) {
                router.push("/dashboard");
                router.refresh();
            }
            setOpen(false);
        });
    };

    return (
        <>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => setOpen(true)}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
                <Trash2 className="w-4 h-4 mr-1.5" />
                Hapus
            </Button>

            <ConfirmDialog
                open={open}
                onOpenChange={setOpen}
                title="Hapus tulisan ini?"
                description="Tulisan ini akan dihapus permanen dan nggak bisa dikembalikan."
                confirmText="Hapus tulisan"
                destructive
                onConfirm={handleDelete}
                loading={isPending}
            />
        </>
    );
}
