import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getProfile } from "@/lib/repos/profile";
import { Logo } from "@/components/ui/Logo";
import { Badge } from "@/components/ui/Progress";
import { OnboardingWizard } from "@/modules/onboarding/OnboardingWizard";

export const metadata: Metadata = { title: "Onboarding" };

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  const { edit } = await searchParams;
  const editing = Boolean(profile?.onboardingComplete) && edit === "1";

  if (profile?.onboardingComplete && !editing) redirect("/dashboard");

  return (
    <div className="aurora min-h-dvh bg-mist">
      <header className="border-b border-line/70 bg-white/70 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[900px] items-center justify-between px-5">
          <Logo href={editing ? "/dashboard" : "/"} />
          <div className="flex items-center gap-2">
            {user.isDemo ? <Badge tone="sample">Demo</Badge> : null}
            <span className="text-[12px] text-mute">{editing ? "Editing profile" : "Setting up"}</span>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[900px] px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        <OnboardingWizard initial={profile} editing={editing} />
      </main>
    </div>
  );
}
