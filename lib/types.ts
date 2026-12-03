export type SessionUser = {
  id: string;
  email: string;
  name: string;
  isDemo: boolean;
};

export type Profile = {
  userId: string;
  fullName: string;
  college: string | null;
  year: string | null;
  branch: string | null;
  skills: string[];
  interests: string[];
  goals: string | null;
  careerPath: string | null;
  onboardingComplete: boolean;
  publicSlug: string | null;
  publicEnabled: boolean;
  updatedAt: string | null;
};

export type JourneyStepKey =
  | "profile"
  | "discover"
  | "roadmap"
  | "learn"
  | "showcase"
  | "opportunities"
  | "identity"
  | "jobs";

export type JourneyStep = {
  key: JourneyStepKey;
  label: string;
  blurb: string;
  href: string;
};

export type AgentMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestions: AgentSuggestion[];
  createdAt: string;
};

export type AgentSuggestion = {
  label: string;
  href: string;
};

export type WeeklyFocus = {
  headline: string;
  why: string;
  actions: { title: string; detail: string; href: string }[];
  generatedAt: string;
  source: "ai" | "fallback";
};
