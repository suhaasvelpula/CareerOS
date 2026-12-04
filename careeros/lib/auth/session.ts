import "server-only";

import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { query, queryOne } from "@/lib/db";
import type { SessionUser } from "@/lib/types";

export const SESSION_COOKIE = "careeros_session";
/**
 * Second copy of the session, stored as a CHIPS (partitioned) cookie.
 * Embedded previews are cross-site iframes where browsers can block the
 * ordinary cookie; the partitioned one survives that context.
 */
export const SESSION_COOKIE_PARTITIONED = "careeros_session_p";
const SESSION_DAYS = 30;

const MAX_AGE = SESSION_DAYS * 24 * 60 * 60;

function baseCookie() {
  return {
    httpOnly: true,
    secure: true,
    sameSite: "none" as const,
    path: "/",
  };
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + MAX_AGE * 1000);

  await query("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", [
    token,
    userId,
    expires,
  ]);
  await query("DELETE FROM sessions WHERE expires_at < NOW()");

  const store = await cookies();
  store.set(SESSION_COOKIE, token, { ...baseCookie(), maxAge: MAX_AGE });
  store.set(SESSION_COOKIE_PARTITIONED, token, { ...baseCookie(), maxAge: MAX_AGE, partitioned: true });

  return token;
}

function readTokens(store: Awaited<ReturnType<typeof cookies>>): string[] {
  return [store.get(SESSION_COOKIE_PARTITIONED)?.value, store.get(SESSION_COOKIE)?.value].filter(
    (value): value is string => Boolean(value),
  );
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const tokens = readTokens(store);
  if (tokens.length) {
    await query(`DELETE FROM sessions WHERE token IN (${tokens.map(() => "?").join(", ")})`, tokens);
  }
  store.set(SESSION_COOKIE, "", { ...baseCookie(), maxAge: 0 });
  store.set(SESSION_COOKIE_PARTITIONED, "", { ...baseCookie(), maxAge: 0, partitioned: true });
}

type SessionRow = {
  id: string;
  email: string;
  name: string;
  is_demo: number;
};

/** Validated, per-request cached session lookup. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  const tokens = readTokens(store);
  if (!tokens.length) return null;

  for (const token of tokens) {
    const row = await queryOne<SessionRow>(
      `SELECT u.id, u.email, u.name, u.is_demo
         FROM sessions s
         JOIN users u ON u.id = s.user_id
        WHERE s.token = ? AND s.expires_at > NOW()
        LIMIT 1`,
      [token],
    );
    if (row) return { id: row.id, email: row.email, name: row.name, isDemo: Boolean(row.is_demo) };
  }

  return null;
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}
