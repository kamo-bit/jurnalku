import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = { title: "Bikin akun" };

export default function RegisterPage() {
    return <Suspense><AuthForm mode="register" /></Suspense>;
}
