import { requireUser } from "@/lib/auth/helpers";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export default async function DashboardPage() {
    await requireUser();
    return <DashboardClient />;
}
