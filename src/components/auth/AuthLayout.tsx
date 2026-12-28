import { Brand } from "@/components/layout/Brand";
import { Lock, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function AuthLayout({ children }: { children: React.ReactNode }) {
    return <div className="min-h-dvh">
        <header className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 sm:px-10"><Brand /><Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-muted-foreground">Beranda<ArrowUpRight className="size-4" /></Link></header>
        <main className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-8 sm:px-10 lg:min-h-[calc(100dvh-160px)] lg:grid-cols-2 lg:gap-20">
            <section className="hidden max-w-lg py-12 lg:block">
                <h2 className="text-[3.25rem] leading-[1.12] font-semibold tracking-[-0.04em]">Rehat sebentar, yuk.<br />Kasih ruang<br />buat dirimu.</h2>
                <p className="mt-6 max-w-sm text-base leading-7 text-muted-foreground">Lagi banyak pikiran atau cuma pengin cerita? Tulis aja di sini.</p>
                <div className="mt-10 border-t pt-7"><div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground"><Lock className="size-3.5" />Contoh tulisan · Privat</div><p className="text-lg font-medium tracking-tight">Hari ini, pelan-pelan aja.</p><p className="mt-3 max-w-sm text-sm leading-7 text-muted-foreground">Kopi masih hangat, obrolan tadi masih bikin senyum. Ternyata hari biasa juga punya cerita.</p></div>
            </section>
            <div className="mx-auto w-full max-w-[420px] rounded-2xl border bg-card px-6 py-8 sm:px-9 sm:py-10">{children}</div>
        </main>
        <footer className="mx-auto max-w-7xl px-6 py-8 text-xs text-muted-foreground sm:px-10">Jurnalku. Cerita aja, senyamannya kamu.</footer>
    </div>;
}
