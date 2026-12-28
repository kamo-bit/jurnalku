import { AuthLayout } from "@/components/auth/AuthLayout";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const params = await searchParams;
  return <AuthLayout><ResetPasswordForm token={typeof params.token === "string" ? params.token : undefined} invalid={!!params.error} /></AuthLayout>;
}
