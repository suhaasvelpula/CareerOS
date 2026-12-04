#!/usr/bin/env node
// Applies db/schema.sql and seeds the labelled demo account. Safe to run on every start.
import { readFile } from "node:fs/promises";
import { randomBytes, scryptSync } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";
import mysql from "mysql2/promise";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dsn = process.env.DATABASE_URL;

if (!dsn) {
  console.error("[db] DATABASE_URL is not set — cannot prepare the database.");
  process.exit(1);
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

async function main() {
  const schema = await readFile(path.join(root, "db", "schema.sql"), "utf8");
  const connection = await mysql.createConnection({ uri: dsn, multipleStatements: true });
  try {
    await connection.query(schema);
    console.log("[db] schema ready");

    const demoId = "6f1c1a2e-0d6f-4a43-9c2e-2a1d7b4e9c01";
    const [existing] = await connection.query("SELECT id FROM users WHERE email = ?", ["demo@careeros.app"]);
    if (existing.length === 0) {
      await connection.query(
        "INSERT INTO users (id, email, password_hash, name, is_demo) VALUES (?, ?, ?, ?, 1)",
        [demoId, "demo@careeros.app", hashPassword("careeros"), "Aarav Mehta"]
      );
      await connection.query(
        `INSERT INTO profiles (user_id, full_name, college, year, branch, skills, interests, goals, career_path, onboarding_complete, public_slug, public_enabled)
         VALUES (?, ?, ?, ?, ?, CAST(? AS JSON), CAST(? AS JSON), ?, ?, 1, ?, 1)`,
        [
          demoId,
          "Aarav Mehta",
          "IIT Bombay",
          "3rd year",
          "Computer Science & Engineering",
          JSON.stringify(["Python", "React", "SQL", "Git", "Machine Learning", "Problem solving"]),
          JSON.stringify(["AI products", "Open source", "Product design", "Startups"]),
          "Land a summer internship as an AI/ML engineer and graduate with a portfolio that proves I can ship real products.",
          "AI / Machine Learning Engineer",
          "aarav-mehta",
        ]
      );
      const steps = ["profile", "discover", "roadmap"];
      for (const step of steps) {
        await connection.query("INSERT INTO journey_steps (user_id, step_key) VALUES (?, ?)", [demoId, step]);
      }
      await connection.query(
        "INSERT INTO agent_messages (id, user_id, role, content) VALUES (UUID(), ?, 'assistant', ?)",
        [
          demoId,
          "Hey Aarav. I'm your Career Agent. I can already see your profile and your roadmap progress — ask me what to do this week, how to close a skill gap, or how to prepare for an interview.",
        ]
      );
      console.log("[db] demo account seeded (sample data)");
    } else {
      console.log("[db] demo account already present");
    }
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error("[db] setup failed:", error.message);
  process.exit(1);
});
