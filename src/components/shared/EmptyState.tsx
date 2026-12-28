import * as React from "react";
import { BookOpen } from "lucide-react";

interface EmptyStateProps { title: string; description: string; icon?: React.ElementType; action?: React.ReactNode; }

export function EmptyState({ title, description, icon: Icon = BookOpen, action }: EmptyStateProps) {
    return <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
        <span className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground"><Icon className="size-5" strokeWidth={1.5} /></span>
        <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
        {action && <div className="mt-6">{action}</div>}
    </div>;
}
