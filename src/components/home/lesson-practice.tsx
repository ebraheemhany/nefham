"use client";

import Image from "next/image";
import { Link, useT } from "@/i18n/client";
import { useState, type CSSProperties } from "react";
import type { Exercise } from "@/data/lesson-content";
import { discSlices } from "./disc-slices";
import { Fraction } from "./fraction";
import { Render } from "./render";

const SLICES = discSlices.length;
const empty = () => Array<boolean>(SLICES).fill(false);

type Props = {
  exercises: Exercise[];
  /** Where the visitor goes after the last exercise. */
  next: { href: string; label: string; text: string };
  /** Disc beside the question instead of under it. */
  wide?: boolean;
  onFinish: () => void;
};

export function LessonPractice({ exercises, next, wide, onFinish }: Props) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [filled, setFilled] = useState(empty);
  const [state, setState] = useState<"idle" | "wrong" | "right">("idle");
  const [finished, setFinished] = useState(false);

  const exercise = exercises[index];
  const count = filled.filter(Boolean).length;
  const right = state === "right";
  const last = index === exercises.length - 1;

  function toggle(slice: number) {
    if (right) return;
    setState("idle");
    setFilled(filled.map((on, i) => (i === slice ? !on : on)));
  }

  function submit() {
    if (!right) return setState(count === exercise.answer ? "right" : "wrong");
    if (last) {
      setFinished(true);
      return onFinish();
    }
    setIndex(index + 1);
    setFilled(empty());
    setState("idle");
  }

  function restart() {
    setIndex(0);
    setFilled(empty());
    setState("idle");
    setFinished(false);
  }

  if (finished) {
    return (
      <div id="practice" className="practice practice-done" data-wide={wide} role="status">
        <Render name="medal" sizes="240px" />
        <h3 className="font-display">{t("فهمت الدرس")}</h3>
        <p>{t("حللت كل التمارين. {text}", { text: next.text })}</p>
        <Link href={next.href} className="button button-blue">
          {next.label}
        </Link>
        <button type="button" className="text-link" onClick={restart}>
          {t("أعد التمارين")}
        </button>
      </div>
    );
  }

  return (
    <div id="practice" className="practice" data-wide={wide}>
      <div className="practice-top">
        <h3 className="font-display">{t("أكمل الناتج")}</h3>
        <p>{t("التمرين {index} من {exercises}", { index: index + 1, exercises: exercises.length })}</p>
        <span aria-hidden className="practice-steps">
          {exercises.map((item, i) => (
            <i key={item.spoken} data-on={i < index || (i === index && right)} />
          ))}
        </span>
      </div>
      <p className="equation font-display">
        <span className="sr-only">{exercise.spoken}</span>
        <span aria-hidden>
          <Fraction top={exercise.first[0]} bottom={exercise.first[1]} />
          <b>+</b>
          <Fraction top={exercise.second[0]} bottom={exercise.second[1]} />
          <b>=</b>
          <span className="equation-answer" data-state={state}>
            <Fraction top={count || t("؟")} bottom={SLICES} />
          </span>
        </span>
      </p>
      <div className="disc" role="group" aria-label={t("قرص من {SLICES} قطع، الموجود عليه {count}", { SLICES, count })} data-state={state}>
        <Image src="/lesson/disc.webp" alt="" width={960} height={826} sizes="(min-width: 64rem) 420px, 90vw" draggable={false} />
        {discSlices.map(({ left, top, width, size, depth }, i) => (
          <Image
            key={i}
            src={`/lesson/slice-${i}.webp`}
            alt=""
            width={size[0]}
            height={size[1]}
            unoptimized
            draggable={false}
            className="disc-slice"
            data-on={filled[i]}
            style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, zIndex: depth, "--i": i } as CSSProperties}
          />
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {discSlices.map(({ outline }, i) => (
            <polygon
              key={i}
              points={outline}
              role="checkbox"
              aria-checked={filled[i]}
              aria-disabled={right}
              aria-label={t("القطعة {i} من {SLICES}", { i: i + 1, SLICES })}
              tabIndex={0}
              onClick={() => toggle(i)}
              onKeyDown={(event) => {
                if (event.key === " " || event.key === "Enter") {
                  event.preventDefault();
                  toggle(i);
                }
              }}
            />
          ))}
        </svg>
      </div>
      <p aria-live="polite" className="practice-feedback" data-state={state}>
        {state === "idle" && t("اضغط على القطع لتضع الناتج على القرص.")}
        {state === "wrong" && exercise.hint}
        {right && exercise.reason}
      </p>
      <button type="button" className="button button-blue" disabled={count === 0} onClick={submit}>
        {!right ? t("تحقّق من الحل") : last ? t("أنهِ الدرس") : t("التمرين التالي")}
      </button>
    </div>
  );
}
