"use client";

import { Link, useT } from "@/i18n/client";
import { useProgress } from "@/lib/progress";

/** Opens the first ready lesson the visitor has not finished. */
export function ResumeLink({ lessons }: { lessons: { href: string; title: string }[] }) {
  const t = useT();
  const progress = useProgress();
  const next = lessons.find((lesson) => !progress[lesson.href]?.solved);
  const lesson = next ?? lessons[0];
  const verb = !next ? t("راجع") : progress[lesson.href]?.watched ? t("أكمل") : t("شاهد");

  return (
    <Link prefetch href={lesson.href} className="button button-sun">
      <span>{t.rich("{verb} درس {title}", { verb, title: <bdi>{lesson.title}</bdi> })}</span>
    </Link>
  );
}
