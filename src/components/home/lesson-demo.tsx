"use client";

import { useT } from "@/i18n/client";
import { useState } from "react";
import { lessonContent } from "@/data/lesson-content";
import { LessonPlayer } from "./lesson-player";
import { LessonPractice } from "./lesson-practice";
import { Render } from "./render";

function Step({ number, done, active, children }: { number: number; done: boolean; active: boolean; children: string }) {
  const t = useT();
  return (
    <li data-state={done ? "done" : active ? "active" : "next"} aria-current={active ? "step" : undefined}>
      <span aria-hidden className="font-display">
        {done ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13l4.5 4.5L19 7.5" />
          </svg>
        ) : (
          number
        )}
      </span>
      {children}
      {done && <span className="sr-only">{t("، تم")}</span>}
    </li>
  );
}

export function LessonDemo() {
  const t = useT();
  const lesson = t.all(lessonContent.fractions);
  const [watched, setWatched] = useState(false);
  const [solved, setSolved] = useState(false);

  return (
    <section id="lesson" className="section" aria-labelledby="lesson-title">
      <div className="shell">
        <h2 id="lesson-title" className="section-title font-display">
          {t("شاهد الشرح، ثم جرّبه بنفسك")}
        </h2>
        <p className="section-lead">{t("هكذا يسير الدرس على نفهم: شرح قصير تراه بعينك، ثم تمارين تحلّها بيدك.")}</p>
        <div className="workspace">
          <header className="workspace-top">
            <Render name="math" sizes="80px" />
            <div>
              <h3 className="font-display">{t("جمع الكسور")}</h3>
              <p>{t("الرياضيات، المرحلة الابتدائية")}</p>
            </div>
            <ol aria-label={t("خطوات الدرس")}>
              <Step number={1} done={watched} active={!watched}>
                {t("شاهد الشرح")}
              </Step>
              <Step number={2} done={solved} active={watched && !solved}>
                {t("حلّ التمارين")}
              </Step>
            </ol>
          </header>
          <div className="workspace-body">
            <LessonPlayer lesson={lesson} onFinish={() => setWatched(true)} />
            <LessonPractice
              exercises={lesson.exercises}
              next={{ href: "/#curriculum", label: t("اختر صفّك"), text: t("اختر صفّك لترى دروس منهجك.") }}
              onFinish={() => setSolved(true)}
            />
          </div>
          <div className="workspace-help">
            <Render name="headset" sizes="110px" />
            <p>
              <strong className="font-display">{t("ما زال صعبًا؟")}</strong> {t("معلّم الرياضيات يشرحه لك في حصة مباشرة.")}
            </p>
            <a href="#tutor" className="button button-small button-navy">
              {t("اسأل معلّمًا")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
