"use client";

import type { ReactNode } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { AgentFab } from "@/modules/agent/AgentFab";
import { AgentPanel } from "@/modules/agent/AgentPanel";
import { AgentProvider, useAgent } from "@/modules/agent/AgentProvider";
import type { SessionUser } from "@/lib/types";

type ShellProps = {
  user: SessionUser;
  percent: number;
  completed: number;
  children: ReactNode;
};

function Shell({ user, percent, completed, children }: ShellProps) {
  const { open, openAgent } = useAgent();

  return (
    <div className="min-h-dvh">
      <Sidebar user={user} percent={percent} completed={completed} onOpenAgent={openAgent} />
      <div className="flex min-h-dvh flex-col lg:pl-[264px]">
        <AppHeader user={user} onOpenAgent={openAgent} />
        <main id="main" className="mx-auto w-full max-w-[1120px] flex-1 px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-16 lg:pt-8">
          {children}
        </main>
      </div>
      <AgentPanel />
      <AgentFab />
      <BottomNav onOpenAgent={openAgent} agentOpen={open} />
    </div>
  );
}

export function AppShell(props: ShellProps) {
  return (
    <AgentProvider>
      <Shell {...props} />
    </AgentProvider>
  );
}
