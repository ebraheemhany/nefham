import "server-only";
import type { Lang } from "@/i18n/config";
import { openDatabase } from "./database";

/** An application in words rather than ids, for the team. */
export type ApplicantDetails = {
  code: string;
  sentAt: string;
  name: string;
  whatsapp: string;
  countries: string[];
  subjects: string[];
  levels: string[];
  experience: string;
  times: string[];
  link: string | null;
  about: string | null;
  /** The language they had the site in, when it was not Arabic. */
  lang?: Lang;
};
export const applicantStates = ["new", "talking", "accepted", "declined"] as const;
export type ApplicantState = (typeof applicantStates)[number];
export type StoredApplicant = { details: ApplicantDetails; status: ApplicantState; note: string; updatedBy: string | null };

/** False when there is nowhere to keep it: the applicant is told, instead of waiting for nothing. */
export async function keepApplicant(details: ApplicantDetails) {
  const client = await openDatabase();
  if (!client) {
    console.error("An application to teach was refused: set DATABASE_URL to receive them.");
    return false;
  }
  const now = Date.now();
  await client.execute({ sql: "INSERT INTO applicant (code, data, created_at, updated_at) VALUES (?, ?, ?, ?)", args: [details.code, JSON.stringify(details), now, now] });
  return true;
}

const PAGE = 50;
export async function listApplicants(status: ApplicantState, page: number) {
  const [found, counts] = await (await openDatabase())!.batch(
    [{ sql: "SELECT data, status, note, updated_by FROM applicant WHERE status = ? ORDER BY created_at DESC LIMIT ? OFFSET ?", args: [status, PAGE + 1, page * PAGE] }, "SELECT status, COUNT(*) AS n FROM applicant GROUP BY status"],
    "read",
  );
  return {
    applicants: found.rows.slice(0, PAGE).map((row): StoredApplicant => ({ details: JSON.parse(String(row.data)) as ApplicantDetails, status: row.status as ApplicantState, note: String(row.note), updatedBy: row.updated_by === null ? null : String(row.updated_by) })),
    more: found.rows.length > PAGE,
    counts: Object.fromEntries(counts.rows.map((row) => [String(row.status), Number(row.n)])) as Partial<Record<ApplicantState, number>>,
  };
}
export const updateApplicant = async (code: string, status: ApplicantState, note: string, by: string) =>
  (await (await openDatabase())!.execute({ sql: "UPDATE applicant SET status = ?, note = ?, updated_at = ?, updated_by = ? WHERE code = ?", args: [status, note.slice(0, 1000), Date.now(), by, code] })).rowsAffected > 0;
export const deleteApplicant = async (code: string) => (await (await openDatabase())!.execute({ sql: "DELETE FROM applicant WHERE code = ?", args: [code] })).rowsAffected > 0;
