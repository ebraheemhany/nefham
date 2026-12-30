"use client";

import { useT } from "@/i18n/client";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import type { Question } from "@/data/questions";
import { speak } from "@/lib/skills/speech";
import type { Mode } from "@/lib/study";
import { QuizLine, tongueOf } from "./line";

export type Asked = { lesson: string; title: string; question: Question };
export type Finished = { choices: (number | null)[]; seconds: number };

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

type Props = {
  asked: Asked[];
  mode: Mode;
  /** Seconds allowed. Only exams have a limit. */
  limit?: number;
  /** Told after every answer, so that the balloon can climb. */
  onRise: (rise: number) => void;
  onFinish: (result: Finished) => void;
};

/** One question at a time. Practice shows the answer at once; an exam keeps it for the end. */
export function QuizRun({ asked, mode, limit, onRise, onFinish }: Props) {
  const t = useT();
  const exam = mode === "exam";
  const [index, setIndex] = useState(0);
  const [choices, setChoices] = useState<(number | null)[]>(() => asked.map(() => null));
  const [checked, setChecked] = useState(false);
  const [now, setNow] = useState(0);
  const [asking, setAsking] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const started = useRef(0);
  const finish = useRef(() => {});

  const { question } = asked[index];
  const choice = choices[index];
  const right = choice === question.answer;
  const last = index === asked.length - 1;
  const empty = choices.filter((item) => item === null).length;
  const left = limit ? Math.max(0, limit - now) : 0;

  useEffect(() => {
    finish.current = () => onFinish({ choices, seconds: Math.round((Date.now() - started.current) / 1000) });
  });

  useEffect(() => {
    started.current = Date.now();
    const timer = window.setInterval(() => {
      const passed = Math.floor((Date.now() - started.current) / 1000);
      setNow(passed);
      if (limit && passed >= limit) {
        window.clearInterval(timer);
        finish.current();
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [limit]);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [index]);

  // The student has pressed a button to get here, so the browser lets the page speak.
  const say = question.say;
  const tongue = tongueOf(question);
  useEffect(() => {
    if (say) speak(say.text, say.lang);
  }, [say]);

  function choose(option: number) {
    if (checked) return;
    const next = choices.map((item, i) => (i === index ? option : item));
    setChoices(next);
    setAsking(false);
    if (exam) onRise(next.filter((item) => item !== null).length / asked.length);
  }

  function go(to: number) {
    setIndex(to);
    setChecked(false);
    setAsking(false);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (exam) {
      if (!last) return go(index + 1);
      if (empty > 0 && !asking) return setAsking(true);
      return finish.current();
    }
    if (!checked) {
      if (choice === null) return;
      setChecked(true);
      if (question.after) speak(question.after.text, question.after.lang);
      onRise(choices.filter((item, i) => item === asked[i].question.answer).length / asked.length);
      return;
    }
    if (last) return finish.current();
    go(index + 1);
  }

  return (
    <form className="quiz-panel" onSubmit={submit}>
      <div className="quiz-top">
        <h2 ref={heading} tabIndex={-1}>
          {t("السؤال {i}", { i: index + 1 })} <span>{t("من {asked}", { asked: asked.length })}</span>
        </h2>
        {limit && (
          <p role="timer" className="quiz-clock font-display" data-low={left <= 60}>
            <span className="sr-only">{t("الوقت المتبقي")}</span>{" "}
            {clock(left)}
          </p>
        )}
      </div>
      <p className="sr-only" aria-live="assertive">
        {limit && left <= 60 && left > 55 ? t("بقيت دقيقة واحدة.") : ""}
      </p>
      {/* In an exam these also move between questions. */}
      <ol className="quiz-steps" style={{ "--n": Math.min(10, asked.length) } as CSSProperties}>
        {asked.map((item, i) => {
          const done = choices[i] !== null && (exam || i < index || checked);
          const state = !done ? "open" : exam ? "answered" : choices[i] === item.question.answer ? "right" : "wrong";
          return (
            <li key={i} data-state={state} data-current={i === index}>
              {exam && (
                <button
                  type="button"
                  aria-label={done ? t("السؤال {i}، أجبت عنه", { i: i + 1 }) : t("السؤال {i}", { i: i + 1 })}
                  aria-current={i === index ? "step" : undefined}
                  onClick={() => go(i)}
                />
              )}
            </li>
          );
        })}
      </ol>
      <fieldset key={index} {...tongue} className="quiz-question">
        <legend className="font-display">
          <QuizLine line={question.prompt} />
        </legend>
        {say && (
          <button type="button" className="button button-quiet quiz-say" onClick={() => speak(say.text, say.lang)}>
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9.2a4 4 0 010 5.6M18 6.8a7.4 7.4 0 010 10.4" />
            </svg>
            {t("اسمعها مرة أخرى")}
          </button>
        )}
        {question.table && (
          <div className="quiz-table">
            <table>
              <tbody>
                {question.table.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) =>
                      r === 0 || c === 0 ? (
                        <th key={c} scope={r === 0 ? "col" : "row"}>
                          {cell}
                        </th>
                      ) : (
                        <td key={c}>{cell}</td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="quiz-options">
          {question.options.map((option, i) => (
            <label key={i} data-state={checked ? (i === question.answer ? "right" : i === choice ? "wrong" : "off") : undefined}>
              <input type="radio" name={`question-${index}`} checked={choice === i} disabled={checked && i !== choice} onChange={() => choose(i)} />
              <i aria-hidden />
              <span>
                <QuizLine line={option} />
              </span>
              {checked && i === question.answer && <span className="sr-only">{t("، الإجابة الصحيحة")}</span>}
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" className="quiz-why" data-state={!checked ? "none" : right ? "right" : "wrong"}>
        {checked && (
          <>
            <strong className="font-display">{right ? t("إجابة صحيحة") : t("ليست هذه الإجابة")}</strong>
            <p {...tongue}>
              <QuizLine line={question.why} />
            </p>
          </>
        )}
        {asking && (
          <p>{`${empty === 1 ? t("بقي سؤال واحد بلا إجابة.") : empty === 2 ? t("بقي سؤالان بلا إجابة.") : t("بقيت أسئلة بلا إجابة عددها {empty}.", { empty })} ${t("هل تنهي الامتحان الآن؟")}`}</p>
        )}
      </div>
      <div className="quiz-go">
        <button type="submit" className="button button-blue" disabled={!exam && choice === null}>
          {exam
            ? !last
              ? t("التالي")
              : asking
                ? t("نعم، أنهِ الامتحان")
                : t("أنهِ الامتحان")
            : !checked
              ? t("تحقّق من الإجابة")
              : last
                ? t("اعرض النتيجة")
                : t("السؤال التالي")}
        </button>
        {exam && index > 0 && (
          <button type="button" className="button button-quiet" onClick={() => go(index - 1)}>
            {t("السابق")}
          </button>
        )}
      </div>
    </form>
  );
}
