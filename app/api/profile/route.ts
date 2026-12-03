import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { fail, ok, parseBody } from "@/lib/http";
import { getProfile, updateProfile } from "@/lib/repos/profile";
import { completeStep } from "@/lib/repos/journey";

const list = (max: number) => z.array(z.string().trim().min(1).max(48)).max(max);

const schema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(120).optional(),
  college: z.string().trim().max(160).nullable().optional(),
  year: z.string().trim().max(40).nullable().optional(),
  branch: z.string().trim().max(120).nullable().optional(),
  skills: list(40).optional(),
  interests: list(20).optional(),
  goals: z.string().trim().max(2000).nullable().optional(),
  careerPath: z.string().trim().max(160).nullable().optional(),
  onboardingComplete: z.boolean().optional(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return fail("Sign in to view your profile.", 401);
  const profile = await getProfile(user.id);
  return ok({ profile, user });
}

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) return fail("Sign in to update your profile.", 401);

  const parsed = await parseBody(request, schema);
  if (!parsed.success) return parsed.response;

  const existing = await getProfile(user.id);
  const merged = {
    fullName: parsed.data.fullName ?? existing?.fullName ?? "",
    year: parsed.data.year ?? existing?.year ?? null,
    branch: parsed.data.branch ?? existing?.branch ?? null,
    skills: parsed.data.skills ?? existing?.skills ?? [],
    goals: parsed.data.goals ?? existing?.goals ?? null,
  };

  if (parsed.data.onboardingComplete) {
    const missing: string[] = [];
    if (!merged.fullName) missing.push("name");
    if (!merged.year) missing.push("year");
    if (!merged.branch) missing.push("branch");
    if (merged.skills.length === 0) missing.push("at least one skill");
    if (missing.length > 0) {
      return fail(`Finish these first: ${missing.join(", ")}.`, 422);
    }
  }

  const profile = await updateProfile(user.id, parsed.data);
  if (parsed.data.onboardingComplete) {
    await completeStep(user.id, "profile");
  }
  return ok({ profile });
}
