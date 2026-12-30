"use client";

import { Link, useT } from "@/i18n/client";
import { useEffect, useRef, type ReactNode } from "react";
import type { Forms, T } from "@/i18n/t";
import type { Mode } from "@/lib/study";
import { QuizLine, tongueOf } from "./line";
import type { Asked, Finished } from "./quiz-run";

const minuteForms: Forms = { ar: ["دقيقة", "دقيقتين", "دقائق", "دقيقة"], en: ["minute", "minutes"], fr: ["minute", "minutes"], de: ["Minute", "Minuten"] };
const secondForms: Forms = { ar: ["ثانية", "ثانيتين", "ثوانٍ", "ثانية"], en: ["second", "seconds"], fr: ["seconde", "secondes"], de: ["Sekunde", "Sekunden"] };
const spent = (seconds: number, t: T) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  const words = [minutes && t.count(minutes, minuteForms), rest && t.count(rest, secondForms)];
  return words.filter(Boolean).join(t(" و")) || t("أقل من ثانية");
};

type Props = { asked: Asked[]; result: Finished; mode: Mode; book?: (lesson: string) => string; children: ReactNode };

/** The score, where the marks were lost, and the way back to those lessons. */
export function QuizResult({ asked, result, mode, book, children }: Props) {
  const t = useT();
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
        {t.rich("{right} من {asked}", { right: <strong>{right}</strong>, asked: asked.length })}
      </h2>
      <p className="quiz-lead">
        {mode === "exam" && `${t("أنهيت الامتحان في {spent}.", { spent: spent(result.seconds, t) })} `}
        {weakest ? <>{t.rich("ابدأ المراجعة بدرس «{title}».", { title: <bdi>{weakest.title}</bdi> })}</> : t("أجبت عن كل الأسئلة إجابة صحيحة.")}
      </p>
      <div className="quiz-actions">
        {children}
        {weakest && book && (
          <Link href={book(weakest.lesson)} className="button button-quiet">
            {t("اطلب معلّمًا يشرحه")}
          </Link>
        )}
      </div>
      <h3 className="font-display">{t("نتيجتك في كل درس")}</h3>
      <ul className="quiz-lessons">
        {lessons.map((item) => (
          <li key={item.lesson}>
            <Link prefetch={false} href={item.lesson}>
              <bdi>{item.title}</bdi>
              <span>{t("{right} من {total}", { right: item.right, total: item.total })}</span>
              <meter aria-hidden min={0} max={item.total} value={item.right} low={item.total * 0.5} high={item.total * 0.79} optimum={item.total} />
            </Link>
          </li>
        ))}
      </ul>
      {missed.length > 0 && (
        <>
          <h3 className="font-display">{t("أخطاؤك وحلّها")}</h3>
          <p className="quiz-note">{mode === "review" ? t("ستعود إليك غدًا.") : t("حفظناها لك، وستعود إليك في المراجعة غدًا.")}</p>
          <ol className="quiz-missed">
            {missed.map(({ question, choice, i }) => (
              <li key={i} {...tongueOf(question)}>
                <p className="quiz-missed-prompt">
                  <QuizLine line={question.prompt} />
                </p>
                <dl>
                  <div data-kind="wrong">
                    <dt lang={t.lang}>{t("إجابتك")}</dt>
                    <dd>{choice === null ? <span lang={t.lang}>{t("لم تُجب")}</span> : <QuizLine line={question.options[choice]} />}</dd>
                  </div>
                  <div data-kind="right">
                    <dt lang={t.lang}>{t("الصواب")}</dt>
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
