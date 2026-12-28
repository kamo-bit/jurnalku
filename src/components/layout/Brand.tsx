import Link from "next/link";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function Brand({ className, href = "/" }: { className?: string; href?: string }) {
    return <Link href={href} aria-label="Jurnalku — beranda" className={cn("inline-flex w-fit items-center gap-2.5 rounded-md", className)}>
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground"><BookOpen className="size-[19px]" strokeWidth={1.8} /></span>
        <span className="text-xl font-bold tracking-[-0.035em]">jurnalku<span className="text-primary">.</span></span>
    </Link>;
}
