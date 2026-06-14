import * as React from "react";
import { FileText } from "lucide-react";

interface EmptyStateProps {
    title: string;
    description: string;
    icon?: React.ElementType;
    action?: React.ReactNode;
}

export function EmptyState({ title, description, icon: Icon = FileText, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center animate-in fade-in-50">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-4">
                <Icon className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="text-sm text-muted-foreground max-w-sm mt-1 mb-4">{description}</p>
            {action && <div>{action}</div>}
        </div>
    );
}
