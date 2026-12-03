"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Sparkles } from "@/components/icons";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { Logo } from "@/components/ui/Logo";
import { ProgressBar } from "@/components/ui/Progress";
import { Spinner } from "@/components/ui/Button";
import { cn, initials } from "@/lib/utils";
import type { SessionUser } from "@/lib/types";

export function Sidebar({
  user,
  percent,
  completed,
  onOpenAgent,
}: {
  user: SessionUser;
  percent: number;
  completed: number;
  onOpenAgent: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-line bg-white lg:flex">
      <div className="px-6 pb-5 pt-6">
        <Logo href="/dashboard" />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Main">
        <p className="px-3 pb-2 pt-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-faint">
          Your journey
        </p>
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors",
                active ? "bg-primary-soft text-primary-dark" : "text-ink-soft hover:bg-mist hover:text-ink",
              )}
            >
              <Icon className={cn("size-[18px] shrink-0", active ? "text-primary" : "text-mute group-hover:text-ink-soft")} />
              <span className="flex-1 truncate">{item.label}</span>
              {item.soon && !active ? (
                <span className="rounded-full bg-cloud px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-faint">
                  Soon
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 px-4 pb-5">
        <div className="rounded-2xl border border-line bg-gradient-to-br from-primary-soft via-white to-violet-soft p-4">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-primary-dark">
            <Sparkles className="size-4" />
            Career Agent
          </div>
          <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
            Ask what to do this week — it already knows your profile.
          </p>
          <button
            type="button"
            onClick={onOpenAgent}
            className="mt-3 w-full rounded-full bg-primary px-3 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-primary-dark"
          >
            Open the agent
          </button>
        </div>

        <div className="rounded-2xl border border-line p-3.5">
          <div className="flex items-center justify-between text-[11.5px] text-mute">
            <span>Journey</span>
            <span className="font-semibold text-ink">{completed}/8 steps</span>
          </div>
          <ProgressBar value={percent} className="mt-2" />
        </div>

        <div className="flex items-center gap-3 rounded-2xl px-2 py-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-[12px] font-semibold text-white">
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-ink">{user.name}</p>
            <p className="truncate text-[11.5px] text-mute">{user.isDemo ? "Demo account" : user.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            className="grid size-8 place-items-center rounded-lg text-mute transition-colors hover:bg-rose-soft hover:text-rose"
            aria-label="Log out"
            title="Log out"
          >
            {loggingOut ? <Spinner className="size-4" /> : <LogOut className="size-4" />}
          </button>
        </div>
      </div>
    </aside>
  );
}
