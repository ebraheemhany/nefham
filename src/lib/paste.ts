/** Reads what people paste from Excel, Google Sheets or a plain list. */
import { LIMITS, newLesson, nextLessonKey, nextUnitKey, repairQuestion, type CourseDoc, type RawQuestion } from "./course-doc";

/** Rows and cells of a copied sheet. Cells that hold line breaks arrive in quotes. */
export function readSheet(text: string): string[][] {
  const rows: string[][] = [[]];
  let cell = "";
  let quoted = false;
  const source = text.replace(/\r\n?/g, "\n");
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') cell += source[++i];
      else if (char === '"') quoted = false;
      else cell += char === "\n" ? " " : char;
    } else if (char === '"' && cell === "") quoted = true;
    else if (char === "\t" || char === "\n") {
      rows[rows.length - 1].push(cell.trim());
      cell = "";
      if (char === "\n") rows.push([]);
    } else cell += char;
  }
  rows[rows.length - 1].push(cell.trim());
  return rows.filter((row) => row.some(Boolean));
}

/**
 * A whole subject at once: two columns, unit then lesson, or a list where a line that starts
 * with # is a unit and the lines after it are its lessons.
 */
export function addOutline(doc: CourseDoc, text: string, term: number): { doc: CourseDoc; units: number; lessons: number; left: number } {
  const next: CourseDoc = structuredClone(doc);
  let units = 0;
  let lessons = 0;
  let left = 0;
  let current = next.units.at(-1);
  const open = (title: string) => {
    current = next.units.find((unit) => unit.title === title && unit.term === term);
    if (current) return;
    if (next.units.length >= LIMITS.units) return void left++;
    current = { key: nextUnitKey(next), term, title: title.slice(0, LIMITS.title), lessons: [] };
    next.units.push(current);
    units++;
  };
  const put = (title: string) => {
    if (!current || current.lessons.length >= LIMITS.lessons) return void left++;
    current.lessons.push(newLesson(nextLessonKey(next, current.key), title.slice(0, LIMITS.title)));
    lessons++;
  };
  for (const cells of readSheet(text)) {
    const [first, second] = cells;
    if (cells.length > 1) {
      // A merged unit cell is empty on the rows below it.
      if (first) open(first);
      if (second) put(second);
    } else if (first.startsWith("#")) open(first.replace(/^#+\s*/, ""));
    else {
      if (!current) open("الوحدة الأولى");
      put(first.replace(/^[-•*]\s+/, ""));
    }
  }
  return { doc: next, units, lessons, left };
}

/** One question on each row: question, right answer, up to three wrong ones, then the explanation. */
export function readQuestions(text: string): { questions: RawQuestion[]; bad: number[] } {
  const questions: RawQuestion[] = [];
  const bad: number[] = [];
  readSheet(text).forEach((cells, i) => {
    const [prompt, right, ...rest] = cells;
    const why = rest.length > 3 ? rest[3] : "";
    const question = repairQuestion({ prompt, options: [right, ...rest.slice(0, 3)], why, ltr: !/[\u0600-\u06FF]/.test(prompt ?? "") && /[A-Za-z]{2}/.test(prompt ?? "") });
    if (question && right) questions.push(question);
    else bad.push(i + 1);
  });
  return { questions, bad };
}
