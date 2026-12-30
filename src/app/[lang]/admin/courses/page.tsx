import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Gate } from "@/components/admin/gate";
import { GradeSwitch } from "@/components/admin/grade-switch";
import { Render } from "@/components/home/render";
import { countries } from "@/data/curriculum";
import { count, courseKey, lessonForms, questionForms } from "@/lib/course";
import { summaries } from "@/lib/server/editing";

export const metadata: Metadata = { title: "المناهج" };

export default function CoursesPage({ searchParams }: PageProps<"/[lang]/admin/courses">) {
  return (
    <>
      <h1 className="font-display">المناهج</h1>
      <Suspense fallback={<div className="admin-card admin-wait" />}>
        <Grade searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Grade({ searchParams }: Pick<PageProps<"/[lang]/admin/courses">, "searchParams">) {
  const asked = await searchParams;
  const country = countries.find((item) => item.id === asked.country) ?? countries[0];
  const grade = country.grades.find((item) => item.slug === asked.grade) ?? country.grades[Math.min(5, country.grades.length - 1)];
  return (
    <Gate
      page={async () => {
        const found = await summaries(country.id, grade.slug);
        return (
          <>
            <GradeSwitch country={country.id} grade={grade.slug} />
            <ul className="admin-rows">
              {grade.subjects.map((subject) => {
                const path = courseKey({ country: country.id, grade: grade.slug, subject: subject.id });
                const course = found[path];
                return (
                  <li key={subject.id}>
                    <Link href={`/admin/courses/${path}`} className="admin-card">
                      <Render name={subject.id} sizes="96px" eager />
                      <span>
                        <strong className="font-display">
                          <bdi>{subject.name}</bdi>
                        </strong>
                        <span>
                          {course
                            ? `${course.lessons ? count(course.lessons, lessonForms) : "بلا دروس"}، ${course.videos} بفيديو، ${course.questions ? count(course.questions, questionForms) : "بلا أسئلة"}${course.waiting ? `، و${course.waiting} في المسودة` : ""}`
                            : "لم يعمل عليها أحد بعد"}
                        </span>
                      </span>
                      <span className="course-state" data-state={course ? (course.published ? "live" : "draft") : "sample"}>
                        {course ? (course.published ? "منشورة" : "مسودة") : "تجريبية"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        );
      }}
    />
  );
}
