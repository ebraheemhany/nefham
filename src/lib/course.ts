/** Turns an address such as /learn/eg/6/math into the subject, its terms and its lessons. Server only. */
import { countries, type Country, type Grade, type Subject } from "@/data/curriculum";
import { lessonContent, type LessonContent, type LessonKey } from "@/data/lesson-content";
import { outlines } from "@/data/outlines";
import { subjectPath } from "./site";

export type Lesson = {
  /** Unit and position in it, e.g. "2-3". */
  id: string;
  number: number;
  title: string;
  href: string;
  /** Null while the lesson is still being prepared. */
  content: LessonContent | null;
};
export type Unit = { number: number; title: string; lessons: Lesson[] };
export type Term = { title: string | null; units: Unit[] };
export type Course = {
  country: Country;
  grade: Grade;
  subject: Subject;
  path: string;
  terms: Term[];
  units: Unit[];
  lessons: Lesson[];
};

const termNames = ["الفصل الدراسي الأول", "الفصل الدراسي الثاني", "الفصل الدراسي الثالث"];

export function findCourse(params: { country: string; grade: string; subject: string }): Course | null {
  const country = countries.find((c) => c.id === params.country);
  const grade = country?.grades.find((g) => g.slug === params.grade);
  const subject = grade?.subjects.find((s) => s.id === params.subject);
  if (!country || !grade || !subject) return null;

  const path = subjectPath(country.id, grade.slug, subject.id);
  const units: Unit[] = (outlines[subject.id][grade.level] ?? []).map((outline, u) => ({
    number: u + 1,
    title: outline.title,
    lessons: outline.lessons.map((entry, l) => {
      const id = `${u + 1}-${l + 1}`;
      const { title, content } = typeof entry === "string" ? { title: entry, content: null } : entry;
      return { id, number: l + 1, title, href: `${path}/${id}`, content: content ? lessonContent[content as LessonKey] : null };
    }),
  }));

  // Earlier terms take the extra unit when the units do not divide evenly.
  const terms: Term[] = [];
  let taken = 0;
  for (let t = 0; t < country.terms; t++) {
    const size = Math.ceil((units.length - taken) / (country.terms - t));
    terms.push({ title: country.terms > 1 ? termNames[t] : null, units: units.slice(taken, taken + size) });
    taken += size;
  }

  return { country, grade, subject, path, terms, units, lessons: units.flatMap((unit) => unit.lessons) };
}

export const allCourses = () =>
  countries.flatMap((country) =>
    country.grades.flatMap((grade) => grade.subjects.map((subject) => ({ country: country.id as string, grade: grade.slug, subject: subject.id as string }))),
  );

/** Arabic counts change the noun: درسان، 3 دروس، 16 درسًا. */
export function count(n: number, [one, two, few, many]: [string, string, string, string]) {
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${n <= 10 ? few : many}`;
}
export const lessonForms: [string, string, string, string] = ["درس واحد", "درسان", "دروس", "درسًا"];
export const unitForms: [string, string, string, string] = ["وحدة واحدة", "وحدتان", "وحدات", "وحدة"];
