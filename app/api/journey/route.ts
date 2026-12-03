import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { fail, ok, parseBody } from "@/lib/http";
import { completeStep, resetStep } from "@/lib/repos/journey";
import { JOURNEY_KEYS } from "@/lib/journey";
import type { JourneyStepKey } from "@/lib/types";

const schema = z.object({
  step: z.enum(JOURNEY_KEYS as [JourneyStepKey, ...JourneyStepKey[]]),
  done: z.boolean(),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return fail("Sign in first.", 401);

  const parsed = await parseBody(request, schema);
  if (!parsed.success) return parsed.response;

  if (parsed.data.done) await completeStep(user.id, parsed.data.step);
  else await resetStep(user.id, parsed.data.step);

  return ok({ step: parsed.data.step, done: parsed.data.done });
}
