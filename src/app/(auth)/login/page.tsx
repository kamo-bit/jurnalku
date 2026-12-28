import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthForm } from "@/components/auth/AuthForm";
export default function LoginPage() {
    return <AuthLayout><Suspense fallback={<p role="status" className="py-20 text-center text-sm text-muted-foreground">Buka halaman masuk dulu...</p>}><AuthForm mode="login" /></Suspense></AuthLayout>;
}
