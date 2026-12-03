import { NextResponse } from "next/server";
import type { ZodType } from "zod";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status });
}

export type ParseResult<T> = { success: true; data: T } | { success: false; response: NextResponse };

export async function parseBody<T>(request: Request, schema: ZodType<T>): Promise<ParseResult<T>> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return { success: false, response: fail("Send a valid JSON body.", 400) };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const path = first?.path.join(".");
    return {
      success: false,
      response: fail(path ? `${path}: ${first.message}` : (first?.message ?? "Invalid input."), 422),
    };
  }
  return { success: true, data: parsed.data };
}

export function friendlyDbError(error: unknown): string {
  const code = (error as { code?: string } | null)?.code;
  if (code === "ER_DUP_ENTRY") return "That email is already registered. Try logging in instead.";
  console.error("[careeros] database error", error);
  return "Something went wrong on our side. Please try again.";
}
