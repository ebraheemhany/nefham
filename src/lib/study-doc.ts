/**
 * The study data of one student, as it is kept in the browser and on the server.
 * Both sides repair what they receive and merge it the same way, so two devices
 * can work apart and still end up with the same data.
 */
import { isLang } from "@/i18n/config";
import { countries, type CountryId, type SubjectArt } from "@/data/curriculum";
import type { Bit, Line, Question } from "@/data/questions";
import type { FractionValue } from "@/data/lesson-content";

export type Mode = "train" | "exam" | "review";
export type Plan = { days: number[]; perDay: number; skip: SubjectArt[] };
export type Home = { country: CountryId; grade: string };
export type Mistake = {
  /** Lesson address, and its title for the review page. */
  lesson: string;
  title: string;
  question: Question;
  /** How many reviews in a row went well. At REVIEW_AFTER.length the mistake is learned. */
  step: number;
  /** The day it comes back. */
  due: string;
  /** When it last changed, in milliseconds. */
  at: number;
};
export type Result = { at: number; day: string; subject: string; path: string; mode: Mode; right: number; total: number; seconds: number };
export type Study = {
  /** Raised when the student clears their data: an older copy must not bring it back. */
  epoch: number;
  home: Home | null;
  plan: Plan | null;
  /** When each of them was last chosen. 0 for a grade we only guessed. */
  homeAt: number;
  planAt: number;
  /** Days on which something was answered. */
  days: string[];
  /** The latest answers in each lesson, oldest first: 1 right, 0 wrong. */
  marks: Record<string, string>;
  /** When each lesson was last answered, in milliseconds. */
  touched: Record<string, number>;
  /** The day each lesson was finished. */
  finished: Record<string, string>;
  /** Learned ones stay for a while, so that another device does not bring them back. */
  mistakes: Mistake[];
  results: Result[];
};
export type LessonProgress = { watched?: boolean; solved?: boolean };
/** Which lessons were watched and solved, keyed by lesson address. */
export type Progress = Record<string, LessonProgress>;
export type StudyDoc = { study: Study; progress: Progress };

/** A mistake comes back after a day, then three, then a week. Right all three times, and it is learned. */
export const REVIEW_AFTER = [1, 3, 7];
export const KEEP = { days: 370, mistakes: 200, results: 100, marks: 10, lessons: 2000 };
const LEARNED_FOR = 45 * 24 * 60 * 60 * 1000;

export const EMPTY_STUDY: Study = { epoch: 0, home: null, plan: null, homeAt: 0, planAt: 0, days: [], marks: {}, touched: {}, finished: {}, mistakes: [], results: [] };
export const mistakeKey = ({ question }: { question: Question }) => JSON.stringify([question.prompt, question.say?.text ?? question.table ?? null, question.options[question.answer]]);

/* ---------- Repair: whatever comes in, only well-formed data goes on ---------- */
const record = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
const list = (value: unknown, max: number): unknown[] => (Array.isArray(value) ? value.slice(-max) : []);
const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");
const whole = (value: unknown, low: number, high: number, other = low) => (typeof value === "number" && Number.isInteger(value) && value >= low && value <= high ? value : other);
/** Not in the future, so that a wrong clock cannot win every merge. */
const moment = (value: unknown) => Math.min(whole(value, 0, Number.MAX_SAFE_INTEGER), Date.now() + 5 * 60 * 1000);
const isDay = (value: unknown): value is string => typeof value === "string" && /^20\d{2}-\d{2}-\d{2}$/.test(value);
/** A school lesson, or a step of a skills course such as /skills/programming/3. */
const isLesson = (value: string) => /^\/skills\/[a-z]{2,16}\/[a-z0-9-]{1,24}$/.test(value) || /^\/learn\/[a-z]{2,4}\/[a-z0-9]{1,6}\/[a-z]{3,12}\/\d{1,2}-\d{1,2}$/.test(value);
const isPath = (value: string) => /^\/learn\/[a-z]{2,4}\/[a-z0-9]{1,6}\/[a-z]{3,12}$/.test(value) || /^\/skills\/[a-z]{2,16}$/.test(value) || value === "/me/review";

