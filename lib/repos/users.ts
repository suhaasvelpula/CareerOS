import "server-only";

import { randomUUID } from "node:crypto";
import { query, queryOne } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";

export type UserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  isDemo: boolean;
};

type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  is_demo: number;
};

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const row = await queryOne<UserRow>(
    "SELECT id, email, password_hash, name, is_demo FROM users WHERE email = ? LIMIT 1",
    [email.trim().toLowerCase()],
  );
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    name: row.name,
    isDemo: Boolean(row.is_demo),
  };
}

export async function createUser(input: { email: string; password: string; name: string }): Promise<string> {
  const id = randomUUID();
  const passwordHash = await hashPassword(input.password);
  await query("INSERT INTO users (id, email, password_hash, name) VALUES (?, ?, ?, ?)", [
    id,
    input.email.trim().toLowerCase(),
    passwordHash,
    input.name.trim(),
  ]);
  await query("INSERT INTO profiles (user_id, full_name) VALUES (?, ?)", [id, input.name.trim()]);
  return id;
}
