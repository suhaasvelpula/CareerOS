import "server-only";

import { z } from "zod";
import { MODELS, chatCompletion, structuredCompletion, type ChatMessage } from "@/lib/ai/llm";
import { JOURNEY_STEPS } from "@/lib/journey";
import type { AgentMessage, AgentSuggestion, JourneyStepKey, Profile } from "@/lib/types";

export const ALLOWED_HREFS = [
  "/dashboard",
  "/onboarding",
  "/discover",
  "/roadmap",
  "/learn",
  "/showcase",
  "/opportunities",
  "/identity",
  "/jobs",
];

const PAGE_LABELS: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/onboarding": "Onboarding",
  "/discover": "Discover (career quiz)",
  "/roadmap": "Roadmap",
  "/learn": "Learn & Upskill",
  "/showcase": "Build & Showcase",
  "/opportunities": "Opportunities",
  "/identity": "Professional Identity",
  "/jobs": "Internships & Jobs",
};

const replySchema = z.object({
  reply: z.string().min(1).max(6000),
  suggestions: z
    .array(z.object({ label: z.string().min(1).max(60), href: z.string().min(1).max(80) }))
    .max(3),
});

export type AgentReply = { reply: string; suggestions: AgentSuggestion[] };

const REPLY_JSON_SCHEMA = {
  type: "object",
  properties: {
    reply: {
      type: "string",
      description: "Markdown answer for the student, under 200 words unless a plan is requested.",
    },
    suggestions: {
      type: "array",
      maxItems: 3,
      items: {
        type: "object",
        properties: { label: { type: "string" }, href: { type: "string" } },
        required: ["label", "href"],
        additionalProperties: false,
      },
    },
  },
  required: ["reply", "suggestions"],
  additionalProperties: false,
};

function describeProfile(profile: Profile | null): string {
  if (!profile || !profile.onboardingComplete) {
    return "The student has not finished onboarding yet, so the profile is incomplete. Encourage them to finish onboarding in one short step.";
  }
  const skills = profile.skills.length ? profile.skills.join(", ") : "none listed yet";
  const interests = profile.interests.length ? profile.interests.join(", ") : "none listed yet";
  return [
    `Name: ${profile.fullName || "unknown"}`,
    `College: ${profile.college || "not provided"}`,
    `Year: ${profile.year || "not provided"}`,
    `Branch: ${profile.branch || "not provided"}`,
    `Skills: ${skills}`,
    `Interests: ${interests}`,
    `Goals: ${profile.goals || "not provided"}`,
    `Chosen career path: ${profile.careerPath || "not chosen yet"}`,
  ].join("\n");
}

function describeJourney(completed: JourneyStepKey[]): string {
  const done = new Set(completed);
  return JOURNEY_STEPS.map(
    (step) => `- ${step.label}: ${done.has(step.key) ? "done" : "not started"}`,
  ).join("\n");
}

export function systemPrompt(input: {
  profile: Profile | null;
  completedSteps: JourneyStepKey[];
  page: string;
}): string {
  const page = PAGE_LABELS[input.page] ?? "Dashboard";
  return `You are the CareerOS Agent, a calm and practical career mentor for college students in India who are preparing for internships and placements.

You have access to the student's CareerOS profile and journey progress. Use them — never ask for information that is already listed.

STUDENT PROFILE
${describeProfile(input.profile)}

JOURNEY PROGRESS
${describeJourney(input.completedSteps)}

CURRENT PAGE: ${page}

HOW TO ANSWER
- Be specific and encouraging, never generic. Prefer concrete next actions ("Build a CRUD app with Next.js and deploy it this weekend") over platitudes.
- Default to under 200 words. Use Markdown with short paragraphs and at most one short bulleted list. When the student asks for a weekly plan, give a compact day-by-day or step list.
- You are inside an app where modules are being released. Discover, Roadmap, Learn, Showcase, Opportunities, Identity and Jobs currently show "coming soon" pages. If the student asks for those modules, say the module is coming next and give a useful manual alternative.
- Never invent live listings, deadlines, salaries or company-specific claims. Anything that would be sample data must be labelled "sample".
- If the profile is incomplete, gently point them to /onboarding first.
- Only suggest actions whose href is one of: ${ALLOWED_HREFS.join(", ")}. Return 0-3 suggestions.

Respond with JSON matching the provided schema: "reply" (Markdown) and "suggestions" (label + href).`;
}

export async function generateAgentReply(input: {
  profile: Profile | null;
  completedSteps: JourneyStepKey[];
  page: string;
  history: AgentMessage[];
  message: string;
}): Promise<AgentReply> {
  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt(input) },
    ...input.history.slice(-12).map((item) => ({
      role: item.role,
      content: item.content,
    })),
    { role: "user", content: input.message },
  ];

  try {
    const parsed = await structuredCompletion({
      messages,
      schemaName: "agent_reply",
      schema: REPLY_JSON_SCHEMA,
      validate: (value) => replySchema.parse(value),
      model: MODELS.chat,
      maxTokens: 1100,
    });
    return {
      reply: parsed.reply,
      suggestions: parsed.suggestions.filter((item) => ALLOWED_HREFS.includes(item.href)).slice(0, 3),
    };
  } catch (error) {
    // Fallback: a plain-text answer is better than a failed turn.
    console.warn("[careeros] structured agent reply failed, retrying as text", error);
    const text = await chatCompletion({
      messages: [
        ...messages,
        { role: "system", content: "Answer the student directly in Markdown. Do not return JSON." },
      ],
      model: MODELS.chat,
      maxTokens: 1100,
    });
    return { reply: text, suggestions: [] };
  }
}
