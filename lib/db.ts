import mysql from "mysql2/promise";

let pool: mysql.Pool | null = null;

export function getPool(): mysql.Pool {
  if (!pool) {
    const uri = process.env.DATABASE_URL;
    if (!uri) throw new Error("DATABASE_URL is not configured");
    pool = mysql.createPool({
      uri,
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 4,
      idleTimeout: 240_000,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10_000,
      dateStrings: true,
    });
  }
  return pool;
}

function isConnectionLost(error: unknown): boolean {
  const code = (error as { code?: string } | null)?.code ?? "";
  return (
    code === "PROTOCOL_CONNECTION_LOST" ||
    code === "ECONNRESET" ||
    code === "ETIMEDOUT" ||
    code === "ER_CLIENT_INTERACTION_TIMEOUT"
  );
}

/** Run a parameterised query, retrying once if the idle pool handed back a dead socket. */
export async function query<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  try {
    const [rows] = await getPool().query(sql, params);
    return rows as T[];
  } catch (error) {
    if (!isConnectionLost(error)) throw error;
    const [rows] = await getPool().query(sql, params);
    return rows as T[];
  }
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}
