// Adds someone to the team that runs the control panel: npm run make-staff -- person@example.com
// They need an account first. Reads DATABASE_URL and DATABASE_AUTH_TOKEN, from .env.local too.
import { existsSync } from "node:fs";
import { createClient } from "@libsql/client";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run make-staff -- person@example.com");
  process.exit(1);
}
const url = process.env.DATABASE_URL ?? "file:.data/nfham.db";
const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN, timeout: 5000 });
const { rows } = await client.execute({ sql: "SELECT id, name FROM user WHERE email = ?", args: [email] }).catch(() => ({ rows: [] }));
if (!rows[0]) {
  console.error(`No account uses ${email} in ${url}. Sign up on the site first.`);
  process.exit(1);
}
await client.execute({ sql: "INSERT OR IGNORE INTO staff (user_id, added_at, added_by) VALUES (?, ?, NULL)", args: [rows[0].id, Date.now()] });
console.log(`${rows[0].name} can now open /admin.`);
