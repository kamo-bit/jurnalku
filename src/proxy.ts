import { NextResponse, type NextRequest } from "next/server";

export default async function proxy(request: NextRequest) {
    // Only fetch session for protected routes (matched by config)
    try {
        const response = await fetch(new URL("/api/auth/get-session", request.url), {
            headers: {
                cookie: request.headers.get("cookie") || "",
            },
        });
        
        const session = await response.json();
        
        if (!session) {
            return NextResponse.redirect(new URL("/login", request.url));
        }
        
        return NextResponse.next();
    } catch {
        return NextResponse.redirect(new URL("/login", request.url));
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
