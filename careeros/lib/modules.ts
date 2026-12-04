import type { JourneyStepKey } from "@/lib/types";

export type ModuleDefinition = {
  slug: string;
  step: JourneyStepKey;
  title: string;
  eyebrow: string;
  tagline: string;
  description: string;
  features: { title: string; detail: string }[];
  note?: string;
};

export const MODULES: Record<string, ModuleDefinition> = {
  discover: {
    slug: "discover",
    step: "discover",
    title: "Discover",
    eyebrow: "Career discovery",
    tagline: "Find the paths that actually fit you.",
    description:
      "A short quiz about how you like to work, what you enjoy building and the problems you want to solve. The AI turns your answers — plus your profile — into three concrete career paths, each with the reasoning behind it.",
    features: [
      { title: "7-question quiz", detail: "Fast, playful and grounded in real work preferences rather than personality buzzwords." },
      { title: "3 suggested paths", detail: "Each with a plain-English 'why this fits you' explanation and the skills it rewards." },
      { title: "Choose and save", detail: "Pick a path to feed your roadmap, resources and job matches." },
    ],
  },
  roadmap: {
    slug: "roadmap",
    step: "roadmap",
    title: "Roadmap",
    eyebrow: "Semester plan",
    tagline: "Turn a career path into a semester-by-semester plan.",
    description:
      "Your chosen path becomes a realistic plan across the semesters you have left — skills, projects, applications and checkpoints. Every step can be checked off, so progress is visible rather than aspirational.",
    features: [
      { title: "AI-generated plan", detail: "Built from your year, branch, skills and goals, not a generic template." },
      { title: "Check off steps", detail: "Completion feeds your journey progress and the agent's advice." },
      { title: "Regenerate as you grow", detail: "Change your path or goals and rebuild the plan in one click." },
    ],
  },
  learn: {
    slug: "learn",
    step: "learn",
    title: "Learn & Upskill",
    eyebrow: "Learning library",
    tagline: "The right free resource for every roadmap step.",
    description:
      "Each roadmap step is paired with genuinely free material — courses, YouTube playlists and official documentation — so you never have to guess where to start learning.",
    features: [
      { title: "Mapped resources", detail: "Every recommendation is tied to a specific roadmap step." },
      { title: "Free only", detail: "No paywalled courses dressed up as recommendations." },
      { title: "Progress tracking", detail: "Mark resources done and watch your readiness score move." },
    ],
  },
  showcase: {
    slug: "showcase",
    step: "showcase",
    title: "Build & Showcase",
    eyebrow: "Portfolio",
    tagline: "Five projects that prove you can do the work.",
    description:
      "Project ideas matched to your current skill level and target path, from a first weekend build to a flagship project. Finish them and publish a clean public portfolio page you can share in any application.",
    features: [
      { title: "5 matched project ideas", detail: "Each with scope, stack hints and what it proves to a recruiter." },
      { title: "Skill-level aware", detail: "Starter, intermediate and flagship tracks so nothing feels out of reach." },
      { title: "Public portfolio", detail: "A simple, shareable page with your profile, projects and links." },
    ],
  },
  opportunities: {
    slug: "opportunities",
    step: "opportunities",
    title: "Opportunities",
    eyebrow: "Events",
    tagline: "Hackathons, contests and events worth your time.",
    description:
      "A curated, clearly labelled sample dataset of hackathons, coding contests and career events, filtered against your interests so you spend energy on the ones that move your career forward.",
    features: [
      { title: "Sample event dataset", detail: "Every listing is marked as sample data, with realistic formats and dates." },
      { title: "Interest matching", detail: "Events are ranked against your skills and interests." },
      { title: "Save and track", detail: "Bookmark events and mark the ones you entered." },
    ],
  },
  identity: {
    slug: "identity",
    step: "identity",
    title: "Professional Identity",
    eyebrow: "Personal brand",
    tagline: "A resume, LinkedIn and GitHub that sound like you.",
    description:
      "Generate a clean one-page resume from your profile, plus a LinkedIn headline and about section and concrete GitHub profile tips — all editable, all grounded in what you have actually done.",
    features: [
      { title: "Resume generator", detail: "Structured from your profile and projects, ready to export." },
      { title: "LinkedIn headline and bio", detail: "Written for the role you want, not the year you're in." },
      { title: "GitHub profile tips", detail: "README suggestions, pinned repo strategy and a profile checklist." },
    ],
  },
  jobs: {
    slug: "jobs",
    step: "jobs",
    title: "Internships & Jobs",
    eyebrow: "Opportunities board",
    tagline: "Roles that fit you — and the gap you still need to close.",
    description:
      "Internship and job listings from a labelled sample dataset, each scored against your profile. You see the match score, why it fits, and exactly which skills would raise it.",
    features: [
      { title: "Match score", detail: "A transparent score computed from your skills, interests and goals." },
      { title: "Skills gap note", detail: "The specific gaps between you and the role, not a vague percentage." },
      { title: "Clear sample labelling", detail: "All listings are sample data until a live source is connected." },
    ],
  },
};
