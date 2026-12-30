import { BookShell } from "@/components/book/BookShell";
import { requireUser } from "@/lib/auth/helpers";

export default async function BookLayout({ children }: { children: React.ReactNode }) {
    const user = await requireUser();
    return <BookShell userId={user.id} year={new Date().getFullYear()}>{children}</BookShell>;
}
