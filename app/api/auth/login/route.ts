import { z } from "zod";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { fail, ok, parseBody } from "@/lib/http";
import { findUserByEmail } from "@/lib/repos/users";
import { getProfile } from "@/lib/repos/profile";

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export async function POST(request: Request) {
  const parsed = await parseBody(request, schema);
  if (!parsed.success) return parsed.response;

  const user = await findUserByEmail(parsed.data.email);
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return fail("That email and password don't match. Try again.", 401);
  }

  await createSession(user.id);
  const profile = await getProfile(user.id);
  return ok({ redirect: profile?.onboardingComplete ? "/dashboard" : "/onboarding" });
}
