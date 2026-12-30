"use client";

import Image from "next/image";
import { Link, useT } from "@/i18n/client";
import { useState, type ReactNode } from "react";
import { Render } from "@/components/home/render";
import { BOOK } from "@/lib/site";
import { Stars } from "./stars";

/** The end of the page: a desk at night, with a lamp the visitor can switch off. */
export function NightScene({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  const t = useT();
  const [lit, setLit] = useState(true);
  const toggle = () => setLit(!lit);

  return (
    <footer className="night" data-lamp={lit ? "on" : "off"} data-compact={compact}>
      <div aria-hidden className="night-sky">
        <Stars />
        <Render name="cloud" sizes="420px" className="night-cloud night-cloud-1" />
        <Render name="cloud" sizes="300px" className="night-cloud night-cloud-2" />
        <Image src="/night/moon.webp" alt="" width={480} height={480} sizes="180px" className="moon" />
      </div>
      {!compact && (
        <>
          <div className="shell night-copy" aria-live="polite">
            <div key={String(lit)}>
              <h2 className="font-display">{lit ? t("جاهز لدرسك القادم؟") : t("تصبح على خير")}</h2>
              <p>{lit ? t("اختر صفّك وابدأ بأول درس، أو احجز حصة مع معلّم.") : t("خذ قسطًا من الراحة. دروسك هنا حين تعود.")}</p>
            </div>
          </div>
          <div className="night-actions">
            <Link href="/#curriculum" className="button button-sun">
              {t("اختر صفّك")}
            </Link>
            <Link href={BOOK} className="button button-glass">
              {t("احجز حصة")}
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
            {lit ? t("أطفئ المصباح") : t("أضئ المصباح")}
          </button>
        </div>
      </div>
      {children}
    </footer>
  );
}
