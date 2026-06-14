import { Loader2 } from "lucide-react";

export function LoadingState({ message = "Memuat..." }: { message?: string }) {
    return (
        <div className="flex flex-col items-center justify-center p-8 min-h-[200px] text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin mb-4" />
            <p className="text-sm">{message}</p>
        </div>
    );
}
