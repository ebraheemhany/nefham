"use client";

import { Link, useT } from "@/i18n/client";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useLayoutEffect, useState } from "react";
import type { SubjectArt } from "@/data/curriculum";
import type { Line } from "@/data/questions";
import { loadWords } from "@/i18n/load";
import { readLine, type RawQuestion } from "@/lib/course-doc";
import { bookPath, DESK } from "@/lib/site";
import { recordRun, type Mode } from "@/lib/study";
import { Climb } from "./climb";
import { QuizResult } from "./quiz-result";
import { QuizRun, type Asked, type Finished } from "./quiz-run";

export type ExamCourse = {
  country: string;
  grade: string;
  gradeName: string;
  subject: SubjectArt;
  subjectName: string;
  path: string;
  units: { number: number; title: string; lessons: { id: string; title: string; href: string; bank: string | null; own: number; size: number | null }[] }[];
};

/** Where the translations of the sample questions are. */
const questionParts: Partial<Record<SubjectArt, "math" | "science">> = { math: "math", science: "science" };
const COUNTS = [5, 10, 20];
const modes: { id: Mode; title: string; text: string }[] = [
  { id: "train", title: "تدريب", text: "ترى الحل بعد كل سؤال، وبلا وقت محدّد." },
  { id: "exam", title: "امتحان", text: "دقيقة لكل سؤال، والنتيجة في النهاية." },
];

/** Reads which lesson the student came from. Alone in its Suspense boundary, so the page stays static. */
function Address({ onRead }: { onRead: (lesson: string | null) => void }) {
  const lesson = useSearchParams().get("lesson");
  useLayoutEffect(() => onRead(lesson), [lesson, onRead]);
  return null;
}

