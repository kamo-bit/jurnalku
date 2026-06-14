"use client";

import { useState, useTransition, Suspense } from "react";
import { signUp } from "@/lib/auth/client";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { BookOpen, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

function RegisterForm() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password.length < 8) {
            toast.error("Password minimal 8 karakter");
            return;
        }
        startTransition(async () => {
            const res = await signUp.email({ email, password, name });
            if (res.error) {
                toast.error(res.error.message || "Gagal mendaftar akun. Silakan coba lagi.");
            } else {
                toast.success("Akun berhasil dibuat!");
                router.push(callbackUrl);
            }
        });
    };

    return (
        <Card className="w-full max-w-[450px] shadow-xl border-border/50">
            <CardHeader className="space-y-2 text-center pb-6">
                <div className="flex justify-center mb-4">
                    <div className="bg-primary/10 p-4 rounded-2xl">
                        <BookOpen className="w-8 h-8 text-primary" />
                    </div>
                </div>
                <CardTitle className="text-3xl font-bold tracking-tight">Buat Akun</CardTitle>
                <CardDescription className="text-base">
                    Mulai perjalanan jurnaling pribadimu
                </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
                <CardContent className="space-y-5">
                    <div className="space-y-2">
                        <Input 
                            type="text" 
                            value={name} 
                            onChange={e => setName(e.target.value)} 
                            placeholder="Nama Panggilan" 
                            required 
                            autoComplete="name"
                            className="h-12 text-base px-4"
                        />
                    </div>
                    <div className="space-y-2">
                        <Input 
                            type="email" 
                            value={email} 
                            onChange={e => setEmail(e.target.value)} 
                            placeholder="Email" 
                            required 
                            autoComplete="email"
                            className="h-12 text-base px-4"
                        />
                    </div>
                    <div className="space-y-2 relative">
                        <Input 
                            type={showPassword ? "text" : "password"} 
                            value={password} 
                            onChange={e => setPassword(e.target.value)} 
                            placeholder="Password (minimal 8 karakter)" 
                            required 
                            minLength={8}
                            autoComplete="new-password"
                            className="h-12 text-base pl-4 pr-12"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
                        >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-5 pt-6 pb-8">
                    <Button type="submit" size="lg" className="w-full gap-2 h-12 text-lg font-medium shadow-md hover:-translate-y-0.5 transition-transform" disabled={isPending || !name || !email || password.length < 8}>
                        {isPending && <Loader2 className="w-5 h-5 animate-spin" />}
                        Daftar
                    </Button>
                    <div className="text-center text-sm text-muted-foreground">
                        Sudah punya akun?{" "}
                        <Link href={`/login${callbackUrl !== '/dashboard' ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ''}`} className="text-primary hover:underline font-medium">
                            Masuk di sini
                        </Link>
                    </div>
                </CardFooter>
            </form>
        </Card>
    );
}

export default function RegisterPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
            <Suspense fallback={<div className="flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>}>
                <RegisterForm />
            </Suspense>
        </div>
    );
}
