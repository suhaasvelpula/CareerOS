import type { Metadata } from "next";
import { ModuleComingSoon } from "@/components/layout/ModuleComingSoon";

export const metadata: Metadata = { title: "Learn & Upskill" };

export default function Page() {
  return <ModuleComingSoon slug="learn" />;
}
