import { NewJournalEditor } from "@/components/editor/NewJournalEditor";
import { requireUser } from "@/lib/auth/helpers";

export default async function NewEntryPage() {
    const user = await requireUser();
    return <NewJournalEditor userId={user.id} />;
}
