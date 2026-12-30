"use client";

import { Link, useT } from "@/i18n/client";
import { bookPath } from "@/lib/site";
import { useCurriculum } from "./curriculum-context";
import { Fraction } from "./fraction";
import { Render } from "./render";

export function Tutor() {
  const t = useT();
  const { country, subject, grade } = useCurriculum();

  return (
    <section id="tutor" className="tutor" aria-labelledby="tutor-title">
      <div className="shell tutor-panel sky">
        <div className="tutor-copy">
          <h2 id="tutor-title" className="section-title font-display">
            {t("معلّم يشرح لك وحدك")}
          </h2>
          <p className="section-lead">{t("حصة مباشرة بينك وبين المعلّم على سبورة واحدة. يرى أين تعثّرت، ويبدأ من هناك.")}</p>
          <p className="tutor-pick" aria-live="polite">
            <strong className="font-display">{t.rich("{subject}، {place}", { subject: <bdi>{subject.name}</bdi>, place: grade.name })}</strong>
            <a href="#curriculum" className="text-link">
              {t("غيّر المادة أو الصف")}
            </a>
          </p>
          <Link href={bookPath(country.id, grade.slug, subject.id)} className="button button-sun">
            {t("احجز حصة")}
          </Link>
        </div>
        <figure className="board">
          <Render name="headset" sizes="260px" className="board-headset drift" />
          <div aria-hidden className="board-line font-display">
            <Fraction top={1} bottom={2} />
            <b>+</b>
            <Fraction top={1} bottom={4} />
            <b>=</b>
            <span className="board-wrong">
              <Fraction top={2} bottom={6} />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M12 84C36 62 62 38 90 12" />
              </svg>
            </span>
          </div>
          <p aria-hidden className="board-note">
            {t("وحّد المقامات أولًا")}
            <span className="cursor cursor-teacher">{t("المعلّم")}</span>
          </p>
          <div aria-hidden className="board-line font-display">
            <Fraction top={2} bottom={4} />
            <b>+</b>
            <Fraction top={1} bottom={4} />
            <b>=</b>
            <span className="board-right">
              <Fraction top={3} bottom={4} />
              <span className="cursor cursor-student">{t("أنت")}</span>
            </span>
          </div>
          <figcaption className="sr-only">
            {t("مثال من سبورة الحصة: الطالب جمع المقامات فكتب سدسين، والمعلّم نبّهه إلى توحيد المقامات، فصحّح الناتج إلى ثلاثة أرباع.")}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
