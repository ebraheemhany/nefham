import "server-only";
import type { Lang } from "@/i18n/config";
import { openDatabase } from "./database";

/** Everything the team needs to call the family back, in words rather than ids. */
export type BookingDetails = {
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
  /** The language they had the site in, when it was not Arabic. */
  lang?: Lang;
};

export const bookingStates = ["new", "confirmed", "done", "cancelled"] as const;
export type BookingState = (typeof bookingStates)[number];
export type StoredBooking = { details: BookingDetails; status: BookingState; note: string; updatedAt: number; updatedBy: string | null };

async function notify(booking: BookingDetails, url: string) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(booking),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return true;
    console.error(`Booking ${booking.code}: the webhook answered ${response.status}`);
  } catch (error) {
    console.error(`Booking ${booking.code}: the webhook did not answer`, error);
  }
  return false;
}

/**
 * Hands a request to the team: into the control panel, and to BOOKING_WEBHOOK_URL when it is set
 * (an n8n or Zapier hook, for a message to the team). One of the two is enough.
 * With neither, the visitor is told, so that no family waits for a call nobody knows about.
 */
export async function deliver(booking: BookingDetails): Promise<"sent" | "trial" | "closed" | "failed"> {
  const url = process.env.BOOKING_WEBHOOK_URL;
  let kept = false;
  let tried = false;
  try {
    const client = await openDatabase();
    if (client) {
      tried = true;
      const now = Date.now();
      await client.execute({ sql: "INSERT INTO booking (code, data, created_at, updated_at) VALUES (?, ?, ?, ?)", args: [booking.code, JSON.stringify(booking), now, now] });
      kept = true;
    }
  } catch (error) {
    console.error(`Booking ${booking.code} was not stored`, error);
  }
  const told = url ? await notify(booking, url) : false;
  if (told) return "sent";
  if (kept) return process.env.NODE_ENV === "production" ? "sent" : "trial";
  if (tried || url) return "failed";
  console.error("A booking was refused: set DATABASE_URL or BOOKING_WEBHOOK_URL to receive them.");
  return "closed";
}

const PAGE = 50;
export async function listBookings(status: BookingState | null, page: number) {
  const client = (await openDatabase())!;
  const where = status ? "WHERE booking.status = ?" : "";
  const args = status ? [status] : [];
  const [found, counts] = await client.batch(
    [
      { sql: `SELECT data, status, note, updated_at, updated_by FROM booking ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`, args: [...args, PAGE + 1, page * PAGE] },
      "SELECT status, COUNT(*) AS n FROM booking GROUP BY status",
    ],
    "read",
  );
  const bookings = found.rows.slice(0, PAGE).map(
    (row): StoredBooking => ({ details: JSON.parse(String(row.data)) as BookingDetails, status: row.status as BookingState, note: String(row.note), updatedAt: Number(row.updated_at), updatedBy: row.updated_by === null ? null : String(row.updated_by) }),
  );
  return { bookings, more: found.rows.length > PAGE, counts: Object.fromEntries(counts.rows.map((row) => [String(row.status), Number(row.n)])) as Partial<Record<BookingState, number>> };
}

export async function updateBooking(code: string, status: BookingState, note: string, by: string) {
  const { rowsAffected } = await (await openDatabase())!.execute({
    sql: "UPDATE booking SET status = ?, note = ?, updated_at = ?, updated_by = ? WHERE code = ?",
    args: [status, note.slice(0, 1000), Date.now(), by, code],
  });
  return rowsAffected > 0;
}

/** For a family that asks for its data to be removed. */
export const deleteBooking = async (code: string) => (await (await openDatabase())!.execute({ sql: "DELETE FROM booking WHERE code = ?", args: [code] })).rowsAffected > 0;
