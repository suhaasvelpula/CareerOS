import Link from "next/link";
import { Check, ChevronRight } from "@/components/icons";
import { ProgressRing } from "@/components/ui/Progress";
import { JOURNEY_STEPS } from "@/lib/journey";
import { cn } from "@/lib/utils";
import type { JourneyStepKey } from "@/lib/types";

export function JourneyCard({
  completed,
  count,
  percent,
  nextKey,
}: {
  completed: JourneyStepKey[];
  count: number;
  percent: number;
  nextKey: JourneyStepKey | null;
}) {
  const done = new Set(completed);

  return (
    <section className="card flex flex-col p-5 sm:p-6" aria-labelledby="journey-heading">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Your journey</p>
          <h2 id="journey-heading" className="mt-1.5 font-display text-[19px] font-semibold text-ink">
            Eight steps to a career you can point to
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-mute">
            {count === 0
              ? "Start with your profile — everything else builds on it."
              : count === JOURNEY_STEPS.length
                ? "Every step is done. Keep iterating as your goals evolve."
                : `${JOURNEY_STEPS.length - count} step${JOURNEY_STEPS.length - count === 1 ? "" : "s"} left. Pick up the next one below.`}
          </p>
        </div>
        <ProgressRing value={percent} size={84} stroke={7}>
          <span className="font-display text-[17px] font-bold text-ink">{count}/8</span>
          <span className="text-[9.5px] uppercase tracking-wider text-faint">steps</span>
        </ProgressRing>
      </div>

      <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {JOURNEY_STEPS.map((step, index) => {
          const isDone = done.has(step.key);
          const isNext = step.key === nextKey;
          return (
            <li key={step.key}>
              <Link
                href={step.href}
                className={cn(
                  "group flex h-full flex-col gap-1.5 rounded-xl border p-3 transition-all",
                  isDone && "border-mint/25 bg-mint-soft/50",
                  isNext && !isDone && "border-primary/35 bg-primary-soft/60 shadow-[0_8px_20px_-16px_rgba(90,87,214,0.8)]",
                  !isDone && !isNext && "border-line bg-white hover:border-primary/25",
                )}
              >
                <span className="flex items-center justify-between">
                  <span
                    className={cn(
                      "grid size-6 place-items-center rounded-full text-[10.5px] font-semibold",
                      isDone && "bg-mint text-white",
                      isNext && !isDone && "bg-primary text-white",
                      !isDone && !isNext && "bg-cloud text-mute",
                    )}
                  >
                    {isDone ? <Check className="size-3.5" /> : index + 1}
                  </span>
                  {isNext && !isDone ? (
                    <span className="rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white">
                      Next
                    </span>
                  ) : (
                    <ChevronRight className="size-3.5 text-faint transition-transform group-hover:translate-x-0.5" />
                  )}
                </span>
                <span className="text-[12.5px] font-semibold text-ink">{step.label}</span>
                <span className="line-clamp-2 text-[11px] leading-snug text-mute">{step.blurb}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
