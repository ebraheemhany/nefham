import "server-only";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { headers } from "next/headers";
import { after } from "next/server";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { getMigrations } from "better-auth/db/migration";
import type { Client } from "@libsql/client";
import { database, libsqlDialect, SCHEMA_VERSION, tables } from "./database";
import { sendMail } from "./mail";

export const roles = ["student", "parent"] as const;
export type Role = (typeof roles)[number];
export type User = { id: string; name: string; email: string; role: Role };

/** Signs the session cookies. Production must set its own; development makes one and keeps it. */
function secret() {
  if (process.env.BETTER_AUTH_SECRET) return process.env.BETTER_AUTH_SECRET;
  if (process.env.NODE_ENV === "production") return null;
  const file = ".data/auth-secret";
  if (!existsSync(file)) {
    mkdirSync(".data", { recursive: true });
    writeFileSync(file, randomBytes(32).toString("base64url"), { mode: 0o600 });
  }
  return readFileSync(file, "utf8");
}

const create = (client: Client, key: string) =>
  betterAuth({
    appName: "نفهم",
    baseURL: process.env.BETTER_AUTH_URL,
    secret: key,
    database: { dialect: libsqlDialect(client), type: "sqlite" },
    telemetry: { enabled: false },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 60 * 60,
      // Whoever asked for a new password should be the only one still signed in.
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        // Sent after the answer, so that its timing does not tell who has an account.
        after(() =>
          sendMail({
            to: user.email,
            subject: "كلمة سر جديدة لحسابك في نفهم",
            text: `أهلًا ${user.name}،\n\nافتح هذا الرابط خلال ساعة لتختار كلمة سر جديدة:\n${url}\n\nإن لم تطلب ذلك فتجاهل هذه الرسالة، وستبقى كلمة سرك كما هي.`,
          }).catch((error) => console.error("A password message was not sent", error)),
        );
      },
    },
    user: {
      additionalFields: { role: { type: [...roles], required: true, defaultValue: "student", input: true } },
      deleteUser: {
        enabled: true,
        // Said out loud rather than left to foreign keys, which SQLite servers may not enforce.
        beforeDelete: async ({ id }) => {
          await client.batch(
            [
              { sql: "DELETE FROM study WHERE user_id = ?", args: [id] },
              { sql: "DELETE FROM follow WHERE parent_id = ? OR student_id = ?", args: [id, id] },
              { sql: "DELETE FROM follow_code WHERE student_id = ?", args: [id] },
              { sql: "DELETE FROM follow_try WHERE parent_id = ?", args: [id] },
            ],
            "write",
          );
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            if (!roles.includes(user.role as Role)) throw new APIError("BAD_REQUEST", { code: "INVALID_ROLE", message: "Unknown role." });
            return { data: { ...user, name: user.name.trim().slice(0, 60) } };
          },
        },
        update: {
          // The kind of account is chosen once, when it is made.
          before: async (change) => {
            if ("role" in change) throw new APIError("BAD_REQUEST", { code: "INVALID_ROLE", message: "The role cannot change." });
            return { data: typeof change.name === "string" ? { ...change, name: change.name.trim().slice(0, 60) } : change };
          },
        },
      },
    },
    // Counted in the database, so that every server instance sees the same attempts.
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 8 },
        "/sign-up/email": { window: 60 * 10, max: 8 },
        "/request-password-reset": { window: 60 * 10, max: 4 },
        "/delete-user": { window: 60, max: 5 },
      },
    },
  });
type Auth = ReturnType<typeof create>;

async function prepare(auth: Auth, client: Client) {
  await client.execute("CREATE TABLE IF NOT EXISTS app_schema (version INTEGER NOT NULL)");
  const { rows } = await client.execute("SELECT MAX(version) AS version FROM app_schema");
  if (Number(rows[0]?.version ?? 0) >= SCHEMA_VERSION) return;
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();
  await client.batch([...tables, { sql: "INSERT INTO app_schema (version) VALUES (?)", args: [SCHEMA_VERSION] }], "write");
}

let opening: Promise<{ auth: Auth; client: Client } | null> | null = null;
/**
 * Null when accounts are not set up. Production needs all three settings: without its own address,
 * password links would be built from whatever host the request claims.
 */
export function openAccounts() {
  opening ??= (async () => {
    const client = database();
    const key = secret();
    if (!client || !key || (process.env.NODE_ENV === "production" && !process.env.BETTER_AUTH_URL)) {
      console.error("Accounts are closed: set DATABASE_URL, BETTER_AUTH_SECRET and BETTER_AUTH_URL to open them.");
      return null;
    }
    const auth = create(client, key);
    await prepare(auth, client);
    return { auth, client };
  })().catch((error) => {
    // Try again on the next request instead of remembering the failure.
    opening = null;
    throw error;
  });
  return opening;
}

/** Who is asking, checked against the database. Every read or write of someone's data starts here. */
export async function currentUser(): Promise<User | null> {
  // Read first: it tells Next.js that the answer depends on the request, so no page keeps one person's.
  const sent = await headers();
  const accounts = await openAccounts();
  const session = await accounts?.auth.api.getSession({ headers: sent });
  if (!session) return null;
  const { id, name, email, role } = session.user;
  return { id, name, email, role: role === "parent" ? "parent" : "student" };
}
