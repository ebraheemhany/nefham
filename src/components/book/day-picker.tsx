"use client";

import { useT } from "@/i18n/client";
import { useSyncExternalStore } from "react";
import { DAYS_AHEAD } from "@/lib/booking";
import { addDays, dayLabel, isoDay, monthLabel, parseDay, weekdayShort } from "@/lib/dates";

const never = () => () => {};

/** The next two weeks, starting tomorrow. Empty places until the browser says what day it is. */
export function DayPicker({ day, error, onChange }: { day: string; error?: string; onChange: (day: string) => void }) {
  const t = useT();
  const today = useSyncExternalStore(
    never,
    () => isoDay(new Date()),
    () => null,
  );
  const days = Array.from({ length: DAYS_AHEAD }, (_, i) => (today ? addDays(today, i + 1) : null));

  return (
    <div
      role="radiogroup"
      aria-label={t("يوم الحصة")}
      aria-required="true"
      aria-invalid={Boolean(error)}
      aria-describedby={error ? "error-day" : undefined}
      className="days"
      data-field="day"
    >
      {days.map((value, i) => {
        if (!value) return <span key={i} aria-hidden className="day" />;
        return (
          <label key={value} className="day">
            <input
              type="radio"
              name="day"
              value={value}
              className="sr-only"
              checked={value === day}
              onChange={() => onChange(value)}
              aria-label={dayLabel(value, t.lang)}
            />
            <span aria-hidden>{weekdayShort(value, t.lang)}</span>
            <strong aria-hidden className="font-display">
              {parseDay(value).getDate()}
            </strong>
            <span aria-hidden>{monthLabel(value, t.lang)}</span>
          </label>
        );
      })}
    </div>
  );
}
