import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { albertSans, besley } from "@/components/book/fonts";
import "./globals.css";

export const metadata: Metadata = {
    title: { default: "Jurnalku", template: "%s | Jurnalku" },
    description: "Buku harian pribadi. Satu tahun jadi satu buku, dan kamu yang pilih tulisan mana yang dibagikan.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return <html lang="id" suppressHydrationWarning className={`${albertSans.variable} ${besley.variable} antialiased`}>
        <body>
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>{children}</ThemeProvider>
        </body>
    </html>;
}
