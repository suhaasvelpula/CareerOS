"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "@/components/icons";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { cn } from "@/lib/utils";

const MOBILE_HREFS = [...NAV_ITEMS.slice(0, 4).map((item) => item.href), "/agent"];

export function BottomNav({ onOpenAgent, agentOpen }: { onOpenAgent: () => void; agentOpen: boolean }) {
  const pathname = usePathname();
  const items = NAV_ITEMS.filter((item) => MOBILE_HREFS.includes(item.href));

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
      aria-label="Primary"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[10.5px] font-medium transition-colors",
                active ? "text-primary" : "text-mute",
              )}
            >
              <Icon className={cn("size-[21px]", active && "text-primary")} />
              {item.shortLabel}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={onOpenAgent}
          className={cn(
            "flex flex-col items-center gap-1 py-2.5 text-[10.5px] font-medium transition-colors",
            agentOpen ? "text-primary" : "text-mute",
          )}
          aria-label="Open the AI Career Agent"
        >
          <span className="relative">
            <Sparkles className="size-[21px]" />
            <span className="absolute -right-1 -top-0.5 size-1.5 rounded-full bg-mint" />
          </span>
          Agent
        </button>
      </div>
    </nav>
  );
}
