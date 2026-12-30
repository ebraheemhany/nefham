import type { Level, SubjectArt } from "@/data/curriculum";

/** Which subjects have questions. Kept apart from the questions, so that a page can ask without loading them. */
export const bankKeys = ["math.primary", "math.middle", "arabic.primary", "science.primary", "english.primary"] as const;
export type BankKey = (typeof bankKeys)[number];
export const hasBank = (subject: SubjectArt, level: Level) => (bankKeys as readonly string[]).includes(`${subject}.${level}`);
