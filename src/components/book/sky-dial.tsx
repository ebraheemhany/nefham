"use client";

import { useT } from "@/i18n/client";
import Image from "next/image";
import type { CSSProperties } from "react";
import { Render } from "@/components/home/render";
import { Stars } from "@/components/site/stars";
import { FIRST_HOUR, hourLabel, LAST_HOUR } from "@/lib/booking";

const SPAN = LAST_HOUR - FIRST_HOUR;
const SUNSET = 18;
/** How high the sun or the moon stands, from 0 at the horizon to 1. */
const height = (hour: number) =>
  hour <= SUNSET ? Math.cos(((hour - FIRST_HOUR) / (SUNSET - FIRST_HOUR)) * (Math.PI / 2)) : Math.sin(((hour - SUNSET) / 4) * (Math.PI / 2));

/** The way down and the way up again, in the same coordinates as the sun: time runs from right to left. CSS turns it round for the other languages. */
const path = Array.from({ length: 81 }, (_, i) => {
  const hour = FIRST_HOUR + (i / 80) * SPAN;
  return `${i ? "L" : "M"}${(100 - (i / 80) * 100).toFixed(2)} ${(100 - height(hour) * 100).toFixed(2)}`;
}).join("");

const hours = Array.from({ length: SPAN + 1 }, (_, i) => FIRST_HOUR + i);

/** Picks the hour by moving the sun across the sky. Underneath, it is an ordinary range input. */
export function SkyDial({ hour, clock, onChange }: { hour: number; clock: string; onChange: (hour: number) => void }) {
  const t = useT();
  return (
    <div className="dial-box">
      <div className="dial-top">
        <label htmlFor="booking-hour">{t("الساعة")}</label>
        <p aria-hidden>
          <strong className="font-display">{hourLabel(hour, t.lang)}</strong> {clock}
        </p>
      </div>
      <div className="dial" style={{ "--t": (hour - FIRST_HOUR) / SPAN, "--y": height(hour) } as CSSProperties}>
        <div aria-hidden className="dial-sky">
          <Stars count={60} />
          <div className="dial-track">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d={path} vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="dial-body" data-body={hour > SUNSET ? "moon" : "sun"}>
              <Image src="/class/sun.webp" alt="" width={400} height={400} sizes="96px" loading="eager" draggable={false} />
              <Image src="/night/moon.webp" alt="" width={480} height={480} sizes="80px" loading="eager" draggable={false} />
            </span>
          </div>
          <Render name="cloud" sizes="260px" eager className="dial-cloud dial-cloud-1" />
          <Render name="cloud" sizes="260px" eager className="dial-cloud dial-cloud-2" />
          <Render name="cloud" sizes="200px" eager className="dial-cloud dial-cloud-3" />
        </div>
        <input
          id="booking-hour"
          type="range"
          min={FIRST_HOUR}
          max={LAST_HOUR}
          step={1}
          value={hour}
          aria-valuetext={`${hourLabel(hour, t.lang)} ${clock}`}
          aria-describedby="booking-hour-hint"
          onChange={(event) => onChange(event.target.valueAsNumber)}
        />
      </div>
      <ol aria-hidden className="dial-hours font-display">
        {hours.map((item) => (
          <li key={item} data-on={item === hour}>
            {t.lang === "ar" || t.lang === "en" ? item - 12 : item}
          </li>
        ))}
      </ol>
      <p id="booking-hour-hint" className="field-hint">
        {t("حرّك الشمس إلى الوقت الذي يناسبك.")}
      </p>
    </div>
  );
}
