"use client";

import { Link, useT } from "@/i18n/client";
import type { CSSProperties } from "react";
import { countries, type Grade, type SubjectArt } from "@/data/curriculum";
import { bookPath, subjectPath } from "@/lib/site";
import { useCurriculum } from "./curriculum-context";
import { Render } from "./render";

const tints: Record<SubjectArt, string> = {
  arabic: "#c9f3de",
  math: "#ffeab0",
  science: "#ffd5ce",
  english: "#ffe3a3",
  social: "#c3ebfd",
  islamic: "#d2f4e2",
  physics: "#cfe2fd",
  chemistry: "#ffd5ce",
  biology: "#c3ebfd",
  digital: "#cfe2fd",
};

/** Splits the flat list of grades back into school stages. */
function byStage(grades: Grade[]) {
  const stages: { label: string; items: { grade: Grade; index: number }[] }[] = [];
  grades.forEach((grade, index) => {
    if (grade.stage || stages.length === 0) stages.push({ label: grade.stage ?? "", items: [] });
    stages[stages.length - 1].items.push({ grade, index });
  });
  return stages;
}

export function Picker() {
  const t = useT();
  const { country, grade, gradeIndex, subject, chooseCountry, chooseGrade, chooseSubject } = useCurriculum();

  return (
    <section id="curriculum" className="picker shell" aria-labelledby="picker-title">
      <div className="picker-top">
        <h2 id="picker-title" className="font-display">
          {t("أين تدرس؟")}
        </h2>
        <div role="radiogroup" aria-labelledby="picker-title" className="segmented">
          {t.all(countries).map((item) => (
            <label key={item.id}>
              <input type="radio" name="country" className="sr-only" checked={item.id === country.id} onChange={() => chooseCountry(item.id)} />
              {item.label}
            </label>
          ))}
        </div>
      </div>
      <div role="radiogroup" aria-label={t("الصف")} className="stages">
        {byStage(country.grades).map((stage) => (
          <div key={stage.items[0].grade.slug} className="stage" style={{ "--n": stage.items.length } as CSSProperties}>
            {stage.label && <span className="stage-label">{stage.label}</span>}
            <div className="stage-grades">
              {stage.items.map(({ grade: item, index }) => (
                <label key={item.slug} className="grade font-display" data-wide={item.mark.length > 2}>
                  <input type="radio" name="grade" className="sr-only" aria-label={item.name} checked={index === gradeIndex} onChange={() => chooseGrade(index)} />
                  {item.mark}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div role="radiogroup" aria-label={t("مواد {name}", { name: grade.name })} className="subjects">
        {grade.subjects.map((item, i) => (
          <label key={`${country.id}-${grade.slug}-${item.id}`} className="subject" style={{ "--tint": tints[item.id], "--i": i } as CSSProperties}>
            <input type="radio" name="subject" className="sr-only" checked={item.id === subject.id} onChange={() => chooseSubject(item.id)} />
            <Render name={item.id} sizes="180px" />
            <span className="font-display" dir="auto">
              {item.name}
            </span>
          </label>
        ))}
      </div>
      <div className="choice">
        <div aria-live="polite">
          <h3 className="font-display">{t.rich("{subject}، {place}", { subject: <bdi>{subject.name}</bdi>, place: grade.name })}</h3>
          <p>{t.rich("من دروس المادة: {sample}", { sample: <bdi>{subject.sample}</bdi> })}</p>
        </div>
        <div className="choice-actions">
          <Link prefetch href={subjectPath(country.id, grade.slug, subject.id)} className="button button-sun">
            {t("شاهد الدروس")}
          </Link>
          <Link href={bookPath(country.id, grade.slug, subject.id)} className="button button-glass">
            {t("اطلب معلّمًا")}
          </Link>
        </div>
      </div>
    </section>
  );
}
