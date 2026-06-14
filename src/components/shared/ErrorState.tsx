import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
    title?: string;
    message?: string;
    onRetry?: () => void;
}

export function ErrorState({ 
    title = "Terjadi Kesalahan", 
    message = "Data tidak dapat dimuat. Silakan coba lagi.", 
    onRetry 
}: ErrorStateProps) {
    return (
        <div className="flex flex-col items-center justify-center p-8 text-center rounded-lg border border-destructive/20 bg-destructive/5">
            <AlertCircle className="h-10 w-10 text-destructive mb-4" />
            <h3 className="text-lg font-semibold text-destructive">{title}</h3>
            <p className="text-sm text-muted-foreground max-w-sm mt-1 mb-4">{message}</p>
            {onRetry && (
                <Button variant="outline" onClick={onRetry}>Coba Lagi</Button>
            )}
        </div>
    );
}
