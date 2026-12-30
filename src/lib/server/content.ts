import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { SubjectArt } from "@/data/curriculum";
import { bankSources, sizeOf } from "@/data/questions";
import { courseKey, findCourse, findPlace, type CourseParams, type Lesson } from "@/lib/course";
import { repairCourse, repairQuestion, type Published, type RawQuestion } from "@/lib/course-doc";
import { openDatabase } from "./database";
import type { T } from "@/i18n/t";

/**
 * What the team has published, as the pages read it. Every answer is cached until the control panel
 * changes something with the same tag, so visitors never wait for the database.
 */
export const courseTag = (path: string) => `course:${path}`;
export const countryTag = (country: string) => `courses:${country}`;

/** Counts each lesson's published questions, for one subject or for all that match. */
const COUNTS = "SELECT course, lesson, COUNT(*) AS n FROM question WHERE live = 1 AND course LIKE ? GROUP BY course, lesson";

export async function publishedCourse(path: string): Promise<Published | null> {
  "use cache";
  cacheLife("max");
  cacheTag(courseTag(path));
  const client = await openDatabase();
  if (!client) return null;
  const [found, counts] = await client.batch([{ sql: "SELECT data FROM course WHERE path = ? AND published = 1", args: [path] }, { sql: COUNTS, args: [path] }], "read");
  if (!found.rows[0]) return null;
  return { doc: repairCourse(JSON.parse(String(found.rows[0].data))), own: Object.fromEntries(counts.rows.map((row) => [String(row.lesson), Number(row.n)])) };
}

/** Published questions by lesson. */
export async function publishedQuestions(path: string): Promise<Record<string, RawQuestion[]>> {
  "use cache";
  cacheLife("max");
  cacheTag(courseTag(path));
  const client = await openDatabase();
  const { rows } = (await client?.execute({ sql: "SELECT lesson, data FROM question WHERE course = ? AND live = 1 ORDER BY created_at, id", args: [path] })) ?? { rows: [] };
  const byLesson: Record<string, RawQuestion[]> = {};
  for (const row of rows) {
    const question = repairQuestion(JSON.parse(String(row.data)));
    if (question) (byLesson[String(row.lesson)] ??= []).push(question);
  }
  return byLesson;
}

/** Published subjects of a grade, or of the whole country: for the desk, the booking form and search. */
export async function publishedOutlines(country: string, grade: string | null): Promise<Record<string, Published>> {
  "use cache";
  cacheLife("max");
  cacheTag(countryTag(country));
  const client = await openDatabase();
  if (!client) return {};
  // The route checks both parts against the known countries and grades, so the pattern cannot be bent.
  const like = `${country}/${grade ?? "%"}/%`;
  const [found, counts] = await client.batch([{ sql: "SELECT path, data FROM course WHERE published = 1 AND path LIKE ?", args: [like] }, { sql: COUNTS, args: [like] }], "read");
  const courses: Record<string, Published> = {};
  for (const row of found.rows) {
    const { units } = repairCourse(JSON.parse(String(row.data)));
    // Notes are long, and only the lesson's own page shows them.
    courses[String(row.path)] = { doc: { gone: [], units: units.map((unit) => ({ ...unit, lessons: unit.lessons.map((lesson) => ({ ...lesson, notes: "" })) })) }, own: {} };
  }
  for (const row of counts.rows) if (courses[String(row.course)]) courses[String(row.course)].own[String(row.lesson)] = Number(row.n);
  return courses;
}

/** In Arabic, unless given the language of the page. */
export const getCourse = async (params: CourseParams, t?: T) => findCourse(params, findPlace(params) ? await publishedCourse(courseKey(params)) : null, t);

/** How many different questions a lesson can ask: null when they never run out, 0 when there are none. */
export function questionCount(lesson: Lesson, subject: SubjectArt) {
  const sources = bankSources(subject, lesson.bank);
  const sample = sources.length > 0 ? sizeOf(sources) : 0;
  return sample === null ? null : sample + lesson.own;
}
