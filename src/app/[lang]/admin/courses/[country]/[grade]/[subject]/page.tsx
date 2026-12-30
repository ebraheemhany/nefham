import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CourseEditor } from "@/components/admin/course-editor";
import { Gate } from "@/components/admin/gate";
import { courseKey, findPlace } from "@/lib/course";
import { sampleCourse } from "@/lib/course-doc";
import { countQuestions, readCourse } from "@/lib/server/editing";

type Props = PageProps<"/[lang]/admin/courses/[country]/[grade]/[subject]">;
export const metadata: Metadata = { title: "مادة" };

export default function CoursePage({ params }: Props) {
  return (
    <Suspense fallback={<div className="admin-card admin-wait" />}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: Pick<Props, "params">) {
  const at = await params;
  const place = findPlace(at);
  if (!place) notFound();
  const { country, grade, subject } = place;
  return (
    <>
      <nav aria-label="المسار" className="admin-path">
        <Link href={`/admin/courses?country=${country.id}&grade=${grade.slug}`}>
          {grade.name}، {country.label}
        </Link>
      </nav>
      <h1 className="font-display">
        <bdi>{subject.name}</bdi>
      </h1>
      <Gate
        page={async () => {
          const path = courseKey(at);
          const [stored, asked] = await Promise.all([readCourse(path), countQuestions(path)]);
          return (
            <CourseEditor
              key={path}
              params={at}
              terms={country.terms}
              stored={stored && { doc: stored.doc, published: stored.published, version: stored.version }}
              sample={sampleCourse(subject.id, grade.level, country.terms)}
              asked={asked}
            />
          );
        }}
      />
    </>
  );
}
