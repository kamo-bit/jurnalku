import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Users } from "lucide-react";
import { getFriendUnlockedEntryByIdAction } from "@/app/actions/journal";
import { LocalDate } from "@/components/shared/LocalDate";
import { requireUser } from "@/lib/auth/helpers";

export default async function FriendEntryPage({ params }: { params: Promise<{ friendId: string; entryId: string }> }) {
  await requireUser();
  const { friendId, entryId } = await params;
  const result = await getFriendUnlockedEntryByIdAction({ friendId, entryId });
  if (!result.ok) notFound();
  const entry = result.data;
  return <div className="mx-auto max-w-[880px]">
    <Link href={"/friends/" + friendId} className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-muted-foreground"><ArrowLeft className="size-4" />Jurnal teman</Link>
    <article className="surface px-5 py-7 sm:px-10 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><time className="text-xs text-muted-foreground" dateTime={entry.createdAt.toISOString()}><LocalDate value={entry.createdAt} /></time><span className="privacy-badge privacy-badge-shared"><Users className="size-3" />Dibagikan buatmu</span></div>
      <h1 className="break-words text-[1.8rem] leading-tight font-semibold tracking-[-0.035em] sm:text-[2.3rem]">{entry.title || "Belum ada judul"}</h1>
      {!!entry.tags.length && <div className="mt-5 flex flex-wrap gap-2">{entry.tags.map(tag => <span key={tag.id} className="rounded-md bg-muted px-2.5 py-1 text-xs text-muted-foreground">#{tag.name}</span>)}</div>}
      <div className="reading-content mt-8 border-t pt-7" dangerouslySetInnerHTML={{ __html: entry.content || "<p>Ceritanya belum ditulis.</p>" }} />
    </article>
  </div>;
}
