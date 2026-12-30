import { requireUser } from "@/lib/auth/helpers";

// The book itself lives in the layout. A page only says which sheet lies on top of it.
export default async function BookPage() {
    await requireUser();
    return null;
}
