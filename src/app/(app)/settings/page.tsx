import { requireUser } from "@/lib/auth/helpers";
import { PageHeader } from "@/components/layout/PageHeader";
import { SettingsClient } from "@/components/settings/SettingsClient";

export default async function SettingsPage() {
    const user = await requireUser();
    
    return (
        <div className="w-full">
            <PageHeader 
                title="Pengaturan" 
                description="Atur profil, kata sandi, dan tampilan biar pas buat kamu."
            />
            <SettingsClient 
                initialName={user.name || ""} 
                email={user.email || ""} 
                emailVerified={user.emailVerified}
                userId={user.id}
            />
        </div>
    );
}
