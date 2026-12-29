"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Render } from "@/components/home/render";
import { SOON } from "@/lib/site";

/** Halton sequence: scattered evenly, and the same on the server and in the browser. */
function halton(index: number, base: number) {
  let result = 0;
  for (let f = 1 / base, i = index; i > 0; i = Math.floor(i / base), f /= base) result += f * (i % base);
  return result;
}
const stars = Array.from({ length: 110 }, (_, i) => ({
  x: `${(halton(i + 1, 2) * 100).toFixed(2)}%`,
  y: `${(halton(i + 1, 3) * 100).toFixed(2)}%`,
  r: (0.6 + halton(i + 1, 5) ** 3 * 1.5).toFixed(2),
  // Two thirds of the stars come out only when the lamp is off.
  late: i % 3 !== 0,
  twinkle: i % 7 === 0,
}));

/** The end of the page: a desk at night, with a lamp the visitor can switch off. */
export function NightScene({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  const [lit, setLit] = useState(true);
  const toggle = () => setLit(!lit);

  return (
    <footer className="night" data-lamp={lit ? "on" : "off"} data-compact={compact}>
      <div aria-hidden className="night-sky">
        <svg className="stars">
          {stars.map((star) => (
            <circle key={star.x} cx={star.x} cy={star.y} r={star.r} data-late={star.late} data-twinkle={star.twinkle} />
          ))}
        </svg>
        <Render name="cloud" sizes="420px" className="night-cloud night-cloud-1" />
        <Render name="cloud" sizes="300px" className="night-cloud night-cloud-2" />
        <Image src="/night/moon.webp" alt="" width={480} height={480} sizes="180px" className="moon" />
      </div>

      {!compact && (
        <>
          <div className="shell night-copy" aria-live="polite">
            <div key={String(lit)}>
              <h2 className="font-display">{lit ? "جاهز لدرسك القادم؟" : "تصبح على خير"}</h2>
              <p>{lit ? "اختر صفّك وابدأ بأول درس، أو احجز حصة مع معلّم." : "خذ قسطًا من الراحة. دروسك هنا حين تعود."}</p>
            </div>
          </div>
          <div className="night-actions">
            <Link href="/#curriculum" className="button button-sun">
              اختر صفّك
            </Link>
            <Link href={SOON} className="button button-glass">
              احجز حصة
            </Link>
          </div>
        </>
      )}

      <div className="desk-window">
        <div className="desk">
          <span aria-hidden className="desk-glow" />
          <Image src="/night/desk-off.webp" alt="" width={2800} height={897} sizes="(min-width: 72rem) 100vw, 1150px" draggable={false} />
          <Image src="/night/desk-on.webp" alt="" width={2800} height={897} sizes="(min-width: 72rem) 100vw, 1150px" draggable={false} className="desk-lit" />
          {/* The lamp itself works too. The labelled button below is the accessible control. */}
          <button type="button" tabIndex={-1} aria-hidden className="lamp-area" onClick={toggle} />
          <button type="button" className="lamp-switch" onClick={toggle}>
            <i aria-hidden />
            {lit ? "أطفئ المصباح" : "أضئ المصباح"}
          </button>
        </div>
      </div>

      {children}
    </footer>
  );
}
