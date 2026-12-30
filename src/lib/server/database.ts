import "server-only";
import { mkdirSync } from "node:fs";
import { createClient, type Client, type InValue, type Transaction } from "@libsql/client";
import {
  SqliteAdapter, SqliteIntrospector, SqliteQueryCompiler,
  type CompiledQuery, type DatabaseConnection, type Dialect, type Driver, type Kysely, type QueryResult,
} from "kysely";

/**
 * One database for accounts and study data.
 *
 * DATABASE_URL points at a libSQL server such as Turso (with DATABASE_AUTH_TOKEN), or at a file.
 * Development needs neither: it keeps a file in .data, which git ignores.
 */
const url = process.env.DATABASE_URL || (process.env.NODE_ENV === "production" ? null : "file:.data/nfham.db");

let client: Client | null = null;
function database(): Client | null {
  if (!url) return null;
  if (!client) {
    if (url.startsWith("file:.data/")) mkdirSync(".data", { recursive: true });
    // The timeout is for files, where one writer waits for another.
    client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN, timeout: 5000 });
  }
  return client;
}

/** Lets Better Auth, which speaks Kysely, use the same client. */
class LibsqlConnection implements DatabaseConnection {
  transaction: Transaction | null = null;
  constructor(readonly client: Client) {}

  async executeQuery<R>(query: CompiledQuery): Promise<QueryResult<R>> {
    const result = await (this.transaction ?? this.client).execute({ sql: query.sql, args: query.parameters as InValue[] });
    return {
      rows: result.rows as unknown as R[],
      numAffectedRows: BigInt(result.rowsAffected),
      insertId: result.lastInsertRowid,
    };
  }

  async *streamQuery<R>(): AsyncIterableIterator<QueryResult<R>> {
    throw new Error("Streaming is not supported here.");
  }
}

class LibsqlDriver implements Driver {
  constructor(private readonly client: Client) {}
  async init() {}
  async acquireConnection() {
    return new LibsqlConnection(this.client);
  }
  async beginTransaction(connection: LibsqlConnection) {
    connection.transaction = await connection.client.transaction("write");
  }
  async commitTransaction(connection: LibsqlConnection) {
    await connection.transaction?.commit();
    connection.transaction = null;
  }
  async rollbackTransaction(connection: LibsqlConnection) {
    await connection.transaction?.rollback();
    connection.transaction = null;
  }
  async releaseConnection() {}
  async destroy() {}
}

export const libsqlDialect = (from: Client): Dialect => ({
  createAdapter: () => new SqliteAdapter(),
  createDriver: () => new LibsqlDriver(from) as Driver,
  createIntrospector: (db: Kysely<unknown>) => new SqliteIntrospector(db),
  createQueryCompiler: () => new SqliteQueryCompiler(),
});

/* ---------- Tables ---------- */
/** Raise this after changing the tables below. */
const VERSION = 2;
/** Everything besides the accounts themselves, whose tables Better Auth creates in auth.ts. */
const tables = [
  // The student's own data.
  `CREATE TABLE IF NOT EXISTS study (
    user_id TEXT PRIMARY KEY NOT NULL,
    data TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS follow (
    parent_id TEXT NOT NULL,
    student_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (parent_id, student_id)
  )`,
  `CREATE INDEX IF NOT EXISTS follow_student ON follow (student_id)`,
  `CREATE TABLE IF NOT EXISTS follow_code (code TEXT PRIMARY KEY NOT NULL, student_id TEXT NOT NULL, expires_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS follow_try (parent_id TEXT NOT NULL, at INTEGER NOT NULL)`,
  // What the team writes. A course is one document, saved whole: see course-doc.ts.
  `CREATE TABLE IF NOT EXISTS course (
    path TEXT PRIMARY KEY NOT NULL,
    data TEXT NOT NULL,
    published INTEGER NOT NULL DEFAULT 0,
    version INTEGER NOT NULL DEFAULT 1,
    updated_at INTEGER NOT NULL,
    updated_by TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS question (
    id TEXT PRIMARY KEY NOT NULL,
    course TEXT NOT NULL,
    lesson TEXT NOT NULL,
    data TEXT NOT NULL,
    live INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    updated_by TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS question_lesson ON question (course, lesson)`,
  `CREATE TABLE IF NOT EXISTS booking (
    code TEXT PRIMARY KEY NOT NULL,
    data TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    note TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    updated_by TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS booking_status ON booking (status, created_at)`,
  // People who asked to teach.
  `CREATE TABLE IF NOT EXISTS applicant (
    code TEXT PRIMARY KEY NOT NULL,
    data TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    note TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    updated_by TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS applicant_status ON applicant (status, created_at)`,
  // Who may use the control panel.
  `CREATE TABLE IF NOT EXISTS staff (user_id TEXT PRIMARY KEY NOT NULL, added_at INTEGER NOT NULL, added_by TEXT)`,
  `CREATE TABLE IF NOT EXISTS staff_invite (code TEXT PRIMARY KEY NOT NULL, expires_at INTEGER NOT NULL, created_by TEXT NOT NULL)`,
];

/** Runs a set-up step once for each version of it, in whichever process gets there first. */
export async function upTo(client: Client, name: string, version: number, step: () => Promise<unknown>) {
  await client.execute("CREATE TABLE IF NOT EXISTS schema_version (name TEXT PRIMARY KEY NOT NULL, version INTEGER NOT NULL)");
  const { rows } = await client.execute({ sql: "SELECT version FROM schema_version WHERE name = ?", args: [name] });
  if (Number(rows[0]?.version ?? 0) >= version) return;
  await step();
  await client.execute({ sql: "INSERT INTO schema_version (name, version) VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET version = excluded.version", args: [name, version] });
}

let opening: Promise<Client | null> | null = null;
/** The database with its tables ready, or null when production has none. */
export function openDatabase() {
  opening ??= (async () => {
    const client = database();
    if (client) await upTo(client, "site", VERSION, () => client.batch(tables, "write"));
    return client;
  })().catch((error) => {
    // Try again on the next request instead of remembering the failure.
    opening = null;
    throw error;
  });
  return opening;
}
