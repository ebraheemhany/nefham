import "server-only";
import { randomUUID } from "node:crypto";
import { bankSources } from "@/data/questions";
import type { Line } from "@/data/questions";
import type { SubjectArt } from "@/data/curriculum";
import { repairCourse, repairQuestion, type CourseDoc, type RawQuestion } from "@/lib/course-doc";
import { openDatabase } from "./database";

/** The control panel's side of the content: always read fresh, drafts included. */
export type StoredCourse = { doc: CourseDoc; published: boolean; version: number; updatedAt: number; updatedBy: string };
export type StoredQuestion = { id: string; question: RawQuestion; live: boolean };

const db = async () => (await openDatabase())!;

export async function readCourse(path: string): Promise<StoredCourse | null> {
  const { rows } = await (await db()).execute({ sql: "SELECT data, published, version, updated_at, updated_by FROM course WHERE path = ?", args: [path] });
  const row = rows[0];
  return row ? { doc: repairCourse(JSON.parse(String(row.data))), published: Number(row.published) === 1, version: Number(row.version), updatedAt: Number(row.updated_at), updatedBy: String(row.updated_by) } : null;
}

/** Saves over the version that was opened. False when a colleague saved in between. */
export async function writeCourse(path: string, doc: CourseDoc, opened: number, by: string) {
  const client = await db();
  const data = JSON.stringify(doc);
  const { rowsAffected } =
    opened === 0
      ? await client.execute({ sql: "INSERT OR IGNORE INTO course (path, data, updated_at, updated_by) VALUES (?, ?, ?, ?)", args: [path, data, Date.now(), by] })
      : await client.execute({ sql: "UPDATE course SET data = ?, version = version + 1, updated_at = ?, updated_by = ? WHERE path = ? AND version = ?", args: [data, Date.now(), by, path, opened] });
  return rowsAffected > 0;
}

export const setPublished = async (path: string, on: boolean, by: string) =>
  (await (await db()).execute({ sql: "UPDATE course SET published = ?, version = version + 1, updated_at = ?, updated_by = ? WHERE path = ?", args: [on ? 1 : 0, Date.now(), by, path] })).rowsAffected > 0;

export async function deleteCourse(path: string) {
  await (await db()).batch([{ sql: "DELETE FROM course WHERE path = ?", args: [path] }, { sql: "DELETE FROM question WHERE course = ?", args: [path] }], "write");
}

export type Summary = { path: string; published: boolean; units: number; lessons: number; videos: number; questions: number; waiting: number; updatedAt: number };
export async function summaries(country: string, grade: string): Promise<Record<string, Summary>> {
  const like = `${country}/${grade}/%`;
  const [courses, questions] = await (await db()).batch(
    [
      { sql: "SELECT path, data, published, updated_at FROM course WHERE path LIKE ?", args: [like] },
      { sql: "SELECT course, SUM(live) AS live, SUM(1 - live) AS waiting FROM question WHERE course LIKE ? GROUP BY course", args: [like] },
    ],
    "read",
  );
  const asked = new Map(questions.rows.map((row) => [String(row.course), row]));
  return Object.fromEntries(
    courses.rows.map((row) => {
      const path = String(row.path);
      const { units } = repairCourse(JSON.parse(String(row.data)));
      const lessons = units.flatMap((unit) => unit.lessons);
      const counts = asked.get(path);
      return [
        path,
        { path, published: Number(row.published) === 1, units: units.length, lessons: lessons.length, videos: lessons.filter((lesson) => lesson.youtube || lesson.content).length, questions: Number(counts?.live ?? 0), waiting: Number(counts?.waiting ?? 0), updatedAt: Number(row.updated_at) },
      ];
    }),
  );
}

/* ---------- Questions ---------- */
export async function countQuestions(path: string): Promise<Record<string, { live: number; drafts: number }>> {
  const { rows } = await (await db()).execute({ sql: "SELECT lesson, SUM(live) AS live, SUM(1 - live) AS drafts FROM question WHERE course = ? GROUP BY lesson", args: [path] });
  return Object.fromEntries(rows.map((row) => [String(row.lesson), { live: Number(row.live), drafts: Number(row.drafts) }]));
}

