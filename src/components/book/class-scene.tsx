"use client";

import Image from "next/image";
import { useState } from "react";
import type { SubjectArt } from "@/data/curriculum";

const lights = ["day", "sunset", "night"] as const;

/** The island where the lesson happens, rendered three times under different light and stacked. */
export function ClassScene({ subject }: { subject: SubjectArt }) {
  // The old island stays until the new one has arrived, so the sky is never empty.
  const [shown, setShown] = useState(subject);

  return (
    <div aria-hidden className="class-scene">
      <div key={shown} className="class-island">
        {lights.map((light) => (
          <Image
            key={light}
            src={`/class/${shown}-${light}.webp`}
            alt=""
            width={1120}
            height={962}
            sizes="(min-width: 64rem) 40rem, 24rem"
            loading="eager"
            fetchPriority={light === "day" ? "high" : "low"}
            draggable={false}
            data-light={light}
          />
        ))}
        <span className="class-glow" />
      </div>
      {subject !== shown && (
        <Image
          key={subject}
          src={`/class/${subject}-day.webp`}
          alt=""
          width={1120}
          height={962}
          sizes="(min-width: 64rem) 40rem, 24rem"
          loading="eager"
          className="class-next"
          onLoad={() => setShown(subject)}
          onError={() => setShown(subject)}
        />
      )}
    </div>
  );
}
