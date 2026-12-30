/**
 * The question bank. To add a subject, write its bank, then list it here and in available.ts.
 * Subjects and levels without a bank simply do not offer exams yet.
 */
import type { Level, SubjectArt } from "@/data/curriculum";
import { arabicPrimary } from "./arabic-primary";
import { hasBank, type BankKey } from "./available";
import { englishPrimary } from "./english-primary";
import { mathMiddle } from "./math-middle";
import { mathPrimary } from "./math-primary";
import { sciencePrimary } from "./science-primary";
import { arabic, type T } from "@/i18n/t";
import { mix, shuffled, speakIn, type Bank, type Question, type Random, type Source } from "./types";

export type { Bank, Bit, Line, Question, Source } from "./types";

const banks: Record<BankKey, Bank> = {
  "math.primary": mathPrimary,
  "math.middle": mathMiddle,
  "arabic.primary": arabicPrimary,
  "science.primary": sciencePrimary,
  "english.primary": englishPrimary,
};

export const bankOf = (subject: SubjectArt, level: Level) =>
  hasBank(subject, level) ? banks[`${subject}.${level}` as BankKey] : null;

/** Questions about the Arabic or the English language have no translation, and stay as they are. */
function ask(source: Source, random: Random, t: T): Question {
  if (typeof source === "function") return { ...speakIn(t, () => source(random)), ...(t.lang !== "ar" && { lang: t.lang }) };
  const { prompt, options, why, ltr } = t.all(source);
  const [right, ...wrong] = options;
  return { prompt, ...mix(random, right, wrong), why, ltr, ...(prompt !== source.prompt && t.lang !== "ar" && { lang: t.lang }) };
}

/** The sample questions named by a lesson, such as "primary.1-3". */
export function bankSources(subject: SubjectArt, name: string | null): Source[] {
  const [level, lesson] = name?.split(".") ?? [];
  return (level && bankOf(subject, level as Level)?.[lesson]) || [];
}

/** How many different questions a lesson can give: null when they are generated without end. */
export const sizeOf = (sources: Source[]) => (sources.some((source) => typeof source === "function") ? null : sources.length);

/** The same question with its options in another order, for a second look. */
export function reshuffle(question: Question, random: Random = Math.random): Question {
  const right = question.options[question.answer];
  const options = shuffled(random, question.options);
  return { ...question, options, answer: options.indexOf(right) };
}

/** Draws questions, taking the lessons in turn so that each gets its share. */
export function draw(bank: Bank, lessons: string[], count: number, random: Random = Math.random, t: T = arabic) {
  const asked = new Set<string>();
  const drawn: { lesson: string; question: Question }[] = [];
  const queues = shuffled(random, lessons.filter((id) => bank[id]?.length > 0)).map((lesson) => ({ lesson, sources: shuffled(random, bank[lesson]), next: 0 }));
  // Written questions run out; generated ones do not. Stop after enough rounds without a new one.
  for (let idle = 0; drawn.length < count && idle < 12 && queues.length > 0; ) {
    const before = drawn.length;
    for (const queue of queues) {
      if (drawn.length === count) break;
      const question = ask(queue.sources[queue.next++ % queue.sources.length], random, t);
      const key = JSON.stringify([question.prompt, question.table]);
      if (asked.has(key)) continue;
      asked.add(key);
      drawn.push({ lesson: queue.lesson, question });
    }
    idle = drawn.length === before ? idle + 1 : 0;
  }
  return drawn;
}
