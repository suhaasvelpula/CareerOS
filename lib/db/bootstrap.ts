import "server-only";

import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getPool } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";

let ready: Promise<void> | null = null;

const DEMO_EMAIL = "demo@careeros.app";

async function seedDemo() {
  const pool = getPool();
  const [rows] = await pool.query("SELECT id FROM users WHERE email = ? LIMIT 1", [DEMO_EMAIL]);
  if ((rows as unknown[]).length > 0) return;

  const demoId = randomUUID();
  const passwordHash = await hashPassword("careeros");

  await pool.query("INSERT INTO users (id, email, password_hash, name, is_demo) VALUES (?, ?, ?, ?, 1)", [
    demoId,
    DEMO_EMAIL,
    passwordHash,
    "Aarav Mehta",
  ]);

  await pool.query(
    `INSERT INTO profiles (user_id, full_name, college, year, branch, skills, interests, goals, career_path, onboarding_complete, public_slug, public_enabled)
     VALUES (?, ?, ?, ?, ?, CAST(? AS JSON), CAST(? AS JSON), ?, ?, 1, ?, 1)`,
    [
      demoId,
      "Aarav Mehta",
      "IIT Bombay",
      "3rd year",
      "Computer Science & Engineering",
      JSON.stringify(["Python", "React", "SQL", "Git", "Machine Learning", "Problem solving"]),
      JSON.stringify(["AI & ML", "Open source", "Product management", "Startups"]),
      "Land a summer internship as an AI/ML engineer and graduate with a portfolio that proves I can ship real products.",
      "AI / Machine Learning Engineer",
      "aarav-mehta",
    ],
  );

  for (const step of ["profile", "discover", "roadmap"]) {
    await pool.query("INSERT IGNORE INTO journey_steps (user_id, step_key) VALUES (?, ?)", [demoId, step]);
  }

  await pool.query("INSERT INTO agent_messages (id, user_id, role, content) VALUES (?, ?, 'assistant', ?)", [
    randomUUID(),
    demoId,
    "Hey Aarav. I'm your Career Agent. I can already see your profile and that you're partway through your roadmap — ask me what to do this week, how to close a skill gap, or how to prepare for an interview.",
  ]);

  console.log("[careeros] demo account seeded (sample data)");
}

async function bootstrap() {
  if (!process.env.DATABASE_URL) {
    console.warn("[careeros] DATABASE_URL missing — skipping database bootstrap.");
    return;
  }

  const schemaPath = path.join(process.cwd(), "db", "schema.sql");
  const schema = await readFile(schemaPath, "utf8");
  const pool = getPool();

  const statements = schema
    .split(/;\s*\n/)
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0 && !statement.startsWith("--"));

  for (const statement of statements) {
    await pool.query(statement);
  }

  await seedDemo();
}

/** Idempotent; safe to await on every request. */
export function ensureDatabase(): Promise<void> {
  if (!ready) {
    ready = bootstrap().catch((error) => {
      ready = null;
      console.error("[careeros] database bootstrap failed:", error);
    });
  }
  return ready;
}
