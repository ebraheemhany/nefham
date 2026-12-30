"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import type { Mode } from "@/lib/study";
import { QuizLine } from "./line";
import type { Asked, Finished } from "./quiz-run";

const spent = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  const words = [minutes && (minutes === 1 ? "دقيقة" : minutes === 2 ? "دقيقتين" : `${minutes} ${minutes <= 10 ? "دقائق" : "دقيقة"}`), rest && (rest === 1 ? "ثانية" : rest === 2 ? "ثانيتين" : `${rest} ${rest <= 10 ? "ثوانٍ" : "ثانية"}`)];
  return words.filter(Boolean).join(" و") || "أقل من ثانية";
};

type Props = { asked: Asked[]; result: Finished; mode: Mode; book?: (lesson: string) => string; children: ReactNode };

/** The score, where the marks were lost, and the way back to those lessons. */
export function QuizResult({ asked, result, mode, book, children }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, []);

  const isRight = (i: number) => result.choices[i] === asked[i].question.answer;
  const right = asked.filter((_, i) => isRight(i)).length;
  const lessons = [...new Set(asked.map((item) => item.lesson))]
    .map((lesson) => {
      const own = asked.map((item, i) => ({ item, right: isRight(i) })).filter(({ item }) => item.lesson === lesson);
      return { lesson, title: own[0].item.title, right: own.filter((entry) => entry.right).length, total: own.length };
    })
    .sort((a, b) => a.right / a.total - b.right / b.total);
  const weakest = lessons[0].right < lessons[0].total ? lessons[0] : null;
  const missed = asked.map((item, i) => ({ ...item, choice: result.choices[i], i })).filter(({ i }) => !isRight(i));

  return (
    <section className="quiz-panel quiz-result" aria-labelledby="quiz-score">
      <h2 id="quiz-score" ref={heading} tabIndex={-1} className="font-display">
        <strong>{right}</strong> من {asked.length}
      </h2>
      <p className="quiz-lead">
        {mode === "exam" && `أنهيت الامتحان في ${spent(result.seconds)}. `}
        {weakest ? (
          <>
            ابدأ المراجعة بدرس «<bdi>{weakest.title}</bdi>».
          </>
        ) : (
          "أجبت عن كل الأسئلة إجابة صحيحة."
        )}
      </p>

      <div className="quiz-actions">
        {children}
        {weakest && book && (
          <Link href={book(weakest.lesson)} className="button button-quiet">
            اطلب معلّمًا يشرحه
          </Link>
        )}
      </div>

      <h3 className="font-display">نتيجتك في كل درس</h3>
      <ul className="quiz-lessons">
        {lessons.map((item) => (
          <li key={item.lesson}>
            <Link prefetch={false} href={item.lesson}>
              <bdi>{item.title}</bdi>
              <span>
                {item.right} من {item.total}
              </span>
              <meter aria-hidden min={0} max={item.total} value={item.right} low={item.total * 0.5} high={item.total * 0.79} optimum={item.total} />
            </Link>
          </li>
        ))}
      </ul>

      {missed.length > 0 && (
        <>
          <h3 className="font-display">أخطاؤك وحلّها</h3>
          <p className="quiz-note">{mode === "review" ? "ستعود إليك غدًا." : "حفظناها لك، وستعود إليك في المراجعة غدًا."}</p>
          <ol className="quiz-missed">
            {missed.map(({ question, choice, i }) => (
              <li key={i} dir={question.ltr ? "ltr" : undefined} lang={question.ltr ? "en" : undefined}>
                <p className="quiz-missed-prompt">
                  <QuizLine line={question.prompt} />
                </p>
                <dl>
                  <div data-kind="wrong">
                    <dt lang="ar">إجابتك</dt>
                    <dd>{choice === null ? <span lang="ar">لم تُجب</span> : <QuizLine line={question.options[choice]} />}</dd>
                  </div>
                  <div data-kind="right">
                    <dt lang="ar">الصواب</dt>
                    <dd>
                      <QuizLine line={question.options[question.answer]} />
                    </dd>
                  </div>
                </dl>
                <p>
                  <QuizLine line={question.why} />
                </p>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
