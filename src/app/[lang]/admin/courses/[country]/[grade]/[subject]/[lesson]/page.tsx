import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Gate } from "@/components/admin/gate";
import { LessonEditor } from "@/components/admin/lesson-editor";
import { outlines } from "@/data/outlines";
import type { Level } from "@/data/curriculum";
import { hasBank } from "@/data/questions/available";
import { courseKey, findPlace } from "@/lib/course";
import { isGenerated, readCourse, readQuestions, sampleQuestions } from "@/lib/server/editing";
import { subjectPath } from "@/lib/site";

type Props = PageProps<"/[lang]/admin/courses/[country]/[grade]/[subject]/[lesson]">;
export const metadata: Metadata = { title: "درس" };

export default function LessonPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="admin-card admin-wait" />}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: Pick<Props, "params">) {
  const { lesson: key, ...at } = await params;
  const place = findPlace(at);
  if (!place) notFound();
  const { grade, subject } = place;
  const path = courseKey(at);
  return (
    <>
      <nav aria-label="المسار" className="admin-path">
        <Link href={`/admin/courses/${path}`}>
          <bdi>{subject.name}</bdi>، {grade.name}
        </Link>
      </nav>
      <Gate
        page={async () => {
          const stored = await readCourse(path);
          const lesson = stored?.doc.units.flatMap((unit) => unit.lessons).find((item) => item.key === key);
          if (!stored || !lesson) {
            return (
              <div className="admin-card">
                <h1 className="font-display">الدرس غير موجود</h1>
                <p>ربما حذفه زميل لك، أو لم تُحفظ المادة بعد.</p>
                <Link href={`/admin/courses/${path}`} className="button button-blue">
                  ارجع إلى المادة
                </Link>
              </div>
            );
          }
          // The lesson's own sample questions, or the ones it would have had in the sample outline.
          const name = lesson.bank ?? (hasBank(subject.id, grade.level) ? `${grade.level}.${key}` : null);
          const [level, id] = name?.split(".") ?? [];
          const [unit, place] = (id ?? "0-0").split("-").map(Number);
          const entry = level ? outlines[subject.id][level as Level]?.[unit - 1]?.lessons[place - 1] : undefined;
          return (
            <>
              <h1 className="font-display">
                <bdi>{lesson.title}</bdi>
              </h1>
              <LessonEditor
                key={`${path}/${key}`}
                params={at}
                lesson={lesson}
                version={stored.version}
                published={stored.published}
                href={`${subjectPath(at.country, at.grade, at.subject)}/${key}`}
                sample={
                  name && entry
                    ? {
                        name,
                        about: typeof entry === "string" ? entry : entry.title,
                        generated: isGenerated(subject.id, name),
                        written: sampleQuestions(subject.id, name).length,
                      }
                    : null
                }
                questions={await readQuestions(path, key)}
              />
            </>
          );
        }}
      />
    </>
  );
}
