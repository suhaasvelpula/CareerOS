import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { fail, ok, parseBody } from "@/lib/http";
import { addAgentMessage, clearAgentMessages, listAgentMessages } from "@/lib/repos/agent";
import { generateAgentReply } from "@/lib/ai/agent";
import { getProfile } from "@/lib/repos/profile";
import { getCompletedSteps } from "@/lib/repos/journey";
import { LLMError } from "@/lib/ai/llm";

const schema = z.object({
  message: z.string().trim().min(1, "Type a message first.").max(2000),
  page: z.string().max(80).optional(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return fail("Sign in to talk to your Career Agent.", 401);
  const messages = await listAgentMessages(user.id);
  return ok({ messages });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return fail("Sign in to talk to your Career Agent.", 401);

  const parsed = await parseBody(request, schema);
  if (!parsed.success) return parsed.response;

  const { message, page = "/dashboard" } = parsed.data;

  const [profile, steps, history] = await Promise.all([
    getProfile(user.id),
    getCompletedSteps(user.id),
    listAgentMessages(user.id, 24),
  ]);

  try {
    const reply = await generateAgentReply({
      profile,
      completedSteps: steps,
      page,
      history,
      message,
    });
    const saved = await addAgentMessage({ userId: user.id, role: "user", content: message });
    const assistant = await addAgentMessage({
      userId: user.id,
      role: "assistant",
      content: reply.reply,
      suggestions: reply.suggestions,
    });
    return ok({ userMessage: saved, assistantMessage: assistant });
  } catch (error) {
    const status = error instanceof LLMError ? error.status : 502;
    const text =
      error instanceof LLMError
        ? error.message
        : "Your agent could not reply just now. Please try again.";
    return fail(text, status);
  }
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return fail("Sign in first.", 401);
  await clearAgentMessages(user.id);
  return ok({ cleared: true });
}