const isFraction = (value: unknown): value is FractionValue => Array.isArray(value) && value.length === 2 && value.every((part) => typeof part === "number");
const isTerm = (value: unknown) => (typeof value === "string" && value.length <= 60) || typeof value === "number" || isFraction(value);
const isBit = (value: unknown): value is Bit => (typeof value === "string" && value.length <= 600) || isFraction(value) || (Array.isArray(record(value).sum) && (record(value).sum as unknown[]).length <= 20 && (record(value).sum as unknown[]).every(isTerm));
const isLine = (value: unknown): value is Line => (typeof value === "string" && value.length <= 600) || (Array.isArray(value) && value.length <= 12 && value.every(isBit));
function readQuestion(value: unknown): Question | null {
  const { prompt, options, answer, why, table, ltr, lang, say, after } = record(value);
  const spoken = (item: unknown) => {
    const { text: words, lang } = record(item);
    return typeof words === "string" && words.length <= 200 && typeof lang === "string" && /^[a-z]{2}-[A-Z]{2}$/.test(lang) ? { text: words, lang } : null;
  };
  const aloud = spoken(say);
  const later = spoken(after);
  if (!isLine(prompt) || !isLine(why) || !Array.isArray(options) || options.length < 2 || options.length > 6 || !options.every(isLine)) return null;
  if (typeof answer !== "number" || !(answer in options)) return null;
  const rows = Array.isArray(table) && table.length <= 8 && table.every((row) => Array.isArray(row) && row.length <= 8 && row.every((cell) => typeof cell === "string" && cell.length <= 60)) ? (table as string[][]) : null;
  return { prompt, options, answer, why, ...(rows ? { table: rows } : {}), ...(ltr === true ? { ltr: true } : {}), ...(isLang(lang) && lang !== "ar" ? { lang } : {}), ...(aloud ? { say: aloud } : {}), ...(later ? { after: later } : {}) };
}

function readHome(value: unknown): Home | null {
  const from = record(value);
  const country = countries.find((item) => item.id === from.country);
  const grade = country?.grades.find((item) => item.slug === from.grade);
  return country && grade ? { country: country.id, grade: grade.slug } : null;
}
function readPlan(value: unknown): Plan | null {
  const from = record(value);
  if (!Array.isArray(from.days)) return null;
  return {
    days: [0, 1, 2, 3, 4, 5, 6].filter((day) => (from.days as unknown[]).includes(day)),
    perDay: whole(from.perDay, 1, 4, 2),
    skip: list(from.skip, 12).filter((id): id is SubjectArt => typeof id === "string" && /^[a-z]{3,12}$/.test(id)),
  };
}
const entries = <T>(value: unknown, read: (item: unknown) => T | null) =>
  Object.fromEntries(
    Object.entries(record(value))
      .slice(0, KEEP.lessons)
      .flatMap(([key, item]) => {
        const good = isLesson(key) ? read(item) : null;
        return good === null ? [] : [[key, good] as const];
      }),
  ) as Record<string, T>;

export function repairStudy(value: unknown): Study {
  const from = record(value);
  const marks = entries(from.marks, (item) => (typeof item === "string" && /^[01]{1,10}$/.test(item) ? item : null));
  return {
    epoch: moment(from.epoch),
    home: readHome(from.home),
    plan: readPlan(from.plan),
    homeAt: moment(from.homeAt),
    planAt: moment(from.planAt),
    days: list(from.days, KEEP.days).filter(isDay),
    marks,
    touched: Object.fromEntries(Object.entries(entries(from.touched, (item) => moment(item) || null)).filter(([lesson]) => marks[lesson])),
    finished: entries(from.finished, (item) => (isDay(item) ? item : null)),
    mistakes: list(from.mistakes, KEEP.mistakes * 2).flatMap((item) => {
      const { lesson, title, question, step, due, at } = record(item);
      const good = readQuestion(question);
      return good && typeof lesson === "string" && isLesson(lesson) && isDay(due) ? [{ lesson, title: text(title, 120), question: good, step: whole(step, 0, REVIEW_AFTER.length), due, at: moment(at) }] : [];
    }),
    results: list(from.results, KEEP.results).flatMap((item) => {
      const { at, day, subject, path, mode, right, total, seconds } = record(item);
      if (!isDay(day) || typeof path !== "string" || !isPath(path)) return [];
      const all = whole(total, 0, 100);
      return [{ at: moment(at), day, subject: text(subject, 60), path, mode: mode === "exam" || mode === "review" ? mode : "train", right: whole(right, 0, all, 0), total: all, seconds: whole(seconds, 0, 86400) } satisfies Result];
    }),
  };
}
export const repairProgress = (value: unknown): Progress =>
  entries(value, (item) => {
    const { watched, solved } = record(item);
    return watched === true || solved === true ? { ...(watched === true ? { watched } : {}), ...(solved === true ? { solved } : {}) } : null;
  });
