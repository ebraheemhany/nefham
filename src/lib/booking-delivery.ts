import "server-only";
import { appendFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

/** Everything the team needs to call the family back, in words rather than ids. */
export type Delivery = {
  code: string;
  sentAt: string;
  student: string;
  whatsapp: string;
  country: string;
  grade: string;
  subject: string;
  lesson: string | null;
  need: string;
  note: string | null;
  day: string;
  time: string;
  timeZone: string;
};

/**
 * Hands a request to the team.
 *
 * BOOKING_WEBHOOK_URL receives it as JSON: an n8n or Zapier hook, or the team's own system.
 * Without it, development keeps requests in .data/bookings.jsonl (not in git), and production refuses
 * them, so that no family waits for a call nobody knows about.
 */
export async function deliver(booking: Delivery): Promise<"sent" | "trial" | "closed" | "failed"> {
  const url = process.env.BOOKING_WEBHOOK_URL;
  if (url) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(booking),
        signal: AbortSignal.timeout(10_000),
      });
      if (response.ok) return "sent";
      console.error(`Booking ${booking.code}: the webhook answered ${response.status}`);
    } catch (error) {
      console.error(`Booking ${booking.code}: the webhook did not answer`, error);
    }
    return "failed";
  }
  if (process.env.NODE_ENV === "production") {
    console.error("A booking was refused because BOOKING_WEBHOOK_URL is not set.");
    return "closed";
  }
  const folder = join(process.cwd(), ".data");
  await mkdir(folder, { recursive: true });
  await appendFile(join(folder, "bookings.jsonl"), `${JSON.stringify(booking)}\n`, "utf8");
  return "trial";
}
