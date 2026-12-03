"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Alert, ArrowRight, Refresh, Sparkles } from "@/components/icons";
import { Badge } from "@/components/ui/Progress";
import type { WeeklyFocus } from "@/lib/types";

type State =
  | { status: "loading" }
  | { status: "ready"; focus: WeeklyFocus; warning?: string }
  | { status: "error"; message: string };

export function WeeklyFocusCard() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setState({ status: "loading" });

    try {
      const res = await fetch(`/api/ai/weekly-focus${refresh ? "?refresh=1" : ""}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setState({ status: "error", message: json?.error ?? "Could not build your focus for this week." });
        return;
      }
      setState({ status: "ready", focus: json.data.focus as WeeklyFocus, warning: json.data.warning });
    } catch {
      setState({ status: "error", message: "You seem to be offline. Check your connection and try again." });
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section className="card relative flex flex-col overflow-hidden p-5 sm:p-6" aria-labelledby="focus-heading">
      <div className="pointer-events-none absolute -right-16 -top-20 size-52 rounded-full bg-gradient-to-br from-primary/15 to-violet/10 blur-2xl" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow flex items-center gap-1.5">
            <Sparkles className="size-3.5 text-primary" />
            This week&apos;s focus
          </p>
          <h2 id="focus-heading" className="mt-1.5 font-display text-[19px] font-semibold text-ink">
            One clear next move
          </h2>
        </div>
        <button
          type="button"
          onClick={() => void load(true)}
          disabled={refreshing || state.status === "loading"}
          className="grid size-8 shrink-0 place-items-center rounded-lg text-mute transition-colors hover:bg-cloud hover:text-ink disabled:opacity-40"
          aria-label="Regenerate this week's focus"
          title="Regenerate"
        >
          <Refresh className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
        </button>
      </div>

      {state.status === "loading" ? (
        <div className="mt-5 space-y-3" aria-label="Generating your weekly focus">
          <div className="skeleton h-5 w-4/5 rounded-md" />
          <div className="skeleton h-3 w-full rounded-md" />
          <div className="skeleton h-3 w-2/3 rounded-md" />
          <div className="skeleton mt-4 h-12 w-full rounded-xl" />
          <div className="skeleton h-12 w-full rounded-xl" />
          <p className="pt-1 text-[11.5px] text-faint">Reading your profile and journey…</p>
        </div>
      ) : null}

      {state.status === "error" ? (
        <div className="mt-5 flex flex-1 flex-col items-start gap-3 rounded-xl border border-rose/20 bg-rose-soft/60 p-4">
          <p className="flex items-start gap-2 text-[13px] text-rose">
            <Alert className="mt-0.5 size-4 shrink-0" />
            {state.message}
          </p>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-rose"
          >
            <Refresh className="size-3.5" /> Try again
          </button>
        </div>
      ) : null}

      {state.status === "ready" ? (
        <div className="relative mt-4 flex flex-1 flex-col">
          <h3 className="font-display text-[20px] font-bold leading-snug text-ink">{state.focus.headline}</h3>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{state.focus.why}</p>

          <ul className="mt-4 space-y-2">
            {state.focus.actions.map((action, index) => (
              <li key={`${action.title}-${index}`}>
                <Link
                  href={action.href}
                  className="group flex items-start gap-3 rounded-xl border border-line bg-white p-3 transition-colors hover:border-primary/30"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-soft text-[11px] font-semibold text-primary-dark">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-ink">{action.title}</span>
                    <span className="mt-0.5 block text-[11.5px] leading-snug text-mute">{action.detail}</span>
                  </span>
                  <ArrowRight className="mt-1 size-3.5 shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-auto flex items-center gap-2 pt-4">
            <Badge tone={state.focus.source === "ai" ? "primary" : "amber"}>
              {state.focus.source === "ai" ? "AI-generated" : "Suggested"}
            </Badge>
            {state.warning ? <span className="text-[10.5px] text-mute">AI busy — journey-based plan</span> : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