export function Exam({ course }: { course: ExamCourse }) {
  const t = useT();
  const [lesson, setLesson] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("train");
  const [wanted, setWanted] = useState(10);
  const [units, setUnits] = useState(() => course.units.map((unit) => unit.number));
  const [slow, setSlow] = useState(false);
  const [asked, setAsked] = useState<Asked[]>([]);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<Finished | null>(null);
  const [rise, setRise] = useState(0);
  const [trouble, setTrouble] = useState(false);

  const lessons = course.units.flatMap((unit) => unit.lessons.map((item) => ({ ...item, unit: unit.number })));
  const only = lessons.find((item) => item.id === lesson);
  const chosen = only ? [only] : lessons.filter((item) => units.includes(item.unit));
  // Written questions run out: never offer more than there are.
  const most = chosen.reduce((sum, item) => sum + (item.size ?? Infinity), 0);
  const counts = [...COUNTS.filter((item) => item <= most), ...(most > 0 && most < 20 && !COUNTS.includes(most) ? [most] : [])].slice(0, 3);
  const count = counts.includes(wanted) ? wanted : (counts.findLast((item) => item <= wanted) ?? counts[0] ?? 0);
  const running = asked.length > 0 && !result;
  const readLesson = useCallback((id: string | null) => {
    setLesson(id);
    if (id) setWanted(5);
  }, []);

  async function begin() {
    setTrouble(false);
    try {
      const { bankSources, draw } = await import("@/data/questions");
      // The team's own questions join the sample ones where a lesson uses both.
      const written: Record<string, RawQuestion[]> = {};
      if (chosen.some((item) => item.own > 0)) {
        const response = await fetch(`/api/questions/${course.country}/${course.grade}/${course.subject}`);
        if (!response.ok) return setTrouble(true);
        Object.assign(written, await response.json());
      }
      const bank = Object.fromEntries(
        chosen.map((item) => [
          item.id,
          [
            ...bankSources(course.subject, item.bank),
            ...(written[item.id] ?? []).map(({ prompt, options: [right, ...wrong], why, ltr }) => ({
              prompt: readLine(prompt),
              options: [readLine(right), ...wrong.map(readLine)] as [Line, ...Line[]],
              why: readLine(why),
              ltr,
            })),
          ],
        ]),
      );
      const part = questionParts[course.subject];
      const drawn = draw(
        bank,
        chosen.map((item) => item.id),
        count,
        Math.random,
        part ? await loadWords(t.lang, part) : undefined,
      );
      if (drawn.length === 0) return setTrouble(true);
      const byId = new Map(lessons.map((item) => [item.id, item]));
      setAsked(drawn.map((item) => ({ lesson: byId.get(item.lesson)!.href, title: byId.get(item.lesson)!.title, question: item.question })));
      setResult(null);
      setRise(0);
      setRound(round + 1);
      window.scrollTo({ top: 0 });
    } catch {
      setTrouble(true);
    }
  }

  function finish(finished: Finished) {
    const answers = asked.map((item, i) => ({ ...item, right: finished.choices[i] === item.question.answer }));
    recordRun({ subject: course.subjectName, path: course.path, mode, seconds: finished.seconds, answers });
    setRise(answers.filter((answer) => answer.right).length / answers.length);
    setResult(finished);
  }

  const leave = () => {
    setAsked([]);
    setResult(null);
    setRise(0);
  };

  return (
    <Climb subject={course.subject} rise={rise}>
      <Suspense fallback={null}>
        <Address onRead={readLesson} />
      </Suspense>
      <div className="climb-copy">
        <Link prefetch href={only ? only.href : course.path} className="back-link">
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 5l7 7-7 7" />
          </svg>
          <span>{t.rich("{subject}، {place}", { subject: <bdi>{course.subjectName}</bdi>, place: course.gradeName })}</span>
        </Link>
        <h1 className="font-display">{only ? <bdi>{only.title}</bdi> : t("اختبر نفسك")}</h1>
        {!running && !result && (
          <p>{only ? t("أسئلة على هذا الدرس وحده. كل إجابة صحيحة ترفع المنطاد.") : t("اختر الوحدات وعدد الأسئلة. كل إجابة ترفع المنطاد، فإلى أين تصل؟")}</p>
        )}
      </div>
      {result ? (
        <QuizResult asked={asked} result={result} mode={mode} book={(href) => bookPath(course.country, course.grade, course.subject, href.split("/").pop())}>
          <button type="button" className="button button-blue" onClick={begin}>
            {t("أسئلة جديدة")}
          </button>
          <Link href={DESK} className="button button-quiet">
            {t("افتح مكتبي")}
          </Link>
          <button type="button" className="text-link" onClick={leave}>
            {t("غيّر الاختبار")}
          </button>
        </QuizResult>
      ) : running ? (
        <QuizRun key={round} asked={asked} mode={mode} limit={mode === "exam" ? asked.length * (slow ? 90 : 60) : undefined} onRise={setRise} onFinish={finish} />
      ) : (
        <form
          className="quiz-panel quiz-setup"
          onSubmit={(event) => {
            event.preventDefault();
            void begin();
          }}
        >
          <fieldset>
            <legend className="font-display">{t("كيف تريد أن تحل؟")}</legend>
            <div className="quiz-modes">
              {t.all(modes).map((item) => (
                <label key={item.id}>
                  <input type="radio" name="mode" className="sr-only" checked={mode === item.id} onChange={() => setMode(item.id)} />
                  <strong className="font-display">{item.title}</strong>
                  <span>{item.text}</span>
                </label>
              ))}
            </div>
            {mode === "exam" && (
              <label className="quiz-check">
                <input type="checkbox" checked={slow} onChange={(event) => setSlow(event.target.checked)} />
                {t("أحتاج إلى وقت أطول: دقيقة ونصف لكل سؤال")}
              </label>
            )}
          </fieldset>
          {!only && (
            <fieldset>
              <legend className="font-display">{t("أي وحدات؟")}</legend>
              <div className="quiz-units">
                {course.units.map((unit) => (
                  <label key={unit.number} className="quiz-check">
                    <input
                      type="checkbox"
                      checked={units.includes(unit.number)}
                      onChange={(event) => setUnits(event.target.checked ? [...units, unit.number] : units.filter((number) => number !== unit.number))}
                    />
                    <bdi>{unit.title}</bdi>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <fieldset>
            <legend className="font-display">{t("كم سؤالًا؟")}</legend>
            <div className="quiz-counts">
              {counts.map((item) => (
                <label key={item}>
                  <input type="radio" name="count" className="sr-only" checked={count === item} onChange={() => setWanted(item)} />
                  {item}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <button type="submit" className="button button-blue quiz-start" disabled={!only && units.length === 0}>
              {t("ابدأ")}
            </button>
            <p role="alert" className="quiz-trouble">
              {trouble && t("لم نتمكن من تحميل الأسئلة. تأكد من الاتصال ثم اضغط «ابدأ».")}
              {!only && units.length === 0 && t("اختر وحدة واحدة على الأقل.")}
            </p>
          </div>
        </form>
      )}
    </Climb>
  );
}
