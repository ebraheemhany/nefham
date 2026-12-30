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
export function database(): Client | null {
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

/** Raise this after changing the tables below, or the user fields in auth.ts. */
export const SCHEMA_VERSION = 1;
/** Everything besides the accounts themselves, whose tables Better Auth creates. */
export const tables = [
  `CREATE TABLE IF NOT EXISTS study (
    user_id TEXT PRIMARY KEY NOT NULL REFERENCES user(id) ON DELETE CASCADE,
    data TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS follow (
    parent_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
    student_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (parent_id, student_id)
  )`,
  `CREATE INDEX IF NOT EXISTS follow_student ON follow (student_id)`,
  `CREATE TABLE IF NOT EXISTS follow_code (
    code TEXT PRIMARY KEY NOT NULL,
    student_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS follow_try (
    parent_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
    at INTEGER NOT NULL
  )`,
];
