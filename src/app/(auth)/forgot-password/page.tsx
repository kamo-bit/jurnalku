"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth/client";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // @ts-expect-error - better-auth types mismatch
        const res = await authClient.forgetPassword({ email, redirectTo: "/reset-password" });
        if (res?.error) {
            alert(res.error.message);
        } else {
            alert("Check your email!");
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full max-w-sm p-8 border rounded shadow">
                <h1 className="text-xl font-bold text-center">Forgot Password</h1>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required className="border p-2 rounded" />
                <button type="submit" className="bg-black text-white p-2 rounded">Send Reset Link</button>
            </form>
        </div>
    );
}
