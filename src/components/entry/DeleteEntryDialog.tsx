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
                title="Hapus Entri?"
                description="Apakah Anda yakin ingin menghapus entri ini? Tindakan ini tidak dapat dibatalkan."
                confirmText="Hapus"
                destructive
                onConfirm={handleDelete}
                loading={isPending}
            />
        </>
    );
}
