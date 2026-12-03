import "server-only";

import { query, queryOne } from "@/lib/db";
import type { Profile } from "@/lib/types";

export type ProfileRow = {
  user_id: string;
  full_name: string;
  college: string | null;
  year: string | null;
  branch: string | null;
  skills: unknown;
  interests: unknown;
  goals: string | null;
  career_path: string | null;
  onboarding_complete: number;
  public_slug: string | null;
  public_enabled: number;
  updated_at: string | null;
};

function toList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function mapProfileRow(row: ProfileRow): Profile {
  return {
    userId: row.user_id,
    fullName: row.full_name ?? "",
    college: row.college,
    year: row.year,
    branch: row.branch,
    skills: toList(row.skills),
    interests: toList(row.interests),
    goals: row.goals,
    careerPath: row.career_path,
    onboardingComplete: Boolean(row.onboarding_complete),
    publicSlug: row.public_slug,
    publicEnabled: Boolean(row.public_enabled),
    updatedAt: row.updated_at,
  };
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const row = await queryOne<ProfileRow>("SELECT * FROM profiles WHERE user_id = ? LIMIT 1", [userId]);
  return row ? mapProfileRow(row) : null;
}

export type ProfilePatch = Partial<{
  fullName: string;
  college: string | null;
  year: string | null;
  branch: string | null;
  skills: string[];
  interests: string[];
  goals: string | null;
  careerPath: string | null;
  onboardingComplete: boolean;
  publicEnabled: boolean;
}>;

const COLUMNS: Record<keyof ProfilePatch, string> = {
  fullName: "full_name",
  college: "college",
  year: "year",
  branch: "branch",
  skills: "skills",
  interests: "interests",
  goals: "goals",
  careerPath: "career_path",
  onboardingComplete: "onboarding_complete",
  publicEnabled: "public_enabled",
};

function slugify(name: string, userId: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${base || "student"}-${userId.slice(0, 4)}`;
}

export async function updateProfile(userId: string, patch: ProfilePatch): Promise<Profile> {
  const sets: string[] = [];
  const params: unknown[] = [];

  for (const [key, column] of Object.entries(COLUMNS) as [keyof ProfilePatch, string][]) {
    const value = patch[key];
    if (value === undefined) continue;
    if (key === "skills" || key === "interests") {
      sets.push(`${column} = CAST(? AS JSON)`);
      params.push(JSON.stringify(value));
    } else if (key === "onboardingComplete" || key === "publicEnabled") {
      sets.push(`${column} = ?`);
      params.push(value ? 1 : 0);
    } else {
      sets.push(`${column} = ?`);
      params.push(value);
    }
  }

  if (patch.onboardingComplete) {
    sets.push("public_slug = COALESCE(public_slug, ?)");
    params.push(slugify(patch.fullName ?? "", userId));
  }

  if (sets.length > 0) {
    params.push(userId);
    await query(`UPDATE profiles SET ${sets.join(", ")} WHERE user_id = ?`, params);
  }

  const profile = await getProfile(userId);
  if (!profile) throw new Error("Profile not found");
  return profile;
}
