"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Render } from "@/components/home/render";
import { Stars } from "@/components/site/stars";
import type { SubjectArt } from "@/data/curriculum";

/**
 * The sky behind a set of questions. A balloon leaves the subject's island and climbs,
 * and by the last question it is among the stars. `rise` runs from 0 to 1.
 */
export function Climb({ subject, rise, children }: { subject: SubjectArt; rise: number; children: ReactNode }) {
  return (
    <main className="climb lit-sky" data-band={Math.min(4, Math.floor(rise * 4.999))} style={{ "--rise": rise } as CSSProperties}>
      <div aria-hidden className="climb-sky">
        <Stars />
        <Render name="cloud" sizes="420px" eager className="climb-cloud climb-cloud-1" />
        <Render name="cloud" sizes="560px" eager className="climb-cloud climb-cloud-2" />
        <Render name="cloud" sizes="420px" eager className="climb-cloud climb-cloud-3" />
        <Image
          src={`/islands/${subject}.webp`}
          alt=""
          width={1280}
          height={1100}
          sizes="(min-width: 64rem) 34rem, 14rem"
          loading="eager"
          draggable={false}
          className="climb-island"
        />
        <div className="climb-balloon">
          <Render name="balloon" sizes="(min-width: 64rem) 20rem, 8rem" eager />
        </div>
      </div>
      <div className="shell climb-grid">{children}</div>
    </main>
  );
}
