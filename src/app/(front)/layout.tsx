import Image from "next/image";
import Link from "next/link";
import { Lamp } from "@/components/front/Lamp";
import evening from "@/components/front/meja-sore.webp";
import night from "@/components/front/meja-malam.webp";
import "@/components/front/front.css";

// The photo keeps a 4:3 shape and covers its area, so it is often wider than the space it is given.
const SIZES = "(orientation: landscape) and (min-width: 50rem) max(64vw, 134vh), max(100vw, 62vh)";

/** Every page outside the room: a photo of the desk with a sheet beside it, like the sheets inside the book. */
export default function FrontLayout({ children }: { children: React.ReactNode }) {
    return <div className="depan">
        <header><Link href="/" className="merek">Jurnalku</Link></header>
        <div className="meja">
            <div className="foto">
                {/* Both stay lazy: the one that is hidden is then never downloaded. */}
                <Image src={evening} alt="Buku harian terbuka di meja, dengan pena di halaman hari ini dan lampu yang menyala di sore hari." sizes={SIZES} quality={85} placeholder="blur" fetchPriority="high" className="sore" />
                <Image src={night} alt="Buku harian terbuka di meja, dengan pena di halaman hari ini dan lampu yang menyala di malam hari." sizes={SIZES} quality={85} placeholder="blur" fetchPriority="high" className="malam" />
                <Lamp />
            </div>
        </div>
        <main>{children}</main>
    </div>;
}
