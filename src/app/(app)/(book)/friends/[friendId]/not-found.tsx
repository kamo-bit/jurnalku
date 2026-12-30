import { SheetHeader } from "@/components/book/sheets/Sheet";

export default function UnavailableJournal() {
    return <>
        <SheetHeader title="Jurnalnya belum bisa dibuka" back="/friends" />
        <p>Tulisannya mungkin sudah dihapus atau nggak dibagikan lagi, atau aksesmu sudah dicabut.</p>
    </>;
}
