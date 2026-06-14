import Link from "next/link";
import { BookOpen, Shield, Lock, Users, Sparkles, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-background flex flex-col relative overflow-hidden selection:bg-primary/20">
            {/* Background Ambient Gradients */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px] mix-blend-normal" />
                <div className="absolute top-[40%] -right-[20%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[150px] mix-blend-normal" />
            </div>

            <header className="px-6 h-20 flex items-center border-b border-border/40 backdrop-blur-md bg-background/60 sticky top-0 z-50">
                <div className="flex items-center gap-2.5 font-bold text-xl tracking-tight">
                    <div className="bg-primary/10 p-1.5 rounded-lg text-primary">
                        <BookOpen className="w-5 h-5" />
                    </div>
                    Jurnalku
                </div>
                <nav className="ml-auto flex items-center gap-4">
                    <Link href="/login" className="hidden sm:block">
                        <Button variant="ghost" className="text-sm font-medium hover:bg-primary/5">Masuk</Button>
                    </Link>
                    <Link href="/register">
                        <Button className="shadow-lg shadow-primary/20 transition-all hover:shadow-primary/30 hover:-translate-y-0.5">
                            Daftar Gratis
                        </Button>
                    </Link>
                </nav>
            </header>
            
            <main className="flex-1 flex flex-col items-center justify-center p-6 text-center z-10 relative mt-12 mb-24">
                <div className="max-w-3xl space-y-10">
                    
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-sm font-medium mb-4 shadow-sm">
                        <Sparkles className="w-4 h-4" />
                        <span>Ruang privat untuk pikiran Anda</span>
                    </div>

                    <div className="space-y-6">
                        <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-foreground leading-[1.1]">
                            Tuliskan ceritamu, <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
                                amankan privasimu.
                            </span>
                        </h1>
                        <p className="text-xl sm:text-2xl text-muted-foreground leading-relaxed max-w-2xl mx-auto font-medium">
                            Jurnalku adalah tempat menumpahkan isi kepala tanpa jejak. Bebas menulis, bebas berbagi, kendali penuh di tanganmu.
                        </p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
                        <Link href="/register" className="w-full sm:w-auto">
                            <Button size="lg" className="w-full sm:w-auto text-lg px-8 h-14 rounded-xl shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all hover:-translate-y-1 group">
                                Mulai Menulis
                                <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </Link>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-8 pt-24 mt-12 text-left relative before:absolute before:inset-0 before:-top-12 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-border before:to-transparent">
                        <div className="space-y-3 p-6 rounded-2xl bg-card border border-border/50 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
                                <Shield className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-xl">Privasi Pertama</h3>
                            <p className="text-base text-muted-foreground leading-relaxed">
                                Semua entri Anda berstatus rahasia secara default. Tidak ada yang bisa mengintip ke dalam pikiran Anda.
                            </p>
                        </div>
                        <div className="space-y-3 p-6 rounded-2xl bg-card border border-border/50 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
                                <Users className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-xl">Berbagi Selektif</h3>
                            <p className="text-base text-muted-foreground leading-relaxed">
                                Ingin bercerita? Undang teman tepercaya untuk membaca entri tertentu menggunakan tautan kriptografis.
                            </p>
                        </div>
                        <div className="space-y-3 p-6 rounded-2xl bg-card border border-border/50 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
                                <Lock className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-xl">Kendali Penuh</h3>
                            <p className="text-base text-muted-foreground leading-relaxed">
                                Kunci kembali jurnal atau cabut akses teman secara instan. Kekuatan privasi 100% di tangan Anda.
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
