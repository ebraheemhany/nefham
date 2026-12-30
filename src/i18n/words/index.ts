import { langs, type Lang } from "../config";
import { account } from "./account";
import { book } from "./book";
import { common } from "./common";
import { demo } from "./demo";
import { family } from "./family";
import { home } from "./home";
import { learn } from "./learn";
import { math } from "./math";
import { me } from "./me";
import { pages } from "./pages";
import { quiz } from "./quiz";
import { school } from "./school";
import { science } from "./science";
import { site } from "./site";
import { skills } from "./skills";
import { steps } from "./steps";
import { teach } from "./teach";
import type { Texts } from "./texts";
import { titles } from "./titles";

/**
 * All translations, in lists that follow the pages, so that a visitor gets only the texts of the page they open.
 * When two lists have the same Arabic with different meanings, the later one wins: "اليوم" is Day in a table of maths and Today on the desk.
 */
export const parts = { math, science, titles, school, steps, common, site, pages, home, learn, demo, quiz, book, teach, account, me, family, skills } satisfies Record<string, Texts>;
export type Part = keyof typeof parts;
type KeysOf<P extends Part> = P extends Part ? keyof (typeof parts)[P] : never;
/** Every Arabic text that has its translations. */
export type Key = KeysOf<Part>;

/** Long lists the browser asks for when it needs them. */
export const loadedParts = { titles: ["titles", "school", "common"], math: ["math"], science: ["science"] } as const satisfies Record<string, readonly Part[]>;
export type LoadedPart = keyof typeof loadedParts;

/** One language out of some lists. Null for Arabic, which needs no looking up. */
export function wordsOf(lang: Lang, of: readonly Part[]): Record<string, string> | null {
  if (lang === "ar") return null;
  const at = langs.indexOf(lang) - 1;
  return Object.fromEntries(of.flatMap((part) => Object.entries(parts[part] as Texts).map(([text, all]) => [text, all[at]])));
}
