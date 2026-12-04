import { requireUser } from "@/lib/auth/session";
import { getCompletedSteps } from "@/lib/repos/journey";
import { buildProgress } from "@/lib/journey";
import { AppShell } from "@/components/layout/AppShell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const steps = await getCompletedSteps(user.id);
  const progress = buildProgress(steps);

  return (
    <AppShell user={user} percent={progress.percent} completed={progress.count}>
      {children}
    </AppShell>
  );
}
