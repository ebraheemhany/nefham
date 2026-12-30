import type { FractionValue } from "@/data/lesson-content";

/** A line of maths. Its parts run right to left, like the rest of an Arabic textbook page. */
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
  /** For questions in English. */
  ltr?: boolean;
};

/** Chance, passed in, so that a check can repeat the same draw. */
export type Random = () => number;
/** Either makes a new question every time, or is one written by hand with the right option first. */
export type Source = ((random: Random) => Question) | { prompt: string; options: [string, ...string[]]; why: string; ltr?: boolean };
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
