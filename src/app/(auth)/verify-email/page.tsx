import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/helpers";
import { internalDestination } from "@/lib/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; error?: string }> }) {
  const params = await searchParams;
  const destination = internalDestination(typeof params.callbackUrl === "string" ? params.callbackUrl : null, "/settings");
  const session = await getCurrentUser();
  if (!session) redirect("/login?callbackUrl=" + encodeURIComponent("/verify-email?callbackUrl=" + encodeURIComponent(destination)));
  return <AuthLayout><VerifyEmailForm email={session.user.email} verified={session.user.emailVerified} destination={destination} invalid={!!params.error} /></AuthLayout>;
}
