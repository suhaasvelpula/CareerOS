import "server-only";

import { query, queryOne } from "@/lib/db";
import type { WeeklyFocus } from "@/lib/types";

export async function getCachedFocus(userId: string, week: string): Promise<WeeklyFocus | null> {
  const row = await queryOne<{ payload: unknown }>(
    "SELECT payload FROM weekly_focus WHERE user_id = ? AND week_start = ? LIMIT 1",
    [userId, week],
  );
  if (!row) return null;
  const payload = typeof row.payload === "string" ? safeParse(row.payload) : row.payload;
  if (!payload || typeof payload !== "object") return null;
  const focus = payload as WeeklyFocus;
  if (!focus.headline || !Array.isArray(focus.actions)) return null;
  return { ...focus, source: "ai" };
}

export async function saveFocus(userId: string, week: string, focus: WeeklyFocus): Promise<void> {
  await query(
    "INSERT INTO weekly_focus (user_id, week_start, payload) VALUES (?, ?, CAST(? AS JSON)) ON DUPLICATE KEY UPDATE payload = VALUES(payload)",
    [userId, week, JSON.stringify(focus)],
  );
}

function safeParse(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}
