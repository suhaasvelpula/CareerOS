"use client";

import { Sparkles } from "@/components/icons";
import { useAgent } from "@/modules/agent/AgentProvider";

export function AgentFab() {
  const { open, openAgent } = useAgent();
  if (open) return null;
  return (
    <button
      type="button"
      onClick={openAgent}
      className="fixed bottom-6 right-6 z-40 hidden items-center gap-2 rounded-full bg-primary px-4 py-3 text-[13px] font-semibold text-white shadow-[0_16px_32px_-14px_rgba(90,87,214,0.9)] transition-all hover:-translate-y-0.5 hover:bg-primary-dark lg:flex"
    >
      <Sparkles className="size-4" />
      Ask your agent
    </button>
  );
}
