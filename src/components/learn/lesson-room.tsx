"use client";

import type { ReactNode } from "react";
import { LessonPlayer } from "@/components/home/lesson-player";
import { LessonPractice } from "@/components/home/lesson-practice";
import type { LessonContent } from "@/data/lesson-content";
import { saveProgress } from "@/lib/progress";
import { finishLesson } from "@/lib/study";

type Props = {
  href: string;
  lesson: LessonContent;
  playlist: ReactNode;
  notes: ReactNode;
  done: { href: string; label: string; text: string };
};

/** A finished lesson: watch, solve, then keep the notes. Remembers how far the visitor got. */
export function LessonRoom({ href, lesson, playlist, notes, done }: Props) {
  return (
    <>
      <div className="room">
        <div className="room-player">
          <LessonPlayer lesson={lesson} onFinish={() => saveProgress(href, { watched: true })} />
        </div>
        {playlist}
      </div>
      <LessonPractice wide exercises={lesson.exercises} next={done} onFinish={() => finishLesson(href)} />
      {notes}
    </>
  );
}
