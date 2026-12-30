import "server-only";
import { randomInt } from "node:crypto";
import { countries } from "@/data/curriculum";
import type { T } from "@/i18n/t";
import { places } from "@/lib/booking";
import type { Course } from "@/lib/course";
import { makeReport, type Report } from "@/lib/report";
import { repairDoc } from "@/lib/study-doc";
import { getCourse } from "./content";
import { openDatabase } from "./database";

/** How a parent follows a student: the student makes a code and hands it over. Nobody can be followed without it. */
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const LENGTH = 8;
const CODE_LIFE = 2 * 24 * 60 * 60 * 1000;
const TRIES = { count: 10, within: 15 * 60 * 1000 };

const open = async () => {
  const client = await openDatabase();
  if (!client) throw new Error("There is no database.");
  return client;
};

export async function makeCode(studentId: string) {
  const client = await open();
  const code = Array.from({ length: LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  const expires = Date.now() + CODE_LIFE;
  await client.batch(
    [
      { sql: "DELETE FROM follow_code WHERE student_id = ? OR expires_at < ?", args: [studentId, Date.now()] },
      { sql: "INSERT INTO follow_code (code, student_id, expires_at) VALUES (?, ?, ?)", args: [code, studentId, expires] },
    ],
    "write",
  );
  return { code, expires };
}

export type Follower = { id: string; name: string };
export async function followersOf(studentId: string): Promise<Follower[]> {
  const { rows } = await (await open()).execute({
    sql: "SELECT user.id, user.name FROM follow JOIN user ON user.id = follow.parent_id WHERE follow.student_id = ? ORDER BY follow.created_at",
    args: [studentId],
  });
  return rows.map((row) => ({ id: String(row.id), name: String(row.name) }));
}

/** Either side can end it. */
export async function unfollow(parentId: string, studentId: string) {
  await (await open()).execute({ sql: "DELETE FROM follow WHERE parent_id = ? AND student_id = ?", args: [parentId, studentId] });
}

export async function redeemCode(parentId: string, typed: string): Promise<"added" | "wrong" | "slow"> {
  const client = await open();
  const now = Date.now();
  const tried = await client.batch(
    [
      { sql: "DELETE FROM follow_try WHERE at < ?", args: [now - TRIES.within] },
      { sql: "INSERT INTO follow_try (parent_id, at) VALUES (?, ?)", args: [parentId, now] },
      { sql: "SELECT COUNT(*) AS count FROM follow_try WHERE parent_id = ?", args: [parentId] },
    ],
    "write",
  );
  if (Number(tried[2].rows[0].count) > TRIES.count) return "slow";

  const code = typed.toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (code.length !== LENGTH) return "wrong";
  // Taking the code and using it is one step, so it cannot be used twice.
  const { rows } = await client.execute({ sql: "DELETE FROM follow_code WHERE code = ? AND expires_at > ? RETURNING student_id", args: [code, now] });
  if (!rows[0]) return "wrong";
  await client.batch(
    [
      { sql: "INSERT OR IGNORE INTO follow (parent_id, student_id, created_at) VALUES (?, ?, ?)", args: [parentId, String(rows[0].student_id), now] },
      { sql: "DELETE FROM follow_try WHERE parent_id = ?", args: [parentId] },
    ],
    "write",
  );
  return "added";
}

export type Child = {
  id: string;
  name: string;
  /** Null until the student has chosen a grade or answered something. */
  grade: { name: string; country: string; slug: string } | null;
  report: Report | null;
  waiting: number;
};

const dayIn = (zone: string) => new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

/** The students this parent follows, each with the same weekly report the student sees. */
export async function childrenOf(parentId: string, t: T): Promise<Child[]> {
  const { rows } = await (await open()).execute({
    sql: "SELECT user.id, user.name, study.data FROM follow JOIN user ON user.id = follow.student_id LEFT JOIN study ON study.user_id = user.id WHERE follow.parent_id = ? ORDER BY follow.created_at",
    args: [parentId],
  });
  return Promise.all(rows.map(async (row) => {
    const child = { id: String(row.id), name: String(row.name) };
    const study = row.data ? repairDoc(JSON.parse(String(row.data))).study : null;
    const country = t.all(countries).find((item) => item.id === study?.home?.country);
    const grade = country?.grades.find((item) => item.slug === study?.home?.grade);
    if (!study || !country || !grade) return { ...child, grade: null, report: null, waiting: 0 };
    const today = dayIn(places[country.id].zone ?? "UTC");
    const courses = (await Promise.all(grade.subjects.map((subject) => getCourse({ country: country.id, grade: grade.slug, subject: subject.id }, t)))).filter((course): course is Course => course !== null);
    return {
      ...child,
      grade: { name: country.id === "intl" ? grade.name : t("{grade}، {country}", { grade: grade.name, country: country.label }), country: country.id, slug: grade.slug },
      report: makeReport(study, courses, today, t),
      waiting: study.mistakes.filter((mistake) => mistake.step < 3 && mistake.due <= today).length,
    };
  }));
}
