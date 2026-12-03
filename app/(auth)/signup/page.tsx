import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getProfile } from "@/lib/repos/profile";
import { AuthForm } from "@/modules/auth/AuthForm";

export const metadata: Metadata = { title: "Create account" };

export default async function SignupPage() {
  const user = await getSessionUser();
  if (user) {
    const profile = await getProfile(user.id);
    redirect(profile?.onboardingComplete ? "/dashboard" : "/onboarding");
  }
  return <AuthForm mode="signup" />;
}
