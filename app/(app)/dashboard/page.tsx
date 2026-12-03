import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getProfile } from "@/lib/repos/profile";
import { getCompletedSteps } from "@/lib/repos/journey";
import { buildProgress } from "@/lib/journey";
import { firstName, greeting } from "@/lib/utils";
import { ArrowRight, Sparkles } from "@/components/icons";
import { ButtonLink } from "@/components/ui/Button";
import { JourneyCard } from "@/modules/dashboard/JourneyCard";
import { WeeklyFocusCard } from "@/modules/dashboard/WeeklyFocusCard";
import { ProfileSnapshot, QuickLinks } from "@/modules/dashboard/DashboardPanels";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  if (!profile?.onboardingComplete) redirect("/onboarding");

  const steps = await getCompletedSteps(user.id);
  const progress = buildProgress(steps);

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="aurora card animate-fade-up overflow-hidden bg-gradient-to-br from-white via-white to-primary-soft/70 p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[12px] font-medium text-mute">
              {new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
            </p>
            <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight text-ink sm:text-[32px]">
              {greeting()}, {firstName(profile.fullName || user.name)}
            </h1>
            <p className="mt-1.5 max-w-xl text-[13.5px] leading-relaxed text-ink-soft">
              {progress.count === 0
                ? "Your profile is ready. Take the career quiz next to find paths that fit you."
                : progress.next
                  ? `You're ${progress.percent}% through your journey. Next up: ${progress.next.label.toLowerCase()}.`
                  : "You've completed every step — time to keep building on it."}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {progress.next ? (
              <ButtonLink href={progress.next.href} icon={<ArrowRight className="size-4" />}>
                {progress.next.key === "profile" ? "Start" : `Go to ${progress.next.label}`}
              </ButtonLink>
            ) : null}
            <ButtonLink href="/onboarding?edit=1" variant="secondary" size="md">
              Edit profile
            </ButtonLink>
          </div>
        </div>
      </section>

      <div className="grid animate-fade-up gap-5 [animation-delay:60ms] lg:grid-cols-5">
        <div className="lg:col-span-3">
          <JourneyCard
            completed={steps}
            count={progress.count}
            percent={progress.percent}
            nextKey={progress.next?.key ?? null}
          />
        </div>
        <div className="lg:col-span-2">
          <WeeklyFocusCard />
        </div>
      </div>

      <div className="grid animate-fade-up gap-5 [animation-delay:120ms] lg:grid-cols-5">
        <div className="lg:col-span-3">
          <QuickLinks />
        </div>
        <div className="lg:col-span-2">
          <ProfileSnapshot profile={profile} isDemo={user.isDemo} />
        </div>
      </div>

      <section className="card flex flex-col items-start gap-4 bg-gradient-to-r from-primary-soft/70 to-violet-soft/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-primary shadow-sm">
            <Sparkles className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-[15.5px] font-semibold text-ink">Not sure what to do next?</h2>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-soft">
              Your Career Agent has read your profile and can turn it into a plan for this week.
            </p>
          </div>
        </div>
        <Link
          href="/jobs"
          className="hidden text-[12px] font-medium text-primary-dark underline decoration-primary/30 underline-offset-4 sm:block"
        >
          Preview job matching
        </Link>
      </section>
    </div>
  );
}
