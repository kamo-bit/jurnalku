import { requireUser } from "@/lib/auth/helpers";

// BookShell reads the id from the address and opens the book there.
export default async function EntryPage() {
    await requireUser();
    return null;
}
