import type { Metadata } from "next";
import { ModuleComingSoon } from "@/components/layout/ModuleComingSoon";

export const metadata: Metadata = { title: "Opportunities" };

export default function Page() {
  return <ModuleComingSoon slug="opportunities" />;
}
