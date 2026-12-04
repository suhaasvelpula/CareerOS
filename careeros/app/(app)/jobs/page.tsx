import type { Metadata } from "next";
import { ModuleComingSoon } from "@/components/layout/ModuleComingSoon";

export const metadata: Metadata = { title: "Internships & Jobs" };

export default function Page() {
  return <ModuleComingSoon slug="jobs" />;
}
