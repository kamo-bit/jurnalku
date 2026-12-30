import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/helpers";
import { internalDestination } from "@/lib/navigation";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";

export const metadata: Metadata = { title: "Verifikasi email" };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; error?: string }> }) {
  const params = await searchParams;
  const destination = internalDestination(typeof params.callbackUrl === "string" ? params.callbackUrl : null, "/settings");
  const session = await getCurrentUser();
  if (!session) redirect("/login?callbackUrl=" + encodeURIComponent("/verify-email?callbackUrl=" + encodeURIComponent(destination)));
  return <VerifyEmailForm email={session.user.email} verified={session.user.emailVerified} destination={destination} invalid={!!params.error} />;
}
