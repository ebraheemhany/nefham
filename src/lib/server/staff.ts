import "server-only";
import { randomBytes } from "node:crypto";
import { currentUser, type User } from "./auth";
import { openDatabase } from "./database";

const INVITE_LIFE = 3 * 24 * 60 * 60 * 1000;

/** The person asking, when they belong to the team. Every page and action of the control panel begins here. */
export async function currentStaff(): Promise<User | null> {
  const user = await currentUser();
  if (!user) return null;
  const { rows } = (await (await openDatabase())?.execute({ sql: "SELECT 1 FROM staff WHERE user_id = ?", args: [user.id] })) ?? { rows: [] };
  return rows.length > 0 ? user : null;
}

export async function team() {
  const { rows } = await (await openDatabase())!.execute("SELECT staff.user_id AS id, user.name, user.email, staff.added_at FROM staff JOIN user ON user.id = staff.user_id ORDER BY staff.added_at");
  return rows.map((row) => ({ id: String(row.id), name: String(row.name), email: String(row.email), since: Number(row.added_at) }));
}

const add = (id: string, by: string | null) => ({ sql: "INSERT OR IGNORE INTO staff (user_id, added_at, added_by) VALUES (?, ?, ?)", args: [id, Date.now(), by] });

/**
 * On a developer's own computer, the first person to open the panel may take it.
 * In production the first member is added with scripts/make-staff.mjs, by someone who holds the database key.
 */
export async function claimPanel(user: User) {
  const client = await openDatabase();
  if (process.env.NODE_ENV === "production" || !client) return false;
  const { rows } = await client.execute("SELECT 1 FROM staff LIMIT 1");
  if (rows.length > 0) return false;
  await client.execute(add(user.id, null));
  return true;
}
export async function canClaim() {
  if (process.env.NODE_ENV === "production") return false;
  const { rows } = (await (await openDatabase())?.execute("SELECT 1 FROM staff LIMIT 1")) ?? { rows: [{}] };
  return rows.length === 0;
}

/** A link for one colleague. An address alone is not enough, because anyone can sign up with any address. */
export async function makeInvite(by: User) {
  const code = randomBytes(24).toString("base64url");
  await (await openDatabase())!.batch(
    [
      { sql: "DELETE FROM staff_invite WHERE expires_at < ?", args: [Date.now()] },
      { sql: "INSERT INTO staff_invite (code, expires_at, created_by) VALUES (?, ?, ?)", args: [code, Date.now() + INVITE_LIFE, by.id] },
    ],
    "write",
  );
  return code;
}

export async function acceptInvite(user: User, code: string) {
  const client = (await openDatabase())!;
  // Taking the link and using it is one step, so it works once.
  const { rows } = await client.execute({ sql: "DELETE FROM staff_invite WHERE code = ? AND expires_at > ? RETURNING created_by", args: [code.slice(0, 64), Date.now()] });
  if (!rows[0]) return false;
  await client.execute(add(user.id, String(rows[0].created_by)));
  return true;
}

/** The last member cannot be removed, or nobody could get back in. */
export async function removeStaff(id: string) {
  const { rowsAffected } = await (await openDatabase())!.execute({ sql: "DELETE FROM staff WHERE user_id = ? AND (SELECT COUNT(*) FROM staff) > 1", args: [id] });
  return rowsAffected > 0;
}
