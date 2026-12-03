import { createSession } from "@/lib/auth/session";
import { fail, ok } from "@/lib/http";
import { findUserByEmail } from "@/lib/repos/users";

export async function POST() {
  const user = await findUserByEmail("demo@careeros.app");
  if (!user) {
    return fail("The demo account is not available right now.", 503);
  }
  await createSession(user.id);
  return ok({ redirect: "/dashboard" });
}
