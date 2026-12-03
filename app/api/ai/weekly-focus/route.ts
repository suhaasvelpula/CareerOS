import { getSessionUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/http";
import { generateWeeklyFocus, fallbackFocus } from "@/lib/ai/focus";
import { getProfile } from "@/lib/repos/profile";
import { getCompletedSteps } from "@/lib/repos/journey";
import { getCachedFocus, saveFocus } from "@/lib/repos/focus";
import { weekStart } from "@/lib/utils";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return fail("Sign in to get your weekly focus.", 401);

  const refresh = new URL(request.url).searchParams.get("refresh") === "1";
  const week = weekStart();

  if (!refresh) {
    const cached = await getCachedFocus(user.id, week);
    if (cached) return ok({ focus: cached, cached: true });
  }

  const [profile, steps] = await Promise.all([getProfile(user.id), getCompletedSteps(user.id)]);

  try {
    const focus = await generateWeeklyFocus(profile, steps);
    await saveFocus(user.id, week, focus);
    return ok({ focus, cached: false });
  } catch (error) {
    console.error("[careeros] weekly focus failed", error);
    const focus = fallbackFocus(profile, steps);
    return ok({
      focus,
      cached: false,
      warning: "The AI is unavailable right now, so this is a suggested plan from your journey.",
    });
  }
}
