import { requireUser } from "@/lib/auth/helpers";
import { PageHeader } from "@/components/layout/PageHeader";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export default async function DashboardPage() {
    const user = await requireUser();
    
    return (
        <div className="w-full">
            <PageHeader 
                title={`Halo, ${user.name || 'Teman'}!`} 
                description="Selamat datang kembali di ruang personalmu."
            />
            <DashboardClient />
        </div>
    );
}
