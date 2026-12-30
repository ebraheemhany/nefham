import type { FractionValue } from "@/data/lesson-content";
import type { Lang } from "@/i18n/config";
import { arabic, type Params, type T } from "@/i18n/t";

/** A line of maths. Its parts run with the page: right to left in an Arabic textbook, left to right elsewhere. */
export type Sum = { sum: (string | number | FractionValue)[] };
/** Text, a fraction, or a line of maths. */
export type Bit = string | FractionValue | Sum;
export type Line = string | Bit[];

export type Question = {
  prompt: Line;
  /** Rows of a small table to read; the first row is its header. */
  table?: string[][];
  options: Line[];
  /** Index of the right option. */
  answer: number;
  why: Line;
  /** For questions in English, whatever the page speaks. */
  ltr?: boolean;
  /** The language it was asked in, when that was not Arabic. */
  lang?: Lang;
  /** Read aloud with the question. */
  say?: { text: string; lang: string };
  /** Read aloud once it is answered. */
  after?: { text: string; lang: string };
};

/** The language in which questions are being made right now. */
let tongue: T = arabic;
export function speakIn<V>(t: T, make: () => V): V {
  const before = tongue;
  tongue = t;
  try {
    return make();
  } finally {
    tongue = before;
  }
}
/** The text of a generated question. Its translations are in src/i18n/words/math.ts. */
export const say = (text: string, params?: Params) => tongue(text, params);
/** Arabic pages use the digits and separators of English ones. */
const numerals: Record<Lang, string> = { ar: "en-US", en: "en-US", fr: "fr-FR", de: "de-DE" };
export const written = (n: number, lang: Lang = tongue.lang) => n.toLocaleString(numerals[lang], { maximumFractionDigits: 3 });
/** The same comma or point in a number that was put together by hand. */
export const pointed = (number: string) => (tongue.lang === "fr" || tongue.lang === "de" ? number.replace(".", ",") : number);

/** Chance, passed in, so that a check can repeat the same draw. */
export type Random = () => number;
/** Either makes a new question every time, or is one written by hand with the right option first. */
export type Source = ((random: Random) => Question) | { prompt: Line; options: [Line, ...Line[]]; why: Line; ltr?: boolean };
/** Sources for each lesson of an outline, by lesson id such as "1-3". */
export type Bank = Record<string, Source[]>;

export const between = (random: Random, low: number, high: number) => low + Math.floor(random() * (high - low + 1));
export const pick = <T>(random: Random, list: readonly T[]) => list[Math.floor(random() * list.length)];
export function shuffled<T>(random: Random, list: readonly T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Mixes the right option with the first three different wrong ones. */
export function mix(random: Random, right: Line, wrong: Line[]) {
  const seen = new Set([JSON.stringify(right)]);
  const others = wrong.filter((option) => {
    const key = JSON.stringify(option);
    return !seen.has(key) && seen.add(key);
  });
  const options = shuffled(random, [right, ...others.slice(0, 3)]);
  return { options, answer: options.indexOf(right) };
}
