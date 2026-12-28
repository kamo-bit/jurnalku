import { NextResponse, type NextRequest } from "next/server";

export default async function proxy(request: NextRequest) {
    const login = new URL("/login", request.url);
    login.searchParams.set("callbackUrl", request.nextUrl.pathname + request.nextUrl.search);
    // Only fetch session for protected routes (matched by config)
    try {
        const response = await fetch(new URL("/api/auth/get-session", request.url), {
            cache: "no-store",
            headers: {
                cookie: request.headers.get("cookie") || "",
            },
        });
        
        const session = await response.json();
        
        if (!response.ok || !session?.user) {
            return NextResponse.redirect(login);
        }
        
        return NextResponse.next();
    } catch {
        return NextResponse.redirect(login);
    }
}

export const config = {
    matcher: [
        '/dashboard/:path*', 
        '/entry/:path*', 
        '/friends/:path*', 
        '/settings/:path*'
    ]
}
