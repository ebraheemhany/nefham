"use client";

import Image from "next/image";
import { Link, useT } from "@/i18n/client";
import { useState } from "react";
import { languages, situations, type LanguageId } from "@/data/skills/phrases";
import { SKILLS } from "@/lib/site";
import { useFinished } from "@/lib/study";

export function LanguageList() {
  const t = useT();
  const [language, setLanguage] = useState<LanguageId>(t.lang === "en" ? "fr" : "en");
  const isFinished = useFinished();

  return (
    <section className="talks-panel" aria-labelledby="talks-title">
      <div className="picker-top">
        <h2 id="talks-title" className="font-display">
          {t("ماذا تريد أن تقول؟")}
        </h2>
        <div role="radiogroup" aria-label={t("اللغة")} className="segmented">
          {t
            .all(languages)
            .filter((item) => item.id !== t.lang)
            .map((item) => (
              <label key={item.id}>
                <input type="radio" name="language" className="sr-only" checked={item.id === language} onChange={() => setLanguage(item.id)} />
                {item.name}
              </label>
            ))}
        </div>
      </div>
      <ul className="talks">
        {t.all(situations).map((situation) => {
          const href = `${SKILLS.languages}/${language}-${situation.id}`;
          const done = isFinished(href);
          return (
            <li key={situation.id}>
              <Link prefetch href={href} data-done={done}>
                <Image src={`/skills/${situation.id}.webp`} alt="" width={480} height={480} sizes="(min-width: 64rem) 240px, 40vw" draggable={false} />
                <strong className="font-display">{situation.name}</strong>
                <span>{done ? t("أتقنتها") : situation.text}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
