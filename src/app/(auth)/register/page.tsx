import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthForm } from "@/components/auth/AuthForm";
export default function RegisterPage() {
    return <AuthLayout><Suspense fallback={<p role="status" className="py-20 text-center text-sm text-muted-foreground">Buka halaman daftar dulu...</p>}><AuthForm mode="register" /></Suspense></AuthLayout>;
}
