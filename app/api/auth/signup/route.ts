import { z } from "zod";
import { createSession } from "@/lib/auth/session";
import { fail, friendlyDbError, ok, parseBody } from "@/lib/http";
import { createUser } from "@/lib/repos/users";

const schema = z.object({
  name: z.string().trim().min(2, "Tell us your name.").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters.").max(200),
});

export async function POST(request: Request) {
  const parsed = await parseBody(request, schema);
  if (!parsed.success) return parsed.response;

  try {
    const userId = await createUser(parsed.data);
    await createSession(userId);
    return ok({ redirect: "/onboarding" }, 201);
  } catch (error) {
    return fail(friendlyDbError(error), 409);
  }
}
