/**
 * Local SQLite persistence using Node's built-in `node:sqlite`.
 *
 * Deliberately not better-sqlite3: that is a native addon and needs a C++
 * toolchain on Windows, which turns "clone and run" into an afternoon. The
 * built-in module ships with Node 22+ and needs nothing.
 *
 * Server-only. Never import this from a client component.
 */

import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const DB_PATH = process.env.DATABASE_PATH ?? join(process.cwd(), "data", "app.db");
const SCHEMA_PATH = join(process.cwd(), "db", "schema.sql");

let db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (db) return db;
  mkdirSync(dirname(DB_PATH), { recursive: true });
  db = new DatabaseSync(DB_PATH);
  db.exec(readFileSync(SCHEMA_PATH, "utf8"));
  return db;
}

export function saveAssumptionSet(name: string, payload: unknown): void {
  const d = getDb();
  d.prepare(
    `INSERT INTO assumption_set (name, payload) VALUES (?, ?)
     ON CONFLICT(name) DO UPDATE SET payload = excluded.payload,
                                     updated_at = CURRENT_TIMESTAMP`,
  ).run(name, JSON.stringify(payload));
  d.prepare(`INSERT INTO audit_log (action, detail) VALUES (?, ?)`).run("save", name);
}

export function loadAssumptionSet(name: string): unknown | null {
  const row = getDb()
    .prepare(`SELECT payload FROM assumption_set WHERE name = ?`)
    .get(name) as { payload?: string } | undefined;
  if (!row?.payload) return null;
  try {
    return JSON.parse(row.payload);
  } catch {
    return null;
  }
}

export function listAssumptionSets(): { name: string; updated_at: string }[] {
  return getDb()
    .prepare(`SELECT name, updated_at FROM assumption_set ORDER BY updated_at DESC`)
    .all() as { name: string; updated_at: string }[];
}
