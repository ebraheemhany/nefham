/** Turns an address such as /learn/eg/6/math into the subject, its terms and its lessons. */
import { countries, type Country, type Grade, type Subject } from "@/data/curriculum";
import { lessonContent, type LessonContent, type LessonKey } from "@/data/lesson-content";
import { sampleCourse, type Published } from "./course-doc";
import { subjectPath } from "./site";

export type Lesson = {
  /** Its lasting address inside the subject, e.g. "2-3". */
  id: string;
  /** Its place in the unit today. */
  number: number;
  title: string;
  href: string;
  /** An interactive lesson written in code. */
  content: LessonContent | null;
  youtube: string | null;
  notes: string;
  /** Sample questions it may use, or null. */
  bank: string | null;
  /** How many questions the team wrote for it. */
  own: number;
};
export type Unit = { number: number; title: string; lessons: Lesson[] };
export type Term = { title: string | null; units: Unit[] };
export type Course = {
  country: Country;
  grade: Grade;
  subject: Subject;
  path: string;
  /** Shown from the sample outlines, because the team has not published this subject. */
  sample: boolean;
  terms: Term[];
  units: Unit[];
  lessons: Lesson[];
};
export type CourseParams = { country: string; grade: string; subject: string };

const termNames = ["الفصل الدراسي الأول", "الفصل الدراسي الثاني", "الفصل الدراسي الثالث"];
export const hasVideo = (lesson: Lesson) => lesson.content !== null || lesson.youtube !== null;
export const hasQuestions = (lesson: Lesson) => lesson.bank !== null || lesson.own > 0;
/** The key a subject is stored under: "eg/6/math". */
export const courseKey = ({ country, grade, subject }: CourseParams) => `${country}/${grade}/${subject}`;

export function findPlace(params: CourseParams) {
  const country = countries.find((c) => c.id === params.country);
  const grade = country?.grades.find((g) => g.slug === params.grade);
  const subject = grade?.subjects.find((s) => s.id === params.subject);
  return country && grade && subject ? { country, grade, subject } : null;
}

/** Give it what the team published, when there is something. On the server, use getCourse instead. */
export function findCourse(params: CourseParams, published?: Published | null): Course | null {
  const place = findPlace(params);
  if (!place) return null;
  const { country, grade, subject } = place;
  const path = subjectPath(country.id, grade.slug, subject.id);
  const doc = published?.doc ?? sampleCourse(subject.id, grade.level, country.terms);

  const units = doc.units
    .filter((unit) => unit.lessons.length > 0)
    .map((unit, u) => ({
      term: Math.min(unit.term, country.terms),
      number: u + 1,
      title: unit.title,
      lessons: unit.lessons.map(
        (lesson, l): Lesson => ({
          id: lesson.key,
          number: l + 1,
          title: lesson.title,
          href: `${path}/${lesson.key}`,
          content: lesson.content && lesson.content in lessonContent ? lessonContent[lesson.content as LessonKey] : null,
          youtube: lesson.youtube,
          notes: lesson.notes,
          bank: lesson.bank,
          own: published?.own[lesson.key] ?? 0,
        }),
      ),
    }));
  const terms = Array.from({ length: country.terms }, (_, t) => ({
    title: country.terms > 1 ? termNames[t] : null,
    units: units.filter((unit) => unit.term === t + 1),
  })).filter((term) => term.units.length > 0);

  // Numbered in the order the page shows them, term by term.
  const ordered = terms.flatMap((term) => term.units);
  ordered.forEach((unit, i) => (unit.number = i + 1));
  return { country, grade, subject, path, sample: !published, terms, units: ordered, lessons: ordered.flatMap((unit) => unit.lessons) };
}

export const allCourses = () =>
  countries.flatMap((country) =>
    country.grades.flatMap((grade) => grade.subjects.map((subject) => ({ country: country.id as string, grade: grade.slug, subject: subject.id as string }))),
  );

/** Arabic counts change the noun: درسان، 3 دروس، 16 درسًا. */
export function count(n: number, [one, two, few, many]: [string, string, string, string]) {
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`;
}
export const lessonForms: [string, string, string, string] = ["درس واحد", "درسان", "دروس", "درسًا"];
export const unitForms: [string, string, string, string] = ["وحدة واحدة", "وحدتان", "وحدات", "وحدة"];
export const questionForms: [string, string, string, string] = ["سؤال واحد", "سؤالان", "أسئلة", "سؤالًا"];
