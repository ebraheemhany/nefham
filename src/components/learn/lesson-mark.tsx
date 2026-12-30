"use client";

import { useT } from "@/i18n/client";
import { useProgress } from "@/lib/progress";

/** The circle before a lesson: its number, a play sign when it is ready, a tick once it is solved. */
export function LessonMark({ href, number, ready }: { href: string; number: number; ready: boolean }) {
  const t = useT();
  const { solved, watched } = useProgress()[href] ?? {};
  const state = solved ? "done" : ready ? (watched ? "half" : "ready") : "soon";

  return (
    <span className="mark font-display" data-state={state}>
      {state === "done" ? (
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 13l4.5 4.5L19 7.5" />
        </svg>
      ) : ready ? (
        <svg aria-hidden viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5.2v13.6a1 1 0 001.5.86l11.3-6.8a1 1 0 000-1.72L9.5 4.34A1 1 0 008 5.2z" />
        </svg>
      ) : (
        <span aria-hidden>{number}</span>
      )}
      <span className="sr-only">{{ done: t("أتممته: "), half: t("شاهدت شرحه: "), ready: t("فيه فيديو: "), soon: t("بلا فيديو بعد: ") }[state]}</span>
    </span>
  );
}
