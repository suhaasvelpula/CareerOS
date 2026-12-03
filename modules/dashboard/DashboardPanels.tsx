import Link from "next/link";
import { ArrowRight, ChevronRight } from "@/components/icons";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { Badge, SampleBadge } from "@/components/ui/Progress";
import { initials } from "@/lib/utils";
import type { Profile } from "@/lib/types";

export function QuickLinks() {
  const modules = NAV_ITEMS.filter((item) => item.href !== "/dashboard");
  return (
    <section className="card p-5 sm:p-6" aria-labelledby="modules-heading">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Modules</p>
          <h2 id="modules-heading" className="mt-1.5 font-display text-[19px] font-semibold text-ink">
            Jump to any part of your career
          </h2>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {modules.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-3 rounded-xl border border-line bg-white p-3 transition-all hover:-translate-y-px hover:border-primary/25 hover:shadow-[0_10px_24px_-20px_rgba(25,26,58,0.5)]"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft/70 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                <Icon className="size-[17px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-[13px] font-semibold text-ink">{item.label}</span>
                  {item.soon ? (
                    <span className="rounded-full bg-cloud px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-faint">
                      Soon
                    </span>
                  ) : null}
                </span>
                <span className="mt-0.5 block truncate text-[11.5px] text-mute">{item.description}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function ProfileSnapshot({ profile, isDemo }: { profile: Profile; isDemo: boolean }) {
  const meta = [profile.year, profile.branch].filter(Boolean).join(" · ");
  return (
    <section className="card flex flex-col p-5 sm:p-6" aria-labelledby="profile-heading">
      <div className="flex items-start justify-between gap-2">
        <p className="eyebrow">Your profile</p>
        {isDemo ? <SampleBadge label="Demo · sample data" /> : null}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-violet font-display text-[15px] font-semibold text-white">
          {initials(profile.fullName)}
        </span>
        <div className="min-w-0">
          <h2 id="profile-heading" className="truncate font-display text-[17px] font-semibold text-ink">
            {profile.fullName}
          </h2>
          <p className="truncate text-[12px] text-mute">{meta || "Add your year and branch"}</p>
          {profile.college ? <p className="truncate text-[11.5px] text-faint">{profile.college}</p> : null}
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <p className="eyebrow">Skills</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {profile.skills.length ? (
              profile.skills.slice(0, 8).map((skill) => (
                <Badge key={skill} tone="neutral">
                  {skill}
                </Badge>
              ))
            ) : (
              <span className="text-[12px] text-mute">No skills yet.</span>
            )}
            {profile.skills.length > 8 ? (
              <Badge tone="primary">+{profile.skills.length - 8}</Badge>
            ) : null}
          </div>
        </div>
        <div>
          <p className="eyebrow">Goal</p>
          <p className="mt-1.5 line-clamp-3 text-[12.5px] leading-relaxed text-ink-soft">
            {profile.goals || "No goal written yet."}
          </p>
        </div>
      </div>

      <Link
        href="/onboarding?edit=1"
        className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[12.5px] font-semibold text-primary hover:text-primary-dark"
      >
        Edit profile <ArrowRight className="size-3.5" />
      </Link>
    </section>
  );
}
