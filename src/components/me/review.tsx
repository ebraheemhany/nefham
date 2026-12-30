"use client";

import { Link, useT } from "@/i18n/client";
import { useState } from "react";
import { Climb } from "@/components/quiz/climb";
import { QuizResult } from "@/components/quiz/quiz-result";
import { QuizRun, type Asked, type Finished } from "@/components/quiz/quiz-run";
import type { SubjectArt } from "@/data/curriculum";
import { dayLabel, isoDay } from "@/lib/dates";
import { DESK } from "@/lib/site";
import { useInBrowser } from "@/lib/store";
import { openMistakes, recordRun, useStudy } from "@/lib/study";

const AT_ONCE = 10;
const subjectOf = (lesson: string | undefined) => (lesson?.startsWith("/skills/") ? "english" : (lesson?.split("/")[4] ?? "math")) as SubjectArt;

/** Brings back earlier mistakes on their day. */
export function Review() {
  const t = useT();
  const mistakes = openMistakes(useStudy());
  const ready = useInBrowser();
  const [asked, setAsked] = useState<Asked[]>([]);
  const [result, setResult] = useState<Finished | null>(null);
  const [rise, setRise] = useState(0);
  const [round, setRound] = useState(0);

  const today = ready ? isoDay(new Date()) : "";
  const due = mistakes.filter((mistake) => mistake.due <= today);
  const next = mistakes
    .map((mistake) => mistake.due)
    .filter((day) => day > today)
    .sort()[0];
  const running = asked.length > 0 && !result;

  async function begin() {
    const { reshuffle } = await import("@/data/questions");
    setAsked(due.slice(0, AT_ONCE).map(({ lesson, title, question }) => ({ lesson, title, question: reshuffle(question) })));
    setResult(null);
    setRise(0);
    setRound(round + 1);
    window.scrollTo({ top: 0 });
  }

  function finish(finished: Finished) {
    const answers = asked.map((item, i) => ({ ...item, right: finished.choices[i] === item.question.answer }));
    recordRun({ subject: "مراجعة الأخطاء", path: `${DESK}/review`, mode: "review", seconds: finished.seconds, answers });
    setRise(answers.filter((answer) => answer.right).length / answers.length);
    setResult(finished);
  }

  return (
    <Climb subject={subjectOf(asked[0]?.lesson ?? due[0]?.lesson)} rise={rise}>
      <div className="climb-copy">
        <Link href={DESK} className="back-link">
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 5l7 7-7 7" />
          </svg>
          {t("مكتبي")}
        </Link>
        <h1 className="font-display">{t("مراجعة أخطائك")}</h1>
      </div>
      {result ? (
        <QuizResult asked={asked} result={result} mode="review">
          {due.length > 0 && (
            <button type="button" className="button button-blue" onClick={begin}>
              {t("أكمل المراجعة")}
            </button>
          )}
          <Link href={DESK} className={`button ${due.length > 0 ? "button-quiet" : "button-blue"}`}>
            {t("ارجع إلى مكتبي")}
          </Link>
        </QuizResult>
      ) : running ? (
        <QuizRun key={round} asked={asked} mode="review" onRise={setRise} onFinish={finish} />
      ) : (
        <div className="quiz-panel quiz-ready">
          {!ready ? null : due.length > 0 ? (
            <>
              <p>{t("كل سؤال أخطأت فيه يعود بعد يوم، ثم بعد 3 أيام، ثم بعد أسبوع. أجب عنه صحيحًا في المرات الثلاث، فيخرج من القائمة.")}</p>
              <button type="button" className="button button-blue quiz-start" onClick={begin}>
                {t("ابدأ المراجعة")}
              </button>
            </>
          ) : (
            <>
              <p>
                {next
                  ? t("لا أخطاء للمراجعة اليوم. موعدك القادم {day}.", { day: dayLabel(next, t.lang) })
                  : t("ليس عندك أخطاء محفوظة. حين تخطئ في اختبار، نحفظ السؤال هنا ونعيده عليك في وقته.")}
              </p>
              <Link href={DESK} className="button button-blue quiz-start">
                {t("ارجع إلى مكتبي")}
              </Link>
            </>
          )}
        </div>
      )}
    </Climb>
  );
}
