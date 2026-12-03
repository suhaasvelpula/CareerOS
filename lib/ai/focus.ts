import "server-only";

import { z } from "zod";
import { structuredCompletion } from "@/lib/ai/llm";
import { JOURNEY_STEPS, stepByKey } from "@/lib/journey";
import type { JourneyStepKey, Profile, WeeklyFocus } from "@/lib/types";

const focusSchema = z.object({
  headline: z.string().min(3).max(140),
  why: z.string().min(10).max(600),
  actions: z
    .array(
      z.object({
        title: z.string().min(3).max(90),
        detail: z.string().min(5).max(240),
        href: z.string().min(1).max(80),
      }),
    )
    .min(1)
    .max(4),
});

const FOCUS_JSON_SCHEMA = {
  type: "object",
  properties: {
    headline: { type: "string", description: "One short imperative focus for the week, max 12 words." },
    why: { type: "string", description: "Two sentences explaining why this focus fits the student's profile and stage." },
    actions: {
      type: "array",
      minItems: 2,
      maxItems: 3,
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
          href: { type: "string" },
        },
        required: ["title", "detail", "href"],
        additionalProperties: false,
      },
    },
  },
  required: ["headline", "why", "actions"],
  additionalProperties: false,
};

const FALLBACK_ACTIONS: Record<JourneyStepKey, { title: string; detail: string }[]> = {
  profile: [
    { title: "Finish your profile", detail: "Add your skills, interests and goals so every module can personalise itself." },
    { title: "Write one clear goal", detail: "Name the internship or role you want in the next 12 months." },
  ],
  discover: [
    { title: "Take the career quiz", detail: "Seven quick questions turn your interests into three concrete paths." },
    { title: "Pick a path to explore", detail: "Read the reasons behind each suggestion before choosing one." },
  ],
  roadmap: [
    { title: "Generate your roadmap", detail: "Turn your chosen path into a semester-by-semester plan." },
    { title: "Check off this semester", detail: "Mark the first two steps done to start your momentum." },
  ],
  learn: [
    { title: "Start one course", detail: "Pick the free resource attached to your current roadmap step." },
    { title: "Block two study sessions", detail: "Two 90-minute sessions this week beat a vague plan." },
  ],
  showcase: [
    { title: "Ship one small project", detail: "A finished small project teaches more than a half-built big one." },
    { title: "Publish your portfolio", detail: "Add two projects and a short about section." },
  ],
  opportunities: [
    { title: "Enter one hackathon", detail: "Team up with a friend and register for the nearest open event." },
    { title: "Apply to one contest", detail: "A single submission this week is a real result." },
  ],
  identity: [
    { title: "Generate your resume", detail: "Turn your profile into a one-page resume you can edit." },
    { title: "Rewrite your LinkedIn headline", detail: "Lead with the role you want, not your year." },
  ],
  jobs: [
    { title: "Review your top match", detail: "Look at the skills gap and close the first item." },
    { title: "Apply to two roles", detail: "Quality beats volume: tailor each application." },
  ],
};

export function fallbackFocus(profile: Profile | null, completed: JourneyStepKey[]): WeeklyFocus {
  const nextKey = (JOURNEY_STEPS.find((step) => !completed.includes(step.key))?.key ?? "jobs") as JourneyStepKey;
  const step = stepByKey(nextKey);
  const actions = FALLBACK_ACTIONS[nextKey].map((action) => ({ ...action, href: step.href }));
  return {
    headline: `Make progress on ${step.label.toLowerCase()}`,
    why: profile?.fullName
      ? `${step.blurb} That is the next open step in your journey, so a small push here unlocks everything after it.`
      : "Start with your profile so every module can personalise itself to you.",
    actions,
    generatedAt: new Date().toISOString(),
    source: "fallback",
  };
}

export async function generateWeeklyFocus(
  profile: Profile | null,
  completed: JourneyStepKey[],
): Promise<WeeklyFocus> {
  const done = new Set(completed);
  const journey = JOURNEY_STEPS.map(
    (step) => `${step.label}: ${done.has(step.key) ? "done" : "open"}`,
  ).join(", ");

  const profileSummary = profile
    ? `Name: ${profile.fullName || "unknown"}; Year: ${profile.year ?? "?"}; Branch: ${profile.branch ?? "?"}; Skills: ${profile.skills.join(", ") || "none"}; Interests: ${profile.interests.join(", ") || "none"}; Goal: ${profile.goals || "not set"}; Chosen path: ${profile.careerPath || "not chosen"}.`
    : "Profile is empty.";

  const focus = await structuredCompletion({
    messages: [
      {
        role: "system",
        content:
          "You are the CareerOS planning engine. You write one concrete weekly focus for a college student. Be specific, achievable in a week, and grounded in the profile. Only use these hrefs for actions: /onboarding, /discover, /roadmap, /learn, /showcase, /opportunities, /identity, /jobs, /dashboard. Never invent deadlines, companies or live listings.",
      },
      {
        role: "user",
        content: `Student profile: ${profileSummary}\nJourney: ${journey}\n\nPick the single most valuable focus for this week and 2-3 actions. If the profile is incomplete, focus on finishing it.`,
      },
    ],
    schemaName: "weekly_focus",
    schema: FOCUS_JSON_SCHEMA,
    validate: (value) => focusSchema.parse(value),
    maxTokens: 1000,
  });

  return { ...focus, generatedAt: new Date().toISOString(), source: "ai" };
}
