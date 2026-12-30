/** A subject's units and lessons as the team edits them. Used by the editor, the server and the pages. */
import type { Level, SubjectArt } from "@/data/curriculum";
import type { Line } from "@/data/questions";
import { hasBank } from "@/data/questions/available";
import { outlines } from "@/data/outlines";

export type LessonDoc = {
  /**
   * Its address inside the subject, such as "1-3". Given once and never reused:
   * students' progress hangs on it, so moving or renaming a lesson keeps it.
   */
  key: string;
  title: string;
  youtube: string | null;
  notes: string;
  /** Sample questions to use, as level and lesson: "primary.1-3". */
  bank: string | null;
  /** An interactive lesson written in code: an entry of lesson-content.ts. */
  content: string | null;
};
export type UnitDoc = { key: number; term: number; title: string; lessons: LessonDoc[] };
export type CourseDoc = {
  units: UnitDoc[];
  /** Keys of deleted lessons, so that a new lesson never inherits an old one's progress or questions. */
  gone: string[];
};
/** What the public pages get: the units, and how many of the team's own questions each lesson has. */
export type Published = { doc: CourseDoc; own: Record<string, number> };

export const LIMITS = { units: 12, lessons: 20, title: 120, notes: 3000, question: 500, options: 6 };

export const newLesson = (key: string, title: string): LessonDoc => ({ key, title, youtube: null, notes: "", bank: null, content: null });
export const keysOf = (doc: CourseDoc) => doc.units.flatMap((unit) => unit.lessons.map((lesson) => lesson.key));
const everUsed = (doc: CourseDoc) => [...keysOf(doc), ...doc.gone].map((key) => key.split("-").map(Number));
export const nextUnitKey = (doc: CourseDoc) => Math.max(0, ...doc.units.map((unit) => unit.key), ...everUsed(doc).map(([unit]) => unit)) + 1;
/** Looks at the whole subject, because a lesson keeps its key when it moves to another unit. */
export function nextLessonKey(doc: CourseDoc, unit: number) {
  const used = everUsed(doc).filter(([of]) => of === unit).map(([, n]) => n);
  return `${unit}-${Math.max(0, ...used) + 1}`;
}

/** What the site shows until the team publishes the real thing. */
export function sampleCourse(subject: SubjectArt, level: Level, terms: number): CourseDoc {
  const units = outlines[subject][level] ?? [];
  let taken = 0;
  const termOf: number[] = [];
  // Earlier terms take the extra unit when the units do not divide evenly.
  for (let term = 1; term <= terms; term++) {
    const size = Math.ceil((units.length - taken) / (terms - term + 1));
    for (let i = 0; i < size; i++) termOf.push(term);
    taken += size;
  }
  return {
    gone: [],
    units: units.map((unit, u) => ({
      key: u + 1,
      term: termOf[u],
      title: unit.title,
      lessons: unit.lessons.map((entry, l) => {
        const key = `${u + 1}-${l + 1}`;
        const { title, content } = typeof entry === "string" ? { title: entry, content: null } : entry;
        return { ...newLesson(key, title), bank: hasBank(subject, level) ? `${level}.${key}` : null, content };
      }),
    })),
  };
}

