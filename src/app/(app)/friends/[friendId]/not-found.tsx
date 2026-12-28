import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { buttonVariants } from "@/components/ui/button";

export default function UnavailableJournal() {
  return <EmptyState title="Jurnalnya belum bisa dibuka" description="Tulisannya mungkin sudah dihapus, dijadikan privat, atau aksesmu sudah dicabut." action={<Link href="/friends" className={buttonVariants({ variant: "outline" })}>Kembali ke teman</Link>} />;
}
