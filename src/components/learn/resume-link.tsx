"use client";

import Link from "next/link";
import { useProgress } from "@/lib/progress";

/** Opens the first ready lesson the visitor has not finished. */
export function ResumeLink({ lessons }: { lessons: { href: string; title: string }[] }) {
  const progress = useProgress();
  const next = lessons.find((lesson) => !progress[lesson.href]?.solved);
  const lesson = next ?? lessons[0];
  const verb = !next ? "راجع" : progress[lesson.href]?.watched ? "أكمل" : "شاهد";

  return (
    <Link prefetch href={lesson.href} className="button button-sun">
      {verb} درس&nbsp;<bdi>{lesson.title}</bdi>
    </Link>
  );
}
