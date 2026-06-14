import { PageHeader } from "@/components/layout/PageHeader";
import { JournalEditor } from "@/components/editor/JournalEditor";
import { requireUser } from "@/lib/auth/helpers";

export default async function NewEntryPage() {
    await requireUser();
    return (
        <div className="w-full">
            <PageHeader
                title="Tulis Entri Baru"
                description="Ruang privasimu untuk menulis bebas."
            />
            <JournalEditor />
        </div>
    );
}
