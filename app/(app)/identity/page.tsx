import type { Metadata } from "next";
import { ModuleComingSoon } from "@/components/layout/ModuleComingSoon";

export const metadata: Metadata = { title: "Professional Identity" };

export default function Page() {
  return <ModuleComingSoon slug="identity" />;
}
