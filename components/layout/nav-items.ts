import type { ComponentType, SVGProps } from "react";
import {
  BookOpen,
  Briefcase,
  Compass,
  FolderKanban,
  Home,
  IdCard,
  RouteIcon,
  Trophy,
} from "@/components/icons";

export type NavItem = {
  href: string;
  label: string;
  shortLabel: string;
  description: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  soon?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    shortLabel: "Home",
    description: "Your journey at a glance",
    icon: Home,
  },
  {
    href: "/discover",
    label: "Discover",
    shortLabel: "Discover",
    description: "Find the paths that fit you",
    icon: Compass,
    soon: true,
  },
  {
    href: "/roadmap",
    label: "Roadmap",
    shortLabel: "Roadmap",
    description: "Semester-by-semester plan",
    icon: RouteIcon,
    soon: true,
  },
  {
    href: "/learn",
    label: "Learn & Upskill",
    shortLabel: "Learn",
    description: "Free resources, mapped",
    icon: BookOpen,
    soon: true,
  },
  {
    href: "/showcase",
    label: "Build & Showcase",
    shortLabel: "Showcase",
    description: "Projects and your portfolio",
    icon: FolderKanban,
    soon: true,
  },
  {
    href: "/opportunities",
    label: "Opportunities",
    shortLabel: "Events",
    description: "Hackathons and contests",
    icon: Trophy,
    soon: true,
  },
  {
    href: "/identity",
    label: "Professional Identity",
    shortLabel: "Identity",
    description: "Resume, LinkedIn, GitHub",
    icon: IdCard,
    soon: true,
  },
  {
    href: "/jobs",
    label: "Internships & Jobs",
    shortLabel: "Jobs",
    description: "Matches and skill gaps",
    icon: Briefcase,
    soon: true,
  },
];

export const BOTTOM_NAV = ["/dashboard", "/discover", "/roadmap", "/learn"];
