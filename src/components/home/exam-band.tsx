"use client";

import { Link, useT } from "@/i18n/client";
import { hasBank } from "@/data/questions/available";
import { DESK, examPath } from "@/lib/site";
import { useCurriculum } from "./curriculum-context";
import { Render } from "./render";

/** After the lesson: a test that lifts a balloon, and mistakes that come back on their day. */
export function ExamBand() {
  const t = useT();
  const { country, grade, subject } = useCurriculum();
  // The chosen subject when it has questions, otherwise the first one in the grade that does.
  const tested = hasBank(subject.id, grade.level) ? subject : grade.subjects.find((item) => hasBank(item.id, grade.level));

  return (
    <section id="exams" className="section exam-band" aria-labelledby="exam-title">
      <div className="shell">
        <div className="exam-art">
          <Render name="cloud" sizes="420px" className="exam-cloud exam-cloud-1" />
          <Render name="balloon" sizes="(min-width: 64rem) 420px, 60vw" className="exam-balloon" />
          <Render name="cloud" sizes="420px" className="exam-cloud exam-cloud-2" />
        </div>
        <div>
          <h2 id="exam-title" className="section-title font-display">
            {t("فهمت الدرس؟ اختبر نفسك")}
          </h2>
          <p className="section-lead">{t("تدرّب وأنت ترى الحل، أو ادخل امتحانًا بوقت محدّد. وكل سؤال تخطئ فيه نعيده عليك بعد يوم، ثم بعد 3 أيام، ثم بعد أسبوع.")}</p>
          <div className="exam-actions">
            {tested ? (
              <Link href={examPath(country.id, grade.slug, tested.id)} className="button button-blue">
                <span>{t.rich("ابدأ اختبار {name}", { name: <bdi>{tested.name}</bdi> })}</span>
              </Link>
            ) : (
              <p>{t("نكتب أسئلة {name}. حتى تكتمل، خطّط لأسبوعك في مكتبك.", { name: grade.name })}</p>
            )}
            <Link href={DESK} className="button button-quiet">
              {t("افتح مكتبي")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
