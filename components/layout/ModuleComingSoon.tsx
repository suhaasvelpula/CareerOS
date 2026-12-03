import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "@/components/icons";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { Badge } from "@/components/ui/Progress";
import { MODULES } from "@/lib/modules";

export function ModuleComingSoon({ slug }: { slug: keyof typeof MODULES }) {
  const mod = MODULES[slug];
  const nav = NAV_ITEMS.find((item) => item.href === `/${slug}`);
  const Icon = nav?.icon;

  return (
    <div className="space-y-5">
      <section className="aurora card overflow-hidden bg-gradient-to-br from-white via-white to-primary-soft/60 p-5 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="grid size-10 place-items-center rounded-xl bg-white text-primary shadow-sm ring-1 ring-line">
                {Icon ? <Icon className="size-5" /> : <Sparkles className="size-5" />}
              </span>
              <Badge tone="amber">Coming in the next build</Badge>
            </div>
            <p className="eyebrow mt-5">{mod.eyebrow}</p>
            <h1 className="mt-1.5 font-display text-[26px] font-bold tracking-tight text-ink sm:text-[32px]">
              {mod.tagline}
            </h1>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{mod.description}</p>
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        {mod.features.map((feature, index) => (
          <section key={feature.title} className="card p-5">
            <span className="grid size-7 place-items-center rounded-full bg-primary-soft text-[11px] font-semibold text-primary-dark">
              {index + 1}
            </span>
            <h2 className="mt-3 text-[14px] font-semibold text-ink">{feature.title}</h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-mute">{feature.detail}</p>
          </section>
        ))}
      </div>

      <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint-soft text-mint">
            <Check className="size-4" />
          </span>
          <div>
            <p className="text-[13.5px] font-semibold text-ink">Already live today</p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-mute">
              Your profile, dashboard journey and the AI Career Agent are working — and they already use this
              module&apos;s plan.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong bg-white px-4 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-3.5" /> Dashboard
          </Link>
          <Link
            href="/roadmap"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-[13px] font-semibold text-white transition-colors hover:bg-primary-dark"
          >
            Keep going <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