export async function readQuestions(path: string, lesson: string): Promise<StoredQuestion[]> {
  const { rows } = await (await db()).execute({ sql: "SELECT id, data, live FROM question WHERE course = ? AND lesson = ? ORDER BY created_at, id", args: [path, lesson] });
  return rows.flatMap((row) => {
    const question = repairQuestion(JSON.parse(String(row.data)));
    return question ? [{ id: String(row.id), question, live: Number(row.live) === 1 }] : [];
  });
}

export async function addQuestions(path: string, lesson: string, questions: RawQuestion[], live: boolean, by: string) {
  const now = Date.now();
  await (await db()).batch(
    // One millisecond apart, so that they stay in the order they were written.
    questions.map((question, i) => ({ sql: "INSERT INTO question (id, course, lesson, data, live, created_at, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", args: [randomUUID(), path, lesson, JSON.stringify(question), live ? 1 : 0, now + i, now, by] })),
    "write",
  );
}
export const changeQuestion = async (path: string, id: string, question: RawQuestion, live: boolean, by: string) =>
  (await (await db()).execute({ sql: "UPDATE question SET data = ?, live = ?, updated_at = ?, updated_by = ? WHERE id = ? AND course = ?", args: [JSON.stringify(question), live ? 1 : 0, Date.now(), by, id, path] })).rowsAffected > 0;
export const deleteQuestion = async (path: string, id: string) => (await (await db()).execute({ sql: "DELETE FROM question WHERE id = ? AND course = ?", args: [id, path] })).rowsAffected > 0;
/** Lessons that were deleted take their questions with them. */
export async function dropQuestions(path: string, lessons: string[]) {
  if (lessons.length > 0) await (await db()).batch(lessons.map((lesson) => ({ sql: "DELETE FROM question WHERE course = ? AND lesson = ?", args: [path, lesson] })), "write");
}
export const liveAll = async (path: string, lesson: string, by: string) =>
  (await db()).execute({ sql: "UPDATE question SET live = 1, updated_at = ?, updated_by = ? WHERE course = ? AND lesson = ? AND live = 0", args: [Date.now(), by, path, lesson] });

const plain = (line: Line) => (typeof line === "string" ? line : line.map((bit) => (typeof bit === "string" ? bit : Array.isArray(bit) ? `{${bit[0]}/${bit[1]}}` : `[${bit.sum.map((term) => (Array.isArray(term) ? `{${term[0]}/${term[1]}}` : String(term))).join(" ")}]`)).join(" "));
/** The sample questions of a lesson that were written by hand, ready to be reviewed. Generated ones have nothing to copy. */
export const sampleQuestions = (subject: SubjectArt, bank: string | null): RawQuestion[] =>
  bankSources(subject, bank).flatMap((source) => (typeof source === "function" ? [] : [{ prompt: plain(source.prompt), options: source.options.map(plain), why: plain(source.why), ltr: source.ltr === true }]));
export const isGenerated = (subject: SubjectArt, bank: string | null) => bankSources(subject, bank).some((source) => typeof source === "function");

/* ---------- Overview ---------- */
export async function overview() {
  const [courses, waiting, bookings, applicants] = await (await db()).batch(["SELECT SUM(published) AS live, SUM(1 - published) AS drafts FROM course", "SELECT COUNT(*) AS n FROM question WHERE live = 0", "SELECT COUNT(*) AS n FROM booking WHERE status = 'new'", "SELECT COUNT(*) AS n FROM applicant WHERE status = 'new'"], "read");
  return { live: Number(courses.rows[0].live ?? 0), drafts: Number(courses.rows[0].drafts ?? 0), waiting: Number(waiting.rows[0].n), bookings: Number(bookings.rows[0].n), applicants: Number(applicants.rows[0].n) };
}
