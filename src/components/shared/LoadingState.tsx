export function LoadingState({ message = "Sebentar, ya..." }: { message?: string }) {
    return <div role="status" aria-live="polite" className="space-y-7 p-6">
        <span className="sr-only">{message}</span>
        {[0, 1, 2].map(item => <div key={item} className="flex gap-5 motion-safe:animate-pulse" aria-hidden="true"><div className="h-12 w-10 rounded-lg bg-muted" /><div className="flex-1 space-y-3"><div className="h-3 w-24 rounded bg-muted" /><div className="h-5 w-2/3 rounded bg-muted" /><div className="h-3 w-full rounded bg-muted" /><div className="h-3 w-4/5 rounded bg-muted" /></div></div>)}
    </div>;
}
