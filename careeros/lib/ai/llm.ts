import "server-only";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export class LLMError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.name = "LLMError";
    this.status = status;
  }
}

export const MODELS = {
  chat: "gpt-6-luna",
  reasoning: "gpt-6-sol",
} as const;

const TIMEOUT_MS = 50_000;

type CompletionResponse = {
  choices?: { message?: { content?: string | null } }[];
  error?: { message?: string };
};

async function callGateway(body: Record<string, unknown>): Promise<CompletionResponse> {
  const base = process.env.MANUS_API_URL;
  const key = process.env.MANUS_API_KEY;
  if (!base || !key) {
    throw new LLMError("The AI service is not configured for this project.", 503);
  }

  let lastError: LLMError | null = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(`${base}/v1/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      const json = (await response.json().catch(() => ({}))) as CompletionResponse;

      if (!response.ok || json.error) {
        const message = json.error?.message ?? `AI request failed (${response.status}).`;
        const retryable = response.status === 429 || response.status >= 500;
        lastError = new LLMError(
          response.status === 412 ? "The AI allowance for this project is exhausted." : "The AI service is busy right now.",
          response.status,
        );
        console.error("[careeros] llm error", response.status, message);
        if (retryable && attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 900));
          continue;
        }
        throw lastError;
      }

      return json;
    } catch (error) {
      if (error instanceof LLMError) throw error;
      lastError = new LLMError(
        (error as Error)?.name === "AbortError"
          ? "The AI took too long to respond. Please try again."
          : "Could not reach the AI service. Please try again.",
      );
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 900));
        continue;
      }
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError ?? new LLMError("The AI service is unavailable.");
}

function extractContent(json: CompletionResponse): string {
  const content = json.choices?.[0]?.message?.content;
  if (!content || !content.trim()) {
    throw new LLMError("The AI returned an empty response. Please try again.");
  }
  return content.trim();
}

export async function chatCompletion(options: {
  messages: ChatMessage[];
  model?: string;
  maxTokens?: number;
}): Promise<string> {
  const json = await callGateway({
    model: options.model ?? MODELS.chat,
    messages: options.messages,
    max_completion_tokens: options.maxTokens ?? 900,
  });
  return extractContent(json);
}

function parseJson(text: string): unknown {
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        /* fall through */
      }
    }
    throw new LLMError("The AI returned an unreadable response. Please try again.");
  }
}

export async function structuredCompletion<T>(options: {
  messages: ChatMessage[];
  schemaName: string;
  schema: Record<string, unknown>;
  validate: (value: unknown) => T;
  model?: string;
  maxTokens?: number;
}): Promise<T> {
  const json = await callGateway({
    model: options.model ?? MODELS.reasoning,
    messages: options.messages,
    max_completion_tokens: options.maxTokens ?? 1400,
    response_format: {
      type: "json_schema",
      json_schema: { name: options.schemaName, strict: true, schema: options.schema },
    },
  });

  const text = extractContent(json);
  const parsed = parseJson(text);
  try {
    return options.validate(parsed);
  } catch {
    throw new LLMError("The AI returned an unexpected shape. Please try again.");
  }
}
