import "server-only";

import { query } from "@/lib/db";
import { JOURNEY_KEYS } from "@/lib/journey";
import type { JourneyStepKey } from "@/lib/types";

export async function getCompletedSteps(userId: string): Promise<JourneyStepKey[]> {
  const rows = await query<{ step_key: string }>(
    "SELECT step_key FROM journey_steps WHERE user_id = ?",
    [userId],
  );
  return rows
    .map((row) => row.step_key)
    .filter((key): key is JourneyStepKey => JOURNEY_KEYS.includes(key as JourneyStepKey));
}

export async function completeStep(userId: string, step: JourneyStepKey): Promise<void> {
  await query("INSERT IGNORE INTO journey_steps (user_id, step_key) VALUES (?, ?)", [userId, step]);
}

export async function resetStep(userId: string, step: JourneyStepKey): Promise<void> {
  await query("DELETE FROM journey_steps WHERE user_id = ? AND step_key = ?", [userId, step]);
}
