/** Finds lessons by name. Loaded when the search opens, because it carries every outline. */
import { countries, type CountryId } from "@/data/curriculum";
import type { T } from "@/i18n/t";
import { courseKey, findCourse } from "./course";
import type { Published } from "./course-doc";

export type Found = { href: string; title: string; place: string; subject: string; art: string };
type Entry = Found & { words: string; mine: boolean };

/** Lets "الاشكال" find "الأشكال": drops vowel marks and joins letters that people type alike. */
export const plain = (text: string) =>
  text
    .toLowerCase()
    // é is found by e, and ü by u.
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u00AD/g, "")
    .replace(/ß/g, "ss")
    .normalize("NFC")
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Every lesson of the student's country once, in their own grade when it teaches it, then SAT and IGCSE. */
export function buildIndex(home: { country: CountryId; grade: string }, published: Record<string, Published>, t: T): Entry[] {
  const entries = new Map<string, Entry>();
  const known = t.all(countries);
  const own = known.find((country) => country.id === home.country) ?? known[0];
  for (const country of own.id === "intl" ? [own] : [own, ...known.filter((item) => item.id === "intl")]) {
    const grades = [...country.grades].sort((a, b) => Number(country === own && b.slug === home.grade) - Number(country === own && a.slug === home.grade));
    for (const grade of grades) {
      const mine = country === own && grade.slug === home.grade;
      for (const subject of grade.subjects) {
        const params = { country: country.id, grade: grade.slug, subject: subject.id };
        const real = published[courseKey(params)];
        // Grades of one level share a sample outline, so the first grade to offer it speaks for the rest.
        const key = real ? courseKey(params) : `${country.id}.${subject.id}.${grade.level}`;
        const course = !real && entries.has(`${key}.1-1`) ? null : findCourse(params, real, t);
        for (const unit of course?.units ?? []) {
          for (const lesson of unit.lessons) {
            entries.set(`${key}.${lesson.id}`, {
              href: lesson.href, title: lesson.title, subject: subject.name, art: subject.id, mine,
              place: grade.name,
              words: plain(`${lesson.title} ${unit.title} ${subject.name}`),
            });
          }
        }
      }
    }
  }
  return [...entries.values()];
}

export function search(index: Entry[], query: string, limit = 8): Found[] {
  const terms = plain(query).split(" ").filter(Boolean);
  if (terms.length === 0) return [];
  const score = (entry: Entry) => {
    const title = plain(entry.title);
    // "ال" at the front of a word should not hide it.
    const starts = (text: string, term: string) => ` ${text}`.includes(` ${term}`) || ` ${text}`.includes(` ال${term}`);
    let points = entry.mine ? 3 : 0;
    for (const term of terms) {
      if (starts(title, term)) points += 6;
      else if (title.includes(term)) points += 4;
      else if (starts(entry.words, term)) points += 2;
      else if (entry.words.includes(term)) points += 1;
      else return 0;
    }
    return points;
  };
  return index
    .map((entry) => ({ entry, points: score(entry) }))
    .filter((item) => item.points > (item.entry.mine ? 3 : 0))
    .sort((a, b) => b.points - a.points)
    .slice(0, limit)
    .map((item) => item.entry);
}
