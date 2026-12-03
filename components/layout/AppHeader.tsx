"use client";

import { usePathname } from "next/navigation";
import { Sparkles } from "@/components/icons";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { Logo } from "@/components/ui/Logo";
import { Badge } from "@/components/ui/Progress";
import type { SessionUser } from "@/lib/types";

export function AppHeader({ user, onOpenAgent }: { user: SessionUser; onOpenAgent: () => void }) {
  const pathname = usePathname();
  const item =
    NAV_ITEMS.find((entry) => pathname === entry.href || pathname.startsWith(`${entry.href}/`)) ??
    (pathname.startsWith("/onboarding")
      ? { label: "Onboarding", description: "Tell us about you" }
      : undefined);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line/80 bg-mist/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="lg:hidden">
        <Logo href="/dashboard" compact />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h1 className="truncate font-display text-[15px] font-semibold text-ink sm:text-base">
            {item?.label ?? "CareerOS"}
          </h1>
          {user.isDemo ? <Badge tone="sample">Demo</Badge> : null}
        </div>
        {item?.description ? (
          <p className="hidden truncate text-[11.5px] text-mute sm:block">{item.description}</p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onOpenAgent}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-primary/15 bg-white px-3 text-[12.5px] font-semibold text-primary-dark shadow-sm transition-colors hover:border-primary/40"
      >
        <span className="relative">
          <Sparkles className="size-4" />
          <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-mint" />
        </span>
        <span className="hidden sm:inline">AI Agent</span>
      </button>
    </header>
  );
}
