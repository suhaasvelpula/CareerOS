import "server-only";

import { randomUUID } from "node:crypto";
import { query } from "@/lib/db";
import type { AgentMessage, AgentSuggestion } from "@/lib/types";

type MessageRow = {
  id: string;
  role: string;
  content: string;
  suggestions: unknown;
  created_at: string;
};

function parseSuggestions(value: unknown): AgentSuggestion[] {
  const list = typeof value === "string" ? safeParse(value) : value;
  if (!Array.isArray(list)) return [];
  return list.filter(
    (item): item is AgentSuggestion =>
      typeof item === "object" && item !== null && typeof (item as AgentSuggestion).label === "string" && typeof (item as AgentSuggestion).href === "string",
  );
}

function safeParse(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function listAgentMessages(userId: string, limit = 60): Promise<AgentMessage[]> {
  const rows = await query<MessageRow>(
    `SELECT id, role, content, suggestions, created_at
       FROM agent_messages
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ?`,
    [userId, limit],
  );
  return rows
    .map(
      (row): AgentMessage => ({
        id: row.id,
        role: row.role === "user" ? "user" : "assistant",
        content: row.content,
        suggestions: parseSuggestions(row.suggestions),
        createdAt: row.created_at,
      }),
    )
    .reverse();
}

export async function addAgentMessage(input: {
  userId: string;
  role: "user" | "assistant";
  content: string;
  suggestions?: AgentSuggestion[];
}): Promise<AgentMessage> {
  const id = randomUUID();
  await query(
    "INSERT INTO agent_messages (id, user_id, role, content, suggestions) VALUES (?, ?, ?, ?, ?)",
    [
      id,
      input.userId,
      input.role,
      input.content,
      input.suggestions && input.suggestions.length ? JSON.stringify(input.suggestions) : null,
    ],
  );
  return {
    id,
    role: input.role,
    content: input.content,
    suggestions: input.suggestions ?? [],
    createdAt: new Date().toISOString(),
  };
}

export async function clearAgentMessages(userId: string): Promise<void> {
  await query("DELETE FROM agent_messages WHERE user_id = ?", [userId]);
}
