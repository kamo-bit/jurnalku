import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function getCurrentUser() {
    const session = await auth.api.getSession({
        headers: await headers()
    });
    return session;
}

export async function requireUser() {
    const session = await getCurrentUser();
    if (!session || !session.user) {
        redirect("/login");
    }
    return session.user;
}
