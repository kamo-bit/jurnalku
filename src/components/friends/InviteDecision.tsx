"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { acceptInviteAction, rejectInviteAction } from "@/app/actions/friendship";

interface InviteDecisionProps {
    token: string;
    inviterName: string;
    inviterId: string;
}

export function InviteDecision({ token, inviterName, inviterId }: InviteDecisionProps) {
    const router = useRouter();
    const [isAccepting, startAccept] = useTransition();
    const [isRejecting, startReject] = useTransition();
    const [status, setStatus] = useState<"pending" | "accepted" | "rejected">("pending");

    const handleAccept = () => {
        startAccept(async () => {
            const res = await acceptInviteAction({ token });
            if (res.ok) {
                toast.success("Undangan diterima!");
                setStatus("accepted");
                // Redirect to the friend's journal page
                router.push(`/friends/${inviterId}`);
            } else {
                toast.error(res.error || "Gagal menerima undangan");
            }
        });
    };

    const handleReject = () => {
        startReject(async () => {
            const res = await rejectInviteAction({ token });
            if (res.ok) {
                toast.success("Undangan ditolak");
                setStatus("rejected");
            } else {
                toast.error(res.error || "Gagal menolak undangan");
            }
        });
    };

    if (status === "rejected") {
        return (
            <Card className="w-full max-w-md mx-auto text-center">
                <CardHeader>
                    <CardTitle>Undangan Ditolak</CardTitle>
                    <CardDescription>
                        Anda telah menolak undangan dari {inviterName}.
                    </CardDescription>
                </CardHeader>
                <CardFooter className="justify-center">
                    <Button variant="outline" onClick={() => router.push("/dashboard")}>
                        Kembali ke Dashboard
                    </Button>
                </CardFooter>
            </Card>
        );
    }

    const isPending = isAccepting || isRejecting;

    return (
        <Card className="w-full max-w-md mx-auto text-center">
            <CardHeader>
                <CardTitle>Undangan Jurnal</CardTitle>
                <CardDescription className="text-base mt-2 text-foreground">
                    <strong>{inviterName}</strong> mengundang Anda untuk membaca jurnal pribadinya.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">
                    Dengan menerima undangan ini, Anda akan dapat membaca entri yang dibagikan khusus untuk Anda.
                </p>
            </CardContent>
            <CardFooter className="flex gap-3 justify-center">
                <Button 
                    variant="outline" 
                    onClick={handleReject} 
                    disabled={isPending}
                    className="gap-2"
                >
                    {isRejecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                    Tolak
                </Button>
                <Button 
                    onClick={handleAccept} 
                    disabled={isPending}
                    className="gap-2"
                >
                    {isAccepting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    Terima
                </Button>
            </CardFooter>
        </Card>
    );
}
