import { LocalDate } from "@/components/shared/LocalDate";

interface Props {
    entry: { title: string | null; content: string; createdAt: Date; tags?: { id: string; name: string }[] };
}

/** Web links open in a new tab, so reading on is one tab away. Safe on sanitised HTML, where a "<" in text is escaped. */
const newTab = (html: string) => html.replace(/<a (?=[^>]*href="https?:)/gi, '<a target="_blank" ');

/** One entry a friend shared. The content was sanitised when it was read from the database. */
export function FriendArticle({ entry }: Props) {
    return <article className="bacaan">
        <p className="tgl"><time dateTime={entry.createdAt.toISOString()}><LocalDate value={entry.createdAt} /></time></p>
        {entry.title && <h3 className="judul">{entry.title}</h3>}
        <div className="isi" dangerouslySetInnerHTML={{ __html: newTab(entry.content) }} />
        {!!entry.tags?.length && <p className="redup tag">{entry.tags.map(tag => tag.name).join(", ")}</p>}
    </article>;
}