/** Takes an address in any of YouTube's shapes, or the bare id. */
export function youtubeId(text: string): string | null {
  const value = text.trim();
  if (/^[\w-]{11}$/.test(value)) return value;
  try {
    const url = new URL(value.startsWith("http") ? value : `https://${value}`);
    const host = url.hostname.replace(/^(www|m|music)\./, "");
    const id = host === "youtu.be" ? url.pathname.slice(1) : host === "youtube.com" || host === "youtube-nocookie.com" ? (url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]) : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/* ---------- Repair ---------- */
const text = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");
const whole = (value: unknown, low: number, high: number) => (typeof value === "number" && Number.isInteger(value) && value >= low && value <= high ? value : null);

/** Keeps what is well formed. Units and lessons without a title or with a repeated key are dropped. */
export function repairCourse(value: unknown): CourseDoc {
  const from = (value as { units?: unknown } | null)?.units;
  const units: UnitDoc[] = [];
  const seen = new Set<string>();
  for (const raw of Array.isArray(from) ? from.slice(0, LIMITS.units) : []) {
    const { key, term, title, lessons } = (raw ?? {}) as Record<string, unknown>;
    const unitKey = whole(key, 1, 99);
    const name = text(title, LIMITS.title);
    if (!unitKey || !name || units.some((unit) => unit.key === unitKey)) continue;
    const kept: LessonDoc[] = [];
    for (const item of Array.isArray(lessons) ? lessons.slice(0, LIMITS.lessons) : []) {
      const lesson = (item ?? {}) as Record<string, unknown>;
      const lessonTitle = text(lesson.title, LIMITS.title);
      if (typeof lesson.key !== "string" || !/^[1-9]\d?-[1-9]\d?$/.test(lesson.key) || !lessonTitle || seen.has(lesson.key)) continue;
      seen.add(lesson.key);
      kept.push({
        key: lesson.key,
        title: lessonTitle,
        youtube: typeof lesson.youtube === "string" ? youtubeId(lesson.youtube) : null,
        notes: typeof lesson.notes === "string" ? lesson.notes.trim().slice(0, LIMITS.notes) : "",
        bank: typeof lesson.bank === "string" && /^[a-z]+\.\d{1,2}-\d{1,2}$/.test(lesson.bank) ? lesson.bank : null,
        content: typeof lesson.content === "string" && /^[a-z]{1,30}$/.test(lesson.content) ? lesson.content : null,
      });
    }
    units.push({ key: unitKey, term: whole(term, 1, 3) ?? 1, title: name, lessons: kept });
  }
  const gone = (value as { gone?: unknown } | null)?.gone;
  return { units, gone: (Array.isArray(gone) ? gone : []).filter((key): key is string => typeof key === "string" && /^[1-9]\d?-[1-9]\d?$/.test(key) && !seen.has(key)).slice(-500) };
}

/* ---------- Questions the team writes ---------- */
/** Plain text, with {3/4} for a fraction and [7 × 8 = ?] for a line of maths. The right option comes first. */
export type RawQuestion = { prompt: string; options: string[]; why: string; ltr: boolean };

export function readLine(raw: string): Line {
  const fraction = /^\{(\d{1,6})\/(\d{1,6})\}$/;
  const bits: Exclude<Line, string> = [];
  for (const part of raw.split(/(\{\d{1,6}\/\d{1,6}\}|\[[^[\]]{1,120}\])/)) {
    const pair = part.match(fraction);
    if (pair) bits.push([Number(pair[1]), Number(pair[2])]);
    else if (part.startsWith("[") && part.endsWith("]") && part.length > 2) {
      const terms = part.slice(1, -1).replaceAll("*", "×").replaceAll("?", "؟").trim().split(/\s+/);
      bits.push({ sum: terms.map((term) => { const inner = term.match(fraction); return inner ? ([Number(inner[1]), Number(inner[2])] as [number, number]) : term === "-" ? "−" : term === "/" ? "÷" : term; }) });
    } else if (part.trim()) bits.push(part.trim());
  }
  return bits.length === 1 && typeof bits[0] === "string" ? bits[0] : bits.length === 0 ? "" : bits;
}

export function repairQuestion(value: unknown): RawQuestion | null {
  const { prompt, options, why, ltr } = (value ?? {}) as Record<string, unknown>;
  const kept = [...new Set((Array.isArray(options) ? options : []).map((option) => text(option, LIMITS.question)).filter(Boolean))].slice(0, LIMITS.options);
  const asked = text(prompt, LIMITS.question);
  return asked && kept.length >= 2 ? { prompt: asked, options: kept, why: text(why, LIMITS.question), ltr: ltr === true } : null;
}
