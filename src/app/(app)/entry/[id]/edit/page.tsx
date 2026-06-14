import { notFound } from "next/navigation";
import { getMyEntryById } from "@/app/actions/journal";
import { PageHeader } from "@/components/layout/PageHeader";
import { JournalEditor } from "@/components/editor/JournalEditor";

interface EditEntryPageProps {
    params: Promise<{ id: string }>;
}

interface EntryData {
    id: string;
    title: string | null;
    content: string;
    tags?: Array<{ name: string }>;
}

export default async function EditEntryPage({ params }: EditEntryPageProps) {
    const { id } = await params;
    const res = await getMyEntryById(id);

    if (!res.ok) notFound();

    const entry = res.data as EntryData;

    const initialData = {
        id: entry.id,
        title: entry.title ?? "",
        content: entry.content,
        tags: entry.tags?.map((t) => t.name) ?? [],
    };

    return (
        <div className="w-full">
            <PageHeader
                title="Edit Entri"
                description="Perbarui tulisanmu."
            />
            <JournalEditor initialData={initialData} />
        </div>
    );
}
