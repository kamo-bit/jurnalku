"use client";
import { signOut } from "@/lib/auth/client";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
    const router = useRouter();
    return (
        <button 
            onClick={async () => {
                await signOut();
                router.push("/login");
            }} 
            className="mt-4 bg-red-500 text-white p-2 rounded"
        >
            Logout
        </button>
    );
}
