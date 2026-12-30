import "server-only";
import { appendFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

type Mail = { to: string; subject: string; text: string };

/** Whether messages can go out. Without this, "forgot password" says so instead of promising an email. */
export const canSendMail = () => process.env.NODE_ENV !== "production" || Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

/**
 * Sends through Resend when RESEND_API_KEY and MAIL_FROM are set.
 * Development without them writes the message to .data/mail.jsonl, so that links can still be followed.
 */
export async function sendMail({ to, subject, text }: Mail) {
  const { RESEND_API_KEY: key, MAIL_FROM: from } = process.env;
  if (key && from) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to, subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`The mail service answered ${response.status}`);
    return;
  }
  if (process.env.NODE_ENV === "production") throw new Error("Mail is not set up.");
  const folder = join(process.cwd(), ".data");
  await mkdir(folder, { recursive: true });
  await appendFile(join(folder, "mail.jsonl"), `${JSON.stringify({ to, subject, text })}\n`, "utf8");
}
