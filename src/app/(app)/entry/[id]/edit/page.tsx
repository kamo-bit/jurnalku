import { notFound } from "next/navigation";
import { getMyEntryWithTagsAction } from "@/app/actions/journal";
import { requireUser } from "@/lib/auth/helpers";
import { JournalEditor } from "@/components/editor/JournalEditor";

export default async function EditEntryPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const user = await requireUser();
    const result = await getMyEntryWithTagsAction(id);
    if (!result.ok) notFound();
    const entry = result.data;
    return <JournalEditor key={entry.id} userId={user.id} initialData={{ ...entry, title: entry.title ?? "", tags: entry.tags.map(tag => tag.name) }} />;
}
