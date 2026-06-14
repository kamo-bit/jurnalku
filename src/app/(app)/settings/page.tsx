import { requireUser } from "@/lib/auth/helpers";
import { PageHeader } from "@/components/layout/PageHeader";
import { SettingsClient } from "@/components/settings/SettingsClient";

export default async function SettingsPage() {
    const user = await requireUser();
    
    return (
        <div className="w-full">
            <PageHeader 
                title="Pengaturan" 
                description="Kelola profil, keamanan, dan preferensi akun Anda."
            />
            <SettingsClient 
                initialName={user.name || ""} 
                email={user.email || ""} 
            />
        </div>
    );
}