export const repairDoc = (value: unknown): StudyDoc => ({ study: repairStudy(record(value).study), progress: repairProgress(record(value).progress) });

/* ---------- Merge ---------- */
/** Whether the second of two versions wins: the later one, and for a tie always the same one. */
function wins(at: number, value: unknown, otherAt: number, other: unknown) {
  if (at !== otherAt) return otherAt > at;
  return (JSON.stringify(other ?? "") ?? "") > (JSON.stringify(value ?? "") ?? "");
}

function mergeStudy(a: Study, b: Study): Study {
  if (a.epoch !== b.epoch) return a.epoch > b.epoch ? a : b;
  const home = wins(a.homeAt, a.home, b.homeAt, b.home) ? b : a;
  const plan = wins(a.planAt, a.plan, b.planAt, b.plan) ? b : a;

  const marks = { ...a.marks };
  const touched = { ...a.touched };
  for (const [lesson, line] of Object.entries(b.marks)) {
    if (marks[lesson] === undefined || wins(touched[lesson] ?? 0, marks[lesson], b.touched[lesson] ?? 0, line)) {
      marks[lesson] = line;
      if (b.touched[lesson]) touched[lesson] = b.touched[lesson];
    }
  }
  const finished = { ...a.finished };
  for (const [lesson, day] of Object.entries(b.finished)) if (!finished[lesson] || day < finished[lesson]) finished[lesson] = day;

  const mistakes = new Map(a.mistakes.map((mistake) => [mistakeKey(mistake), mistake]));
  for (const mistake of b.mistakes) {
    const mine = mistakes.get(mistakeKey(mistake));
    if (!mine || wins(mine.at, mine, mistake.at, mistake)) mistakes.set(mistakeKey(mistake), mistake);
  }
  const results = new Map([...a.results, ...b.results].map((result) => [`${result.at}|${result.path}|${result.day}|${result.right}|${result.total}`, result]));

  return trim({
    epoch: a.epoch,
    home: home.home,
    plan: plan.plan,
    homeAt: home.homeAt,
    planAt: plan.planAt,
    days: [...new Set([...a.days, ...b.days])].sort(),
    marks,
    touched,
    finished,
    mistakes: [...mistakes.values()],
    results: [...results.values()].sort((x, y) => x.at - y.at || x.day.localeCompare(y.day)),
  });
}

/** Keeps the document small: drops mistakes learned long ago, then the oldest of everything. */
export function trim(study: Study): Study {
  const old = Date.now() - LEARNED_FOR;
  return {
    ...study,
    days: study.days.slice(-KEEP.days),
    mistakes: study.mistakes
      .filter((mistake) => mistake.step < REVIEW_AFTER.length || mistake.at > old)
      .sort((a, b) => a.at - b.at)
      .slice(-KEEP.mistakes),
    results: study.results.slice(-KEEP.results),
  };
}

export function mergeDocs(a: StudyDoc, b: StudyDoc): StudyDoc {
  const study = mergeStudy(a.study, b.study);
  // Ticks belong to the same life of the data as everything else.
  if (a.study.epoch !== b.study.epoch) return a.study.epoch > b.study.epoch ? a : b;
  const progress: Progress = { ...a.progress };
  for (const [lesson, mark] of Object.entries(b.progress)) progress[lesson] = { ...progress[lesson], ...mark };
  return { study, progress };
}
