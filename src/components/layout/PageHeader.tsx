import * as React from "react";

interface PageHeaderProps {
    title: string;
    description?: string;
    action?: React.ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
    return (
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
                <h1 className="text-[1.75rem] leading-tight font-semibold tracking-[-0.035em] sm:text-[2rem]">{title}</h1>
                {description && <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{description}</p>}
            </div>
            {action && <div>{action}</div>}
        </div>
    );
}
