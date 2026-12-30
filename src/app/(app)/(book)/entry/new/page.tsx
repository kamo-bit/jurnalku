import { requireUser } from "@/lib/auth/helpers";

export default async function NewEntryPage() {
    await requireUser();
    return null;
}
