"use client";

import { useT } from "@/i18n/client";
import Image from "next/image";
import { useState } from "react";
import type { SubjectArt } from "@/data/curriculum";
import { saveProgress } from "@/lib/progress";

/** A lesson on YouTube. Nothing loads from there until the student presses play. */
export function LessonVideo({ href, title, youtube, subject }: { href: string; title: string; youtube: string; subject: SubjectArt }) {
  const t = useT();
  const [playing, setPlaying] = useState(false);

  return (
    <div className="tube-lesson sky">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0&playsinline=1&hl=${t.lang}`}
          title={t("فيديو درس {title}", { title })}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setPlaying(true);
            saveProgress(href, { watched: true });
          }}
        >
          <Image src={`/islands/${subject}.webp`} alt="" width={1280} height={1100} sizes="(min-width: 64rem) 420px, 60vw" preload draggable={false} />
          <span className="tube-play">
            <svg aria-hidden viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5.2v13.6a1 1 0 001.5.86l11.3-6.8a1 1 0 000-1.72L9.5 4.34A1 1 0 008 5.2z" />
            </svg>
          </span>
          <span className="font-display">{t("شاهد الشرح")}</span>
        </button>
      )}
    </div>
  );
}
