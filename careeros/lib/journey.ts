import type { JourneyStep, JourneyStepKey } from "@/lib/types";

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    key: "profile",
    label: "Profile",
    blurb: "Tell CareerOS who you are and where you want to go.",
    href: "/onboarding",
  },
  {
    key: "discover",
    label: "Discover",
    blurb: "Take the 7-question quiz and get 3 career paths with reasons.",
    href: "/discover",
  },
  {
    key: "roadmap",
    label: "Roadmap",
    blurb: "Turn your chosen path into a semester-by-semester plan.",
    href: "/roadmap",
  },
  {
    key: "learn",
    label: "Learn",
    blurb: "Free courses, videos and docs mapped to each roadmap step.",
    href: "/learn",
  },
  {
    key: "showcase",
    label: "Showcase",
    blurb: "Ship 5 portfolio projects and publish your public page.",
    href: "/showcase",
  },
  {
    key: "opportunities",
    label: "Opportunities",
    blurb: "Find hackathons, contests and events worth your time.",
    href: "/opportunities",
  },
  {
    key: "identity",
    label: "Identity",
    blurb: "Generate your resume, LinkedIn bio and GitHub profile tips.",
    href: "/identity",
  },
  {
    key: "jobs",
    label: "Internships",
    blurb: "See matched roles, your match score and the skills gap.",
    href: "/jobs",
  },
];

export const JOURNEY_KEYS = JOURNEY_STEPS.map((step) => step.key);

export function stepByKey(key: JourneyStepKey): JourneyStep {
  return JOURNEY_STEPS.find((step) => step.key === key) ?? JOURNEY_STEPS[0];
}

export type JourneyProgress = {
  completed: Set<JourneyStepKey>;
  count: number;
  total: number;
  percent: number;
  next: JourneyStep | null;
};

export function buildProgress(completed: string[]): JourneyProgress {
  const set = new Set(completed.filter((key): key is JourneyStepKey => JOURNEY_KEYS.includes(key as JourneyStepKey)));
  const next = JOURNEY_STEPS.find((step) => !set.has(step.key)) ?? null;
  return {
    completed: set,
    count: set.size,
    total: JOURNEY_STEPS.length,
    percent: Math.round((set.size / JOURNEY_STEPS.length) * 100),
    next,
  };
}
